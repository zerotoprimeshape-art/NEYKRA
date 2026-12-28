/* Lot 3 : réglages personnels, indépendants du texte technique du coach. */
(function(){
'use strict';
const extra=['Hauteur du siège','Position du dossier','Hauteur de poulie','Position du boudin','Position de départ','Position des pieds','Inclinaison du banc (°)','Écartement de prise','Élastique','Couleur','Amplitude','Sécurités / butées',
  'BARRE PRIME','Distance','Fatgripz','Assise','Sangle à cliquer','Ajout de stabilité','Accessoire 1','Accessoire 2','Cuff','Sangle de tirage'];
const norm=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
const accessoires=new Set(['Fatgripz','Sangle à cliquer','Cuff','Sangle de tirage'].map(norm));
// Une seule valeur par accessoire dans le format texte existant (60 caractères).
function accessoire(f,attrs,esc){
  const value=String(f.value??'');
  const match=value.match(/^(oui|non)(?: · (.*))?$/i);
  const checked=match?norm(match[1])==='oui':!!value;
  const note=match?match[2]||'':value;
  return '<div class="nk-reg-row"><label style="display:flex;align-items:center;gap:7px;min-height:44px;overflow-wrap:anywhere">'+
    '<input type="checkbox" style="appearance:auto;flex:0 0 21px;width:21px;height:21px;min-height:21px;margin:0;accent-color:var(--acc,#85b9fa)"'+attrs+(checked?' checked':'')+'>'+
    '<span>'+esc(f.label)+'</span></label>'+
    '<input type="text" data-reg-detail maxlength="54" aria-label="Note · '+esc(f.label)+'" placeholder="Petite note" value="'+esc(note)+'"></div>';
}
function champs(texte){
  const first=String(texte||'').split(/\r?\n/)[0], out=[];
  const re=/(?:^|\s+)([^\[\]:]+?)\s*:\s*\[([^\]]*)\]/g;
  let m;
  while((m=re.exec(first))){
    let label=m[1].trim(), value=m[2].trim(), opts=[];
    if(!label||label.length>80)continue;
    const r=label.match(/\((\d+)\s*[–—-]\s*(\d+)\)/);
    if(r&&+r[2]>=+r[1]&&+r[2]-+r[1]<=30){for(let i=+r[1];i<=+r[2];i++)opts.push(String(i));}
    if(/^oui\s*\/\s*non$/i.test(value)){opts=['Oui','Non'];value='';}
    else if(/^élastique$/i.test(label)&&!opts.length)opts=['Oui','Non'];
    out.push({label,value,opts});
  }
  return out;
}
function modele(ex){
  const old=champs(ex.notes), base=champs(ex.notesBase??ex.notes);
  const fields=base.map(f=>({...f,value:old.find(x=>norm(x.label)===norm(f.label))?.value||f.value}));
  const saved=ex.reglages?.champs||{};
  for(const [label,value] of Object.entries(saved)){
    if(/^nk_elast/.test(label))continue; // classement des élastiques, géré par Training
    const f=fields.find(x=>norm(x.label)===norm(label));
    if(f)f.value=value;else fields.push({label,value,opts:label==='Élastique'?['Oui','Non']:[]});
  }
  return {fields,note:ex.reglages?.note||''};
}
// Le catalogue fourni par le serveur reste la référence, même si le client
// avait entièrement effacé ou modifié l'ancienne zone de texte.
function technique(texte){
  const lignes=String(texte??'').replace(/\r\n?/g,'\n').split('\n');
  if(champs(lignes[0]).length){
    lignes[0]=lignes[0].replace(/(?:^|\s+)([^\[\]:]+?)\s*:\s*\[([^\]]*)\]/g,(m,l)=>l.trim().length<=80?'':m).trim();
  }
  return lignes.join('\n').trim();
}
function contenu(ex){
  const base=ex.notesBase??ex.notes??'';
  const ancien=String(ex.notes??'');
  const texte=technique(base);
  const oldFields=champs(ancien),baseFields=champs(base);
  const extraLegacy=oldFields.some(f=>!baseFields.some(b=>norm(b.label)===norm(f.label)));
  const archive=ex.notesBase!=null&&ancien.trim()&&(technique(ancien)!==texte||extraLegacy)?ancien:'';
  return {texte,archive};
}
function taille(n){return Math.max(16,Math.min(26,Number(n)||18));}
function ouvrirConsignes(ex,esc,muscles,bouton,zoom,enregistrer){
  const precedent=document.querySelector('#nk-consignes-dialogue');if(precedent)return;
  const d=document.createElement('dialog');d.id='nk-consignes-dialogue';d.className='nk-consignes-dialogue';
  d.setAttribute('aria-labelledby','nk-consignes-titre');
  const c=contenu(ex);let z=taille(zoom);
  d.innerHTML='<header class="nk-consignes-entete"><h2 id="nk-consignes-titre">Consignes d’exécution</h2><button class="s nk-consignes-fermer" type="button" autofocus aria-label="Fermer les consignes">×</button></header>'+
    '<div class="nk-consignes-corps"><h3>'+esc(ex.nom||'')+'</h3>'+
    (muscles?'<div class="nk-consignes-muscles">'+muscles+'</div>':'')+
    (c.texte?'<div class="nk-consignes-zoom"><button type="button" class="s" data-zoom="-1" aria-label="Réduire le texte">A−</button><button type="button" class="s" data-zoom="1" aria-label="Agrandir le texte">A+</button></div><div class="nk-consignes-texte">'+esc(c.texte)+'</div>':'<p class="nk-consignes-vide">Aucune consigne technique disponible pour cet exercice.</p>')+'</div>';
  const texte=d.querySelector('.nk-consignes-texte');
  function appliquer(){if(texte)texte.style.fontSize=z+'px';d.querySelectorAll('[data-zoom]').forEach(b=>b.disabled=Number(b.dataset.zoom)<0?z<=16:z>=26);}
  appliquer();
  d.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{z=taille(z+Number(b.dataset.zoom));appliquer();enregistrer(z);});
  function fermer(){if(d.open)d.close();}
  d.querySelector('.nk-consignes-fermer').onclick=fermer;
  d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fermer();});
  d.addEventListener('close',()=>{d.remove();if(bouton.isConnected)bouton.focus({preventScroll:true});},{once:true});
  document.body.appendChild(d);d.showModal();
}
function html(ex,esc){
  const m=modele(ex);
  const archive=contenu(ex).archive;
  return '<div class="nk-reglages" id="nk-reglages"><div class="nk-reg-fields">'+m.fields.map((f,i)=>champ(f,i,esc)).join('')+'</div><label class="nk-reg-add"><span>Ajouter un réglage</span><select data-reg-add><option value="">Choisir…</option>'+extra.filter(l=>!m.fields.some(f=>norm(f.label)===norm(l))).map(l=>'<option>'+esc(l)+'</option>').join('')+'</select></label><label class="nk-reg-note"><span>Note personnelle</span><textarea rows="2" maxlength="350" data-reg-note placeholder="Repères, matériel, position…">'+esc(m.note)+'</textarea></label><small data-reg-status role="status">Mémorisé pour cet exercice.</small><button type="button" class="s" data-reg-retry hidden>Réessayer</button>'+(archive?'<details class="nk-reg-archive"><summary>Anciennes notes conservées</summary><p class="notes">'+esc(archive)+'</p></details>':'')+'</div>';
}
function champ(f,i,esc){
  const attrs=' data-reg-value="'+esc(f.label)+'" aria-label="'+esc(f.label)+'"';
  if(accessoires.has(norm(f.label)))return accessoire(f,attrs,esc);
  let input;
  if(f.opts.length){
    const opts=[...f.opts];if(f.value&&!opts.includes(f.value))opts.push(f.value);
    input='<select'+attrs+'><option value="">—</option>'+opts.map(x=>'<option value="'+esc(x)+'"'+(x===f.value?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
  }else if(/couleur/i.test(f.label)){
    const opts=['Noir','Rouge','Vert','Bleu','Jaune','Violet','Orange','Rose','Gris','Blanc'];
    if(f.value&&!opts.includes(f.value))opts.push(f.value);
    input='<select'+attrs+'><option value="">—</option>'+opts.map(x=>'<option value="'+esc(x)+'"'+(x===f.value?' selected':'')+'>'+esc(x)+'</option>').join('')+'<option value="__autre__">Autre couleur…</option></select>';
  }else input='<input type="text" maxlength="60"'+attrs+' value="'+esc(f.value)+'" placeholder="Repère réel">';
  return '<label class="nk-reg-row"><span>'+esc(f.label)+'</span>'+input+'</label>';
}
function snapshot(zone){
  const fields={};
  zone.querySelectorAll('[data-reg-value]').forEach(x=>{
    const key=x.dataset.regValue;
    if(x.type!=='checkbox'){fields[key]=x.value.trim();return;}
    const note=x.closest('.nk-reg-row').querySelector('[data-reg-detail]').value.trim();
    const state=x.checked?'Oui':'Non';
    fields[key]=note?state+' · '+note:(x.checked?'Oui':'');
  });
  return {champs:fields,note:zone.querySelector('[data-reg-note]').value.trim()};
}
function connecter(zone,ex,esc,save){
  if(!zone)return;
  let index=modele(ex).fields.length;
  const add=zone.querySelector('[data-reg-add]');
  const fields=zone.querySelector('.nk-reg-fields');
  const status=zone.querySelector('[data-reg-status]'),retry=zone.querySelector('[data-reg-retry]');
  const envoyer=()=>save(snapshot(zone),status,retry);
  add.addEventListener('change',()=>{let label=add.value;if(!label)return;fields.insertAdjacentHTML('beforeend',champ({label,value:'',opts:label==='Élastique'?['Oui','Non']:[]},index++,esc));add.remove(add.selectedIndex);add.value='';envoyer();});
  zone.addEventListener('input',e=>{if(e.target.matches('input[data-reg-value],input[data-reg-detail],textarea[data-reg-note]'))envoyer();});
  zone.addEventListener('change',e=>{let s=e.target;if(!s.matches('select[data-reg-value]'))return;if(s.value==='__autre__'){const i=document.createElement('input');i.type='text';i.maxLength=60;i.dataset.regValue=s.dataset.regValue;i.setAttribute('aria-label',s.dataset.regValue);i.placeholder='Couleur réelle';s.replaceWith(i);i.focus();}envoyer();});
  retry.onclick=envoyer;
}
window.NK_REGLAGES={champs,modele,html,connecter,snapshot,norm,technique,contenu,taille,ouvrirConsignes};
})();
