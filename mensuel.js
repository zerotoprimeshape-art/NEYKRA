/* Premium V3 lot 05 — synthèse de quatre semaines terminées, lecture et export local. */
(function(root){
'use strict';
const sem=x=>{const m=/^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(x??'').trim());return m&&+m[1]>0&&+m[1]<=104?+m[1]:null;};
const done=x=>/^termin[ée]e?$/i.test(String(x??'').trim());
const liste=v=>Array.isArray(v)?v:[];
const periodeValide=p=>!!p&&Number.isInteger(p.start)&&p.start>=1&&(p.start-1)%4===0&&p.end===p.start+3&&p.end<=104;
function periodes(roadmap){
 if(roadmap?.ok===false)return [];
 const map=new Map();
 for(const w of liste(roadmap?.semaines)){const n=sem(w?.s);if(!n)continue;map.set(n,map.has(n)?false:done(w.st));}
 const out=[];for(let end=4;end<=104;end+=4)if([end-3,end-2,end-1,end].every(n=>map.get(n)===true))out.push({start:end-3,end});return out;
}
const num=x=>x!==null&&x!==undefined&&/^\d+(?:[.,]\d+)?$/.test(String(x).trim())&&Number.isFinite(+String(x).replace(',','.'))&&+String(x).replace(',','.')<=Number.MAX_SAFE_INTEGER?+String(x).replace(',','.'):null;
function bilan(p,e,h,local){
 const periodeOK=periodeValide(p),range=n=>periodeOK&&n>=p.start&&n<=p.end;
 if(e?.ok===false)e=null;if(h?.ok===false)h=null;if(!periodeOK)local=null;
 let volumes=new Map(),ignore=new Set();
 for(const s of liste(e?.seances)){
   if(s?.i===undefined||s.i===null||typeof s.i!=='number'&&typeof s.i!=='string'||String(s.i).trim()==='')continue;
   for(const r of liste(s.tot)){if(!Array.isArray(r)||r.length<2)continue;const w=sem(r[0]),v=num(r[1]),k=JSON.stringify([String(s.i),w]);if(!w||!range(w))continue;if(volumes.has(k)||ignore.has(k)){volumes.delete(k);ignore.add(k);continue;}volumes.set(k,v);}
 }
 const valid=[...volumes.values()].filter(x=>x>0);
 const volume=valid.reduce((a,b)=>a+b,0);
 const entrainement=valid.length&&Number.isFinite(volume)&&volume<=Number.MAX_SAFE_INTEGER?{seances:valid.length,volume}:null;
 const rows=new Map(),ambigus=new Set(),A=root.NK_ACCOMPLISSEMENTS;
 if(periodeOK&&typeof A?.meilleur==='function'&&Array.isArray(h?.lignes))for(const l of h.lignes){
   const w=sem(l?.sem),nom=String(l?.nom??'').trim(),key=nom.normalize('NFC').toLowerCase();
   if(!w||w>p.end||!key||!/\S/.test(nom)||/assist[ée]|d[ée]lest|élastique/i.test(nom)||!Array.isArray(l.v))continue;
   if(l.v.slice(12).some(v=>v!=null&&String(v).trim()&&!/^[-—–]$/.test(String(v).trim()))){ambigus.add(key);continue;}
   if(!rows.has(key))rows.set(key,new Map());const group=rows.get(key);
   if(group.has(w)){ambigus.add(key);continue;}
   let series=[];for(let i=0;i<Math.min(l.v.length,12);i+=2)series.push({reps:l.v[i],kg:l.v[i+1]});
   const best=A.meilleur(series);group.set(w,{nom,best:Number.isFinite(best?.score)?best:null});
 }
 let records=[],comparaisons=0;
 for(const [key,group] of rows){
   if(ambigus.has(key))continue;
   let best=null,record=null;
   for(const [w,r] of [...group].sort((a,b)=>a[0]-b[0])){
     if(!r.best)continue;
     if(best&&range(w))comparaisons++;
     if(best&&r.best.score-best.score>Math.max(1,best.score,r.best.score)*1e-10&&range(w))record={nom:r.nom,semaine:w,avant:best,actuel:r.best};
     if(!best||r.best.score>best.score)best=r.best;
   }
   if(record)records.push(record);
 }
 records.sort((a,b)=>b.semaine-a.semaine||a.nom.localeCompare(b.nom,'fr'));
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 const hab=local?.habitudes, savoir=local?.connaissances;
 const habitudes=hab&&count(hab.joursObserves)&&hab.joursObserves>0&&hab.joursObserves<=28&&count(hab.tracking)&&count(hab.repas)&&hab.tracking<=hab.joursObserves&&hab.repas<=hab.joursObserves?{tracking:hab.tracking,repas:hab.repas,joursObserves:hab.joursObserves}:null;
 const connaissances=savoir&&count(savoir.fiches)&&count(savoir.quiz)&&(savoir.fiches>0||savoir.quiz>0)?{fiches:savoir.fiches,quiz:savoir.quiz}:null;
 const historiqueEtat=Array.isArray(h?.lignes)?(h.lignes.length?'incomparable':'vide'):'indisponible';
 return {periode:periodeOK?{start:p.start,end:p.end}:null,entrainement,records,recordsDisponibles:comparaisons>0,historiqueEtat,habitudes,connaissances};
}
let contexte=null;
function context(scope,w,verified){contexte=verified&&scope&&sem(w)?{scope,w:sem(w)}:null;}
function savoir(id,type){if(contexte&&['lu','quiz'].includes(type))return root.NK_REGULARITE?.noterSavoir(contexte.scope,contexte.w,id,type);}
const fr=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(n);
// Libellés et palette constituent la même projection pour la carte et le PNG.
// Accents repris de la Roadmap / progression NEYKRA, pas de nouvelle palette officielle.
const COULEURS=['#90aed6','#a78bfa','#6fcbbc','#e9a874'];
function lignes(b){
 const count=b.records.length;
 return [
  {titre:'Entraînement',valeur:b.entrainement?fr(b.entrainement.seances)+(b.entrainement.seances===1?' séance renseignée':' séances renseignées'):'Données indisponibles',detail:b.entrainement?fr(b.entrainement.volume)+' kg de volume enregistré':'Aucun volume positif exploitable pour cette période.',disponible:!!b.entrainement},
  {titre:'Records personnels',valeur:b.recordsDisponibles?count===0?'Aucun nouveau record':fr(count)+(count>1?' exercices avec un nouveau record':' exercice avec un nouveau record'):b.historiqueEtat==='vide'?'Historique vide':b.historiqueEtat==='incomparable'?'Comparaison indisponible':'Historique indisponible',detail:'Meilleures séries comparables de 5 à 15 répétitions.',disponible:b.recordsDisponibles},
  {titre:'Habitudes de suivi',valeur:b.habitudes?fr(b.habitudes.tracking)+' tracking · '+fr(b.habitudes.repas)+' repas':'Historique local indisponible',detail:b.habitudes?'Jours validés sur '+fr(b.habitudes.joursObserves)+' jours observés sur cet appareil.':'Les jours non observés ne sont pas comptés.',disponible:!!b.habitudes},
  {titre:'Connaissances',valeur:b.connaissances?fr(b.connaissances.fiches)+' fiches · '+fr(b.connaissances.quiz)+' quiz':'Historique local indisponible',detail:'Fiches explicitement marquées lues et quiz réussis.',disponible:!!b.connaissances}
 ];
}
function dessiner(c,b,logo){
 const g=c.getContext('2d');if(!g||!b?.periode)return false;
 const W=c.width,H=c.height; // Le format public reste 720 × 1280.
 const grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#141516');grad.addColorStop(1,'#101d36');g.fillStyle=grad;g.fillRect(0,0,W,H);
 const box=(x,y,w,h,r,color)=>{g.fillStyle=color;if(g.roundRect&&g.beginPath&&g.fill){g.beginPath();g.roundRect(x,y,w,h,r);g.fill();}else g.fillRect(x,y,w,h);};
 const font=(size,weight)=>{g.font=weight+' '+size+'px system-ui, sans-serif';};
 function wrap(s,max,size,weight){font(size,weight);const out=[];let line='';for(const word of String(s).replace(/[\u00a0\u202f]/g,' ').split(/\s+/)){const trial=line?line+' '+word:word;if(g.measureText(trial).width<=max){line=trial;continue;}if(line)out.push(line);line='';let chunk='';for(const ch of word){if(chunk&&g.measureText(chunk+ch).width>max){out.push(chunk);chunk='';}chunk+=ch;}line=chunk;}if(line)out.push(line);return out;}
 function text(x,y,s,size=34,color='#f4f8ff',weight=700,max=620,linesMax=1,align='center',min=17){let lines=wrap(s,max,size,weight);while(lines.length>linesMax&&size>min){size--;lines=wrap(s,max,size,weight);}g.fillStyle=color;g.textAlign=align;g.textBaseline='top';font(size,weight);lines.forEach((v,i)=>g.fillText(v,x,y+i*size*1.14,max));return lines.length*size*1.14;}
 if(logo?.naturalWidth&&logo.naturalHeight){const ratio=logo.naturalHeight/logo.naturalWidth,h=Math.min(110,320*ratio),w=h/ratio;g.save?.();if(g.save)g.globalCompositeOperation='screen';g.drawImage(logo,(W-w)/2,52,w,h);g.restore?.();}else text(W/2,80,'NEYKRA',30,'#b1c8e7',700);
 text(W/2,167,'Mon récap',52,'#f4f8ff',750);text(W/2,228,'S'+b.periode.start+' — S'+b.periode.end,30,'#b1c8e7',650);
 lignes(b).forEach((v,i)=>{const y=290+i*206;box(46,y,W-92,188,23,COULEURS[i]);box(48,y+2,W-96,184,21,'#202225');text(75,y+20,v.titre,27,COULEURS[i],650,W-150,1,'left');const vh=text(75,y+59,v.valeur,34,v.disponible?'#f4f8ff':'#b5b8be',750,W-150,1,'left',19);text(75,y+65+vh,v.detail,22,'#b5b8be',500,W-150,2,'left',15);});
 text(W/2,1134,'Données enregistrées · pas de classement',24,'#b5b8be',500,630,1);text(W/2,1198,'La précision au service de ta transformation.',25,'#b1c8e7',600,630,1);
 return true;
}
let actif=null;
async function ouvrir({roadmap,periode,scope,api,isCurrent}){
 const acces=()=>{try{return (!isCurrent||isCurrent())&&(!root.NK_ACCESS_READY||root.NK_ACCESS_READY())&&root.navigator?.onLine!==false;}catch(_){return false;}};
 if(!scope||typeof api!=='function'||!acces()||!periodeValide(periode)||!periodes(roadmap).some(p=>p.start===periode.start&&p.end===periode.end))return;
 actif?.();
 const doc=root.document,previousFocus=doc.activeElement,d=doc.createElement('dialog');d.className='nk-mensuel-dialog';d.setAttribute('aria-labelledby','nk-mensuel-title');
 d.innerHTML='<header class="nk-mensuel-head"><div><img data-logo alt="NEYKRA" width="132" height="42"><h2 id="nk-mensuel-title">Mon récap · S'+periode.start+' à S'+periode.end+'</h2></div><button class="s" type="button" data-fermer aria-label="Fermer">×</button></header><p data-info role="status">Vérification de la période…</p><div data-cartes></div><p data-note hidden>Les séances comptent si un volume positif est enregistré, sans déduire une clôture complète. Les données manquantes ne sont pas des échecs.</p><div class="nk-mensuel-actions" hidden><button class="p" data-visuel type="button" hidden>Créer mon visuel</button><button class="s" data-rejouer type="button" hidden>Rejouer la révélation</button><button class="s" data-video type="button" hidden>Vidéo des étapes du parcours</button></div><section data-export hidden aria-label="Visuel partageable"><canvas width="720" height="1280" aria-label="Aperçu du visuel partageable"></canvas><a data-download hidden>Télécharger le visuel PNG</a><p>Aucun nom, photo, poids, mensuration ni détail de santé inclus. Le partage reste ton choix.</p></section>';
 const style=doc.createElement('style');style.textContent=`
.nk-mensuel-dialog{box-sizing:border-box;width:min(94vw,680px);max-width:calc(100vw - 16px);max-height:92vh;max-height:92dvh;background:#141516;color:#e4e5e7;border:1px solid #485368;border-radius:20px;padding:14px;overflow:auto;overscroll-behavior:contain;margin:auto;scrollbar-color:#485368 #141516;font-family:var(--font,system-ui,sans-serif);line-height:1.4}
.nk-mensuel-dialog::backdrop{background:rgba(0,0,0,.76)}.nk-mensuel-dialog [hidden]{display:none!important}.nk-mensuel-dialog .nk-mensuel-head{position:static;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 0 12px;border:0;background:transparent}.nk-mensuel-head>div{min-width:0}.nk-mensuel-head img{display:block;width:132px;height:auto;max-width:100%;mix-blend-mode:screen;margin:0 0 3px}.nk-mensuel-dialog h2{color:#f4f8ff;margin:0;font:750 1.18rem/1.3 var(--font,system-ui,sans-serif);overflow-wrap:anywhere}.nk-mensuel-dialog [data-fermer]{flex:none;width:44px;height:44px;min-height:44px;padding:0;line-height:1;font-size:1.6rem;border-color:#485368}.nk-mensuel-dialog [data-info]{color:#b1c8e7;margin:0 0 12px;font-size:.81rem;line-height:1.45;overflow-wrap:anywhere}.nk-mensuel-dialog [data-cartes]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.nk-mensuel-card{min-width:0;box-sizing:border-box;padding:12px 12px 12px 14px;background:#202225;border:1px solid var(--nm-accent);border-radius:13px;overflow-wrap:anywhere;animation:nkMensuelReveal .36s both;animation-delay:calc(var(--i)*.12s)}.nk-mensuel-card h3{font-size:.87rem;font-weight:700;color:var(--nm-accent);margin:0 0 4px;line-height:1.35}.nk-mensuel-card strong{display:block;font-size:1.22rem;line-height:1.25;color:#f4f8ff;font-weight:750}.nk-mensuel-card[data-disponible=false] strong{font-size:1.05rem;color:#b5b8be}.nk-mensuel-card p{font-size:.77rem;line-height:1.45;color:#b5b8be;margin:5px 0 0}.nk-mensuel-card details{margin-top:7px}.nk-mensuel-card summary{min-height:44px;align-content:center;color:#d8c9f1;font-size:.8rem;cursor:pointer}.nk-mensuel-card ul{margin:0 0 3px;padding-left:17px;font-size:.8rem;line-height:1.5}.nk-mensuel-dialog [data-note]{color:#b5b8be;font-size:.75rem;line-height:1.5;margin:12px 2px 6px}.nk-mensuel-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 2px}.nk-mensuel-actions button{white-space:normal;overflow-wrap:anywhere;line-height:1.35;min-width:0;padding:10px;font-size:.87rem;min-height:44px}.nk-mensuel-actions [data-visuel]{grid-column:1/-1;background:#1b5eac}.nk-mensuel-dialog button:focus-visible,.nk-mensuel-dialog summary:focus-visible,.nk-mensuel-dialog a:focus-visible{outline:2px solid #b1c8e7;outline-offset:2px}.nk-mensuel-dialog [data-export]{background:#202225;border:1px solid #485368;border-radius:13px;padding:10px;margin-top:12px;text-align:center}.nk-mensuel-dialog canvas{display:block;width:min(100%,360px);height:auto;margin:0 auto 10px;border-radius:10px;background:#141516}.nk-mensuel-dialog [data-download]{display:block;padding:10px;min-height:44px;color:#b1c8e7;font-weight:700;overflow-wrap:anywhere}.nk-mensuel-dialog [data-export] p{font-size:.75rem;color:#b5b8be;margin:6px 0 0}@media(max-width:520px){.nk-mensuel-dialog [data-cartes]{grid-template-columns:minmax(0,1fr)}}@media(max-width:350px){.nk-mensuel-actions{grid-template-columns:minmax(0,1fr)}}@keyframes nkMensuelReveal{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.nk-mensuel-card{animation:none}}
 `;d.append(style);doc.body.append(d);d.showModal();
 const $=s=>d.querySelector(s),info=$('[data-info]'),zone=$('[data-cartes]'),canvas=$('canvas'),link=$('[data-download]'),replay=$('[data-rejouer]'),visual=$('[data-visuel]'),exportZone=$('[data-export]');
 let dead=false,url='',logo=null;
 const valid=()=>!dead&&d.isConnected&&acces();
 function clearExport(){if(url){root.URL.revokeObjectURL(url);url='';}link.hidden=true;link.removeAttribute('href');exportZone.hidden=true;}
 function close(){if(dead)return;dead=true;clearInterval(guard);root.removeEventListener?.('offline',check);root.removeEventListener?.('pagehide',close);clearExport();const g=canvas.getContext('2d');g?.clearRect(0,0,canvas.width,canvas.height);if(d.open)d.close();d.remove();if(actif===close)actif=null;if(acces()&&previousFocus?.isConnected)previousFocus.focus({preventScroll:true});}
 function check(){if(!valid())close();}
 const guard=setInterval(check,200);actif=close;root.addEventListener?.('offline',check);root.addEventListener?.('pagehide',close);d.addEventListener('close',close);d.addEventListener('cancel',e=>{e.preventDefault();close();});$('[data-fermer]').onclick=close;$('[data-fermer]').focus();
 const img=$('[data-logo]');img.onload=()=>{if(valid())logo=img;};img.onerror=()=>{img.hidden=true;};img.src='images/logo-neykra.png';
 const safe=q=>Promise.resolve().then(()=>valid()?api(q,18000):null).then(v=>v?.ok===true?v:null).catch(()=>null);
 // Revalider AVANT de lire les agrégats, pas seulement avant le rendu.
 const confirm=await safe({a:'roadmap'});
 if(!valid()){close();return;}
 if(!periodes(confirm).some(p=>p.start===periode.start&&p.end===periode.end)){info.textContent='Impossible de confirmer cette période terminée. Reviens après actualisation de la Roadmap.';return;}
 info.textContent='Lecture des données enregistrées…';
 const [e,h,local]=await Promise.all([safe({a:'evolution'}),safe({a:'historique'}),Promise.resolve().then(()=>valid()?root.NK_REGULARITE?.resumeMensuel(scope,periode):null).catch(()=>null)]);
 if(!valid()){close();return;}
 const b=bilan(periode,e,h,local);
 function render(){
   if(!valid()){close();return;}zone.replaceChildren();
   lignes(b).forEach((v,i)=>{const card=doc.createElement('article');card.className='nk-mensuel-card';card.dataset.mensuelCarte=String(i);card.dataset.disponible=String(v.disponible);card.style.setProperty('--i',i);card.style.setProperty('--nm-accent',COULEURS[i]);
     for(const [tag,txt] of [['h3',v.titre],['strong',v.valeur],['p',v.detail]]){const el=doc.createElement(tag);el.textContent=txt;card.append(el);}
     if(i===1&&b.records.length){const det=doc.createElement('details'),sum=doc.createElement('summary'),ul=doc.createElement('ul');sum.textContent='Voir mes records';for(const r of b.records){const li=doc.createElement('li');li.textContent=r.nom+' · S'+r.semaine+' : '+fr(r.actuel.reps)+' × '+fr(r.actuel.kg)+' kg';ul.append(li);}det.append(sum,ul);card.append(det);}
     zone.append(card);
   });
 }
 render();info.textContent='Quatre semaines terminées · synthèse des données enregistrées.';$('[data-note]').hidden=false;$('.nk-mensuel-actions').hidden=false;
 replay.hidden=false;replay.onclick=render;visual.hidden=false;const video=$('[data-video]');if(root.NK_PARCOURS_STORY?.ouvrir){video.hidden=false;video.onclick=()=>{if(!valid()){close();return;}close();root.NK_PARCOURS_STORY.ouvrir({roadmap:confirm,api,periode,isCurrent:acces});};}

 visual.onclick=()=>{
   if(!valid()){close();return;}clearExport();visual.disabled=true;
   try{if(!dessiner(canvas,b,logo))throw Error('canvas');exportZone.hidden=false;
     canvas.toBlob(blob=>{if(!valid()){close();return;}visual.disabled=false;if(!blob){clearExport();info.textContent='Visuel indisponible sur ce navigateur.';return;}if(url)root.URL.revokeObjectURL(url);url=root.URL.createObjectURL(blob);link.href=url;link.download='neykra-s'+periode.start+'-s'+periode.end+'.png';link.hidden=false;info.textContent='Visuel prêt, créé sur ton appareil.';},'image/png');
   }catch(_){visual.disabled=false;clearExport();info.textContent='Visuel indisponible sur ce navigateur.';}
 };
 link.onclick=e=>{if(!valid()){e.preventDefault();close();}};
}
root.NK_MENSUEL=Object.freeze({periodes,bilan,context,savoir,lignes,dessiner,ouvrir,fermer:()=>actif?.()});
})(typeof window==='undefined'?globalThis:window);
