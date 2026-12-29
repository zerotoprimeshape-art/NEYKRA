(function(w,localStorage){
'use strict'
const {cat}=w.NK_TRAINING_DATA, day=86400000
const owner=()=>{try{const id=JSON.parse(localStorage.getItem('nk_token'))||'';return w.NK_PRIVATE&&!w.NK_PRIVATE.same(id)?'':id}catch{return ''}}
const key=()=> 'nk_training_v4:'+owner()
const norm=x=>String(x||'').trim().normalize('NFC').toLowerCase()
function read(){
 const raw=localStorage.getItem(key())
 return raw?JSON.parse(raw):{debut:0,plan:[],seances:[],actions:[],seen:-1,week:{}}
}
let api,queue=Promise.resolve(),online=false
function calculate(d){return NEYKRA.calculer(cat,{...d,debut:d.debut||Date.now()-1,maintenant:Date.now()+1})}
let snapshotCache;
function snapshot(){if(!owner())return {xp:0,annuel:false,acquis:0,total:cat.length};const raw=localStorage.getItem(key()),stamp=new Date().toISOString().slice(0,10);if(snapshotCache?.key===key()&&snapshotCache.raw===raw&&snapshotCache.stamp===stamp)return snapshotCache.value;const r=calculate(read()),value={xp:r.xp,annuel:r.bilans.some(b=>b.ok),acquis:new Set(r.journal.flatMap(x=>x.succes)).size,total:cat.length};snapshotCache={key:key(),raw,stamp,value};return value}
function baseScore(){return w.NK_SUCCES?.pointsSucces?.()||0}
function refresh(){w.NK_SUCCES?.rafraichirRang?.()}
function merge(d,b){
 if(!b)return d
 if(!d.debut)return {...b,seen:d.seen}
 const combine=(a,c,k)=>Array.from(new Map([...a,...c].map(x=>[x[k],x])).values())
 return {...d,debut:Math.min(b.debut||d.debut,d.debut),week:{...d.week,...b.week},plan:combine(d.plan,b.plan,'id'),seances:combine(b.seances,d.seances,'id'),actions:combine(b.actions,d.actions,'uid')}
}
let retryTimer,retries=0
const waiting=()=>!!owner()&&!!localStorage.getItem(key()+':pending')
function retry(){clearTimeout(retryTimer);if(waiting()&&api)retryTimer=setTimeout(sync,Math.min(120000,3000*2**Math.min(6,retries++)))}
w.addEventListener?.('online',()=>{if(waiting())sync()})
let scheduled, generation=0
function sync(){
 const epoch=generation
 const k=key(),send=api
 if(!send||!owner()||navigator.onLine===false)return
 if(scheduled===k)return queue
 scheduled=k
 queue=queue.then(async()=>{
   if(scheduled===k)scheduled=null
   if(epoch!==generation)return
   if(k!==key()||send!==api)return
   const stamp=localStorage.getItem(k+':pending');const d=read();if(!d.debut)return
   const res=await send({a:'training_v4',journal:{...d,seen:undefined}},20000)
   if(epoch!==generation||k!==key()||send!==api)return;if(!res.journal)throw Error()
   const combined=merge(read(),res.journal);if(combined.actions.some(x=>x.valideeParCoach))combined.actions=combined.actions.filter(x=>x.type!=="tech"||x.valideeParCoach)
   // Un ancien planning local ne doit pas invalider une séance distante.
   align(combined)
   localStorage.setItem(k,JSON.stringify(combined));online=true;retries=0;refresh()
   if(d.seances.some(s=>s.confirmee&&!res.journal.seances.some(t=>t.id===s.id&&t.confirmee)))throw Error('Journal non confirmé')
   if(localStorage.getItem(k+':pending')===stamp)localStorage.removeItem(k+':pending')
   w.NK_SYNC_REFRESH?.()
   return true
 }).catch(()=>{online=false;if(epoch===generation&&k===key()){retry();w.NK_SYNC_REFRESH?.()}})
 return queue
}
function align(d){
 for(const s of d.seances){
   const slot=d.plan.find(x=>x.id===s.id)
   if(slot&&!slot.exempte&&s.confirmee&&Number.isFinite(s.date)&&s.date>=d.debut&&Math.floor((s.date-d.debut)/(7*day))!==Math.floor((slot.date-d.debut)/(7*day))){
     slot.date=d.debut+Math.floor((s.date-d.debut)/(7*day))*7*day
   }
 }
 return d
}
function save(d,push=false){if(!owner())return;localStorage.setItem(key(),JSON.stringify(d));if(push){localStorage.setItem(key()+':pending',String(Date.now())+Math.random());return sync()}}
function plan(j,send){
 if(!owner()||!j?.seances?.length)return
 if(api!==send){online=false;api=send}
 const d=read(),initial=JSON.stringify(d),now=Date.now(),sem=String(j.semaine),n=Number(sem.match(/\d+/)?.[0])
 if(!n)return

 const monday=new Date(now);monday.setUTCHours(0,0,0,0);monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7)
 if(!d.plan.length)d.debut=+monday
 if(!d.week[sem])d.week[sem]=+monday
 for(const x of j.seances){
   const id=sem+'|'+x.i
   if(!d.plan.some(p=>p.id===id))d.plan.push({id,date:d.week[sem]})
 }
 align(d)
 if(initial!==JSON.stringify(d)||waiting())return save(d,true)
 // Vérifier les autres appareils sans marquer une écriture en attente.
 return sync()
}
function action(type,fields={},account=owner()){
 if(!account||account!==owner())return
 const d=read(),uid=JSON.stringify([type,fields.id,fields.exercice,fields.seance])
 if(d.actions.some(x=>x.uid===uid))return
 d.actions.push({...fields,type,uid,date:Date.now(),confirmee:true})
 save(d,true)
}
function view(v,id,ex){
 const who=owner()
 function count(){
  if(!Number.isFinite(v.duration)||v.duration<=0)return
  let watched=0
  for(let i=0;i<v.played.length;i++)watched+=v.played.end(i)-v.played.start(i)
  if(watched/v.duration>=.8){action('vue',{id:String(id),exercice:norm(ex),fractionVue:Math.min(1,watched/v.duration)},who);v.removeEventListener('timeupdate',count)}
 }
 v.addEventListener('timeupdate',count);v.addEventListener('ended',count)
}
function finish(detail,preview=false){
 const {story,total,semaine,seance}=detail
 if(!owner()||!story?.exos||!Array.isArray(total))return false
 const d=read(),id=semaine+'|'+seance
 // En lecture seule, reconstruire le planning manquant uniquement dans la copie en mémoire.
 if(preview&&!d.plan.some(x=>x.id===id)){
   const monday=new Date();monday.setUTCHours(0,0,0,0);monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7)
   if(!d.debut)d.debut=+monday
   for(const i of new Set([...(detail.slots||[]),seance].map(String))){
     const slot=semaine+'|'+i
     if(!d.plan.some(x=>x.id===slot))d.plan.push({id:slot,date:+monday})
   }
 }
 if(!d.plan.some(x=>x.id===id))return false
 const series=story.exos.flatMap(e=>e.series.map(s=>({reps:s.reps,kg:s.kg,assiste:/assist[ée]|d[ée]lest|élastique/i.test(e.nom)})))
 if(!series.some(x=>x.reps>=4)){
   if(preview){
     const score=NEYKRA.unifier(calculate(d),baseScore())
     scene([],{succes:[],attente:true},score,detail.storyValide,score,true,detail.detailsSeuls)
   }
   return true
 }
 const previous=d.seances.find(x=>x.id===id)
 if(detail.recovery&&previous?.confirmee)return true
 const at=detail.recovery&&d.actions.filter(x=>x.confirmee&&x.seance===id&&['note','reutilisation'].includes(x.type)&&x.date<=Date.now()).reduce((t,x)=>Math.max(t,x.date),0)||Date.now()
 const p=d.plan.find(x=>x.id===id)
 if(!previous&&Math.floor((at-p.date)/(7*day))!==0){
   const monday=new Date(at);monday.setUTCHours(0,0,0,0);monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7)
   p.date=+monday
 }
 const before=calculate({...d,seances:d.seances.filter(x=>x.id!==id)})
 const row={id,date:previous?.date||at,confirmee:true,series,etat:story.partielle?'partielle':'complete',echauffement:detail.echauffement===true}
 for(const k of ['charge','record','repetitions'])row[k]=total.filter(x=>x.type===k).length
 row.volume=total.find(x=>x.type==='volume')?.details?.pct||0
 row.exercicesDistincts=total.some(a=>a.type==='charge'&&total.some(b=>b.type==='repetitions'&&norm(a.exercice)!==norm(b.exercice)))
 if(previous)Object.assign(previous,row);else d.seances.push(row)
 const r=calculate(d),line=r.journal.find(x=>x.id===id)
 if(!line)return false
 if(preview){
   const base=baseScore()
   // Une relecture locale sans confirmation ne promet aucune promotion.
   const score=NEYKRA.unifier(calculate(read()),base)
   scene([],{succes:[],attente:true},score,detail.storyValide,score,true,detail.detailsSeuls)
   return true
 }
 if(previous&&previous.shown){save(d,true);refresh();return true}
 const base=baseScore(),summary=x=>({xp:x.xp,grade:x.grade,annuel:x.bilans.some(b=>b.ok)})
 ;(previous||row).celebration={base,before:summary(before),end:summary(r),line,index:d.seances.length-1}
 save(d,true);refresh()
 const wins=cat.filter(x=>line.succes.includes(x.id))
 if(!wins.length)return true
 if(detail.storyValide&&!detail.storyValide())return true
 scene(wins,line,NEYKRA.unifier(r,base),detail.storyValide,NEYKRA.unifier(before,base))
 ;(previous||row).shown=true;save(d)
 return true
}
function best(wins){return [...wins].sort((a,b)=>b.pts-a.pts)}
function medal(x){
 return '<i class="nk4-med" aria-hidden="true" style="background-position:'+((x.tile%9)*100/8)+'% '+(Math.floor(x.tile/9)*100/11)+'%"></i>'
}
function button(root,label,fn){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;root.append(b);return b
}
let current,audio,abortGrade
function mixer(){
 if(!w.NK_SON?.estActif?.())return
 try{
  audio??=new (w.AudioContext||w.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  return audio
 }catch{}
}
// Une seule piste de séance, même pendant les promotions.
function music(src,host,volume=1){
 current?.()
 const a=new Audio(src),who=owner(),ac=mixer()
 let stopped=false,gain,source
 a.loop=false
 try{
  if(ac){
   source=ac.createMediaElementSource(a)
   gain=ac.createGain()
   source.connect(gain);gain.connect(ac.destination)
  }
 }catch{gain=null}
 function level(v,fade=.32){
  if(stopped)return
  if(!gain){a.volume=v;return}
  const t=ac.currentTime,p=gain.gain
  p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+fade)
 }
 // Acier conserve les accents de la capture. Le premier insigne arrive à 2,85 s.
 level(volume,0)
 const enabled=()=>!!w.NK_SON?.estActif?.()&&!document.hidden&&owner()===who&&!stopped
 function play(){
  if(!enabled())return
  mixer();w.NK_SUCCES?.reveilSon?.()
  a.play().then(()=>{if(stopped)a.pause();else b.hidden=!!(!ac||ac.state==='running')}).catch(()=>{if(!stopped)b.hidden=false})
 }
 const b=button(host,'Activer le son',play);b.hidden=true
 function check(){if(!enabled())stop()}
 function stop(){
  if(stopped)return
  stopped=true;a.pause();source?.disconnect();gain?.disconnect();b.remove()
  w.removeEventListener('nk-son-change',check);w.removeEventListener('pagehide',stop);document.removeEventListener('visibilitychange',check)
  if(current===stop)current=null
 }
 // Éviter les accents des insignes non présentés sur les séances courtes.
 stop.outro=()=>{
  level(0,.12)
  setTimeout(stop,140)
 }
 stop.position=()=>enabled()&&!a.error&&Number.isFinite(a.currentTime)?a.currentTime*1000:null
 stop.pause=()=>a.pause();stop.resume=()=>{if(!a.ended)play()}
 stop.level=level;current=stop
 w.addEventListener('nk-son-change',check);w.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',check)
 play()
 return stop
}
const BAR_MS=2150
function rise(){
 const ac=mixer()
 if(!ac)return ()=>{}
 const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime
 o.type='triangle';o.frequency.setValueAtTime(262,t);o.frequency.exponentialRampToValueAtTime(880,t+BAR_MS/1000)
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(.065,t+.055);v.gain.linearRampToValueAtTime(.04,t+2.02);v.gain.exponentialRampToValueAtTime(.0001,t+BAR_MS/1000)
 o.connect(v);v.connect(ac.destination);o.start();o.stop(t+2.2)
 return ()=>o.disconnect()
}
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem((window.NK_PRIVATE?.key('nk_acc_reduire_v1')||'nk_acc_reduire_v1'))==='1'
function scene(wins,line,r,valid,before,again=false,detailsSeuls=false){
 if(document.querySelector('dialog.nk4[open]'))return
 const who=owner(),d=document.createElement('dialog'),reduced=quiet()
 const demo=location.pathname.endsWith('/qa/training.html')
 const profile=demo?{pseudo:'Athlète démo'}:w.NK_SUCCES?.profilScore?.()
 const delta=before?r.xp-before.xp:0
 const ranked=best(wins)
 const cards=ranked.slice(0,4)
 const badge=(x,i)=>'<button type="button" class="nk-zoom" data-medal="'+i+'" aria-label="Agrandir '+x.titre+'">'+medal(x)+'</button>'
 const details=ranked.map((x,i)=>'<div>'+badge(x,i)+'<div><b>'+x.titre+'</b><br>'+x.condition+'</div><strong>+'+x.pts+' pts</strong></div>').join('')
 d.className='nk4';d.id='nk-acc-scene';d.setAttribute('aria-label','Fin de séance')
 d.innerHTML='<header><img src="neykra-blanc.png" alt="NEYKRA"><small>FIN DE SÉANCE</small></header><main><div class="nk4-focus"><div class="nk-check">✓</div><h2>Séance terminée</h2></div><div class="nk4-row" role="region" aria-label="Accomplissements à la une"></div><div class="nk4-end" hidden><strong>'+wins.length+' accomplissement'+(wins.length>1?'s':'')+' · +'+Math.max(0,delta)+' pts NEYKRA</strong><section class="nk-xp"><b></b><div><span></span><output></output></div><progress></progress><div class="nk-next"></div></section><details><summary>Voir le détail des accomplissements</summary><div class="nk4-list">'+details+'</div></details></div></main><footer></footer>'
 const foot=d.querySelector('footer'),focus=d.querySelector('.nk4-focus'),rail=d.querySelector('.nk4-row'),end=d.querySelector('.nk4-end'),xp=end.querySelector('section'),bar=xp.querySelector('progress')
 if(line.attente){
   end.querySelector('strong').textContent='Points en attente de confirmation'
   if(!detailsSeuls)end.querySelector('details').hidden=true
 }
 xp.querySelector('b').textContent=(profile?.pseudo||'Mon profil')+' · Score NEYKRA'
 let halt=()=>{},sheet=null,pausedAt=0,pausedMs=0
 let timers=[],closed=false,stop=()=>{},mode=0,frame
 const clock=()=> (sheet?pausedAt:performance.now())-pausedMs
 function after(fn,delay){
  const job={fn,due:clock()+delay}
  job.run=()=>{timers=timers.filter(j=>j!==job);if(!closed)fn()}
  timers.push(job)
  if(!sheet)job.id=setTimeout(job.run,delay)
  return job
 }
 function cancelTimers(){for(const job of timers)clearTimeout(job.id);timers=[]}
 function zoom(index){
  if(!ranked[index]||sheet||closed)return
  const panel=document.createElement('dialog')
  panel.className='nk-medal-sheet'
  panel.innerHTML=medal(ranked[index])+'<h2></h2><p></p><strong></strong>'
  const image=panel.querySelector('i'),title=panel.querySelector('h2'),description=panel.querySelector('p'),points=panel.querySelector('strong')
  let previous,next,counter
  function render(){
   const x=ranked[index]
   image.style.backgroundPosition=((x.tile%9)*100/8)+'% '+(Math.floor(x.tile/9)*100/11)+'%'
   panel.setAttribute('aria-label',x.titre)
   title.textContent=x.titre;description.textContent=x.condition;points.textContent='+'+x.pts+' pts'
   if(counter){counter.textContent=(index+1)+' / '+ranked.length;previous.disabled=index===0;next.disabled=index===ranked.length-1}
  }
  function move(direction){
   const target=index+direction
   if(target<0||target>=ranked.length||closed)return
   index=target;render()
   panel.scrollTop=0
  }
  if(ranked.length>1){
   const nav=document.createElement('div')
   nav.className='nk-medal-nav'
   previous=button(nav,'‹',()=>move(-1));previous.setAttribute('aria-label','Accomplissement précédent')
   counter=document.createElement('output');counter.setAttribute('aria-live','polite');nav.append(counter)
   next=button(nav,'›',()=>move(1));next.setAttribute('aria-label','Accomplissement suivant')
   panel.append(nav)
   let gesture=null
   panel.addEventListener('pointerdown',e=>{
    if(e.isPrimary===false||e.button!==0||e.target.closest('button')){gesture=null;return}
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
   })
   panel.addEventListener('pointercancel',()=>{gesture=null})
   panel.addEventListener('pointerup',e=>{
    if(!gesture||gesture.id!==e.pointerId)return
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
    gesture=null
    if(Math.abs(dx)>=50&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx<0?1:-1)
   })
   panel.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
   })
  }
  render()
  button(panel,'Fermer',()=>panel.close())
  pausedAt=performance.now()
  sheet=panel
  const animations=(d.getAnimations?.({subtree:true})||[]).filter(a=>a.playState==='running')
  animations.forEach(a=>a.pause())
  timers.forEach(job=>clearTimeout(job.id))
  if(mode!==2)stop.pause?.()
  panel.onclick=e=>{
   if(e.target!==panel)return
   const rect=panel.getBoundingClientRect()
   if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)panel.close()
  }
  panel.onclose=()=>{
   panel.remove()
   if(closed)return
   pausedMs+=performance.now()-pausedAt
   sheet=null
   animations.forEach(a=>a.play())
   if(mode!==2)stop.resume?.()
   for(const job of timers)job.id=setTimeout(job.run,Math.max(0,job.due-clock()))
  }
  d.append(panel);panel.showModal()
 }
 d.addEventListener('click',e=>{
  const target=e.target.closest('[data-medal]')
  if(target)zoom(Number(target.dataset.medal))
 })
 const alive=()=>!closed&&d.open&&who===owner()&&(!valid||valid())
 function clear(){cancelTimers();cancelAnimationFrame(frame);halt();stop()}
 function close(){
  if(closed)return
  closed=true;sheet?.close();clear();document.removeEventListener('visibilitychange',hide);w.removeEventListener('pagehide',hide);d.close();d.remove()
 }
 function hide(){if(document.hidden||!alive())close()}
 function paint(i,value){
  const lo=NEYKRA.seuils[i]||0,hi=NEYKRA.seuils[i+1]
  xp.querySelector('span').textContent=i<0?'Sans rang':NEYKRA.grade(lo,true).nom
  xp.querySelector('output').textContent=Math.round(value).toLocaleString('fr-FR')+' pts'
  bar.max=hi?hi-lo:1;bar.value=hi?Math.max(0,value-lo):1
  xp.querySelector('.nk-next').textContent=(delta>0?'+'+delta+' pts NEYKRA · ':'')+(!hi?'Sommet atteint':value>=hi&&i===r.grade.index?'Objectifs annuels à terminer':'Palier à '+hi.toLocaleString('fr-FR')+' pts')
 }
 function advance(i,from){
  if(!alive())return close()
  const up=i<r.grade.index,to=up?Math.max(from,NEYKRA.seuils[i+1]):r.xp,start=clock()
  if(!reduced&&to>from)halt=rise()
  function tick(now){
   if(!alive())return close()
   if(sheet){frame=requestAnimationFrame(tick);return}
   const t=reduced||to===from?1:Math.min(1,Math.max(0,now-pausedMs-start)/BAR_MS)
   paint(i,from+(to-from)*(1-(1-t)**2))
   if(t<1){frame=requestAnimationFrame(tick);return}
   halt()
   if(up){
    d.scrollTop=0;stop.level?.(.18)
    promotion(i+1,false,()=>{stop.level?.(1);advance(i+1,to)},close,true,again)
   }else{
    mode=2;next.textContent='Continuer';next.disabled=false
    stop.level?.(0,1.15);after(stop,1200)
   }
  }
  tick(start+pausedMs)
 }
 function recap(skip){
  cancelAnimationFrame(frame)
  d.querySelectorAll('.nk-flight').forEach(el=>el.remove())
  cancelTimers();focus.hidden=true;rail.innerHTML=cards.map((x,i)=>'<div>'+badge(x,i)+'<span>'+x.titre+'</span></div>').join('')

  end.hidden=false;next.disabled=true;next.textContent='Progression…';mode=1
  if(skip||cards.length<4)stop.outro?.()
  const initial=before&&delta>=0?before:r
  paint(initial.grade.index,initial.xp)
  after(()=>advance(initial.grade.index,initial.xp),0)
 }
 const next=button(foot,'Passer',()=>mode===0?recap(true):close())
 d.oncancel=e=>{if(e.target!==d)return;e.preventDefault();if(mode===0)recap(true);else close()}
 d.addEventListener('close',close,{once:true})
 // Consultation directe : même classement et même zoom, sans lecture audio ni progression animée.
 if(detailsSeuls){
   mode=2
   focus.remove();rail.remove()
   end.hidden=false
   const list=end.querySelector('details')
   list.open=true
   list.querySelector('summary').textContent='Détail des accomplissements'
   if(!ranked.length)list.querySelector('.nk4-list').textContent=line.attente?'Le détail sera disponible après synchronisation.':'Aucun accomplissement pour cette séance.'
   paint(r.grade.index,r.xp)
   next.textContent='Fermer'
   d.setAttribute('aria-label','Détail des accomplissements')
 }
 document.body.append(d);d.showModal();document.addEventListener('visibilitychange',hide);w.addEventListener('pagehide',hide)
 if(detailsSeuls){d.scrollTop=0;return}
 stop=music('acier-quatre.mp3',foot)
 w.NK_SON?.preparer?.()
 if(reduced)return recap(true)
 // La coche suit la tête de lecture comme les quatre insignes.
 const check=focus.querySelector('.nk-check')
 check.style.animation='none'
 focus.style.visibility='hidden'
 let pulse=false
 // Temps des transitoires mesurés dans Acier, en ms par mesure de 3 s.
 const impacts=[630,595,625,625],locks=[2765,2785,2785,2785]
 const started=clock()
 let cardIndex=0,large,flight,tile,dx,dy,scale,last=0,still=started,previous=-1
 function syncMedals(){
  if(!alive())return close()
  if(mode!==0)return
  frame=requestAnimationFrame(syncMedals)
  if(sheet)return
  const now=clock(),audioTime=stop.position()
  // Maintenir la cadence sans son ou en cas de blocage durable du lecteur.
  if(audioTime!==previous){previous=audioTime;still=now}
  if(audioTime==null||now-still>1500)last=Math.max(last,now-started)
  else last=Math.max(last,audioTime)
  if(last<2850&&cardIndex===0){
   if(last>=80){
    focus.style.visibility=''
    const t=Math.min(1,(last-80)/270),settle=Math.min(1,Math.max(0,last-350)/170)
    check.style.transform='scale('+(.05+1.12*t*t-.17*(2*settle-settle*settle))+')'
    check.style.opacity=String(Math.min(1,2*t))
   }
   if(!pulse&&last>=350){
    pulse=true;d.classList.add('nk-shock')
    after(()=>d.classList.remove('nk-shock'),800)
   }
   return
  }
  focus.style.visibility=''
  const elapsed=last-2850-cardIndex*3000
  if(cardIndex===cards.length){
   if(elapsed>=-20){cancelAnimationFrame(frame);recap(false)}
   return
  }
  if(elapsed<0)return
  const x=cards[cardIndex],hit=impacts[cardIndex],lock=locks[cardIndex]
  if(!large){
   focus.innerHTML=badge(x,cardIndex)+'<h2>'+x.titre+'</h2><b>+'+x.pts+' pts</b>'
   large=focus.querySelector('i')
   large.style.animation='none'
  }
  if(!flight){
   const t=Math.max(0,Math.min(1,(elapsed-145)/(hit-145)))
   const settle=Math.min(1,Math.max(0,(elapsed-hit)/180))
   large.style.opacity=String(Math.min(1,t*2))
   large.style.transform='scale('+(.04+1.20*t*t-.24*(1-(1-settle)**2))+')'
   large.style.filter='brightness('+(1+.7*t**4*(1-settle))+')'
   if(elapsed<lock-500)return
   tile=document.createElement('div')
   tile.innerHTML=badge(x,cardIndex)+'<span>'+x.titre+'</span>'
   rail.append(tile)
   const a=large.getBoundingClientRect(),to=tile.querySelector('i'),b=to.getBoundingClientRect()
   dx=a.x+a.width/2-b.x-b.width/2;dy=a.y+a.height/2-b.y-b.height/2;scale=a.width/b.width
   flight=to.cloneNode(true)
   flight.classList.add('nk-flight')
   flight.style.cssText+=';position:fixed;pointer-events:none;z-index:5;left:'+b.x+'px;top:'+b.y+'px;width:'+b.width+'px'
   d.append(flight);tile.style.visibility='hidden';focus.innerHTML=''
  }
  const left=Math.max(0,(lock-elapsed)/500)
  flight.style.transform='translate('+dx*left+'px,'+dy*left+'px) scale('+(1+(scale-1)*left)+')'
  if(elapsed>=lock){
   flight.remove();tile.style.visibility=''
   tile.querySelector('i').animate?.([{transform:'scale(1.09)',filter:'brightness(1.45)'},{transform:'scale(1)',filter:'brightness(1)'}],{duration:145,easing:'ease-out'})
   flight=large=tile=null;cardIndex++
  }
 }
 frame=requestAnimationFrame(syncMedals)
}
function promotion(i,replay=false,next=()=>{},cancel=()=>{},duringSession=false,again=false){
 if(i<0||i>29||abortGrade)return
 const d=document.createElement('dialog'),points=NEYKRA.seuils[i],name=NEYKRA.grade(points,true).nom
 d.className='nk-grade';d.setAttribute('aria-label',name)
 document.body.append(d);d.showModal()
 let stop=()=>{},ended=false
 const hide=()=>{if(document.hidden)abort()}
 function finish(ok){
  if(ended)return
  ended=true;abortGrade=null;stop();document.removeEventListener('visibilitychange',hide);w.removeEventListener('pagehide',abort)
  d.close();d.remove()
  if(ok&&!replay&&!again){w.NK_SUCCES?.rangVu?.(i);refresh()}
  if(ok)next();else cancel()
 }
 function abort(){options.cancel?.();finish(false)}
 const options={host:d,index:i,points,name,reduced:quiet(),start:()=>{if(!duringSession)stop=music('heritage.mp3',d,.16)},stop:()=>stop(),next:()=>finish(true)}
 abortGrade=abort;document.addEventListener('visibilitychange',hide);w.addEventListener('pagehide',abort);d.oncancel=abort
 w.NK_SUCCES.rangup(Math.floor(i/6)*5+Math.min(i%6,4),replay,options)
}
function replay(id,detailsSeuls=false){
 if(!owner())return false
 const d=read(),sessions=[...d.seances].sort((a,b)=>a.date-b.date)
 const index=id?sessions.findIndex(s=>s.id===id):sessions.length-1
 if(index<0)return false
 const s=sessions[index],saved=s.celebration
 const span={...d,seances:sessions.slice(0,index+1),actions:d.actions.filter(a=>a.date<=s.date)}
 const end=saved?saved.end:calculate(span)
 const before=saved?saved.before:calculate({...span,seances:sessions.slice(0,index)})
 const line=saved?saved.line:end.journal.find(l=>l.id===s.id)
 if(!line?.succes?.length)return false
 const wins=cat.filter(x=>line.succes.includes(x.id))
 if(!wins.length)return false
 const base=saved?.base??baseScore();scene(wins,line,NEYKRA.unifier({...end,annuel:end.annuel??end.grade?.index===29},base),null,NEYKRA.unifier({...before,annuel:before.annuel??before.grade?.index===29},base),true,detailsSeuls)
 return true
}
function replays(box,state){
 const sessions=[...state.seances].sort((a,b)=>b.date-a.date)
 if(!sessions.length)return
 const menu=document.createElement('details'),label=document.createElement('summary')
 menu.className='nk-replays';label.textContent='Mes fins de séance';menu.append(label)
 for(const [i,s] of sessions.entries()){
  const when=new Date(s.date).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})
  const [week,slot]=s.id.split('|')
  button(menu,(i?'Rejouer':'Rejouer ma dernière séance')+' · '+when+' · '+week+' / séance '+(Number(slot)+1),()=>replay(s.id))
 }
 box.append(menu)
}
function panel(root){
 if(!owner()||!root)return
 const state=read(),r=calculate(state),won=new Set(r.journal.flatMap(x=>x.succes))
 const box=document.createElement('section')
 box.className='nk4-panel'
 box.innerHTML='<div class="nk4-list"></div>'
 const list=box.querySelector('.nk4-list')
 for(const x of cat){
  const row=document.createElement('div')
  row.innerHTML=medal(x)+'<div><b>'+(won.has(x.id)?'✓ ':'')+x.titre+' · '+x.pts+' pts</b><br>'+x.condition+(x.semestre===2?' · Dès le 7ᵉ mois':'')+'</div>'
  if(!won.has(x.id)){row.classList.add('nk-locked');row.querySelector('i').style.filter='grayscale(1)'}
  list.append(row)
 }
 replays(box,state)
 root.replaceChildren(box)
}
function safe(fn){return function(...args){try{return fn(...args)}catch(e){console.warn('Training V4 indisponible',e.name);return false}}}
function review(videos){
 const d=read()
 if(d.actions.some(x=>x.type==='tech'&&x.valideeParCoach))return
 const x=videos.find(x=>/^technique validée[.!]?$/im.test(String(x.rem||'').trim()))
 if(x)action('tech',{id:String(x.id)})
}
if(location.pathname.endsWith('/qa/training.html')){
 // Scénarios reproductibles avec le moteur de score réel sur le profil fictif.
 w.NK4EssaiCourt=(nombre=1)=>{
   if(document.querySelector('dialog.nk4[open],dialog.nk-grade[open]'))return
   save({debut:0,plan:[],seances:[],actions:[],seen:-1,week:{}})
   plan({semaine:'S1',seances:Array.from({length:5},(_,i)=>({i}))})
   const d=read(),now=Date.now(),series=Array.from({length:4},()=>({reps:8,kg:10}))
   for(let i=0;i<3;i++)d.seances.push({
    id:'S1|'+i,date:Math.max(d.debut,now-3000+i*1000),confirmee:true,
    series,etat:'complete',echauffement:false,shown:true
   })
   d.seen=calculate(d).grade.index
   save(d)
   const reps=nombre===2?10:8
   return finish({story:{exos:[{nom:'Exercice de simulation',series:Array.from({length:nombre===2?5:4},()=>({kg:10,reps}))}]},
    total:[{type:'seance_complete'}],semaine:'S1',seance:3,echauffement:false})
 }
 let last=''
 w.NK4Essai=()=>{
   save({debut:0,plan:[],seances:[],actions:[],seen:-1,week:{}})
   plan({semaine:'S1',seances:[{i:0},{i:1},{i:2}]})
   const rand=n=>Math.floor(Math.random()*n)
   const acts=[
    ['video',{id:'demo',envoyeeAuCoach:true}],
    ['vue',{id:'correction',fractionVue:1}],
    ['registre',{exercice:'presse',valeur:'4'}],
    ['note',{seance:'S1|0',texte:'Bonne amplitude'}],
    ['haut',{contenuAffiche:true}],['bas',{contenuAffiche:true}]
   ]
   const first=(acts.findIndex(x=>x[0]===last)+1+rand(acts.length-1))%acts.length
   last=acts[first][0]
   action(...acts.splice(first,1)[0])
   if(rand(2))action(...acts[rand(acts.length)])
   const total=[{type:'seance_complete'}]
   const exos=['Presse','Rowing','Développé','Curl','Tirage'].slice(0,3+rand(3)).map((nom,i)=>{
     if(rand(2))total.push({type:rand(2)?'charge':'repetitions',exercice:nom})
     if(rand(3)===0)total.push({type:'record',exercice:nom})
     const kg=[100,50,35,12,45][i]+rand(4)*2
     return {nom,series:Array.from({length:3+rand(2)},()=>({kg,reps:8+rand(7)}))}
   })
   finish({story:{exos},total,semaine:'S1',seance:0,echauffement:!!rand(2)})
 }
 w.NK4Trio=()=>promotion(0,false,()=>promotion(14,false,()=>promotion(29,false)))
}
w.NK4={recorded:id=>!!owner()&&read().seances.some(s=>s.id===id&&s.confirmee),pending:waiting,snapshot:safe(snapshot),promotion:safe(promotion),replay:safe(replay),preview:safe(detail=>finish(detail,true)),review:safe(review),plan:safe(plan),finish:safe(finish),panel:safe(panel),action:safe(action),view:safe(view),owner,norm,stop:()=>{generation++;scheduled=null;clearTimeout(retryTimer);abortGrade?.();current?.();document.querySelectorAll('dialog.nk4').forEach(x=>x.close());api=null;online=false}}
 })(window,location.pathname.endsWith('/qa/training.html')?(()=>{
 const mem=new Map([['nk_token','"fictif"']])
 return {getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)}
})():window.localStorage)
