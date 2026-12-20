/* Mode cuisine : état éphémère, sans écriture sur le compte. */
(function(root){
  'use strict';
  const MAX_TIMERS=5;
  const num=v=>v==null||String(v).trim()===''?null:Number(String(v).replace(',','.'));
  const portions=v=>Number.isInteger(+v)&&+v>=1&&+v<=12?+v:null;
  const clean=s=>String(s||'').trim().replace(/^\s*\d+[.)]\s*/, '');
  function steps(f){
    const raw=Array.isArray(f.et)&&f.et.some(x=>clean(x))?f.et:String(f.prep||'').replace(/^👨‍🍳\s*Préparation\s*:\s*/i,'').split(/\n+/);
    return raw.map(clean).filter(x=>x&&!/^source\s*:/i.test(x)&&!/^https?:\/\//i.test(x));
  }
  function session(f){return {po:portions(f.po)||1,ing:(f.ing||[]).map(x=>({...x})),steps:steps(f),checked:new Set(),step:0,timers:[],next:1,selected:null};}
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
  function add(s,label,seconds,now=Date.now()){
    if(s.timers.length>=MAX_TIMERS||!Number.isInteger(seconds)||seconds<1||seconds>43200)return null;
    const slot=Array.from({length:MAX_TIMERS},(_,i)=>i+1).find(i=>!s.timers.some(t=>t.slot===i));
    if(!slot)return null;
    const t={id:s.next++,slot,label,total:seconds*1000,left:seconds*1000,end:now+seconds*1000,state:'running',cueMask:0,runStart:now};
    s.timers.push(t);s.timers.sort((a,b)=>a.slot-b.slot);s.selected=t.id;return t;
  }
  function urgentTimer(s,now=Date.now()){
    return s.timers.filter(t=>t.state==='running'&&remaining(t,now)>0).sort((a,b)=>a.end-b.end||a.slot-b.slot)[0]||null;
  }
  function selectedTimer(s){return s.timers.find(t=>t.id===s.selected)||null;}
  function selectTimer(s,id){if(!s.timers.some(t=>t.id===id))return false;s.selected=id;return true;}
  function removeTimer(s,id,now=Date.now()){
    const i=s.timers.findIndex(t=>t.id===id);if(i<0)return false;s.timers.splice(i,1);
    if(s.selected===id)s.selected=(urgentTimer(s,now)||s.timers[0])?.id??null;return true;
  }
  function customSeconds(minutes,seconds){
    const m=num(minutes),sec=num(seconds);if(!Number.isInteger(m)||!Number.isInteger(sec)||m<0||m>720||sec<0||sec>59)return null;
    const n=m*60+sec;return n>=1&&n<=43200?n:null;
  }
  function remaining(t,now=Date.now()){return Math.max(0,t.state==='running'?t.end-now:t.left);}
  function tick(s,now=Date.now()){const done=[];s.timers.forEach(t=>{if(t.state==='running'&&remaining(t,now)===0){t.state='done';t.left=0;done.push(t);}});return done;}
  function pause(t,now=Date.now()){if(t.state!=='running')return;t.left=remaining(t,now);t.state=t.left?'paused':'done';}
  function resume(t,now=Date.now()){if(t.state==='paused'){t.end=now+t.left;t.runStart=now;t.state='running';}}
  function reset(t){t.left=t.total;t.end=0;t.state='paused';t.cueMask=0;t.runStart=null;}
  // Consommer chaque échéance une seule fois, même silencieuse. Aucun rattrapage sonore.
  const CUE_LAG=650;
  function collectCues(s,now,foreground=true,silentId=null){
    const events=[];
    for(const t of s.timers){
      if(t.state!=='running')continue;
      for(const n of [3,2,1,0]){
        const bit=1<<n,due=t.end-n*1000;
        if((t.cueMask&bit)||due>now)continue;
        t.cueMask|=bit;
        if(foreground&&t.id!==silentId&&due>=t.runStart&&now-due<=CUE_LAG)events.push({id:t.id,n,due});
      }
    }
    return events;
  }
  function finalSecond(t,now){const n=Math.ceil(remaining(t,now)/1000);return t.state==='running'&&n>=1&&n<=3?n:0;}
  // Signature Training : 840 Hz (180 ms), puis 1120 Hz (500 ms).
  // Le contexte dédié permet d'annuler sans perturber Training ou les autres sons.
  function timerSound(Audio,allowed,visible,notify){
    let ctx=null,closed=false,active=null,lastAt=-Infinity,lastKind='',generation=0;
    function cancel(id){
      if(!active)return;
      if(id!==undefined){active.ids.delete(id);if(active.ids.size)return;}
      const a=active;active=null;a.osc.onended=null;
      try{a.osc.stop();}catch(_){}try{a.osc.disconnect();a.gain.disconnect();}catch(_){}
    }
    function state(){return !allowed()?'muted':!Audio?'unsupported':ctx?.state==='running'?'ready':ctx?.state==='closed'?'blocked':'locked';}
    function report(){if(!closed)notify(state());}
    function changed(){if(ctx?.state!=='running')cancel();report();}
    async function unlock(){
      if(closed||!allowed()||!visible())return false;
      try{
        if(!ctx||ctx.state==='closed'){ctx=new Audio();ctx.addEventListener?.('statechange',changed);}
        if(ctx.state!=='running')await ctx.resume();
      }catch(_){}
      report();return !closed&&allowed()&&visible()&&ctx?.state==='running';
    }
    function play(events,now){
      if(closed||!allowed()||!visible()||ctx?.state!=='running'||!events.length)return false;
      const finish=events.some(e=>e.n===0),kind=finish?'finish':'count';
      const ids=new Set(events.filter(e=>finish?e.n===0:e.n!==0).map(e=>e.id));
      // Une fin est prioritaire sur un bip ; agréger les événements proches.
      if(now-lastAt<(lastKind==='finish'?550:240)&&!(finish&&lastKind==='count')){
        if(active&&lastKind===kind)ids.forEach(id=>active.ids.add(id));return false;
      }
      cancel();
      try{
        const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+.005,d=finish?.5:.18,a={osc,gain,ids};
        osc.type='sine';osc.frequency.setValueAtTime(finish?1120:840,t);
        gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(finish?.28:.24,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+d);
        osc.connect(gain);gain.connect(ctx.destination);active=a;
        osc.onended=()=>{try{osc.disconnect();gain.disconnect();}catch(_){}if(active===a)active=null;};
        osc.start(t);osc.stop(t+d+.02);lastAt=now;lastKind=kind;return true;
      }catch(_){cancel();return false;}
    }
    // Le test ne crée pas de minuteur et ne doit pas survivre à la fermeture.
    async function test(now){const g=++generation;if(!await unlock()||closed||g!==generation||Date.now()-now>1000)return false;return play([{id:-1,n:0}],Date.now());}
    return {unlock,play,cancel,report,state,test,invalidate(){generation++;cancel();},close(){closed=true;generation++;cancel();if(ctx){ctx.removeEventListener?.('statechange',changed);try{Promise.resolve(ctx.close()).catch(()=>{});}catch(_){}ctx=null;}}};
  }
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
  const core={MAX_TIMERS,session,steps,change,quantity,unit,ingredient,nextUnchecked,navigate,scrollDelta,durations,add,remaining,tick,pause,resume,reset,clock,wake,urgentTimer,selectedTimer,selectTimer,removeTimer,customSeconds,collectCues,finalSecond,timerSound};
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
#nk-cuisine #ck-change:empty,#nk-cuisine #ck-error:empty{display:none}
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
#nk-cuisine #ck-custom{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) minmax(94px,auto);gap:6px;align-items:end;margin:6px 0 0}
#nk-cuisine #ck-custom label{display:block;font-size:12px;color:var(--mut);margin:0 0 3px}
#nk-cuisine input[type=number]{width:100%;min-width:0;min-height:44px;background:var(--card2,#292d33);color:inherit;border:1px solid var(--line,#34373b);border-radius:8px;padding:5px 6px;font-size:16px;text-align:right}
#nk-cuisine #ck-error,#nk-cuisine #ck-limit{font-size:12px;color:#ffe9a9;margin:6px 0 0;line-height:1.35}
#nk-cuisine .ck-timer-count{color:var(--acc2,#90aed6);font-size:12px;font-variant-numeric:tabular-nums;font-weight:750}
#nk-cuisine .ck-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#nk-cuisine #ck-dock{position:fixed;left:0;right:0;bottom:0;z-index:5;max-height:52vh;max-height:52dvh;overflow-y:auto;overscroll-behavior:contain;background:var(--card,#202225);border-top:1px solid #509bff;box-shadow:0 -4px 16px #0005;padding:7px max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));box-sizing:border-box}
#nk-cuisine .ck-dock-inner{max-width:760px;margin:auto;min-width:0}
#nk-cuisine #ck-timers{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:0 0 7px}
#nk-cuisine .ck-slot{min-width:0;min-height:52px;padding:4px 2px;display:grid;justify-items:center;align-content:center;gap:2px;overflow:hidden;font-variant-numeric:tabular-nums;background:var(--card2,#292d33);color:var(--txt,#e4e5e7);border:1px solid var(--line,#34373b);border-radius:8px}
#nk-cuisine .ck-slot[aria-pressed=true]{background:#193b60;border-color:#509bff;color:#fff}
#nk-cuisine .ck-slot[data-urgent=true]{border-top:3px solid #ffe9a9;padding-top:2px}
#nk-cuisine .ck-slot[data-state=done]{color:#b6e2d3;border-color:#639c8a}
#nk-cuisine .ck-slot[data-state=paused]{color:#ffe9a9}
#nk-cuisine .ck-slot[aria-pressed=true]{box-shadow:inset 0 0 0 1px #509bff}
#nk-cuisine .ck-slot[data-final=true]{background:#4b3316;border-color:#ffc86d;color:#fff4d8}
#nk-cuisine .ck-slot[data-final=true] .ck-slot-state{color:#ffe9a9}
#nk-cuisine .ck-dock-detail[data-final=true] #ck-time{color:#ffe9a9}
#nk-cuisine .ck-sound{display:flex;align-items:center;justify-content:space-between;gap:6px;border-top:1px solid var(--line,#34373b);margin:7px 0 0;padding-top:5px}
#nk-cuisine .ck-sound span{font-size:12px;color:var(--txt,#e4e5e7);min-width:0}
#nk-cuisine .ck-sound button{font-size:12px;padding:4px 8px;white-space:nowrap;color:var(--txt,#e4e5e7)}
#nk-cuisine .ck-slot:disabled{opacity:.55}
#nk-cuisine .ck-slot .ck-slot-name{font-size:10px;font-weight:700;white-space:nowrap;line-height:1.1}
#nk-cuisine .ck-slot .ck-slot-time{font-size:13px;font-weight:850;white-space:nowrap;line-height:1.1}
#nk-cuisine .ck-slot .ck-slot-state{font-size:10px;line-height:1.1;white-space:nowrap}
#nk-cuisine .ck-slot[data-urgent=true] .ck-slot-state{color:#ffe9a9}
#nk-cuisine .ck-dock-detail{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:3px 8px;min-width:0}
#nk-cuisine .ck-dock-label{min-width:0;overflow-wrap:anywhere;line-height:1.2}
#nk-cuisine #ck-timer-label{display:block;font-size:12px;font-weight:750}
#nk-cuisine #ck-timer-state{display:block;font-size:11px;color:var(--mut);margin-top:3px}
#nk-cuisine #ck-time{font-size:clamp(25px,7vw,34px);font-weight:850;line-height:1;font-variant-numeric:tabular-nums;white-space:nowrap}
#nk-cuisine .ck-dock-detail[data-state=done] #ck-time,#nk-cuisine .ck-dock-detail[data-state=done] #ck-timer-state{color:#b6e2d3}
#nk-cuisine .ck-dock-detail[data-state=paused] #ck-time{color:#ffe9a9}
#nk-cuisine .ck-timer-actions{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
#nk-cuisine .ck-timer-actions button{padding:4px;font-size:12px;min-width:0}
#nk-cuisine #ck-toggle{background:#1b5eac;border-color:#509bff;color:#fff}
@media(min-width:700px){#nk-cuisine .ck-dock-detail{grid-template-columns:minmax(0,1fr) auto minmax(280px,auto)}#nk-cuisine .ck-timer-actions{grid-column:auto}#nk-cuisine .ck-slot .ck-slot-name,#nk-cuisine .ck-slot .ck-slot-state{font-size:11px}#nk-cuisine .ck-slot .ck-slot-time{font-size:14px}}
@media(max-height:430px) and (min-width:500px){#nk-cuisine .ck-dock-detail{grid-template-columns:minmax(0,1fr) auto minmax(230px,auto)}#nk-cuisine .ck-timer-actions{grid-column:auto}}
body:has(#nk-cuisine) #chrono{visibility:hidden!important;pointer-events:none!important}
#nk-cuisine #ck-finish{width:100%;margin:5px 0 0}
#nk-cuisine .ck-confirm{--ck-accent:#efa854}#nk-cuisine .ck-confirm p{font-size:13px;margin:0 0 6px}
body:has(#nk-cuisine) #nk-nuit,body:has(#nk-cuisine) #nk-gb,body:has(#nk-cuisine) #nk-snd{top:calc(6px + env(safe-area-inset-top))!important;bottom:auto!important;width:44px!important;height:44px!important;z-index:9990!important}
body:has(#nk-cuisine) #nk-nuit{right:calc(104px + env(safe-area-inset-right))!important}
body:has(#nk-cuisine) #nk-gb{right:calc(55px + env(safe-area-inset-right))!important}
body:has(#nk-cuisine) #nk-snd{right:calc(6px + env(safe-area-inset-right))!important}
@media(max-width:1060px){#nk-cuisine .ck-top{padding-right:146px}}
@media(max-width:360px){#nk-cuisine .ck-top strong{display:none}}
@media(min-width:700px){#nk-cuisine .ck-block{padding:10px 13px}#nk-cuisine .ck-ing{grid-template-columns:36px minmax(0,1fr) minmax(70px,auto)}#nk-cuisine .ck-ing-name,#nk-cuisine .ck-ing-qty{font-size:14px}#nk-cuisine .ck-step{font-size:16px}}
</style><div class="ck-wrap"><div class="ck-top" id="ck-top"><button type="button" class="s" id="ck-back">← Recette</button><strong>Mode cuisine</strong></div><h1 id="ck-title"></h1><div class="ck-screen"><span id="ck-wake" role="status">Activation du maintien écran…</span><button class="s" id="ck-retry" type="button" hidden>Réessayer</button></div><section class="ck-block ck-portions"><div class="ck-portion-row"><h2>Portions à préparer</h2><div class="ck-stepper"><button class="s" id="ck-minus" aria-label="Retirer une portion">−</button><strong id="ck-count" aria-live="polite"></strong><button class="s" id="ck-plus" aria-label="Ajouter une portion">+</button></div></div><p class="ck-note">Ajustement temporaire · recette enregistrée inchangée.</p><p id="ck-change" class="ck-note" role="status"></p></section><section class="ck-block ck-list"><div class="ck-heading"><h2>Ingrédients</h2><span id="ck-progress" class="ck-progress-text" role="status"></span></div><progress class="ck-progress-track" id="ck-progress-bar" aria-label="Ingrédients cochés" max="1" value="0"></progress><div id="ck-ingredients"></div></section><section class="ck-block ck-prep" id="ck-preparation"><div class="ck-heading"><h2>Préparation</h2><p id="ck-step-count" class="ck-step-count" aria-live="polite"></p></div><progress class="ck-progress-track" id="ck-step-bar" aria-label="Étapes de préparation" max="1" value="0"></progress><div id="ck-step" class="ck-step" aria-live="polite"></div><div id="ck-suggest" class="ck-row"></div><div class="ck-step-nav"><button class="s" id="ck-prev">← Précédent</button><button class="p" id="ck-next">Suivant →</button></div><div class="ck-follow" id="ck-follow" hidden><b>Étape suivante</b><span id="ck-follow-text"></span></div><details class="ck-all" id="ck-all" hidden><summary>Accéder à une étape</summary><div id="ck-jump" class="ck-jump"></div></details></section><section class="ck-block ck-timer-block"><div class="ck-heading"><h2>Minuteurs</h2><span class="ck-timer-count" id="ck-timer-count">0 / 5</span></div><div id="ck-global" class="ck-row"></div><form id="ck-custom"><div><label for="ck-minutes">Minutes</label><input id="ck-minutes" type="number" min="0" max="720" step="1" required inputmode="numeric" value="5"></div><div><label for="ck-seconds">Secondes</label><input id="ck-seconds" type="number" min="0" max="59" step="1" required inputmode="numeric" value="0"></div><button class="s" id="ck-start" type="submit">Démarrer</button></form><p id="ck-limit" role="status" hidden>Retire un minuteur pour en ajouter un.</p><p id="ck-error" role="status"></p><div class="ck-sound"><span id="ck-sound-status" role="status">Son des minuteurs</span><button type="button" class="s" id="ck-sound-test">Tester le son</button></div></section><button class="p" id="ck-finish">Terminer la cuisine</button><div id="ck-confirm" class="ck-block ck-confirm" hidden><p>Quitter et arrêter les minuteurs ?</p><div class="ck-step-nav"><button class="s" id="ck-cancel">Continuer</button><button class="p" id="ck-leave">Quitter</button></div></div></div><aside id="ck-dock" aria-label="Minuteurs de cuisine" hidden><div class="ck-dock-inner"><div id="ck-timers" role="group" aria-label="Sélectionner un minuteur"></div><div class="ck-dock-detail" id="ck-detail"><div class="ck-dock-label"><strong id="ck-timer-label"></strong><span id="ck-timer-state"></span></div><strong id="ck-time" aria-label="Temps restant"></strong><div class="ck-timer-actions"><button type="button" class="s" id="ck-toggle">Pause</button><button type="button" class="s" id="ck-reset">Réinitialiser</button><button type="button" class="s" id="ck-remove">Retirer</button></div></div><span class="ck-sr" id="ck-done" role="status"></span></div></aside>`;
    const el=id=>overlay.querySelector('#ck-'+id);
    doc.body.append(overlay);if(prior){prior.inert=true;prior.setAttribute('aria-hidden','true');}
    el('title').textContent=o.titre;let closed=false,interval,controller,observer;
    const allowed=()=>root.NK_SON?.estActif?.()!==false;
    const sound=timerSound(root.AudioContext||root.webkitAudioContext,allowed,()=>!doc.hidden,state=>{
      const labels={muted:'Son général coupé',unsupported:'Son non pris en charge',ready:'Son des minuteurs actif',locked:'Son des minuteurs',blocked:'Son indisponible'};
      const txt=labels[state];if(el('sound-status').textContent!==txt)el('sound-status').textContent=txt;
      el('sound-test').disabled=state==='muted'||state==='unsupported';
    });
    function soundPreference(){if(!allowed())sound.invalidate();else if(!doc.hidden)sound.unlock();sound.report();}
    root.addEventListener('nk-son-change',soundPreference);
    el('sound-test').onclick=async()=>{if(!valid())return;const ok=await sound.test(Date.now());if(valid()&&!ok&&allowed()&&sound.state()!=='ready')el('sound-status').textContent='Réessaie le son';};
    sound.report();
    function close(back=true){if(closed)return;closed=true;sound.close();root.removeEventListener('nk-son-change',soundPreference);clearInterval(interval);observer?.disconnect();root.removeEventListener('resize',measureDock);root.visualViewport?.removeEventListener('resize',measureDock);controller.stop();doc.removeEventListener('visibilitychange',visibility);root.removeEventListener('pagehide',hide);root.removeEventListener('pageshow',visibility);overlay.remove();if(prior){prior.inert=false;prior.removeAttribute('aria-hidden');}if(closeCurrent===close)closeCurrent=null;if(back&&o.actif()&&focus?.isConnected)focus.focus({preventScroll:true});}
    closeCurrent=close;
    function valid(){if(closed)return false;if(!o.actif()){close(false);return false;}return true;}
    let demandeur=null;
    function ask(){if(!valid())return;if(s.timers.some(t=>t.state!=='done')){demandeur=doc.activeElement;el('confirm').hidden=false;el('confirm').scrollIntoView({block:'nearest'});reveal(el('confirm'));el('cancel').focus({preventScroll:true});}else close();}
    function progress(){const n=s.checked.size,total=s.ing.length;el('progress').textContent=n+' / '+total;el('progress-bar').max=Math.max(1,total);el('progress-bar').value=n;el('progress-bar').hidden=!total;}
    function measureDock(){if(closed)return;const h=el('dock').hidden?0:Math.ceil(el('dock').getBoundingClientRect().height);overlay.style.setProperty('--ck-timer-reserve',h+'px');}
    function reveal(row,behavior='auto'){
      if(!row||el('dock').contains(row))return;
      const top=Math.max(overlay.getBoundingClientRect().top,el('top').getBoundingClientRect().bottom)+5;
      const bottom=el('dock').hidden?overlay.getBoundingClientRect().bottom-8:el('dock').getBoundingClientRect().top-8;
      if(bottom<=top)return;const delta=scrollDelta(row.getBoundingClientRect(),top,bottom);
      if(delta)overlay.scrollBy({top:delta,behavior});
    }
    function voirSuivant(i){
      const j=nextUnchecked(s,i);if(j<0)return;
      const row=el('ingredients').children[j];if(!row)return;
      // Aucune mise au point, aucun saut si la prochaine ligne est visible.
      reveal(row,root.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth');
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
    function suggest(dest,label,seconds){if(!Number.isInteger(seconds)||seconds<1||seconds>43200)return;const b=doc.createElement('button');b.type='button';b.className='s';b.textContent=label+' · '+clock(seconds*1000);b.dataset.createTimer='';b.disabled=s.timers.length>=MAX_TIMERS;if(b.disabled)b.title='Retire un minuteur pour en ajouter un.';b.onclick=()=>start(label,seconds,b);dest.append(b);}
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
    const stateText=t=>t.state==='done'?'Terminé':t.state==='paused'?'En pause':'En cours';
    function creationState(){
      const full=s.timers.length>=MAX_TIMERS,count=s.timers.length+' / '+MAX_TIMERS;if(el('timer-count').textContent!==count)el('timer-count').textContent=count;el('limit').hidden=!full;
      overlay.querySelectorAll('[data-create-timer],#ck-start').forEach(b=>{b.disabled=full;if(full)b.title='Retire un minuteur pour en ajouter un.';else b.removeAttribute('title');});
    }
    function start(label,seconds,source){
      if(!valid())return;const unlocking=sound.unlock();const t=add(s,label,seconds);
      if(!t){el('error').textContent=s.timers.length>=MAX_TIMERS?'Retire un minuteur pour en ajouter un.':'Choisis une durée de 1 seconde à 12 heures.';return;}
      el('error').textContent='';renderTimers();unlocking.then(()=>{if(valid())update();});if(source)reveal(source);
    }
    const slots=[];
    for(let i=1;i<=MAX_TIMERS;i++){
      const b=doc.createElement('button');b.type='button';b.className='ck-slot';b.dataset.slot=i;b.setAttribute('aria-pressed','false');
      const name=doc.createElement('span');name.className='ck-slot-name';name.textContent='Min. '+i;
      const time=doc.createElement('span');time.className='ck-slot-time';
      const state=doc.createElement('span');state.className='ck-slot-state';
      b.append(name,time,state);b.onclick=()=>{if(!valid())return;const t=s.timers.find(t=>t.slot===i);if(t&&selectTimer(s,t.id))renderTimers();};
      el('timers').append(b);slots.push({b,time,state});
    }
    function renderTimers(now=Date.now(),structural=true){
      const selected=selectedTimer(s),urgent=urgentTimer(s,now);
      if(el('dock').hidden!==!s.timers.length)el('dock').hidden=!s.timers.length;
      slots.forEach(({b,time,state},i)=>{
        const t=s.timers.find(t=>t.slot===i+1),isUrgent=!!t&&urgent===t;
        if(b.disabled!==!t)b.disabled=!t;const timerState=t?.state||'empty',urgentState=String(isUrgent),pressed=String(!!t&&selected===t);
        if(b.dataset.state!==timerState)b.dataset.state=timerState;if(b.dataset.urgent!==urgentState)b.dataset.urgent=urgentState;if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
        const final=t?finalSecond(t,now):0;if(b.dataset.final!==String(!!final))b.dataset.final=String(!!final);
        const remain=t?clock(remaining(t,now)):'—',status=t?(t.state==='done'?'Terminé':t.state==='paused'?'Pause':final?final+' s':isUrgent?'Urgent':'Actif'):'Libre';
        if(time.textContent!==remain)time.textContent=remain;if(state.textContent!==status)state.textContent=status;
        const aria='Minuteur '+(i+1)+(t?', '+t.label+', '+remain+', '+stateText(t)+(isUrgent?', échéance la plus proche':''):', libre');
        if(b.getAttribute('aria-label')!==aria)b.setAttribute('aria-label',aria);
      });
      if(selected){
        el('detail').dataset.state=selected.state;el('detail').dataset.final=String(!!finalSecond(selected,now));
        const label='Minuteur '+selected.slot+' · '+selected.label, state=stateText(selected)+(urgent===selected?' · Le plus urgent':'');
        if(el('timer-label').textContent!==label)el('timer-label').textContent=label;if(el('timer-state').textContent!==state)el('timer-state').textContent=state;
        const remain=clock(remaining(selected,now));if(el('time').textContent!==remain)el('time').textContent=remain;
        const toggle=selected.state==='running'?'Pause':selected.state==='paused'?'Reprendre':'Relancer';if(el('toggle').textContent!==toggle)el('toggle').textContent=toggle;
      }
      if(structural){creationState();measureDock();}
    }
    function control(action){
      if(!valid())return;const t=selectedTimer(s);if(!t)return;
      const now=Date.now(),was=t.state;
      sound.cancel(t.id);update(true,t.id,now);
      if(action==='toggle'){if(was==='running'){if(t.state==='running')pause(t,now);}else if(t.state==='paused'){sound.unlock();resume(t,now);}else{sound.unlock();reset(t);resume(t,now);}}
      else if(action==='reset')reset(t);
      else if(action==='remove')removeTimer(s,t.id,now);
      renderTimers(now);update();if(action==='remove'){el('error').textContent='';if(!s.timers.length){const target=el('global').querySelector('button')||el('start');target.focus({preventScroll:true});reveal(target);}}
    }
    el('toggle').onclick=()=>control('toggle');el('reset').onclick=()=>control('reset');el('remove').onclick=()=>control('remove');
    let lastVibration=-Infinity;
    function update(foreground=true,silentId=null,now=Date.now()){
      if(!valid())return;
      const visible=foreground&&!doc.hidden,events=collectCues(s,now,visible,silentId),done=tick(s,now);
      sound.play(events,now);
      if(done.length){
        el('done').textContent=done.map(t=>'Minuteur '+t.slot+' '+t.label+' terminé').join(' ; ');
        if(visible&&events.some(e=>e.n===0)&&now-lastVibration>=550){lastVibration=now;try{root.navigator.vibrate?.([150,100,150]);}catch(_){}}
      }
      if(s.timers.length)renderTimers(now,false);
    }
    if(root.ResizeObserver){observer=new root.ResizeObserver(measureDock);observer.observe(el('dock'));}
    root.addEventListener('resize',measureDock);root.visualViewport?.addEventListener('resize',measureDock);
    controller=wake(root.navigator,()=>!doc.hidden,(message,state)=>{if(!closed){el('wake').textContent=message;el('wake').dataset.state=state;el('retry').hidden=state!=='retry';}});
    function visibility(){if(valid()){sound.invalidate();controller.sync();update(false);sound.report();}}
    function hide(e){if(e.persisted){sound.invalidate();update(false);controller.sync();}else close(false);}
    doc.addEventListener('visibilitychange',visibility);root.addEventListener('pagehide',hide);root.addEventListener('pageshow',visibility);
    el('minus').onclick=()=>adjust(s.po-1);el('plus').onclick=()=>adjust(s.po+1);
    el('prev').onclick=()=>aller(s.step-1);el('next').onclick=()=>aller(s.step+1);
    el('back').onclick=el('finish').onclick=ask;el('cancel').onclick=()=>{el('confirm').hidden=true;(demandeur?.isConnected?demandeur:el('finish')).focus();};el('leave').onclick=()=>close();el('retry').onclick=()=>controller.retry();
    el('custom').onsubmit=e=>{e.preventDefault();start('Personnalisé',customSeconds(el('minutes').value,el('seconds').value),el('start'));};
    suggest(el('global'),'Préparation',Math.round(num(o.fiche.tp)*60));suggest(el('global'),'Cuisson',Math.round(num(o.fiche.tc)*60));
    overlay.addEventListener('pointerdown',e=>{if(e.isTrusted&&allowed())sound.unlock();},{passive:true});
    overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();ask();}else if(e.key==='Tab'){const a=[...overlay.querySelectorAll('button:not(:disabled),input:not(:disabled),summary')].filter(x=>x.getClientRects().length);if(a.length&&((e.shiftKey&&doc.activeElement===a[0])||(!e.shiftKey&&doc.activeElement===a[a.length-1]))){e.preventDefault();a[e.shiftKey?a.length-1:0].focus();}root.requestAnimationFrame(()=>{if(valid()&&!el('top').contains(doc.activeElement))reveal(doc.activeElement);});}});
    ingredients();step();renderTimers();el('back').focus();controller.start();interval=root.setInterval(()=>update(),200);
  }
  root.NK_CUISINE={ouvrir,fermer(){if(closeCurrent)closeCurrent(false);}};
})(typeof window!=='undefined'?window:globalThis);
