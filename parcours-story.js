/* Rétrospective NEYKRA : données du compte courant, vidéo créée sur l'appareil. */
(function () {
'use strict';
const W=720,H=1280, sec=4.5;
let active=null;
const number=x=>{if(x==null||String(x).trim()==='')return null;const n=Number(String(x).replace(',','.'));return Number.isFinite(n)?n:null;};
const week=x=>number(String(x??'').replace(/^S(?:emaine)?\s*/i,''));
const completed=w=>/TERMIN/i.test(w.st||'');
const phase=w=>String((w.ch||[]).find(c=>c[0]==='Phase')?.[1]||'').trim().replace(/^[-–—]+$/,'');
const fmt=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(n);
function preparer(roadmap,evolution,mesures,photos,pseudo,include=false){
 const all=(roadmap?.semaines||[]).filter(w=>week(w.s)>0&&(phase(w)||/COURS|TERMIN/i.test(w.st||''))).sort((a,b)=>week(a.s)-week(b.s));
 if(!all.length||!all.every(completed))return [];
 const weeks=new Set(all.map(w=>week(w.s))), last=Math.max(...weeks);
 const scenes=[{type:'intro',name:pseudo||'',title:'Ton aventure',sub:'NEYKRA'}];
 scenes.push({type:'number',title:'Tu es allé au bout.',value:fmt(weeks.size),sub:'semaines terminées'});
 const phases=[];
 for(const w of all){const p=phase(w);if(!p)continue;const prev=phases.at(-1),s=week(w.s);if(prev&&prev.name===p&&prev.end===s-1)prev.end=s;else phases.push({name:p,start:s,end:s});}
 for(let i=0;i<phases.length;i+=4)scenes.push({type:'phases',title:'Les étapes franchies',rows:phases.slice(i,i+4)});
 const milestones=[...weeks].filter(n=>n%8===0);
 if(milestones.length)scenes.push({type:'milestones',title:'Les grands rendez-vous',rows:milestones.map(n=>'S'+n),sub:'Les semaines clés terminées'});
 let volume=0, sessions=0;const tracked=new Set();
 for(const s of evolution?.seances||[])for(const p of s.tot||[]){const n=week(p[0]),v=number(p[1]);if(weeks.has(n)&&v>0){tracked.add(n);volume+=v;sessions++;}}
 if(tracked.size)scenes.push({type:'number',title:'Ta régularité à la salle',value:fmt(sessions),sub:'Séances avec volume renseigné'});
 if(tracked.size)scenes.push({type:'number',title:'Le travail à la salle',value:fmt(volume)+' kg',sub:'Volume d’entraînement renseigné',foot:fmt(tracked.size)+' semaines avec un volume enregistré'});
 if(include){
  const js=(mesures?.jalons||[]).map(week),a=js.indexOf(0),b=js.indexOf(last);
  if(a>=0&&b>=0){const rows=NK_MES.lignes(mesures).filter(l=>/nombril|tour de taille|poitrine|bras|cuisse|hanches|mollet/i.test(l.l||'')).map(l=>({name:l.l,from:number(l.v?.[a]),to:number(l.v?.[b])})).filter(l=>l.from>0&&l.to>0);if(rows.length)scenes.push({type:'measure',title:'Tes mensurations',rows:rows.slice(0,4),last});}
  const pairs=['face','dos','profil','bras'].map(p=>({pose:p,from:(photos||[]).find(x=>week(x.jalon)===0&&x.pose===p&&x.image),to:(photos||[]).find(x=>week(x.jalon)===last&&x.pose===p&&x.image)})).filter(p=>p.from&&p.to);
  for(const p of pairs)scenes.push({type:'photo',title:'Ton évolution en images',pair:p,last});
 }
 scenes.push({type:'final',name:pseudo||'',title:'Bravo.',sub:'À toi d’écrire la suite.'});
 return scenes;
}
const pauseMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function draw(c,s,t,total,logo){
 const g=c.getContext('2d');const reduced=pauseMotion(); const pos=Math.min(total-0.001,t), idx=Math.floor(pos/sec), p=(pos%sec)/sec, d=s[idx]||s.at(-1);
 const grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#080e20');grad.addColorStop(.55,'#090e18');grad.addColorStop(1,'#101d36');g.fillStyle=grad;g.fillRect(0,0,W,H);
 const glow=g.createRadialGradient(W*.5,H*.47,0,W*.5,H*.47,550);glow.addColorStop(0,'#2179ff25');glow.addColorStop(1,'#00000000');g.fillStyle=glow;g.fillRect(0,0,W,H);
 g.strokeStyle='#7db8ff18';g.lineWidth=1;for(let i=0;i<8;i++){g.beginPath();g.moveTo(-100,850+i*55);g.lineTo(800,500+i*55);g.stroke();}
 const line=(txt,y,size=36,color='#f4f8ff',weight=700,max=620)=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+size+'px system-ui, sans-serif';while(g.measureText(String(txt)).width>max&&size>15){size--;g.font=weight+' '+size+'px system-ui, sans-serif';}g.fillText(String(txt),W/2,y);};
 if(logo?.naturalWidth){g.save();g.globalCompositeOperation='screen';const h=360*logo.naturalHeight/logo.naturalWidth;g.drawImage(logo,180,105-h/2,360,h);g.restore();}else line('N E Y K R A',90,25,'#c4ddff',600);
 for(let i=0;i<s.length;i++){const w=(W-100-(s.length-1)*6)/s.length;g.fillStyle='#ffffff25';g.fillRect(50+i*(w+6),190,w,5);if(i<=idx){g.fillStyle='#6eb1ff';g.fillRect(50+i*(w+6),190,w*(i<idx?1:p),5);}}
 g.save();g.globalAlpha=reduced?1:Math.min(1,.65+p*5);g.translate(0,reduced?0:Math.max(0,1-p*6)*20);
 line(d.title,285,45,'#d7e8ff',650);
 if(d.type==='intro'||d.type==='final'){
  const r=d.type==='final'?210:160;
  for(let i=0;i<12;i++){const a=i*Math.PI/6+(reduced?0:p*.22);g.strokeStyle=i%3===0?'#84c6ff':'#3568a677';g.lineWidth=3;g.beginPath();g.moveTo(360+Math.cos(a)*r,575+Math.sin(a)*r);g.lineTo(360+Math.cos(a)*(r+32),575+Math.sin(a)*(r+32));g.stroke();}
  line(d.type==='intro'?'NEYKRA':'✓',570,d.type==='intro'?86:150,'#83bcff',800);
  if(d.name)line(d.name,790,56,'#fff',700);
  if(d.type==='final'){
  if(!reduced){for(let i=0;i<54;i++){const a=i*2.39996,r=120+((i*37)%140)+p*75,x=360+Math.cos(a)*r,y=570+Math.sin(a)*r;g.fillStyle=i%4===0?'#e7c68c':i%3===0?'#e4f2ff':'#8fc5ff';g.globalAlpha=.25+.65*Math.sin(Math.PI*Math.min(1,p+.1));g.beginPath();g.arc(x,y,2+i%4,0,Math.PI*2);g.fill();}g.globalAlpha=1;}
  line(d.sub,900,38,'#d7e8ff',500);
 }
  else line(d.sub&&d.sub!=='NEYKRA'?d.sub:'Le chemin que tu as parcouru.',900,32,'#d7e8ff',500);
 }else if(d.type==='number'){
  line(d.value,585,122,'#91c7ff',800);line(d.sub,725,38,'#fff',600);if(d.foot)line(d.foot,810,29,'#a8b8cd',500);
 }else if(d.type==='phases'||d.type==='measure'){
  const y=470;d.rows.forEach((r,i)=>{const yy=y+i*145;g.fillStyle='#ffffff0a';g.fillRect(65,yy-48,590,115);line(r.name,yy-13,30,'#f4f8ff',700);line(d.type==='phases'?(r.start===r.end?'S'+r.start:'S'+r.start+' — S'+r.end):fmt(r.from)+' → '+fmt(r.to)+' cm',yy+29,35,'#9ccfff',650);});
  if(d.type==='measure')line('S0 → S'+d.last,385,30,'#91c7ff',600);
 }else if(d.type==='milestones'){
  const cols=Math.min(3,d.rows.length);d.rows.forEach((r,i)=>{const x=120+(i%cols)*(480/Math.max(1,cols-1)),y=535+Math.floor(i/cols)*110;g.fillStyle='#1d3c63';g.beginPath();g.arc(cols===1?360:x,y,47,0,Math.PI*2);g.fill();g.fillStyle='#b9daff';g.textAlign='center';g.font='bold 30px system-ui';g.fillText(r,cols===1?360:x,y);});line(d.sub,920,30,'#fff',500);
 }else if(d.type==='photo'){
  const pair=d.pair;[pair.from.image,pair.to.image].forEach((img,i)=>{const x=35+i*330,y=420,ww=320,hh=650,scale=Math.min(ww/img.naturalWidth,hh/img.naturalHeight);const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;g.fillStyle='#02060d';g.fillRect(x,y,ww,hh);g.drawImage(img,x+(ww-iw)/2,y+(hh-ih)/2,iw,ih);g.fillStyle='#d5e8ff';g.font='bold 28px system-ui';g.textAlign='center';g.fillText(i?'S'+d.last:'S0',x+ww/2,385);});
 }g.restore();
 line('La précision au service de ta transformation.',1195,25,'#9aabc2',500);
}
function img(src){return new Promise(resolve=>{const i=new Image();if(!src.startsWith('data:'))i.crossOrigin='anonymous';i.onload=()=>resolve(i);i.onerror=()=>resolve(null);i.src=src;});}
function moisDisponibles(roadmap){
 const all=roadmap?.semaines||[], done=new Set(all.filter(completed).map(w=>week(w.s))), months=[];
 for(let end=4;end<=Math.max(0,...done);end+=4){if([end-3,end-2,end-1,end].every(n=>done.has(n)))months.push({start:end-3,end});}
 return months;
}
function ouvrir({roadmap,api,isCurrent,periode}){
 if(periode){
   if(!moisDisponibles(roadmap).some(p=>p.start===periode.start&&p.end===periode.end))return;
   roadmap={...roadmap,semaines:roadmap.semaines.filter(w=>week(w.s)>=periode.start&&week(w.s)<=periode.end)};
 }
 function preparerStory(r,e,m,p,nom,include){
  const scenes=preparer(r,e,m,p,nom,include&&!periode);
  if(periode&&scenes.length){scenes[0].title='Tes quatre semaines';scenes[0].sub='S'+periode.start+' – S'+periode.end;scenes[1].title='Un mois de travail';scenes.at(-1).sub='Continue à ton rythme.';}
  return scenes;
 }

 if(active)active();if(!preparerStory(roadmap).length)return;
 const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','nk-retro-title');dialog.style.cssText='width:min(94vw,540px);max-height:92dvh;overflow:auto;background:#111722;color:#edf4ff;border:1px solid #344964;border-radius:22px;padding:18px;box-sizing:border-box;';
 dialog.innerHTML='<header style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2 id="nk-retro-title" style="margin:0">Ma rétrospective NEYKRA</h2><button type="button" aria-label="Fermer" style="border:1px solid #536a85;background:#1b2738;color:white;border-radius:10px;min-width:44px;min-height:44px">✕</button></header><p>Revis les étapes de ton parcours, à partir de tes données enregistrées.</p><label style="display:flex;align-items:center;gap:10px;margin:12px 0"><input type="checkbox" data-private style="width:22px;height:22px;min-width:22px;min-height:22px;flex:0 0 22px;margin:0;accent-color:#69aaff"> Inclure mes photos et mensurations</label><p data-note role="status" style="font-size:13px;color:#b1c2d8"></p><canvas width="720" height="1280" style="display:block;width:auto;max-width:100%;height:min(50dvh,520px);margin:12px auto;border-radius:14px;background:#080e20" aria-label="Aperçu de la rétrospective"></canvas><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center"><button class="p" data-play type="button">Lancer ma rétrospective</button><button data-pause type="button" style="border:1px solid #526c89;background:#1c2a3d;color:#eef6ff;border-radius:10px;padding:12px;min-height:44px;font:inherit" hidden>Pause</button><button data-export type="button" style="border:1px solid #526c89;background:#1c2a3d;color:#eef6ff;border-radius:10px;padding:12px;min-height:44px;font:inherit" hidden>Créer la vidéo</button><a data-download hidden style="padding:10px;color:#a6d2ff">Télécharger la vidéo</a></div>';
 if(periode){dialog.querySelector('h2').textContent='Mon récap · S'+periode.start+' à S'+periode.end;dialog.querySelector('label').hidden=true;dialog.querySelector('label').style.display='none';}
 document.body.append(dialog);dialog.showModal();
 const $=s=>dialog.querySelector(s),c=$('canvas'),note=$('[data-note]'),play=$('[data-play]'),pause=$('[data-pause]'),opt=$('[data-private]'),exp=$('[data-export]'),download=$('[data-download]');
 let scenes=[],logo=null,raf=0,elapsed=0,start=0,playing=false,rec=null,stream=null,url='',generation=0,dead=false;
 const valid=()=>!dead&&dialog.isConnected&&(!isCurrent||isCurrent());
 function stop(){playing=false;cancelAnimationFrame(raf);}
 function clearVideo(){download.hidden=true;if(url){URL.revokeObjectURL(url);url='';}download.removeAttribute('href');}
 function close(){if(dead)return;dead=true;clearInterval(guard);generation++;stop();if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());clearVideo();dialog.remove();if(active===close)active=null;}
 const guard=setInterval(()=>{if(!valid())close();},500);active=close;dialog.addEventListener('close',close);$('header button').onclick=()=>dialog.close();
 const canExport=typeof MediaRecorder!=='undefined'&&typeof c.captureStream==='function';
 const types=['video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];const type=canExport&&typeof MediaRecorder.isTypeSupported==='function'?types.find(x=>MediaRecorder.isTypeSupported(x)):null;
 let pseudo=window.NK_SUCCES?.profilScore()?.pseudo||'';
 scenes=preparerStory(roadmap,null,null,null,pseudo);draw(c,scenes,0,scenes.length*sec,logo);
 img('images/logo-neykra.png').then(i=>{if(valid()){logo=i;if(!playing)draw(c,scenes,elapsed,scenes.length*sec,logo);}});
 function tick(now){if(!valid()){close();return;}if(!playing)return;elapsed=(now-start)/1000;const total=scenes.length*sec;draw(c,scenes,Math.min(elapsed,total),total,logo);
 if(elapsed>=total){stop();pause.hidden=true;play.textContent='Rejouer';play.disabled=false;opt.disabled=false;if(rec?.state==='recording')rec.stop();else exp.hidden=!type;return;}raf=requestAnimationFrame(tick);}
 function begin(){stop();elapsed=0;playing=true;start=performance.now();pause.hidden=!!rec;play.disabled=!!rec;pause.textContent='Pause';raf=requestAnimationFrame(tick);}
 async function safe(q){try{return await api(q);}catch(_){return null;}}
 async function load(){const id=++generation;stop();clearVideo();play.disabled=true;opt.disabled=true;exp.hidden=true;pause.hidden=true;note.textContent='Préparation de ton parcours…';
 const include=opt.checked;const [e,m,ps,profil]=await Promise.all([safe({a:'evolution'}),include?safe({a:'photo_mesures'}):null,include?safe({a:'photo_liste'}):null,pseudo?null:safe({a:'succes'})]);if(!valid()||id!==generation)return;if(profil&&!profil.besoinPseudo)pseudo=profil.pseudo||'';
 let photos=[];if(include){const last=Math.max(...roadmap.semaines.filter(completed).map(w=>week(w.s)));const items=ps?.photos||[];
 const requested=['face','dos','profil','bras'].flatMap(p=>{const a=items.find(x=>x.pose===p&&week(x.jalon)===0),b=items.find(x=>x.pose===p&&week(x.jalon)===last);return a&&b?[a,b]:[];});
 photos=(await Promise.all(requested.map(async x=>{const r=await safe({a:'photo_donnee',id:x.id});if(!valid()||!/^data:image\/(jpeg|png|webp);base64,/i.test(r?.data||''))return null;const image=await img(r.data);return image?{...x,image}:null;}))).filter(Boolean);}
 if(!valid()||id!==generation)return;scenes=preparerStory(roadmap,e,m,photos,pseudo,include);note.textContent=include&&!scenes.some(x=>x.type==='photo')?'Aucune paire de photos S0 / dernière semaine disponible.':'';play.disabled=false;play.textContent='Rejouer';exp.hidden=!type;opt.disabled=false;begin();}
 play.onclick=load;pause.onclick=()=>{if(playing){stop();pause.textContent='Reprendre';}else{playing=true;start=performance.now()-elapsed*1000;pause.textContent='Pause';raf=requestAnimationFrame(tick);}};
 opt.onchange=()=>{stop();generation++;clearVideo();scenes=preparerStory(roadmap,null,null,null,pseudo);elapsed=0;draw(c,scenes,0,scenes.length*sec,logo);pause.hidden=true;exp.hidden=true;play.textContent='Lancer ma rétrospective';note.textContent='';};
 exp.onclick=()=>{if(!type||!valid())return;stop();clearVideo();const chunks=[];try{stream=c.captureStream(30);rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:3500000});rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null;rec=null;if(!valid())return;opt.disabled=false;play.disabled=false;exp.hidden=false;note.textContent=chunks.length?'Vidéo prête. Elle reste sur ton appareil.':'La vidéo n’a pas pu être créée.';if(!chunks.length)return;url=URL.createObjectURL(new Blob(chunks,{type}));download.href=url;download.download='neykra-retrospective.'+(type.includes('mp4')?'mp4':'webm');download.hidden=false;};rec.onerror=()=>{note.textContent='Export indisponible sur ce navigateur.';stop();if(rec?.state==='recording')rec.stop();};play.disabled=true;opt.disabled=true;exp.hidden=true;note.textContent='Création de la vidéo en cours… Garde cet écran ouvert.';draw(c,scenes,0,scenes.length*sec,logo);rec.start();begin();}catch(e){stream?.getTracks().forEach(t=>t.stop());rec=null;play.disabled=false;opt.disabled=false;exp.hidden=false;note.textContent='Export indisponible sur ce navigateur.';}};
}
window.NK_PARCOURS_STORY={preparer,moisDisponibles,ouvrir,fermer:()=>active?.()};
})();
