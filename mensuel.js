/* Lot 23 — synthèse déterministe de quatre semaines terminées. */
(function(root){
'use strict';
const sem=x=>{const m=/^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(x??'').trim());return m&&+m[1]>0&&+m[1]<=104?+m[1]:null;};
const done=x=>/^termin[ée]e?$/i.test(String(x??'').trim());
function periodes(roadmap){
 const map=new Map();
 for(const w of roadmap?.semaines||[]){const n=sem(w.s);if(!n)continue;map.set(n,map.has(n)?false:done(w.st));}
 const out=[];for(let end=4;end<=104;end+=4)if([end-3,end-2,end-1,end].every(n=>map.get(n)===true))out.push({start:end-3,end});return out;
}
const num=x=>x!==null&&x!==undefined&&/^\d+(?:[.,]\d+)?$/.test(String(x).trim())&&Number.isFinite(+String(x).replace(',','.'))?+String(x).replace(',','.'):null;
function bilan(p,e,h,local){
 const range=n=>n>=p.start&&n<=p.end;
 let volumes=new Map(),ignore=new Set();
 for(const s of e?.seances||[]){
   if(s.i===undefined||s.i===null||String(s.i).trim()==='')continue;
   for(const r of s.tot||[]){const w=sem(r[0]),v=num(r[1]),k=String(s.i)+'|'+w;if(!w||!range(w))continue;if(volumes.has(k)||ignore.has(k)){volumes.delete(k);ignore.add(k);continue;}volumes.set(k,v);}
 }
 const valid=[...volumes.values()].filter(x=>x>0);
 const entrainement=Array.isArray(e?.seances)&&valid.length?{seances:valid.length,volume:valid.reduce((a,b)=>a+b,0)}:null;
 const rows=new Map(),ambigus=new Set(),A=root.NK_ACCOMPLISSEMENTS;
 if(A&&Array.isArray(h?.lignes))for(const l of h.lignes){
   const w=sem(l?.sem),nom=String(l?.nom??'').trim(),key=nom.normalize('NFC').toLowerCase();
   if(!w||w>p.end||!key||!/\S/.test(nom)||/assist[ée]|d[ée]lest|élastique/i.test(nom)||!Array.isArray(l.v))continue;
   if(l.v.slice(12).some(v=>v!=null&&String(v).trim()&&!/^[-—–]$/.test(String(v).trim()))){ambigus.add(key);continue;}
   if(!rows.has(key))rows.set(key,new Map());const group=rows.get(key);
   if(group.has(w)){ambigus.add(key);continue;}
   let series=[];for(let i=0;i<Math.min(l.v.length,12);i+=2)series.push({reps:l.v[i],kg:l.v[i+1]});
   group.set(w,{nom,best:A.meilleur(series)});
 }
 let records=[];
 for(const [key,group] of rows){
   if(ambigus.has(key))continue;
   let best=null,record=null;
   for(const [w,r] of [...group].sort((a,b)=>a[0]-b[0])){
     if(!r.best)continue;
     if(best&&r.best.score-best.score>Math.max(1,best.score,r.best.score)*1e-10&&range(w))record={nom:r.nom,semaine:w,avant:best,actuel:r.best};
     if(!best||r.best.score>best.score)best=r.best;
   }
   if(record)records.push(record);
 }
 records.sort((a,b)=>b.semaine-a.semaine||a.nom.localeCompare(b.nom,'fr'));
 return {periode:{start:p.start,end:p.end},entrainement,records,recordsDisponibles:!!A&&Array.isArray(h?.lignes),habitudes:local?.habitudes||null,connaissances:local?.connaissances||null};
}
let contexte=null;
function context(scope,w,verified){contexte=verified&&scope&&sem(w)?{scope,w:sem(w)}:null;}
function savoir(id,type){if(contexte&&['lu','quiz'].includes(type))return root.NK_REGULARITE?.noterSavoir(contexte.scope,contexte.w,id,type);}
const fr=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(n);
function lignes(b){
 return [
  {titre:'Entraînement',valeur:b.entrainement?fr(b.entrainement.seances)+' séances renseignées':'Données indisponibles',detail:b.entrainement?fr(b.entrainement.volume)+' kg de volume enregistré':'Aucun volume positif exploitable pour cette période.'},
  {titre:'Records personnels',valeur:b.recordsDisponibles?fr(b.records.length)+' exercice(s) avec un nouveau record':'Historique indisponible',detail:'Comparaison des meilleures séries de 5 à 15 répétitions, sur les exercices non ambigus.'},
  {titre:'Habitudes de suivi',valeur:b.habitudes?fr(b.habitudes.tracking)+' tracking · '+fr(b.habitudes.repas)+' repas':'Historique local indisponible',detail:b.habitudes?'Jours validés sur '+fr(b.habitudes.joursObserves)+' jours observés sur cet appareil.':'Les jours non observés ne sont pas comptés.'},
  {titre:'Connaissances',valeur:b.connaissances?fr(b.connaissances.fiches)+' fiches · '+fr(b.connaissances.quiz)+' quiz':'Historique local indisponible',detail:'Fiches explicitement marquées lues et quiz réussis, sans supposer la maîtrise.'}
 ];
}
function dessiner(c,b,logo){
 const g=c.getContext('2d');const W=c.width,H=c.height;
 const grad=g.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#080e20');grad.addColorStop(1,'#101d36');g.fillStyle=grad;g.fillRect(0,0,W,H);
 const text=(x,y,s,size=34,color='#f4f8ff',weight=700,max=620)=>{g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+size+'px system-ui, sans-serif';while(g.measureText(String(s)).width>max&&size>16){size--;g.font=weight+' '+size+'px system-ui, sans-serif';}g.fillText(String(s),x,y);};
 if(logo?.naturalWidth){const h=360*logo.naturalHeight/logo.naturalWidth;g.drawImage(logo,180,90-h/2,360,h);}else text(360,90,'N E Y K R A',30,'#a5ceff');
 text(360,190,'MES QUATRE SEMAINES',44);text(360,250,'S'+b.periode.start+' — S'+b.periode.end,36,'#91c7ff');
 const items=lignes(b);
 items.forEach((v,i)=>{const y=315+i*175;g.fillStyle='#182a43';g.fillRect(45,y,630,145);text(360,y+40,v.titre,30,'#a0b9d1',600);text(360,y+93,v.valeur,38,'#f4f8ff',800);});
 text(360,1080,'Données enregistrées · pas de classement',25,'#a8b8cd',500);
 text(360,1205,'La précision au service de ta transformation.',25,'#91c7ff',500);
}
let actif=null;
async function ouvrir({roadmap,periode,scope,api,isCurrent}){
 if(!scope||!periodes(roadmap).some(p=>p.start===periode?.start&&p.end===periode?.end))return;
 actif?.();
 const doc=root.document,d=doc.createElement('dialog');d.className='nk-mensuel-dialog';d.setAttribute('aria-labelledby','nk-mensuel-title');
 d.innerHTML='<header><h2 id="nk-mensuel-title">Mon récap · S'+periode.start+' à S'+periode.end+'</h2><button class="s" type="button" data-fermer aria-label="Fermer">×</button></header><p data-info role="status">Préparation de tes données…</p><div data-cartes></div><div class="nk-mensuel-actions"><button class="s" data-rejouer type="button" hidden>Rejouer la révélation</button><button class="p" data-visuel type="button" hidden>Créer mon visuel</button><button class="s" data-video type="button" hidden>Vidéo des étapes du parcours</button><a data-download hidden>Télécharger le visuel PNG</a></div><canvas width="720" height="1280" hidden aria-label="Aperçu du visuel partageable"></canvas>';
 const style=doc.createElement('style');style.textContent='.nk-mensuel-dialog{box-sizing:border-box;width:min(94vw,540px);max-height:92dvh;background:#111722;color:#edf4ff;border:1px solid #344964;border-radius:20px;padding:16px;overflow:auto}.nk-mensuel-dialog header{display:flex;align-items:center;justify-content:space-between;gap:8px}.nk-mensuel-dialog h2{margin:0;font-size:20px}.nk-mensuel-dialog [hidden]{display:none!important}.nk-mensuel-dialog [data-cartes]{display:grid;gap:8px}.nk-mensuel-card{padding:14px;background:#17283f;border:1px solid #344964;border-radius:13px;overflow-wrap:anywhere;animation:nkMensuelReveal .4s both;animation-delay:calc(var(--i)*.16s)}.nk-mensuel-card h3{font-size:14px;color:#a6c9ff;margin:0 0 5px}.nk-mensuel-card strong{font-size:18px}.nk-mensuel-card p{font-size:12px;color:#b1c2d8;margin:5px 0 0}.nk-mensuel-card ul{margin:8px 0;padding-left:18px;font-size:13px}.nk-mensuel-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}.nk-mensuel-actions a{padding:10px;color:#a6d2ff}.nk-mensuel-dialog canvas{display:block;width:min(100%,290px);height:auto;margin:8px auto;border-radius:14px}@keyframes nkMensuelReveal{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.nk-mensuel-card{animation:none}}';d.append(style);doc.body.append(d);d.showModal();
 const $=s=>d.querySelector(s),info=$('[data-info]'),zone=$('[data-cartes]'),canvas=$('canvas'),link=$('[data-download]'),replay=$('[data-rejouer]'),visual=$('[data-visuel]');
 let dead=false,url='',logo=null;
 const valid=()=>!dead&&d.isConnected&&(!isCurrent||isCurrent());
 function close(){if(dead)return;dead=true;clearInterval(guard);if(url)root.URL.revokeObjectURL(url);d.remove();if(actif===close)actif=null;}
 const guard=setInterval(()=>{if(!valid())close();},400);actif=close;d.addEventListener('close',close);$('[data-fermer]').onclick=()=>d.close();
 const safe=q=>Promise.resolve().then(()=>api(q,18000)).catch(()=>null);
 const [confirm,e,h,local]=await Promise.all([safe({a:'roadmap'}),safe({a:'evolution'}),safe({a:'historique'}),Promise.resolve(root.NK_REGULARITE?.resumeMensuel(scope,periode)).catch(()=>null)]);
 if(!valid()){close();return;}
 if(!periodes(confirm).some(p=>p.start===periode.start&&p.end===periode.end)){info.textContent='Impossible de confirmer cette période terminée. Reviens après actualisation de la Roadmap.';return;}
 const b=bilan(periode,e,h,local);
 function render(){
   zone.replaceChildren();
   lignes(b).forEach((v,i)=>{const card=doc.createElement('article');card.className='nk-mensuel-card';card.dataset.mensuelCarte=String(i);card.style.setProperty('--i',i);
     for(const [tag,txt] of [['h3',v.titre],['strong',v.valeur],['p',v.detail]]){const el=doc.createElement(tag);el.textContent=txt;card.append(el);}
     if(i===1&&b.records.length){const det=doc.createElement('details'),sum=doc.createElement('summary'),ul=doc.createElement('ul');sum.textContent='Voir mes records';for(const r of b.records){const li=doc.createElement('li');li.textContent=r.nom+' · S'+r.semaine+' : '+fr(r.actuel.reps)+' × '+fr(r.actuel.kg)+' kg';ul.append(li);}det.append(sum,ul);card.append(det);}
     zone.append(card);
   });
 }
 render();info.textContent='Quatre semaines terminées. Les séances sont comptées lorsqu’un volume positif est enregistré, sans déduire une clôture complète. Les données manquantes ne sont pas des échecs.';
 replay.hidden=false;replay.onclick=render;visual.hidden=false;const video=$('[data-video]');if(root.NK_PARCOURS_STORY?.ouvrir){video.hidden=false;video.onclick=()=>{if(!valid())return;close();root.NK_PARCOURS_STORY.ouvrir({roadmap:confirm,api,periode,isCurrent});};}
 const img=new root.Image();img.onload=()=>{if(valid())logo=img;};img.src='images/logo-neykra.png';
 visual.onclick=()=>{
   if(!valid())return;dessiner(canvas,b,logo);canvas.hidden=false;visual.disabled=true;link.hidden=true;
   canvas.toBlob(blob=>{if(!valid())return;visual.disabled=false;if(!blob){info.textContent='Visuel indisponible sur ce navigateur.';return;}if(url)root.URL.revokeObjectURL(url);url=root.URL.createObjectURL(blob);link.href=url;link.download='neykra-s'+periode.start+'-s'+periode.end+'.png';link.hidden=false;info.textContent='Visuel prêt, créé sur ton appareil. Aucun nom, photo, poids, mensuration ni détail de santé inclus. Le partage reste ton choix.';},'image/png');
 };
}
root.NK_MENSUEL=Object.freeze({periodes,bilan,context,savoir,lignes,dessiner,ouvrir,fermer:()=>actif?.()});
})(typeof window==='undefined'?globalThis:window);
