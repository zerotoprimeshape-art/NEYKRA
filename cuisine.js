/* Mode cuisine : état éphémère, sans écriture sur le compte. */
(function(root){
  'use strict';
  const num=v=>v==null||String(v).trim()===''?null:Number(String(v).replace(',','.'));
  const portions=v=>Number.isInteger(+v)&&+v>=1&&+v<=12?+v:null;
  const clean=s=>String(s||'').trim().replace(/^\s*\d+[.)]\s*/, '');
  function steps(f){
    const raw=Array.isArray(f.et)&&f.et.some(x=>clean(x))?f.et:String(f.prep||'').replace(/^👨‍🍳\s*Préparation\s*:\s*/i,'').split(/\n+/);
    return raw.map(clean).filter(x=>x&&!/^source\s*:/i.test(x)&&!/^https?:\/\//i.test(x));
  }
  function session(f){return {po:portions(f.po)||1,ing:(f.ing||[]).map(x=>({...x})),steps:steps(f),checked:new Set(),step:0,timers:[],next:1};}
  function change(s,p){p=portions(p);if(p===null||p===s.po)return false;s.po=p;s.checked.clear();return true;}
  function quantity(r,p){const q=num(r.q);return q!==null&&Number.isFinite(q)&&q>=0&&Number.isFinite(q*p)?q*p:null;}
  function unit(al){return /1 ?= ?1 ?[A-Za-zÀ-ÿ]/.test(String(al))?'':' g';}
  function durations(str){
    // Refuse ambiguous ranges instead of silently choosing a duration.
    const normalized=String(str||'').replace(/\d+(?:[.,]\d+)?\s*(?:h(?:eures?)?|min(?:utes?)?|s(?:ec(?:ondes?)?)?)?\s*(?:à|[-–])\s*\d+(?:[.,]\d+)?\s*(?:heures?|h|minutes?|min|secondes?|sec|s)\b/gi,' ');
    const result=[];
    const re=/(\d+(?:[.,]\d+)?)\s*(heures?|h|minutes?|min|secondes?|sec|s)\b(?:\s*(\d+)\s*(minutes?|min)\b)?/gi;
    for(const m of normalized.matchAll(re)){
      let n=Math.round(num(m[1])*(m[2].toLowerCase().startsWith('h')?3600:m[2].toLowerCase().startsWith('m')?60:1));
      if(m[3]&&m[2].toLowerCase().startsWith('h'))n+=+m[3]*60;
      if(n>0&&n<=43200&&!result.includes(n))result.push(n);
    }return result;
  }
  function add(s,label,seconds,now=Date.now()){if(s.timers.length>=8||!Number.isInteger(seconds)||seconds<1||seconds>43200)return null;const t={id:s.next++,label,total:seconds*1000,left:seconds*1000,end:now+seconds*1000,state:'running'};s.timers.push(t);return t;}
  function remaining(t,now=Date.now()){return Math.max(0,t.state==='running'?t.end-now:t.left);}
  function tick(s,now=Date.now()){const done=[];s.timers.forEach(t=>{if(t.state==='running'&&remaining(t,now)===0){t.state='done';t.left=0;done.push(t);}});return done;}
  function pause(t,now=Date.now()){if(t.state!=='running')return;t.left=remaining(t,now);t.state=t.left?'paused':'done';}
  function resume(t,now=Date.now()){if(t.state==='paused'){t.end=now+t.left;t.state='running';}}
  function reset(t){t.left=t.total;t.end=0;t.state='paused';}
  function clock(ms){const n=Math.ceil(ms/1000);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
  function wake(nav,visible,status){
    let active=false,lock=null,serial=0,pending=false;
    async function acquire(){
      if(!active||!visible()||lock||pending)return;
      if(!nav.wakeLock?.request){status('Maintien de l’écran non pris en charge sur cet appareil.');return;}
      const id=++serial;pending=true;
      try{const x=await nav.wakeLock.request('screen');
        if(!active||!visible()||id!==serial){await x.release();return;}
        lock=x;status('Écran maintenu allumé.');
        x.addEventListener('release',()=>{if(lock===x){lock=null;if(active&&visible())status('Maintien interrompu. Réessaie si nécessaire.');}});
      }catch(_){if(active&&id===serial)status('Maintien de l’écran indisponible. Réessaie si nécessaire.');}
      finally{if(id===serial)pending=false;}
    }
    function release(){++serial;pending=false;const x=lock;lock=null;if(x)Promise.resolve(x.release()).catch(()=>{});}
    return {start(){active=true;return acquire();},sync(){if(visible())return acquire();release();},retry:acquire,stop(){active=false;release();}};
  }
  const core={session,steps,change,quantity,unit,durations,add,remaining,tick,pause,resume,reset,clock,wake};
  if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}
  let closeCurrent=null;
  function ouvrir(o){
    if(closeCurrent)closeCurrent(false);
    if(!o.actif())return;
    const s=session(o.fiche),doc=root.document,prior=doc.getElementById('rc-ecran'),focus=doc.activeElement;
    const overlay=doc.createElement('section');overlay.id='nk-cuisine';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Mode cuisine');
    overlay.innerHTML=`<style>
#nk-cuisine{position:fixed;inset:0;z-index:90;overflow:auto;overscroll-behavior:contain;background:var(--bg,#0b1020);color:var(--txt,#f5f7fb);padding:calc(16px + env(safe-area-inset-top)) 16px calc(24px + env(safe-area-inset-bottom));box-sizing:border-box}
#nk-cuisine .ck-wrap{max-width:680px;margin:auto}#nk-cuisine .ck-block{border:1px solid var(--line,#344054);background:var(--card,#121b2c);border-radius:16px;padding:16px;margin:12px 0}
#nk-cuisine h1{font-size:26px;margin:14px 0}#nk-cuisine h2{font-size:19px;margin:0 0 12px}#nk-cuisine button{min-height:44px;min-width:44px;padding:8px 12px;white-space:normal}#nk-cuisine .ck-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#nk-cuisine .ck-spacer{flex:1}
#nk-cuisine .ck-ing{display:flex;align-items:center;gap:12px;border-top:1px solid var(--line,#344054);padding:10px 0;min-height:44px;cursor:pointer}#nk-cuisine .ck-ing input{width:24px;height:24px;flex:none;accent-color:#3387ff}#nk-cuisine .ck-ing span{flex:1;overflow-wrap:anywhere}#nk-cuisine .ck-ing:has(input:checked) span{text-decoration:line-through;opacity:.65}#nk-cuisine .ck-step{font-size:21px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0}
#nk-cuisine .ck-time{font-size:29px;font-weight:700;font-variant-numeric:tabular-nums}#nk-cuisine .ck-timer{border-top:1px solid var(--line,#344054);padding:12px 0}#nk-cuisine .ck-timer[data-state=done]{color:var(--acc2,#8fe3b1)}#nk-cuisine input[type=number]{width:90px;min-height:44px;background:var(--card2,#182338);color:inherit;border:1px solid var(--line,#344054);border-radius:8px;padding:8px}#nk-cuisine .ck-note{font-size:13px;line-height:1.45;color:var(--mut,#aab6cb)}
</style><div class="ck-wrap"><div class="ck-row"><button type="button" class="s" id="ck-back">← Recette</button><span class="ck-spacer"></span><strong>Mode cuisine</strong></div><h1 id="ck-title"></h1><section class="ck-block"><h2>Portions à préparer</h2><div class="ck-row"><button class="s" id="ck-minus" aria-label="Retirer une portion">−</button><strong id="ck-count" aria-live="polite"></strong><button class="s" id="ck-plus" aria-label="Ajouter une portion">+</button></div><p class="ck-note">Ajustement temporaire : la recette enregistrée reste inchangée.</p><p id="ck-change" role="status"></p></section><section class="ck-block"><div class="ck-row"><h2>Ingrédients</h2><span class="ck-spacer"></span><span id="ck-progress" aria-live="polite"></span></div><div id="ck-ingredients"></div></section><section class="ck-block"><h2>Préparation</h2><p id="ck-step-count"></p><div id="ck-step" class="ck-step"></div><div id="ck-suggest" class="ck-row"></div><div class="ck-row"><button class="s" id="ck-prev">← Précédent</button><span class="ck-spacer"></span><button class="p" id="ck-next">Suivant →</button></div></section><section class="ck-block"><h2>Minuteurs</h2><div id="ck-global" class="ck-row"></div><form id="ck-custom" class="ck-row"><label for="ck-minutes">Minutes</label><input id="ck-minutes" type="number" min="0.1" max="720" step="any" required inputmode="decimal" value="5"><button class="s" type="submit">Démarrer</button></form><p class="ck-note">Jusqu’à 8 minuteurs. En arrière-plan, les alertes peuvent être retardées ; le temps restant est recalculé au retour.</p><div id="ck-timers"></div><p id="ck-toast" role="status"></p></section><section class="ck-block"><h2>Écran</h2><p id="ck-wake" role="status">Activation du maintien de l’écran…</p><button class="s" id="ck-retry">Réessayer</button></section><button class="p" id="ck-finish" style="width:100%">Terminer la cuisine</button><div id="ck-confirm" class="ck-block" hidden><p>Quitter et arrêter les minuteurs ?</p><div class="ck-row"><button class="s" id="ck-cancel">Continuer</button><button class="p" id="ck-leave">Quitter</button></div></div></div>`;
    const el=id=>overlay.querySelector('#ck-'+id);
    doc.body.append(overlay);if(prior){prior.inert=true;prior.setAttribute('aria-hidden','true');}
    el('title').textContent=o.titre;let closed=false,interval,controller;
    function close(back=true){if(closed)return;closed=true;clearInterval(interval);controller.stop();doc.removeEventListener('visibilitychange',visibility);root.removeEventListener('pagehide',hide);root.removeEventListener('pageshow',visibility);overlay.remove();if(prior){prior.inert=false;prior.removeAttribute('aria-hidden');}if(closeCurrent===close)closeCurrent=null;if(back&&o.actif()&&focus?.isConnected)focus.focus();}
    closeCurrent=close;
    function valid(){if(closed)return false;if(!o.actif()){close(false);return false;}return true;}
    function ask(){if(!valid())return;if(s.timers.some(t=>t.state!=='done')){el('confirm').hidden=false;el('confirm').scrollIntoView({block:'nearest'});el('cancel').focus();}else close();}
    function progress(){el('progress').textContent=s.checked.size+' / '+s.ing.length;}
    function ingredients(){el('count').textContent=s.po+' portion'+(s.po>1?'s':'');el('minus').disabled=s.po===1;el('plus').disabled=s.po===12;const dest=el('ingredients');dest.replaceChildren();if(!s.ing.length)dest.textContent='Ingrédients non disponibles.';
      s.ing.forEach((r,i)=>{const label=doc.createElement('label');label.className='ck-ing';const inp=doc.createElement('input');inp.type='checkbox';inp.checked=s.checked.has(i);inp.onchange=()=>{if(valid()){inp.checked?s.checked.add(i):s.checked.delete(i);progress();}};const name=doc.createElement('span');name.textContent=r.al+(r.note?' — '+r.note:'');const qty=doc.createElement('strong');const n=quantity(r,s.po);qty.textContent=n===null?'À préciser':n.toLocaleString('fr-FR',{maximumFractionDigits:3})+unit(r.al);label.append(inp,name,qty);dest.append(label);});progress();}
    function adjust(p){if(valid()&&change(s,p)){ingredients();el('change').textContent='Quantités recalculées ; ingrédients à recocher.';}}
    function suggest(dest,label,seconds){if(!Number.isInteger(seconds)||seconds<1||seconds>43200)return;const b=doc.createElement('button');b.type='button';b.className='s';b.textContent=label+' · '+clock(seconds*1000);b.onclick=()=>start(label,seconds);dest.append(b);}
    function step(){el('step-count').textContent=s.steps.length?'Étape '+(s.step+1)+' / '+s.steps.length:'Aucune étape';el('step').textContent=s.steps[s.step]||'Aucune instruction enregistrée.';el('prev').disabled=s.step===0;el('next').disabled=!s.steps.length||s.step===s.steps.length-1;el('suggest').replaceChildren();durations(s.steps[s.step]).forEach(n=>suggest(el('suggest'),'Étape '+(s.step+1),n));}
    function start(label,seconds){if(!valid())return;if(!add(s,label,seconds)){el('toast').textContent='Limite de 8 minuteurs ou durée incorrecte.';return;}el('toast').textContent='Minuteur démarré.';renderTimers();}
    function renderTimers(){const dest=el('timers');dest.replaceChildren();s.timers.forEach(t=>{const row=doc.createElement('div');row.className='ck-timer';row.dataset.state=t.state;const name=doc.createElement('div');name.textContent=t.label;const time=doc.createElement('div');time.className='ck-time';time.dataset.timer=t.id;time.textContent=clock(remaining(t));const state=doc.createElement('div');state.textContent=t.state==='done'?'Terminé':t.state==='paused'?'En pause':'En cours';const controls=doc.createElement('div');controls.className='ck-row';function b(label,fn){const x=doc.createElement('button');x.type='button';x.className='s';x.textContent=label;x.onclick=()=>{if(valid()){fn();renderTimers();}};controls.append(x);}if(t.state==='running')b('Pause',()=>pause(t));else if(t.state==='paused')b('Reprendre',()=>resume(t));b('Réinitialiser',()=>reset(t));b('Retirer',()=>{s.timers=s.timers.filter(x=>x!==t);});row.append(name,time,state,controls);dest.append(row);});}
    function update(){if(!valid())return;const done=tick(s);if(done.length){el('toast').textContent=done.map(t=>t.label+' : terminé').join(' ; ');if(!doc.hidden)try{root.navigator.vibrate?.([150,100,150]);}catch(_){}renderTimers();}else s.timers.forEach(t=>{const x=overlay.querySelector('[data-timer="'+t.id+'"]');if(x)x.textContent=clock(remaining(t));});}
    controller=wake(root.navigator,()=>!doc.hidden,x=>{if(!closed)el('wake').textContent=x;});
    function visibility(){if(valid()){controller.sync();update();}}
    function hide(){close(false);}
    doc.addEventListener('visibilitychange',visibility);root.addEventListener('pagehide',hide);root.addEventListener('pageshow',visibility);
    el('minus').onclick=()=>adjust(s.po-1);el('plus').onclick=()=>adjust(s.po+1);
    el('prev').onclick=()=>{if(valid()&&s.step>0){s.step--;step();}};el('next').onclick=()=>{if(valid()&&s.step<s.steps.length-1){s.step++;step();}};
    el('back').onclick=el('finish').onclick=ask;el('cancel').onclick=()=>{el('confirm').hidden=true;el('finish').focus();};el('leave').onclick=()=>close();el('retry').onclick=()=>controller.retry();
    el('custom').onsubmit=e=>{e.preventDefault();const n=Math.round(num(el('minutes').value)*60);start('Minuteur personnalisé',n);};
    suggest(el('global'),'Préparation',Math.round(num(o.fiche.tp)*60));suggest(el('global'),'Cuisson',Math.round(num(o.fiche.tc)*60));
    overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();ask();}else if(e.key==='Tab'){const a=[...overlay.querySelectorAll('button:not(:disabled),input:not(:disabled)')].filter(x=>x.getClientRects().length);if(a.length&&((e.shiftKey&&doc.activeElement===a[0])||(!e.shiftKey&&doc.activeElement===a[a.length-1]))){e.preventDefault();a[e.shiftKey?a.length-1:0].focus();}}});
    ingredients();step();renderTimers();el('back').focus();controller.start();interval=root.setInterval(update,250);
  }
  root.NK_CUISINE={ouvrir,fermer(){if(closeCurrent)closeCurrent(false);}};
})(typeof window!=='undefined'?window:globalThis);
