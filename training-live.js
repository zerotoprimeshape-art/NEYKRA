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
 const cards=[],groups=new Set()
 for(const x of [...wins].sort((a,b)=>Number(b.portee==='parcours')-Number(a.portee==='parcours')||b.pts-a.pts)){
  if(!groups.has(x.k)&&cards.length<4){cards.push(x);groups.add(x.k)}
 }
 if(detail.storyValide&&!detail.storyValide())return true
 scene(cards,wins,line,r,d.seances.length-1,detail.storyValide)
 ;(previous||row).shown=true;save(d)
 return true
}
function medal(x){return '<i class="nk4-med" style="background-position:'+((x.tile%12)*100/11)+'% '+(Math.floor(x.tile/12)*100/8)+'%"></i>'}
function button(root,label,fn){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;root.append(b);return b
}
let current
function music(src,host){
 current?.()
 const a=new Audio(src),who=owner()
 let stopped=false
 const enabled=()=>!!w.NK_SON?.estActif?.()&&!document.hidden&&owner()===who
 const play=()=>{if(enabled())a.play().then(()=>{if(stopped)a.pause();else b.hidden=true}).catch(()=>{if(!stopped)b.hidden=false})}
 const b=button(host,'Activer le son',play);b.hidden=true
 function check(){if(!enabled())stop()}
 function stop(){stopped=true;a.pause();b.remove();w.removeEventListener('nk-son-change',check);w.removeEventListener('pagehide',stop);document.removeEventListener('visibilitychange',check);if(current===stop)current=null}
 current=stop;w.addEventListener('nk-son-change',check);w.addEventListener('pagehide',stop);document.addEventListener('visibilitychange',check);play()
 return stop
}
function scene(cards,wins,line,r,index,valid){
 if(document.querySelector("dialog.nk4[open]"))return
 const who=owner(),d=document.createElement('dialog'),quote=mots[index%mots.length]
 d.className='nk4';d.id='nk-acc-scene';d.setAttribute('aria-label','Fin de séance')
 d.innerHTML='<header><img src="images/logo-neykra.png" alt="NEYKRA"><small>FIN DE SÉANCE</small></header><main><div class="nk4-focus"></div><div class="nk4-row"></div><div class="nk4-end" hidden><strong>'+wins.length+' accomplissement'+(wins.length>1?'s':'')+' · +'+(line.score+line.bonus)+' pts</strong><small>CODE D’HONNEUR　//　'+String(index%mots.length+1).padStart(3,'0')+'</small><p></p><details><summary>Voir les points</summary>'+wins.map(x=>'<div>'+x.titre+' · +'+x.pts+'</div>').join('')+'</details></div></main><footer></footer>'
 const foot=d.querySelector('footer'),focus=d.querySelector('.nk4-focus'),rail=d.querySelector('.nk4-row'),end=d.querySelector('.nk4-end'),q=end.querySelector('p')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('nk_acc_reduire_v1')==='1'
 let timers=[],done=false,stop=()=>{}
 const after=(fn,t)=>timers.push(setTimeout(fn,t))
 const alive=()=>who===owner()&&(!valid||valid())
 const clear=()=>{timers.forEach(clearTimeout);stop()}
 function close(show){
  clear();document.removeEventListener('visibilitychange',hide);w.removeEventListener('pagehide',hide);d.close();d.remove()
  if(show&&alive()&&r.grade.index>read().seen)promotion(r.grade.index)
 }
 function hide(){if(document.hidden||!alive())close(false)}
 function recap(skip){
  done=true;focus.hidden=true;rail.innerHTML=cards.map(x=>'<div>'+medal(x)+'<span>'+x.titre+'</span></div>').join('')
  end.hidden=false;next.textContent='Poursuivre'
  if(skip){clear();q.textContent=quote}
  else {let i=0;function type(){q.textContent=quote.slice(0,++i);if(i<quote.length)after(type,48)}after(type,900)}
 }
 d.addEventListener('close',()=>{clear();document.removeEventListener('visibilitychange',hide);w.removeEventListener('pagehide',hide);d.remove()},{once:true})
 const next=button(foot,'Passer',()=>done?close(true):recap(true))
 d.oncancel=e=>{e.preventDefault();next.click()}
 document.body.append(d);d.showModal();document.addEventListener('visibilitychange',hide);w.addEventListener('pagehide',hide)
 if(reduced)return recap(true)
 stop=music('acier.mp3',foot)
 cards.forEach((x,i)=>{
  after(()=>{if(!alive())return close(false);focus.innerHTML=medal(x)+'<h2>'+x.titre+'</h2><p>'+x.condition+'</p><b>+'+x.pts+' pts</b>'},i*3000)
  after(()=>{const tile=document.createElement('div');tile.innerHTML=medal(x)+'<span>'+x.titre+'</span>';rail.append(tile)
   const from=focus.querySelector('i'),to=tile.querySelector('i')
   if(from&&to.animate){let a=from.getBoundingClientRect(),b=to.getBoundingClientRect();to.animate([{transform:'translate('+(a.x+a.width/2-b.x-b.width/2)+'px,'+(a.y+a.height/2-b.y-b.height/2)+'px) scale('+(a.width/b.width)+')'},{transform:'none'}],{duration:500,easing:'ease-out'})}
   focus.innerHTML=''},i*3000+2380)
 })
 after(()=>recap(false),cards.length*3000)
}
function badge(i){
 if(i<0)return ''
 const tier=Math.floor(i/6),n=i%6
 return '<svg viewBox="0 0 120 135" width="118" aria-hidden="true" fill="'+['#d08a50','#dce5ef','#ffce46','#b997ff','#45c0ff'][tier]+'">'+(n===5?'<path d="M60 1 65 13 79 14 68 23 71 36 60 29 49 36 52 23 41 14 55 13Z"/>':'')+Array.from({length:Math.min(5,n+1)},(_,k)=>'<path style="animation-delay:'+(.15*k)+'s" transform="translate(0 '+(37+15*k)+')" d="M12 25 60 0 108 25 108 36 60 11 12 36Z"/>').join('')+'</svg>'
}
function promotion(i,replay=false){
 if(i<0||i>29)return
 const d=document.createElement('dialog'),name=NEYKRA.grade(NEYKRA.seuils[i],true).nom
 d.className='nk4 nk4-rank'
 d.innerHTML='<header><img src="images/logo-neykra.png" alt="NEYKRA"><small>GRADE TRAINING</small></header><main><small>'+(replay?'REVOIR LA PROMOTION':'NOUVEAU GRADE')+'</small>'+badge(i)+'<h2>'+name+'</h2><p>'+NEYKRA.seuils[i].toLocaleString('fr-FR')+' points de grade</p></main><footer></footer>'
 document.body.append(d);d.showModal()
 const footer=d.querySelector('footer'),stop=music('heritage.mp3',footer)
 const hide=()=>{if(document.hidden)d.close()}
 d.onclose=()=>{stop();d.remove();document.removeEventListener('visibilitychange',hide)}
 document.addEventListener('visibilitychange',hide)
 button(footer,'Continuer',()=>d.close())
 if(!replay){const state=read();state.seen=i;save(state)}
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
  scene(wins.slice(0,4),wins,last,r,Math.max(0,state.seances.length-1),null)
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
   save({debut:0,plan:[],seances:[],actions:[],seen:29,week:{}})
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
   const dialog=document.querySelector('dialog.nk4[open]')
   dialog.querySelector('footer').addEventListener('click',e=>{
     if(!dialog.open&&e.target.tagName==='BUTTON')w.NK4Trio()
   })
 }
 w.NK4Diamant=()=>promotion(29,true)
 w.NK4Trio=()=>{
   const grades=[0,14,29]
   function next(){
     if(document.hidden||!grades.length)return
     promotion(grades.shift())
     const d=document.querySelector('dialog.nk4-rank[open]')
     d.querySelector('footer').addEventListener('click',e=>{
       if(!d.open&&e.target.tagName==='BUTTON')next()
     })
   }
   next()
 }

}
w.NK4={review:safe(review),plan:safe(plan),finish:safe(finish),panel:safe(panel),action:safe(action),view:safe(view),owner,norm,stop:()=>{current?.();document.querySelectorAll('dialog.nk4').forEach(x=>x.close());api=null;online=false}}
 })(window,location.pathname.endsWith('/qa/training.html')?(()=>{
 const mem=new Map([['nk_token','"fictif"']])
 return {getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)}
})():window.localStorage)
