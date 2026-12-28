/* Données personnelles : information, accord signé à la première ouverture, consultation et retrait.
   Le serveur garde la preuve (nom, date, version du texte). Sans réponse « rgpd » du serveur, rien ne s'affiche. */
(function(root){
'use strict';
// Changer VERSION redemande l'accord à tout le monde. À faire seulement si le texte change sur le fond.
const VERSION='2026-12-22';
const RESPONSABLE={nom:'Jérôme Manissier, entrepreneur individuel (EI), coach NEYKRA. SIRET : 930 059 365 00013',mail:'zerotoprimeshape@gmail.com'};
const CONTACT='<a href="mailto:'+RESPONSABLE.mail+'">'+RESPONSABLE.mail+'</a>';
const TEXTE=[
 ['Qui est responsable de tes données ?','<p>'+RESPONSABLE.nom+'. Pour toute question ou demande : '+CONTACT+'.</p>'],
 ['Quelles données, et pour quoi faire ?','<ul><li><b>Ton compte</b> : nom, contact, lien personnel, offre et paiements. Pour gérer ton suivi.</li><li><b>Ton entraînement</b> : séances, charges, remarques. Pour construire et adapter ton programme.</li><li><b>Ton corps et ta santé</b> : poids, mensurations, sommeil, alimentation, activité, douleurs, maladie, compléments, et les documents ou analyses que tu choisis d’ajouter. Pour adapter ton suivi à ta situation.</li><li><b>Tes photos et vidéos</b> : photos de progression, vidéos d’exercices et corrections. Pour suivre ton évolution et corriger ta technique.</li></ul><p>La sauvegarde automatique chiffrée permet de retrouver tes favoris, courses, habitudes, quiz, préférences, réglages photo, brouillons et données des calculateurs sur tes appareils. Tu peux la mettre en pause depuis le bandeau. La sauvegarde Mindset est facultative et fait l’objet d’un choix séparé.</p><p>Tes données ne sont ni vendues, ni utilisées pour de la publicité. Aucune photo ou vidéo n’est publiée sans une autorisation séparée de ta part.</p><p>NEYKRA est un suivi sportif. Il ne remplace pas un avis médical.</p>'],
 ['Sur quelle base ?','<p>Ton compte et ton entraînement : le suivi que tu as demandé. Les paiements : aussi les obligations comptables. Tes données de santé : ton accord explicite. Tes photos et vidéos : ton accord, donné à part.</p>'],
 ['Qui peut les voir ?','<p>Ton coach. Les autres clients ne voient que ce que tu décides de partager dans la communauté.</p><p>Des prestataires techniques interviennent pour faire fonctionner l’application :</p><ul><li><b>Google</b> : stockage de ton suivi, de tes photos et de tes vidéos, polices d’affichage.</li><li><b>GitHub</b> : mise en ligne de l’application.</li><li><b>Anthropic</b> : analyse d’une photo de repas ou d’une recette, seulement si tu utilises cette fonction.</li><li><b>ElevenLabs</b> : sous-titres des vidéos de correction, à partir de la voix du coach.</li><li><b>Open Food Facts</b> : recherche d’un produit quand tu scannes un code-barres.</li><li><b>YouTube, Cloudflare et jsDelivr</b> : lecture de vidéos et outils de lecture de documents.</li></ul><p>Certains sont situés aux États-Unis : des données peuvent donc être traitées hors de l’Union européenne, dans le cadre des garanties prévues par ces prestataires.</p>'],
 ['Combien de temps ?','<p>Pendant toute la durée de ton suivi, puis 12 mois au maximum, pour te permettre de reprendre. Elles sont ensuite supprimées. Les factures et paiements sont conservés 10 ans, comme la loi l’impose. La preuve de ton accord est conservée 5 ans après la fin du suivi.</p><p>Une copie de tes dernières données reste aussi sur ton téléphone pour un affichage rapide et l’usage sans réseau.</p>'],
 ['Quels sont tes droits ?','<p>Tu peux demander à consulter, corriger, récupérer, limiter ou supprimer tes données, et t’opposer à certains usages. Écris à '+CONTACT+' : tu auras une réponse sous un mois.</p><p>Tu peux retirer ton accord à tout moment en envoyant un e-mail à '+CONTACT+'. Le retrait entraîne l’arrêt du suivi. Le retrait ne remet pas en cause ce qui a été fait avant.</p><p>Si tu estimes que tes droits ne sont pas respectés, tu peux t’adresser à la <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener">CNIL</a>.</p>']
];
const L_SANTE='J’accepte que mon coach utilise mes données de santé et de suivi (poids, mensurations, sommeil, alimentation, douleurs, documents que j’ajoute) pour adapter mon suivi.';
const L_IMAGES='J’accepte que mon coach utilise mes photos et vidéos pour suivre mon évolution et corriger ma technique.';
const L_MINDSET='J’accepte la sauvegarde chiffrée de mes réponses et de mes versions Mindset sur mon compte NEYKRA pour les retrouver sur mes appareils.';
const CHOIX_MS='<label class="nk-rgpd-c"><input type="checkbox" name="mindset"><span>'+L_MINDSET+'<small>Facultatif. Sinon, elles restent sur cet appareil. Tu peux changer ce choix dans Mes données.</small></span></label>';
let compte='',etat=null,api=null,boite=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const jour=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});};
// Le suivi vu par le coach s'ouvre dans un cadre en lecture seule : il ne signe jamais à la place du client.
const vueCoach=()=>location.href==='about:srcdoc'||root.parent!==root;
const signe=()=>!!etat&&etat.v===VERSION&&!!etat.sante;
const autoriseMS=()=>!vueCoach()&&signe()&&etat.mindset===true;
function informerMS(){
 root.dispatchEvent(new Event('nk-accord-suivi'));
 if(autoriseMS())root.NK_MINDSET?.reprendreSauvegarde?.();
}
const texte=()=>TEXTE.map(x=>'<details><summary>'+x[0]+'</summary>'+x[1]+'</details>').join('');
const erreur=e=>e?.err==='RESEAU'?'Connexion nécessaire pour enregistrer ton choix.':'Ton choix n’a pas pu être enregistré. Réessaie dans un instant.';
function style(){
 if(document.getElementById('nk-rgpd-css'))return;
 const s=document.createElement('style');s.id='nk-rgpd-css';
 s.textContent='.nk-rgpd{box-sizing:border-box;margin:auto;padding:0;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--txt);font-family:var(--font);width:min(94vw,520px);max-width:94vw;max-height:calc(100dvh - 24px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.nk-rgpd::backdrop{background:rgba(8,9,11,.9)}.nk-rgpd-in{padding:20px 18px}.nk-rgpd h2{margin:0 0 8px;font-size:22px;line-height:1.2;color:var(--txt);outline:0}.nk-rgpd p,.nk-rgpd li{font-size:15px;line-height:1.5;margin:0 0 10px}.nk-rgpd ul{margin:0 0 10px;padding-left:18px}.nk-rgpd a{color:var(--acc2)}.nk-rgpd details{border-top:1px solid var(--line)}.nk-rgpd summary{padding:13px 0;font-size:15px;font-weight:700;cursor:pointer}.nk-rgpd .nk-rgpd-textes{border-bottom:1px solid var(--line);margin:12px 0 16px}.nk-rgpd label.nk-rgpd-c{display:flex;gap:12px;align-items:flex-start;padding:12px;margin:0 0 10px;border:1px solid var(--line);border-radius:12px;background:var(--card2);font-size:15px;line-height:1.45}.nk-rgpd label.nk-rgpd-c input{flex:none;width:24px;height:24px;margin:0;accent-color:var(--acc)}.nk-rgpd label small{display:block;margin-top:4px;color:var(--mut);font-size:13px}.nk-rgpd label.nk-rgpd-n{display:block;font-size:14px;margin:4px 0 14px}.nk-rgpd label.nk-rgpd-n input{box-sizing:border-box;width:100%;margin-top:6px;font-size:16px}.nk-rgpd button{width:100%;min-height:48px;margin:0 0 10px}.nk-rgpd button:disabled{opacity:.45}.nk-rgpd [role=status]{min-height:1.4em;margin:0;color:var(--acc2)}';
 document.head.append(s);
}
function ouvrirBoite(html,bloquante){
 style();boite?.remove();
 const d=boite=document.createElement('dialog');d.className='nk-rgpd';d.setAttribute('aria-labelledby','nk-rgpd-t');
 d.innerHTML='<div class="nk-rgpd-in">'+html+'</div>';
 d.addEventListener('cancel',e=>{if(bloquante)e.preventDefault();});
 // Android ferme malgré tout la fenêtre au deuxième « retour » : elle revient tant que l'accord manque.
 d.addEventListener('close',()=>{if(bloquante&&d.isConnected&&boite===d&&!signe())setTimeout(()=>{if(d.isConnected&&!d.open)d.showModal();},0);else if(!bloquante)d.remove();});
 document.body.append(d);d.showModal();d.scrollTop=0;return d;
}
function fermer(){const d=boite;boite=null;if(d){d.close();d.remove();}}
async function envoyer(corps){const c=compte,r=await api(Object.assign({a:'rgpd',v:VERSION},corps));if(c===compte){etat=r.rgpd||null;informerMS();}return r;}
function demanderAccord(){
 if(boite?.dataset.accord&&boite.open)return;
 const maj=etat&&etat.sante&&etat.v!==VERSION,retire=etat&&!etat.sante;
 const d=ouvrirBoite('<h2 id="nk-rgpd-t" tabindex="-1" autofocus>Tes données, ton accord</h2><p>'+(maj?'Le texte a changé. Relis-le et donne à nouveau ton accord pour continuer.':retire?'Tu as retiré ton accord. Ton suivi est en pause. Tu peux le reprendre en signant à nouveau.':'Avant de commencer, voici comment NEYKRA utilise tes données. Ton coach s’en sert uniquement pour ton suivi.')+'</p><p>Si tu souhaites retirer ton consentement, envoie un e-mail à '+CONTACT+'. Cela entraînera l’arrêt de ton suivi. Ton abonnement en cours reste soumis aux conditions de ton contrat.</p><div class="nk-rgpd-textes">'+texte()+'</div><form><label class="nk-rgpd-c"><input type="checkbox" name="sante"><span>'+L_SANTE+'<small>Nécessaire : sans cet accord, le suivi ne peut pas fonctionner.</small></span></label><label class="nk-rgpd-c"><input type="checkbox" name="images"><span>'+L_IMAGES+'<small>Facultatif : tu peux accepter plus tard.</small></span></label>'+CHOIX_MS+'<label class="nk-rgpd-n">Ton prénom et ton nom, pour signer<input name="nom" autocomplete="name" maxlength="80"></label><button class="p" type="submit" disabled>J’ai lu et je signe</button><p role="status"></p></form><p>Une question avant de signer, ou tu préfères refuser ? Écris à '+CONTACT+'.</p>',true);
 d.dataset.accord='1';
 const f=d.querySelector('form'),b=f.querySelector('button'),m=f.querySelector('[role=status]');
 const pret=()=>{b.disabled=!(f.sante.checked&&f.nom.value.trim().length>=3);};f.oninput=f.onchange=pret;
 f.onsubmit=async e=>{e.preventDefault();if(b.disabled)return;b.disabled=true;m.textContent='Enregistrement…';
  try{await envoyer({op:'signer',nom:f.nom.value.trim(),sante:true,images:f.images.checked,mindset:f.mindset.checked});if(signe())fermer();else throw {};}
  catch(x){m.textContent=erreur(x);pret();}};
}
// Comptes antérieurs au choix Mindset. Ne pas redemander la signature du suivi.
function choixMS(){
 if(boite?.open||document.querySelector('dialog[open]')||!signe()||vueCoach())return;
 const d=ouvrirBoite('<h2 id="nk-rgpd-t" tabindex="-1" autofocus>Retrouver Mindset sur tes appareils</h2><form>'+CHOIX_MS+'<button class="p" type="submit">Enregistrer mon choix</button><p role="status"></p></form>',false);
 d.dataset.msChoix='1';
 const f=d.querySelector('form'),b=f.querySelector('button');
 f.onsubmit=async e=>{
  e.preventDefault();if(b.disabled)return;b.disabled=true;
  try{
   const value=f.mindset.checked;
   await envoyer({op:'mindset',mindset:value,precedent:null});
   if(etat?.mindset!==value)throw Error();
   if(boite===d)fermer();
  }catch(x){b.disabled=false;f.querySelector('[role=status]').textContent='Choix non confirmé. Rouvre ton suivi pour vérifier.'}
 };
}
function demanderImages(){
 return new Promise((ok,ko)=>{
  const d=ouvrirBoite('<h2 id="nk-rgpd-t" tabindex="-1" autofocus>Tes photos et vidéos</h2><p>'+L_IMAGES+'</p><p>Elles ne sont vues que par ton coach et ne sont jamais publiées sans une autorisation séparée. Tu peux retirer ton accord à tout moment en envoyant un e-mail à '+CONTACT+'.</p><button class="p" type="button" data-oui>J’accepte</button><button class="s" type="button" data-non>Pas maintenant</button><p role="status"></p>',false);
  let fait=false;d.addEventListener('close',()=>{if(!fait)ko({err:'RGPD_IMAGES'});});
  d.querySelector('[data-non]').onclick=fermer;
  d.querySelector('[data-oui]').onclick=async e=>{e.target.disabled=true;try{await envoyer({op:'images',images:true});fait=true;fermer();ok();}catch(x){e.target.disabled=false;d.querySelector('[role=status]').textContent=erreur(x);}};
 });
}
function mesDonnees(){
 const lecture=vueCoach(),ligne=(t,x)=>'<li>'+t+' : <b>'+(x?'accepté le '+esc(jour(x)):'non accepté')+'</b></li>';
 const d=ouvrirBoite('<h2 id="nk-rgpd-t" tabindex="-1" autofocus>Mes données</h2>'+(etat?'<ul>'+ligne('Données de santé et de suivi',etat.sante)+ligne('Photos et vidéos',etat.images)+ligne('Sauvegarde Mindset',etat.mindset&&etat.mindsetDate)+(etat.nom?'<li>Signé par '+esc(etat.nom)+'</li>':'')+'</ul>':'<p>Tes choix s’afficheront ici dès que la connexion sera rétablie.</p>')+'<div class="nk-rgpd-textes">'+texte()+'</div>'+(etat&&!lecture?'<button class="s" type="button" data-ms>'+(autoriseMS()?'Suspendre la sauvegarde Mindset':'Autoriser la sauvegarde Mindset')+'</button><button class="s" type="button" data-images>'+(etat.images?'Retirer mon accord photos et vidéos':'Accepter les photos et vidéos')+'</button><button class="s" type="button" data-sante>Retirer mon accord et arrêter le suivi</button>':'')+'<button class="p" type="button" data-f>Fermer</button><p role="status"></p>',false);
 const m=d.querySelector('[role=status]'),bi=d.querySelector('[data-images]'),bs=d.querySelector('[data-sante]');
 d.querySelector('[data-f]').onclick=fermer;
 const bm=d.querySelector('[data-ms]');
 if(bm)bm.onclick=async()=>{
  const value=!autoriseMS();
  if(!confirm(value?L_MINDSET:'Arrêter la synchronisation Mindset sur tous tes appareils ? Les copies existantes seront conservées.'))return;
  bm.disabled=true;
  try{await envoyer({op:'mindset',mindset:value,precedent:etat.mindsetDate||null});if(etat?.mindset!==value)throw Error();mesDonnees();}
  catch(x){bm.disabled=false;m.textContent='Choix non confirmé. Rouvre ton suivi pour vérifier.';}
 };
 if(bi)bi.onclick=async()=>{bi.disabled=true;m.textContent='Enregistrement…';try{await envoyer({op:'images',images:!etat.images});mesDonnees();}catch(x){bi.disabled=false;m.textContent=erreur(x);}};
 if(bs)bs.onclick=async()=>{if(!bs.dataset.sur){bs.dataset.sur='1';bs.textContent='Confirmer : arrêter mon suivi';m.textContent='L’application sera bloquée et ton coach sera prévenu. Pour supprimer tes données, écris-lui.';return;}
  bs.disabled=true;try{await envoyer({op:'retirer'});fermer();demanderAccord();}catch(x){bs.disabled=false;m.textContent=erreur(x);}};
}
root.NK_RGPD={
 VERSION,ouvrir:mesDonnees,mindsetAutorise:autoriseMS,
 suiviAutorise:token=>!!token&&compte===token&&!vueCoach()&&signe(),
 verifier(token,r,appel){
  const avant=autoriseMS(),ancien=compte;
  compte=token;api=appel;etat=r&&typeof r==='object'?r:null;
  if(ancien!==token||avant!==autoriseMS())informerMS();
  if(r==null||vueCoach())return; // r===false : jamais signé. serveur qui ne connaît pas encore cet accord, ou vue du coach
  if(signe()){
   if(boite?.dataset.accord)fermer();
   if(typeof etat.mindset!=='boolean')choixMS();
   else if(boite?.dataset.msChoix)fermer();
   return;
  }
  demanderAccord();
 },
 // Vrai si l'envoi d'une photo ou d'une vidéo doit d'abord être autorisé.
 imagesAValider:()=>!!etat&&!etat.images&&!vueCoach(),
 demanderImages
};
document.addEventListener('click',e=>{if(e.target.closest?.('[data-rgpd]'))mesDonnees();});
})(window);
