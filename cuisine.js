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
  function unit(al){return /1\s*=\s*1\s*\p{L}/u.test(String(al))?'':' g';}
  // Présentation uniquement : ne jamais modifier l'identifiant ni la note sources.
  function ingredient(r,p){
    let name=String(r.al||''),note=String(r.note||'').trim();
    const m=/\s+[—–]\s+(\d+(?:[.,]\d+)?\s+(?:tranches?|pièces?|unités?))\s*$/i.exec(name);
    if(m){name=name.slice(0,m.index).trim();if(!note)note=m[1];else if(note.toLowerCase()!==m[1].toLowerCase())note=m[1]+' · '+note;}
    // Une note de comptage explicite par portion suit le multiplicateur ; les descriptions restent intactes.
    const count=/^(\d+(?:[.,]\d+)?)\s+(tranche|pièce|unité|cuillère)s?$/i.exec(note);
    if(p!==1&&count){const n=num(count[1])*p;if(Number.isFinite(n))note=n.toLocaleString('fr-FR',{maximumFractionDigits:3})+' '+count[2].toLowerCase()+(n===1?'':'s');}
    const q=quantity(r,p);
    return {name,note,quantity:q===null?'À préciser':q.toLocaleString('fr-FR',{maximumFractionDigits:3})+unit(r.al)};
  }
  function nextUnchecked(s,i){for(let j=i+1;j<s.ing.length;j++)if(!s.checked.has(j))return j;return -1;}
  function navigate(s,i){if(!Number.isInteger(i)||i<0||i>=s.steps.length||i===s.step)return false;s.step=i;return true;}
  function scrollDelta(row,top,bottom){if(row.top>=top&&row.bottom<=bottom)return 0;if(row.top<top)return row.top-top;if(row.bottom>bottom)return Math.min(row.bottom-bottom,row.top-top);return 0;}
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
      if(!nav.wakeLock?.request){status('Maintien écran non pris en charge','unsupported');return;}
      const id=++serial;pending=true;status('Activation du maintien écran…','pending');
      try{const x=await nav.wakeLock.request('screen');
        if(!active||!visible()||id!==serial){await x.release();return;}
        lock=x;status('Écran maintenu allumé','active');
        x.addEventListener('release',()=>{if(lock===x){lock=null;if(active&&visible())status('Maintien écran interrompu','retry');}});
      }catch(_){if(active&&id===serial)status('Maintien écran indisponible','retry');}
      finally{if(id===serial)pending=false;}
    }
    function release(){++serial;pending=false;const x=lock;lock=null;if(x)Promise.resolve(x.release()).catch(()=>{});}
    return {start(){active=true;return acquire();},sync(){if(visible())return acquire();release();},retry:acquire,stop(){active=false;release();}};
  }
  const core={session,steps,change,quantity,unit,ingredient,nextUnchecked,navigate,scrollDelta,durations,add,remaining,tick,pause,resume,reset,clock,wake};
  if(typeof module!=='undefined'&&module.exports){module.exports=core;return;}
  let closeCurrent=null;
  function ouvrir(o){
    if(closeCurrent)closeCurrent(false);
    if(!o.actif())return;
    const s=session(o.fiche),doc=root.document,prior=doc.getElementById('rc-ecran'),focus=doc.activeElement;
    const overlay=doc.createElement('section');overlay.id='nk-cuisine';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Mode cuisine');
    overlay.innerHTML=`<style>
#nk-cuisine{position:fixed;inset:0;z-index:90;overflow:auto;overscroll-behavior:contain;background:var(--bg,#141516);color:var(--txt,#e4e5e7);padding:0 max(10px,env(safe-area-inset-right)) calc(20px + env(safe-area-inset-bottom) + var(--ck-timer-reserve,0px)) max(10px,env(safe-area-inset-left));scroll-padding-top:calc(58px + env(safe-area-inset-top));scroll-padding-bottom:calc(12px + env(safe-area-inset-bottom) + var(--ck-timer-reserve,0px));box-sizing:border-box}
#nk-cuisine [hidden]{display:none!important}
#nk-cuisine .ck-wrap{max-width:760px;margin:auto;min-width:0}
#nk-cuisine .ck-top{position:sticky;top:0;z-index:3;background:var(--bg,#141516);border-bottom:1px solid var(--line,#34373b);padding:calc(6px + env(safe-area-inset-top)) 0 6px;display:flex;align-items:center;gap:8px;min-height:56px}
#nk-cuisine .ck-top strong{font-size:12px;color:var(--mut);margin-left:auto}
#nk-cuisine .ck-block{border:1px solid var(--line,#34373b);border-left:3px solid var(--ck-accent,var(--acc));background:var(--card,#202225);border-radius:11px;padding:9px;margin:7px 0;min-width:0}
#nk-cuisine .ck-portions{--ck-accent:#90aed6}#nk-cuisine .ck-list{--ck-accent:#b6e2d3}#nk-cuisine .ck-prep{--ck-accent:#ffe9a9}#nk-cuisine .ck-timer-block{--ck-accent:#d8c9f1}
#nk-cuisine h1{font-size:clamp(17px,4.7vw,22px);line-height:1.25;margin:9px 0 4px;overflow-wrap:anywhere}
#nk-cuisine h2{color:var(--txt);font-size:15px;line-height:1.25;font-weight:800;margin:0}
#nk-cuisine button{min-height:44px;min-width:44px;padding:5px 10px;font-size:13px;border-radius:9px;white-space:normal;line-height:1.2}
#nk-cuisine .ck-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}#nk-cuisine .ck-spacer{flex:1}
#nk-cuisine .ck-screen{display:flex;align-items:center;gap:6px;justify-content:space-between;min-height:22px;margin:0 0 5px}
#nk-cuisine #ck-wake{color:var(--mut);font-size:11.5px;line-height:1.3}
#nk-cuisine #ck-wake[data-state=active]{color:#b6e2d3}
#nk-cuisine .ck-portion-row{display:flex;align-items:center;justify-content:space-between;gap:5px}
#nk-cuisine .ck-portion-row h2{min-width:0;overflow-wrap:anywhere}
#nk-cuisine .ck-stepper{display:grid;grid-template-columns:44px minmax(52px,auto) 44px;align-items:center;gap:4px;flex:none;text-align:center}
#nk-cuisine #ck-count{font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums}
#nk-cuisine .ck-note{font-size:11.5px;line-height:1.35;color:var(--mut,#b5b8be);margin:4px 0 0}
#nk-cuisine #ck-change:empty,#nk-cuisine #ck-toast:empty{display:none}
#nk-cuisine .ck-heading{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-bottom:5px}
#nk-cuisine .ck-progress-text{font-variant-numeric:tabular-nums;color:#b6e2d3;font-size:12px;font-weight:750;white-space:nowrap}
#nk-cuisine .ck-progress-track{display:block;width:100%;height:4px;border:0;border-radius:3px;background:var(--card2);margin:5px 0 3px;appearance:none;overflow:hidden}
#nk-cuisine .ck-progress-track::-webkit-progress-bar{background:var(--card2);border-radius:3px}#nk-cuisine .ck-progress-track::-webkit-progress-value{background:#b6e2d3;border-radius:3px}#nk-cuisine .ck-progress-track::-moz-progress-bar{background:#b6e2d3}
#nk-cuisine .ck-ing{display:grid;grid-template-columns:34px minmax(0,1fr) minmax(48px,auto);align-items:center;gap:5px;border-top:1px solid var(--line,#34373b);padding:5px 0;min-height:44px;cursor:pointer;margin:0;line-height:1.25}
#nk-cuisine .ck-ing:first-child{border-top:0}
#nk-cuisine .ck-ing input{width:22px;height:22px;min-height:0;padding:0;margin:0;justify-self:center;accent-color:var(--btn,#1b5eac);font-size:16px}
#nk-cuisine .ck-ing-copy{min-width:0;overflow-wrap:anywhere}
#nk-cuisine .ck-ing-name{display:block;font-size:13px;font-weight:650;line-height:1.3}
#nk-cuisine .ck-ing-note{display:block;color:var(--mut);font-size:11.5px;line-height:1.3;margin-top:2px;overflow-wrap:anywhere}
#nk-cuisine .ck-ing-qty{font-size:13px;line-height:1.25;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#nk-cuisine .ck-ing:has(input:checked) .ck-ing-name{text-decoration:line-through;color:var(--mut)}#nk-cuisine .ck-ing:has(input:checked) .ck-ing-qty{color:#b6e2d3}
#nk-cuisine .ck-step{font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0;font-weight:600}
#nk-cuisine .ck-step-count{font-size:12px;font-variant-numeric:tabular-nums;color:#ffe9a9;font-weight:750;margin:0;white-space:nowrap}
#nk-cuisine .ck-step-nav{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:6px}
#nk-cuisine .ck-follow{border-top:1px solid var(--line);margin:7px 0 0;padding-top:6px;color:var(--mut);font-size:12px;line-height:1.4;overflow-wrap:anywhere}
#nk-cuisine .ck-follow b{display:block;color:var(--acc2);font-size:11.5px;margin-bottom:2px}
#nk-cuisine .ck-follow span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#nk-cuisine .ck-all{margin:5px 0 0;border-top:1px solid var(--line)}
#nk-cuisine .ck-all summary{display:flex;align-items:center;gap:6px;min-height:44px;font-size:12px;font-weight:700;color:var(--acc2);cursor:pointer;list-style:none}
#nk-cuisine .ck-all summary::-webkit-details-marker{display:none}#nk-cuisine .ck-all summary::before{content:'›';font-size:17px}#nk-cuisine .ck-all[open] summary::before{transform:rotate(90deg)}
#nk-cuisine .ck-jump{display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));gap:4px;margin-bottom:5px}
#nk-cuisine .ck-jump button[aria-current=step]{border-color:#ffe9a9;color:#ffe9a9;background:var(--slate)}
#nk-cuisine #ck-suggest:empty,#nk-cuisine #ck-global:empty{display:none}
#nk-cuisine #ck-suggest,#nk-cuisine #ck-global{margin:5px 0}
#nk-cuisine #ck-custom{display:grid;grid-template-columns:minmax(0,1fr) 64px minmax(84px,auto);gap:6px;align-items:center;margin:6px 0}
#nk-cuisine #ck-custom label{font-size:13px}
#nk-cuisine input[type=number]{width:100%;min-width:0;min-height:44px;background:var(--card2,#292d33);color:inherit;border:1px solid var(--line,#34373b);border-radius:8px;padding:5px 6px;font-size:16px;text-align:right}
#nk-cuisine .ck-time{font-size:24px;font-weight:750;font-variant-numeric:tabular-nums}#nk-cuisine .ck-timer{border-top:1px solid var(--line,#34373b);padding:6px 0;font-size:13px}#nk-cuisine .ck-timer[data-state=done]{color:#b6e2d3}
#nk-cuisine .ck-timer .ck-row button{flex:1 1 74px}
#nk-cuisine #ck-toast{font-size:12px;margin:5px 0;color:var(--acc2);line-height:1.35}
#nk-cuisine #ck-finish{width:100%;margin:5px 0 0}
#nk-cuisine .ck-confirm{--ck-accent:#efa854}#nk-cuisine .ck-confirm p{font-size:13px;margin:0 0 6px}
body:has(#nk-cuisine) #nk-nuit,body:has(#nk-cuisine) #nk-gb,body:has(#nk-cuisine) #nk-snd{top:calc(6px + env(safe-area-inset-top))!important;bottom:auto!important;width:44px!important;height:44px!important;z-index:9990!important}
body:has(#nk-cuisine) #nk-nuit{right:calc(104px + env(safe-area-inset-right))!important}
body:has(#nk-cuisine) #nk-gb{right:calc(55px + env(safe-area-inset-right))!important}
body:has(#nk-cuisine) #nk-snd{right:calc(6px + env(safe-area-inset-right))!important}
@media(max-width:1060px){#nk-cuisine .ck-top{padding-right:146px}}
@media(max-width:360px){#nk-cuisine .ck-top strong{display:none}}
@media(min-width:700px){#nk-cuisine .ck-block{padding:10px 13px}#nk-cuisine .ck-ing{grid-template-columns:36px minmax(0,1fr) minmax(70px,auto)}#nk-cuisine .ck-ing-name,#nk-cuisine .ck-ing-qty{font-size:14px}#nk-cuisine .ck-step{font-size:16px}}
</style><div class="ck-wrap"><div class="ck-top" id="ck-top"><button type="button" class="s" id="ck-back">← Recette</button><strong>Mode cuisine</strong></div><h1 id="ck-title"></h1><div class="ck-screen"><span id="ck-wake" role="status">Activation du maintien écran…</span><button class="s" id="ck-retry" type="button" hidden>Réessayer</button></div><section class="ck-block ck-portions"><div class="ck-portion-row"><h2>Portions à préparer</h2><div class="ck-stepper"><button class="s" id="ck-minus" aria-label="Retirer une portion">−</button><strong id="ck-count" aria-live="polite"></strong><button class="s" id="ck-plus" aria-label="Ajouter une portion">+</button></div></div><p class="ck-note">Ajustement temporaire · recette enregistrée inchangée.</p><p id="ck-change" class="ck-note" role="status"></p></section><section class="ck-block ck-list"><div class="ck-heading"><h2>Ingrédients</h2><span id="ck-progress" class="ck-progress-text" role="status"></span></div><progress class="ck-progress-track" id="ck-progress-bar" aria-label="Ingrédients cochés" max="1" value="0"></progress><div id="ck-ingredients"></div></section><section class="ck-block ck-prep" id="ck-preparation"><div class="ck-heading"><h2>Préparation</h2><p id="ck-step-count" class="ck-step-count" aria-live="polite"></p></div><progress class="ck-progress-track" id="ck-step-bar" aria-label="Étapes de préparation" max="1" value="0"></progress><div id="ck-step" class="ck-step" aria-live="polite"></div><div id="ck-suggest" class="ck-row"></div><div class="ck-step-nav"><button class="s" id="ck-prev">← Précédent</button><button class="p" id="ck-next">Suivant →</button></div><div class="ck-follow" id="ck-follow" hidden><b>Étape suivante</b><span id="ck-follow-text"></span></div><details class="ck-all" id="ck-all" hidden><summary>Accéder à une étape</summary><div id="ck-jump" class="ck-jump"></div></details></section><section class="ck-block ck-timer-block"><h2>Minuteurs</h2><div id="ck-global" class="ck-row"></div><form id="ck-custom"><label for="ck-minutes">Minutes</label><input id="ck-minutes" type="number" min="0.1" max="720" step="any" required inputmode="decimal" value="5"><button class="s" type="submit">Démarrer</button></form><p class="ck-note">Jusqu’à 8 minuteurs. En arrière-plan, les alertes peuvent être retardées ; le temps restant est recalculé au retour.</p><div id="ck-timers"></div><p id="ck-toast" role="status"></p></section><button class="p" id="ck-finish">Terminer la cuisine</button><div id="ck-confirm" class="ck-block ck-confirm" hidden><p>Quitter et arrêter les minuteurs ?</p><div class="ck-step-nav"><button class="s" id="ck-cancel">Continuer</button><button class="p" id="ck-leave">Quitter</button></div></div></div>`;
    const el=id=>overlay.querySelector('#ck-'+id);
    doc.body.append(overlay);if(prior){prior.inert=true;prior.setAttribute('aria-hidden','true');}
    el('title').textContent=o.titre;let closed=false,interval,controller;
    function close(back=true){if(closed)return;closed=true;clearInterval(interval);controller.stop();doc.removeEventListener('visibilitychange',visibility);root.removeEventListener('pagehide',hide);root.removeEventListener('pageshow',visibility);overlay.remove();if(prior){prior.inert=false;prior.removeAttribute('aria-hidden');}if(closeCurrent===close)closeCurrent=null;if(back&&o.actif()&&focus?.isConnected)focus.focus({preventScroll:true});}
    closeCurrent=close;
    function valid(){if(closed)return false;if(!o.actif()){close(false);return false;}return true;}
    let demandeur=null;
    function ask(){if(!valid())return;if(s.timers.some(t=>t.state!=='done')){demandeur=doc.activeElement;el('confirm').hidden=false;el('confirm').scrollIntoView({block:'nearest'});el('cancel').focus({preventScroll:true});}else close();}
    function progress(){const n=s.checked.size,total=s.ing.length;el('progress').textContent=n+' / '+total;el('progress-bar').max=Math.max(1,total);el('progress-bar').value=n;el('progress-bar').hidden=!total;}
    function voirSuivant(i){
      const j=nextUnchecked(s,i);if(j<0)return;
      const row=el('ingredients').children[j];if(!row)return;
      const top=Math.max(overlay.getBoundingClientRect().top,el('top').getBoundingClientRect().bottom)+5;
      const reserve=Number.parseFloat(root.getComputedStyle(overlay).getPropertyValue('--ck-timer-reserve'))||0;
      const bottom=overlay.getBoundingClientRect().bottom-8-reserve;
      const delta=scrollDelta(row.getBoundingClientRect(),top,bottom);
      // Aucune mise au point, aucun saut si la prochaine ligne est visible.
      if(delta)overlay.scrollBy({top:delta,behavior:root.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
    function ingredients(){el('count').textContent=s.po+' portion'+(s.po>1?'s':'');el('minus').disabled=s.po===1;el('plus').disabled=s.po===12;const dest=el('ingredients');dest.replaceChildren();if(!s.ing.length)dest.textContent='Ingrédients non disponibles.';
      s.ing.forEach((r,i)=>{
        const a=ingredient(r,s.po),label=doc.createElement('label');label.className='ck-ing';
        const inp=doc.createElement('input');inp.type='checkbox';inp.checked=s.checked.has(i);
        const copy=doc.createElement('span');copy.className='ck-ing-copy';
        const name=doc.createElement('span');name.className='ck-ing-name';name.textContent=a.name;copy.append(name);
        if(a.note){const note=doc.createElement('span');note.className='ck-ing-note';note.textContent=a.note;copy.append(note);}
        const qty=doc.createElement('strong');qty.className='ck-ing-qty';qty.textContent=a.quantity;
        inp.onchange=()=>{if(valid()){if(inp.checked){s.checked.add(i);progress();voirSuivant(i);}else{s.checked.delete(i);progress();}}};
        label.append(inp,copy,qty);dest.append(label);
      });progress();
    }
    function adjust(p){if(valid()){const avait=s.checked.size>0;if(change(s,p)){ingredients();el('change').textContent=avait?'Coches réinitialisées · quantités ajustées.':'';}}}
    function suggest(dest,label,seconds){if(!Number.isInteger(seconds)||seconds<1||seconds>43200)return;const b=doc.createElement('button');b.type='button';b.className='s';b.textContent=label+' · '+clock(seconds*1000);b.onclick=()=>start(label,seconds);dest.append(b);}
    function aller(i){if(valid()&&navigate(s,i))step();}
    function step(){
      const n=s.steps.length,i=s.step;el('step-count').textContent=n?'Étape '+(i+1)+' / '+n:'Aucune étape';el('step').textContent=s.steps[i]||'Aucune instruction enregistrée.';
      el('step-bar').max=Math.max(1,n);el('step-bar').value=n?i+1:0;el('step-bar').hidden=!n;
      el('prev').disabled=i===0;el('next').disabled=!n||i===n-1;
      el('suggest').replaceChildren();durations(s.steps[i]).forEach(t=>suggest(el('suggest'),'Étape '+(i+1),t));
      el('follow').hidden=i+1>=n;el('follow-text').textContent=s.steps[i+1]||'';
      el('all').hidden=n<2;
      if(n>1){
        const dest=el('jump');if(!dest.children.length)s.steps.forEach((_,j)=>{const b=doc.createElement('button');b.type='button';b.className='s';b.textContent=j+1;b.setAttribute('aria-label','Étape '+(j+1));b.onclick=()=>aller(j);dest.append(b);});
        [...dest.children].forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
      }
    }
    function start(label,seconds){if(!valid())return;if(!add(s,label,seconds)){el('toast').textContent='Limite de 8 minuteurs ou durée incorrecte.';return;}el('toast').textContent='Minuteur démarré.';renderTimers();}
    function renderTimers(){const dest=el('timers');dest.replaceChildren();s.timers.forEach(t=>{const row=doc.createElement('div');row.className='ck-timer';row.dataset.state=t.state;const name=doc.createElement('div');name.textContent=t.label;const time=doc.createElement('div');time.className='ck-time';time.dataset.timer=t.id;time.textContent=clock(remaining(t));const state=doc.createElement('div');state.textContent=t.state==='done'?'Terminé':t.state==='paused'?'En pause':'En cours';const controls=doc.createElement('div');controls.className='ck-row';function b(label,fn){const x=doc.createElement('button');x.type='button';x.className='s';x.textContent=label;x.onclick=()=>{if(valid()){fn();renderTimers();}};controls.append(x);}if(t.state==='running')b('Pause',()=>pause(t));else if(t.state==='paused')b('Reprendre',()=>resume(t));b('Réinitialiser',()=>reset(t));b('Retirer',()=>{s.timers=s.timers.filter(x=>x!==t);});row.append(name,time,state,controls);dest.append(row);});}
    function update(){if(!valid())return;const done=tick(s);if(done.length){el('toast').textContent=done.map(t=>t.label+' : terminé').join(' ; ');if(!doc.hidden)try{root.navigator.vibrate?.([150,100,150]);}catch(_){}renderTimers();}else s.timers.forEach(t=>{const x=overlay.querySelector('[data-timer="'+t.id+'"]');if(x)x.textContent=clock(remaining(t));});}
    controller=wake(root.navigator,()=>!doc.hidden,(message,state)=>{if(!closed){el('wake').textContent=message;el('wake').dataset.state=state;el('retry').hidden=state!=='retry';}});
    function visibility(){if(valid()){controller.sync();update();}}
    function hide(){close(false);}
    doc.addEventListener('visibilitychange',visibility);root.addEventListener('pagehide',hide);root.addEventListener('pageshow',visibility);
    el('minus').onclick=()=>adjust(s.po-1);el('plus').onclick=()=>adjust(s.po+1);
    el('prev').onclick=()=>aller(s.step-1);el('next').onclick=()=>aller(s.step+1);
    el('back').onclick=el('finish').onclick=ask;el('cancel').onclick=()=>{el('confirm').hidden=true;(demandeur?.isConnected?demandeur:el('finish')).focus();};el('leave').onclick=()=>close();el('retry').onclick=()=>controller.retry();
    el('custom').onsubmit=e=>{e.preventDefault();const n=Math.round(num(el('minutes').value)*60);start('Minuteur personnalisé',n);};
    suggest(el('global'),'Préparation',Math.round(num(o.fiche.tp)*60));suggest(el('global'),'Cuisson',Math.round(num(o.fiche.tc)*60));
    overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();ask();}else if(e.key==='Tab'){const a=[...overlay.querySelectorAll('button:not(:disabled),input:not(:disabled),summary')].filter(x=>x.getClientRects().length);if(a.length&&((e.shiftKey&&doc.activeElement===a[0])||(!e.shiftKey&&doc.activeElement===a[a.length-1]))){e.preventDefault();a[e.shiftKey?a.length-1:0].focus();}}});
    ingredients();step();renderTimers();el('back').focus();controller.start();interval=root.setInterval(update,250);
  }
  root.NK_CUISINE={ouvrir,fermer(){if(closeCurrent)closeCurrent(false);}};
})(typeof window!=='undefined'?window:globalThis);
