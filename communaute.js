(function () {
  'use strict';

  const champs = [
    {cle:'pseudo', titre:'Prénom ou pseudonyme', longueur:45},
    {cle:'instagram', titre:'Compte Instagram', longueur:31, exemple:'@toncompte'},
    {cle:'ville', titre:'Ville', longueur:80, exemple:'Ex. Toulon'},
    {cle:'salle', titre:'Salle de musculation', longueur:100, exemple:'Ex. Nom et quartier de la salle'}
  ];
  const erreurs = {
    CHAMPS:'Vérifie les informations cochées. Pour Instagram, indique ton nom d’utilisateur.',
    CONFLIT:'Tes choix ont été modifiés ailleurs. Ferme ce formulaire et actualise ton profil.',
    CONSENTEMENT:'Ton profil doit être publié pour consulter l’annuaire.'
  };
  const msg = e => erreurs[e?.err] || 'La communauté est indisponible pour le moment. Réessaie dans un instant.';
  let detacher;

  function ouvrir(v,api,esc) {
    if(detacher)detacher();
    const racine=document.createElement('section');
    racine.className='commun';
    v.replaceChildren(racine);
    let profil=null, annuaire=null, formulaire=null;
    let filtre={ville:'',salle:''}, page=0, retour='', messageProfil='';
    let revisionProfil=0, revisionListe=0, retrait=false, actif=true, occupe=false;

    function encore() {return actif&&racine.isConnected;}
    function appeler(op,args) {return api(Object.assign({a:'ma_communaute',op},args));}
    function chargerProfil() {
      const r=++revisionProfil;
      messageProfil='Chargement…';
      dessiner();
      return appeler('profil').then(p=>{
        if(!encore()||r!==revisionProfil)return;
        profil=p;messageProfil='';
        if(!p.actif)annuaire=null;
        dessiner();
        if(p.actif)chargerAnnuaire();
      }).catch(e=>{if(encore()&&r===revisionProfil){profil=null;annuaire=null;messageProfil=msg(e);dessiner();}});
    }

    async function chargerAnnuaire() {
      if(!encore()||!profil?.actif||retrait||occupe)return;
      const r=++revisionListe;
      if(!annuaire)afficherAnnuaire('Chargement…');
      try{
        const rep=await appeler('annuaire',{...filtre,page});
        if(!encore()||r!==revisionListe||retrait)return;
        annuaire=rep;
        afficherAnnuaire();
      }catch(e){
        if(!encore()||r!==revisionListe||retrait)return;
        annuaire=null;
        if(e?.err==='CONSENTEMENT'){chargerProfil();return;}
        afficherAnnuaire(msg(e),true);
      }
    }

    function ligne(titre,valeur) {
      return '<div><dt>'+titre+'</dt><dd>'+valeur+'</dd></div>';
    }
    function carte(p) {
      const ig=typeof p.instagram==='string'&&/^[a-zA-Z0-9._]{1,30}$/.test(p.instagram)
        ? '<a href="https://www.instagram.com/'+encodeURIComponent(p.instagram)+'/" target="_blank" rel="noopener noreferrer" aria-label="'+esc('Ouvrir Instagram pour @'+p.instagram)+'">@'+esc(p.instagram)+'</a>' : '';
      const rgI=window.NK_SUCCES&&window.NK_SUCCES.tier?window.NK_SUCCES.tier(Number(p.sc)||0):['bronze','argent','or','platine','sommet'].indexOf(p.rg);
      const sc=p.sp&&window.NK_SUCCES?'<div class="commun-sc" style="display:flex;align-items:center;gap:12px"><span style="width:40px;flex:none">'+window.NK_SUCCES.badge(rgI,40,window.NK_SUCCES.chev?window.NK_SUCCES.chev(Number(p.sc)||0):0)+'</span><div><h3 style="margin:0">'+esc(p.sp)+'</h3><small>'+esc(String(Number(p.sc)||0))+' points</small></div></div>'+(p.pseudo?'<p class="lib" style="margin:6px 0 0">'+esc(p.pseudo)+'</p>':''):'';
      return '<article class="card commun-membre">'+(sc||'<h3>'+esc(p.pseudo||'Membre NEYKRA')+'</h3>')+'<dl>'+
        (p.ville?ligne('Ville',esc(p.ville)):'')+(p.salle?ligne('Salle',esc(p.salle)):'')+(ig?ligne('Instagram',ig):'')+'</dl></article>';
    }

    function afficherAnnuaire(message,reessayer) {
      const zone=racine.querySelector('[data-annuaire]');
      if(!zone)return;
      if(!annuaire) {
        zone.innerHTML='<p class="lib" role="status">'+esc(message||'Chargement…')+'</p>'+
          (reessayer?'<button type="button" class="s" data-reessayer>Réessayer</button>':'');
        const b=zone.querySelector('[data-reessayer]');
        if(b)b.onclick=chargerAnnuaire;
        return;
      }
      const resultats=annuaire.membres;
      zone.innerHTML=(resultats.length?'<div class="commun-liste">'+resultats.map(carte).join('')+'</div>':
        '<p class="lib">'+(filtre.ville||filtre.salle?'Aucun membre ne correspond à ces filtres.':'Aucun autre membre participant pour le moment.')+'</p>')+
        (page>0||annuaire.plus?'<div class="commun-actions">'+(page>0?'<button class="s" type="button" data-prev>Précédent</button>':'')+
          (annuaire.plus?'<button class="s" type="button" data-next>Suivant</button>':'')+'</div>':'');
      const prev=zone.querySelector('[data-prev]'), next=zone.querySelector('[data-next]');
      if(prev)prev.onclick=()=>{page--;annuaire=null;chargerAnnuaire();};
      if(next)next.onclick=()=>{page++;annuaire=null;chargerAnnuaire();};
    }

    function dessiner() {
      if(!encore())return;
      racine.innerHTML='<h1>Ma communauté</h1><p class="lib">Retrouve des membres près de chez toi pour une séance, une sortie cardio ou une rencontre.</p>'+
        (window.NK_SUCCES?'<button class="s" type="button" data-score style="width:100%;margin-bottom:12px">Mon score et mes récompenses</button>':'')+
        '<section class="card commun-profil"><h2>Mon profil</h2><p class="lib">L’annuaire est réservé aux clients NEYKRA qui choisissent d’y participer. Seules les informations que tu coches y apparaissent.</p>'+
        '<p class="lib" role="status">'+esc(messageProfil||retour)+'</p>'+
        (profil?.actif&&!retrait?'<dl>'+champs.filter(x=>profil.profil[x.cle]).map(x=>ligne(x.titre,esc(x.cle==='instagram'?'@'+profil.profil[x.cle]:profil.profil[x.cle]))).join('')+'</dl>'+
          '<div class="commun-actions"><button class="s" type="button" data-creer>Modifier mon partage</button><button class="s" type="button" data-retirer>Retirer mon profil</button></div>':
          profil&&!retrait?'<button class="p" type="button" data-creer>Choisir ce que je partage</button>':
          !profil&&messageProfil!=='Chargement…'?'<button class="s" type="button" data-charger>Réessayer</button>':'')+'</section>'+
        (profil?.actif&&!retrait?'<section><h2>Les membres</h2><form class="card commun-filtres"><label>Ville<input name="ville" maxlength="80" value="'+esc(filtre.ville)+'"></label>'+
          '<label>Salle<input name="salle" maxlength="100" value="'+esc(filtre.salle)+'"></label><div class="commun-actions"><button class="p" type="submit">Rechercher</button>'+
          '<button class="s" type="button" data-effacer>Effacer les filtres</button></div></form><div data-annuaire></div></section>':'');
      const sb=racine.querySelector('[data-score]'); if(sb)sb.onclick=()=>window.NK_SUCCES.ouvrir();
      const c=racine.querySelector('[data-creer]'), a=racine.querySelector('[data-retirer]'), b=racine.querySelector('[data-charger]');
      if(c)c.onclick=editeur;
      if(a)a.onclick=retirer;
      if(b)b.onclick=chargerProfil;
      const f=racine.querySelector('form');
      if(f){
        f.onsubmit=e=>{
          e.preventDefault();
          filtre={ville:f.elements.ville.value.trim(),salle:f.elements.salle.value.trim()};
          page=0;annuaire=null;chargerAnnuaire();
        };
        f.querySelector('[data-effacer]').onclick=()=>{filtre={ville:'',salle:''};page=0;annuaire=null;dessiner();chargerAnnuaire();};
        afficherAnnuaire();
      }
    }

    async function retirer() {
      if(retrait||occupe)return;
      retrait=true;revisionListe++;revisionProfil++;annuaire=null;retour='';messageProfil='Retrait du profil…';
      dessiner();
      try{
        const rep=await appeler('retirer');
        if(!encore())return;
        profil=rep;retour='Ton profil a été retiré de l’annuaire.';messageProfil='';
      }catch(e){if(encore())messageProfil='Le retrait n’a pas pu être confirmé. Réessaie.';}
      finally{if(encore()){retrait=false;dessiner();}}
    }

    function editeur() {
      if(formulaire||retrait)return;
      const d=document.createElement('dialog');
      const avant=profil;
      formulaire=d;
      d.className='commun commun-dialogue';
      d.setAttribute('aria-label','Choisir les informations à partager');
      d.innerHTML='<form><header><h2>Choisir les informations à partager</h2><button class="s" type="button" data-fermer>Fermer</button></header>'+
        '<p>Partage uniquement les informations que tu souhaites montrer aux autres participants NEYKRA.</p>'+
        champs.map(c=>{
          const val=avant.profil[c.cle]||'';
          return '<fieldset><legend>'+c.titre+'</legend><label class="commun-check"><input type="checkbox" name="p-'+c.cle+'"'+(val?' checked':'')+'> Partager '+c.titre.toLowerCase()+'</label>'+
            '<label data-saisie'+(val?'':' hidden')+'><span class="commun-nom">'+c.titre+'</span><input name="v-'+c.cle+'" maxlength="'+c.longueur+'" value="'+esc(c.cle==='instagram'&&val?'@'+val:val)+'" placeholder="'+esc(c.exemple||'')+'"'+(val?' required':'')+'></label></fieldset>';
        }).join('')+
        '<label class="commun-check commun-consent"><input type="checkbox" name="consentement" required> J’accepte que les informations cochées soient visibles dans l’annuaire par les clients NEYKRA qui y participent, pour faciliter les rencontres et activités sportives. Je peux retirer mon profil à tout moment.</label>'+
        '<p class="lib" role="status"></p><button class="p" type="submit">'+(avant.actif?'Enregistrer mes choix':'Publier mon profil')+'</button></form>';
      document.body.append(d);
      d.addEventListener('close',()=>{d.remove();if(formulaire===d)formulaire=null;},{once:true});
      d.addEventListener('cancel',e=>{if(occupe)e.preventDefault();});
      d.querySelector('[data-fermer]').onclick=()=>{if(!occupe)d.close();};
      const f=d.querySelector('form'), statut=d.querySelector('[role=status]'), bouton=f.querySelector('[type=submit]');
      champs.forEach(c=>{
        const choisir=f.elements['p-'+c.cle], valeur=f.elements['v-'+c.cle];
        choisir.onchange=()=>{valeur.closest('[data-saisie]').hidden=!choisir.checked;valeur.required=choisir.checked;if(choisir.checked)valeur.focus();};
      });
      f.onsubmit=async e=>{
        e.preventDefault();
        if(occupe)return;
        const partage={}, valeurs={};
        champs.forEach(c=>{
          if(f.elements['p-'+c.cle].checked){
            partage[c.cle]=true;
            valeurs[c.cle]=f.elements['v-'+c.cle].value.trim();
          }
        });
        if(!Object.keys(partage).length){statut.textContent='Choisis au moins une information à partager.';return;}
        occupe=true;bouton.disabled=true;statut.textContent='Enregistrement…';
        try{
          const rep=await appeler('publier',{version:1,consentement:f.elements.consentement.checked,revision:avant.revision,partage,valeurs});
          if(!encore())return;
          revisionListe++;revisionProfil++;profil=rep;annuaire=null;page=0;retour='Ton profil est visible dans l’annuaire.';messageProfil='';
          d.close();dessiner();
        }catch(e){statut.textContent=msg(e);if(e?.err==='CONFLIT')d.addEventListener('close',chargerProfil,{once:true});}
        finally{occupe=false;bouton.disabled=false;if(encore()&&!d.open&&profil?.actif)chargerAnnuaire();}
      };
      d.showModal();
    }

    function actualiser() {
      if(!encore()){arreter();return;}
      if(!document.hidden&&!formulaire&&!retrait)chargerAnnuaire();
    }
    function arreter() {
      actif=false;
      clearInterval(timer);
      document.removeEventListener('visibilitychange',actualiser);
      if(formulaire?.open)formulaire.close();
    }
    detacher=arreter;
    document.addEventListener('visibilitychange',actualiser);
    const timer=setInterval(actualiser,45000);
    chargerProfil();
  }

  const style=document.createElement('style');style.textContent=
    '.commun h2,.commun h3{margin:0 0 8px}.commun label{display:block;margin:8px 0}.commun input:not([type=checkbox]){width:100%;min-height:44px;box-sizing:border-box;margin-top:4px;padding:8px 10px;font-size:16px}.commun [hidden]{display:none!important}.commun button{min-height:44px}.commun-actions{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}.commun-liste{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:10px;margin-top:10px}'+
    '.commun dl{margin:6px 0}.commun dl div{display:grid;grid-template-columns:minmax(70px,auto) 1fr;gap:12px;padding:4px 0}.commun dt{color:var(--mut);font-size:13px}.commun dd{margin:0;overflow-wrap:anywhere}.commun a{color:var(--acc2)}.commun-membre h3{overflow-wrap:anywhere}.commun-filtres{display:grid;gap:4px}.commun-filtres label{margin:0 0 4px}'+
    '.commun-dialogue{width:min(100%,540px);max-width:100%;max-height:90dvh;box-sizing:border-box;margin:auto auto 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0}.commun-dialogue::backdrop{background:#000a}.commun-dialogue header{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.commun-dialogue fieldset{margin:12px 0;padding:4px 10px;border:1px solid var(--line);border-radius:10px}.commun-dialogue legend{padding:0 4px}.commun .commun-check{display:flex;align-items:flex-start;gap:10px;min-height:40px}.commun-check input{flex:none;width:20px;height:20px;margin-top:2px;accent-color:var(--acc)}.commun-consent{background:var(--card2);border-radius:10px;padding:10px}.commun-nom{display:block;color:var(--mut);font-size:13px}';
  document.head.append(style);
  window.NK_COMMUNAUTE={ouvrir};
})();
