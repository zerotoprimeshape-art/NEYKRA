(function(w,localStorage){
'use strict'
const {cat,mots}=w.NK_TRAINING_DATA, day=86400000
const owner=()=>{try{return JSON.parse(localStorage.getItem('nk_token'))||''}catch{return ''}}
const key=()=> 'nk_training_v4:'+owner()
const norm=x=>String(x||'').trim().normalize('NFC').toLowerCase()
function read(){
 const raw=localStorage.getItem(key())
 return raw?JSON.parse(raw):{debut:0,plan:[],seances:[],actions:[],seen:-1,week:{}}
}
let api,queue=Promise.resolve(),online=false
function calculate(d){return NEYKRA.calculer(cat,{...d,debut:d.debut||Date.now()-1,maintenant:Date.now()+1})}
function merge(d,b){
 if(!b)return d
 if(!d.debut)return {...b,seen:d.seen}
 const combine=(a,c,k)=>Array.from(new Map([...a,...c].map(x=>[x[k],x])).values())
 return {...d,debut:Math.min(b.debut||d.debut,d.debut),week:{...b.week,...d.week},plan:combine(b.plan,d.plan,'id'),seances:combine(b.seances,d.seances,'id'),actions:combine(b.actions,d.actions,'uid')}
}
function sync(){
 const k=key(),send=api
 if(!send||!owner()||navigator.onLine===false)return
 queue=queue.then(async()=>{
   if(k!==key()||send!==api)return
   const d=read();if(!d.debut)return
   const res=await send({a:'training_v4',journal:{...d,seen:undefined}},20000)
   if(k!==key()||send!==api||!res.journal)return
   const combined=merge(read(),res.journal);if(combined.actions.some(x=>x.valideeParCoach))combined.actions=combined.actions.filter(x=>x.type!=="tech"||x.valideeParCoach)
   localStorage.setItem(k,JSON.stringify(combined));online=true
 }).catch(()=>{online=false})
}
function save(d,push=false){if(!owner())return;localStorage.setItem(key(),JSON.stringify(d));if(push)sync()}
function plan(j,send){
 if(!owner()||!j?.seances?.length)return
 if(api!==send){online=false;api=send}
 const d=read(),now=Date.now(),sem=String(j.semaine),n=Number(sem.match(/\d+/)?.[0])
 if(!n)return

 const monday=new Date(now);monday.setUTCHours(0,0,0,0);monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7)
 if(!d.plan.length)d.debut=+monday
 if(!d.week[sem])d.week[sem]=+monday
 for(const x of j.seances){
   const id=sem+'|'+x.i
   if(!d.plan.some(p=>p.id===id))d.plan.push({id,date:d.week[sem]})
 }
 save(d,true)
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
function finish(detail){
 const {story,total,semaine,seance}=detail
 if(!owner()||!story?.exos||!Array.isArray(total))return false
 const d=read(),id=semaine+'|'+seance
 if(!d.plan.some(x=>x.id===id))return false
 const series=story.exos.flatMap(e=>e.series.map(s=>({reps:s.reps,kg:s.kg,assiste:/assist[ée]|d[ée]lest|élastique/i.test(e.nom)})))
 if(!series.some(x=>x.reps>=4))return true
 const previous=d.seances.find(x=>x.id===id)
 const p=d.plan.find(x=>x.id===id)
 if(!previous&&Math.floor((Date.now()-p.date)/(7*day))!==0){
   const monday=new Date();monday.setUTCHours(0,0,0,0);monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7)
   p.date=+monday
 }
 const before=calculate({...d,seances:d.seances.filter(x=>x.id!==id)})
 const row={id,date:previous?.date||Date.now(),confirmee:true,series,etat:story.partielle?'partielle':'complete',echauffement:detail.echauffement===true}
 for(const k of ['charge','record','repetitions'])row[k]=total.filter(x=>x.type===k).length
 row.volume=total.find(x=>x.type==='volume')?.details?.pct||0
 row.exercicesDistincts=total.some(a=>a.type==='charge'&&total.some(b=>b.type==='repetitions'&&norm(a.exercice)!==norm(b.exercice)))
 if(previous)Object.assign(previous,row);else d.seances.push(row)
 const r=calculate(d),line=r.journal.find(x=>x.id===id)
 if(!line)return false
 save(d,true)
 if(previous&&previous.shown)return true
 const wins=cat.filter(x=>line.succes.includes(x.id))
 if(!wins.length)return true
 const cards=best(wins)
 if(detail.storyValide&&!detail.storyValide())return true
 scene(cards,wins,line,r,d.seances.length-1,detail.storyValide,before)
 ;(previous||row).shown=true;save(d)
 return true
}
function best(wins){return [...wins].sort((a,b)=>b.pts-a.pts).slice(0,4)}
// Optical vertical bounds of each shield, in the 224 px sprite cells.
const bounds=[[15,209],[15,208],[15,209],[20,210],[20,204],[20,211],[20,211],[8,213],[12,212],[12,212],[12,212],[11,212],[12,212],[12,212],[12,212],[12,212],[11,212],[11,212],[11,212],[2,201],[2,202],[2,201],[2,201],[0,192],[0,192],[0,192],[0,191],[21,202],[21,202],[21,202],[21,202],[11,212],[11,212],[11,212],[11,212],[11,212],[11,212],[11,212],[11,212],[11,212],[11,212],[11,212],[11,212],[17,212],[16,213],[17,213],[17,212],[8,203],[8,203],[8,203],[8,202],[0,193],[0,193],[0,193],[0,193],[0,184],[0,184],[0,184],[0,183],[21,206],[22,206],[21,206],[22,205],[14,199],[14,198],[14,198],[14,198],[6,191],[6,190],[6,190],[7,191],[0,183],[0,183],[0,183],[0,184],[19,212],[18,211],[18,211],[18,212],[11,204],[11,204],[11,205],[10,204],[3,197],[4,197],[4,197],[4,197],[0,189],[0,189],[0,189],[0,189],[22,206],[23,206],[23,206],[23,206],[22,206],[22,206],[22,206],[22,206],[22,206],[23,206],[22,206],[23,206],[22,205],[22,206],[22,206],[22,206],[15,206]]
function medal(x){
 const [a,b]=bounds[x.tile],size=(b-a+1)/.85
 const top=(a+b+1)/2-size/2,left=112-size/2
 return '<i class="nk4-med" aria-hidden="true" style="background-size:'+268800/size+'% '+201600/size+'%;background-position:'+((224*(x.tile%12)+left)*100/(2688-size))+'% '+((224*Math.floor(x.tile/12)+top)*100/(2016-size))+'%;clip-path:inset(7.5% 4%)"></i>'
}
function button(root,label,fn){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;root.append(b);return b
}
let current
function music(src,host,volume=1){
 current?.()
 const a=new Audio(src),who=owner()
 a.volume=volume
 if(volume<1&&a.volume!==volume){
  try{
   audio??=new (w.AudioContext||w.webkitAudioContext)()
   const gain=audio.createGain();gain.gain.value=volume
   audio.createMediaElementSource(a).connect(gain).connect(audio.destination)
  }catch{}
 }
 let stopped=false
 const enabled=()=>!!w.NK_SON?.estActif?.()&&!document.hidden&&owner()===who
 const play=()=>{if(enabled()){audio?.resume?.();w.NK_SUCCES?.reveilSon?.();a.play().then(()=>{if(stopped)a.pause();else b.hidden=true}).catch(()=>{if(!stopped)b.hidden=false})}}
 const b=button(host,'Activer le son',play);b.hidden=true
 function check(){if(!enabled())stop()}
 function stop(){stopped=true;a.pause();b.remove();w.removeEventListener('nk-son-change',check);w.removeEventListener('pagehide',stop);document.removeEventListener('visibilitychange',check);if(current===stop)current=null}
 current=stop;w.addEventListener('nk-son-change',check);w.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',check);play()
 return stop
}
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('nk_acc_reduire_v1')==='1'
let audio,abortGrade
function tic(hit=false){
 if(!w.NK_SON?.estActif())return
 try{
  audio??=new (w.AudioContext||w.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume()
  const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain(),len=hit ? .29:.032
  o.type=hit?'sine':'triangle';o.frequency.value=hit?165:1560
  o.frequency.exponentialRampToValueAtTime(hit?45:620,t+len)
  v.gain.value=hit ? .25:.046;v.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(v).connect(audio.destination);o.start();o.stop(t+len)
 }catch{}
}
function scene(cards,wins,line,r,index,valid,before){
 if(document.querySelector('dialog.nk4[open]'))return
 const who=owner(),d=document.createElement('dialog'),quote=mots[index%mots.length],reduced=quiet()
 const demo=location.pathname.endsWith('/qa/training.html')
 const profile=demo?{pseudo:'Athlète démo'}:w.NK_SUCCES?.profilScore?.()
 const delta=before?r.xp-before.xp:0
 const details=[...wins].sort((a,b)=>b.pts-a.pts).map(x=>'<div>'+medal(x)+'<div><b>'+x.titre+'</b><br>'+x.condition+'</div><strong>+'+x.pts+' pts</strong></div>').join('')
 d.className='nk4';d.id='nk-acc-scene';d.setAttribute('aria-label','Fin de séance')
 d.innerHTML='<header><img src="images/logo-neykra.png" alt="NEYKRA"><small>FIN DE SÉANCE</small></header><main><div class="nk4-focus"><div class="nk-check">✓</div><h2>Séance terminée</h2></div><div class="nk4-row"></div><div class="nk4-end" hidden><strong>'+wins.length+' accomplissement'+(wins.length>1?'s':'')+' · +'+(line.score+line.bonus)+' pts</strong><section class="nk-xp"><b></b><div><span></span><output></output></div><progress></progress><div class="nk-next"></div></section><small>CODE D’HONNEUR　//　'+String(index%mots.length+1).padStart(3,'0')+'</small><p></p><details><summary>Voir le détail des accomplissements</summary><div class="nk4-list">'+details+'</div></details></div></main><footer></footer>'
 const foot=d.querySelector('footer'),focus=d.querySelector('.nk4-focus'),rail=d.querySelector('.nk4-row'),end=d.querySelector('.nk4-end'),q=end.querySelector('p'),xp=end.querySelector('section'),bar=xp.querySelector('progress')
 xp.querySelector('b').textContent=(profile?.pseudo||'Mon profil')+(profile?.score!=null?' · Score NEYKRA '+profile.score:'')
 let timers=[],closed=false,stop=()=>{},mode=0,frame,typing
 const after=(fn,t)=>timers.push(setTimeout(fn,t))
 const alive=()=>!closed&&d.open&&who===owner()&&(!valid||valid())
 function clear(){timers.forEach(clearTimeout);cancelAnimationFrame(frame);clearTimeout(typing);stop()}
 function close(){
  if(closed)return
  closed=true;clear();document.removeEventListener('visibilitychange',hide);w.removeEventListener('pagehide',hide);d.close();d.remove()
 }
 function hide(){if(document.hidden||!alive())close()}
 function paint(i,value){
  const lo=NEYKRA.seuils[i]||0,hi=NEYKRA.seuils[i+1]
  xp.querySelector('span').textContent=i<0?'Sans grade':NEYKRA.grade(lo,true).nom
  xp.querySelector('output').textContent=Math.round(value).toLocaleString('fr-FR')+' pts'
  bar.max=hi?hi-lo:1;bar.value=hi?Math.max(0,value-lo):1
  xp.querySelector('.nk-next').textContent=(delta>0?'+'+delta+' pts de grade · ':'')+(!hi?'Sommet atteint':value>=hi&&i===r.grade.index?'Objectifs annuels à terminer':'Palier à '+hi.toLocaleString('fr-FR')+' pts')
 }
 function advance(i,from){
  if(!alive())return close()
  const up=i<r.grade.index,to=up?NEYKRA.seuils[i+1]:r.xp,start=performance.now()
  function tick(now){
   if(!alive())return close()
   const t=reduced||to===from?1:Math.min(1,Math.max(0,now-start)/1100)
   paint(i,from+(to-from)*(1-(1-t)**2))
   if(t<1){frame=requestAnimationFrame(tick);return}
   if(up){
    d.scrollTop=0;stop();clearTimeout(typing);q.textContent=quote;q.classList.remove('typing')
    promotion(i+1,false,()=>advance(i+1,to),close)
   }else{mode=2;next.textContent='Continuer';next.disabled=false}
  }
  tick(start)
 }
 function recap(skip){
  timers.forEach(clearTimeout);focus.hidden=true;rail.innerHTML=cards.map(x=>'<div>'+medal(x)+'<span>'+x.titre+'</span></div>').join('')
  end.hidden=false;next.disabled=true;next.textContent='Progression…';mode=1
  if(skip||reduced)q.textContent=quote
  else{
   let i=0;q.classList.add('typing')
   function type(){if(!alive())return;q.textContent=quote.slice(0,++i);if(i%2&&quote[i-1]!==' ')tic()
    if(i<quote.length)typing=setTimeout(type,43);else q.classList.remove('typing')}
   type()
  }
  const initial=before&&delta>=0?before:r
  paint(initial.grade.index,initial.xp)
  after(()=>advance(initial.grade.index,initial.xp),skip||reduced?0:Math.min(5100,quote.length*43+320))
 }
 const next=button(foot,'Passer',()=>mode===0?recap(true):close())
 d.oncancel=e=>{e.preventDefault();if(mode===0)recap(true);else close()}
 d.addEventListener('close',close,{once:true})
 document.body.append(d);d.showModal();document.addEventListener('visibilitychange',hide);w.addEventListener('pagehide',hide)
 if(reduced)return recap(true)
 stop=music('acier.mp3',foot);tic(true)
 d.classList.add('nk-shock');after(()=>d.classList.remove('nk-shock'),800)
 cards.forEach((x,i)=>{
  const t=1500+i*2450
  after(()=>{if(!alive())return close();focus.innerHTML=medal(x)+'<h2>'+x.titre+'</h2><b>+'+x.pts+' pts</b>'},t)
  after(()=>{if(!alive())return close()
   const tile=document.createElement('div');tile.innerHTML=medal(x)+'<span>'+x.titre+'</span>';rail.append(tile)
   const a=focus.querySelector('i').getBoundingClientRect(),to=tile.querySelector('i'),b=to.getBoundingClientRect()
   to.animate?.([{transform:'translate('+(a.x+a.width/2-b.x-b.width/2)+'px,'+(a.y+a.height/2-b.y-b.height/2)+'px) scale('+(a.width/b.width)+')'},{transform:'none'}],{duration:440,easing:'ease-out'})
   focus.innerHTML=''
  },t+1950)
 })
 after(()=>recap(false),1500+cards.length*2450)
}
function promotion(i,replay=false,next=()=>{},cancel=()=>{}){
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
  if(ok&&!replay){const state=read();state.seen=Math.max(i,state.seen);save(state)}
  if(ok)next();else cancel()
 }
 function abort(){options.cancel?.();finish(false)}
 const options={host:d,index:i,points,name,reduced:quiet(),start:()=>{stop=music('heritage.mp3',d,.16)},stop:()=>stop(),next:()=>finish(true)}
 abortGrade=abort;document.addEventListener('visibilitychange',hide);w.addEventListener('pagehide',abort);d.oncancel=abort
 w.NK_SUCCES.rangup(Math.floor(i/6)*5+Math.min(i%6,4),replay,options)
}
function panel(root){
 if(!owner())return
 const state=read(),r=calculate(state),i=r.grade.index,won=new Set(r.journal.flatMap(x=>x.succes)),last=r.journal.filter(x=>x.id!=='bilan-annuel').at(-1)
 const box=document.createElement('section')
 box.className='sc-fiche nk4-panel'
 box.innerHTML='<small>TRAINING · '+won.size+' / 108</small><h2>'+r.grade.nom+' · '+r.xp+' pts</h2><progress max="12375" value="'+Math.min(r.xp,12375)+'"></progress><p>'+(i===29?'Étoile Diamant acquise':r.xp>=12375?'Objectifs annuels à terminer':'Encore '+(r.grade.suivant-r.xp)+' pts avant le prochain palier')+'</p><p>'+r.brut+' pts de séance · '+r.uniques+' pts uniques</p><p>'+(online?'Synchronisé':'Suivi sur cet appareil')+'</p><details><summary>Mes 30 grades</summary><p>Jusqu’à 200 pts par semaine pour le programme réalisé, 25 pour les médailles de séance et 25 pour la progression. Les succès uniques s’ajoutent intégralement.</p><p>Diamant ★ exige 12 mois, 12 375 points et, par semestre, 90 % des séances prévues, 90 % d’échauffements et 9 semaines en progrès.</p><div class="nk4-grades"></div></details><details><summary>Mes 108 accomplissements</summary><div class="nk4-list"></div></details>'
 const list=box.querySelector('.nk4-list')
 for(const x of cat){
  const row=document.createElement('div')
  row.innerHTML=medal(x)+'<div><b>'+(won.has(x.id)?'✓ ':'')+x.titre+' · '+x.pts+' pts</b><br>'+x.condition+(x.semestre===2?' · Dès le 7ᵉ mois':'')+'</div>'
  if(!won.has(x.id))row.querySelector('i').style.filter='grayscale(1)'
  list.append(row)
 }
 const grades=box.querySelector('.nk4-grades')
 NEYKRA.seuils.forEach((v,n)=>{let b=button(grades,NEYKRA.grade(v,true).nom+' · '+v+(n<=i?' · Revoir':''),()=>promotion(n,true));b.disabled=n>i})
 if(last?.succes.length)button(box,'Revoir ma dernière séance',()=>{
  let wins=last.succes.map(id=>cat.find(x=>x.id===id)).filter(Boolean)
  scene(best(wins),wins,last,r,Math.max(0,state.seances.length-1),null)
 })
 if(i>state.seen)button(box,'Découvrir mon grade',()=>promotion(i));root.replaceChildren(box)
}
function safe(fn){return function(...args){try{return fn(...args)}catch(e){console.warn('Training V4 indisponible',e.name);return false}}}
function review(videos){
 const d=read()
 if(d.actions.some(x=>x.type==='tech'&&x.valideeParCoach))return
 const x=videos.find(x=>/^technique validée[.!]?$/im.test(String(x.rem||'').trim()))
 if(x)action('tech',{id:String(x.id)})
}
if(location.pathname.endsWith('/qa/training.html')){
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
w.NK4={review:safe(review),plan:safe(plan),finish:safe(finish),panel:safe(panel),action:safe(action),view:safe(view),owner,norm,stop:()=>{abortGrade?.();current?.();document.querySelectorAll('dialog.nk4').forEach(x=>x.close());api=null;online=false}}
 })(window,location.pathname.endsWith('/qa/training.html')?(()=>{
 const mem=new Map([['nk_token','"fictif"']])
 return {getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)}
})():window.localStorage)
