(function (root) {
  'use strict';
  const base=[
    {id:'base-sangles',titre:'Sangles de tirage',texte:'Essaie les sangles à charge légère. Garde-les pour les séries où ta prise fatigue avant les muscles que tu veux travailler.'},
    {id:'base-repetitions',titre:'Répétitions en réserve',texte:'En fin de série, estime combien de répétitions propres tu aurais encore pu faire. Note ce nombre à côté de la charge.'}
  ];
  const cherche=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const champ=(formulaire,nom)=>formulaire.elements[nom].value.trim();
  const correspond=(m,q)=>cherche(m.titre+' '+m.texte).includes(cherche(q));

  function modele(titre,texte){
    if(!titre||!texte||titre.length>100||texte.length>2000)throw Error('Renseigne un titre et un conseil de 2 000 caractères maximum.');
    return {titre,texte};
  }

  function afficher(esc,ref){
    return '<div data-conseils'+(ref?' data-ref="'+esc(ref)+'"':'')+'></div>';
  }

  function lier(zone,gestion,esc,ui) {
    if(!zone)return;
    const ref=zone.dataset.ref, scope=()=>gestion.conseils();
    const liste=(etat)=>[...base,...etat.modeles];
    function dessiner(){
      const etat=scope();
      if(!etat){zone.textContent=gestion.erreurSuivi()||'Chargement des conseils…';return;}
      const brouillons=ref?etat.brouillons.filter(b=>b.ref===ref):[];
      zone.innerHTML='<div class="ck-barre"><label>Chercher un conseil<input type="search" data-ck-recherche value="'+esc(ui.recherche)+'" placeholder="Sangles, répétitions…"></label>'+
        (!ref?'<button class="s" type="button" data-ck-action="nouveau">Nouveau modèle</button>':'')+'</div>'+
        '<p class="lib ck-statut" role="status">'+esc(ui.message)+'</p><div data-ck-resultats></div>'+
        (ref?'<h3>Brouillons du dossier</h3>'+(brouillons.length?cartes(brouillons,'brouillon'):'<p class="lib">Aucun brouillon enregistré.</p>'):'')+
        (ui.edition?formulaire(ui.edition):'');
      resultats();
    }
    function cartes(items,type){
      return '<ul class="ck-liste">'+items.map(m=>{
        const actions=ref?(type==='brouillon'?buttons(m.id,[['modifier','Modifier'],['copier','Copier le texte'],['supprimer','Supprimer']]):buttons(m.id,[['utiliser','Créer une copie']])):
          m.id.startsWith('base-')?buttons(m.id,[['utiliser','Dupliquer en modèle']]):buttons(m.id,[['modifier','Modifier'],['supprimer','Supprimer']]);
        return '<li><details><summary>'+esc(m.titre)+'</summary><p>'+esc(m.texte)+'</p>'+actions+'</details></li>';
      }).join('')+'</ul>';
    }
    function buttons(id,actions){
      return '<div class="ad-actions">'+actions.map(([a,t])=>'<button class="s" type="button" data-ck-action="'+a+'" data-ck-id="'+esc(id)+'">'+t+'</button>').join('')+'</div>';
    }
    function formulaire(m){
      return '<form class="ck-edition" data-ck-edition><h3>'+(ref?'Brouillon modifiable':'Modèle réutilisable')+'</h3>'+
        (!ref?'<p class="lib">Écris un conseil général, sans information de dossier ni pièce jointe.</p>':'')+
        '<label>Titre<input name="titre" required maxlength="100" value="'+esc(m.titre)+'"></label>'+
        '<label for="ck-texte">Conseil</label><textarea id="ck-texte" name="texte" required maxlength="2000" rows="4">'+esc(m.texte)+'</textarea>'+
        '<div class="ad-actions"><button class="p" type="submit">Enregistrer '+(ref?'le brouillon':'le modèle')+'</button>'+
        '<button class="s" type="button" data-ck-action="fermer">Annuler</button></div></form>';
    }
    function resultats(){
      const cible=zone.querySelector('[data-ck-resultats]');
      const items=liste(scope()).filter(m=>correspond(m,ui.recherche.trim()));
      cible.innerHTML=items.length?cartes(items,'modele'):'<p class="lib">Aucun conseil trouvé.</p>';
    }
    function ouvrir(m,id){
      ui.edition={id,titre:m?.titre||'',texte:m?.texte||''};
      ui.message='';dessiner();zone.querySelector('input[name=titre]').focus();
    }
    async function ecrire(fn,bouton){
      if(ui.attente)return false;
      ui.attente=true;bouton.disabled=true;
      try{await gestion.modifierConseils(fn);return true;}
      catch(e){zone.querySelector('[role=status]').textContent=e.message;return false;}
      finally{ui.attente=false;bouton.disabled=false;}
    }
    zone.addEventListener('input',e=>{
      if(ui.edition&&e.target.closest('[data-ck-edition]')){
        ui.edition[e.target.name]=e.target.value;
        return;
      }
      if(!e.target.matches('[data-ck-recherche]'))return;
      ui.recherche=e.target.value;resultats();
    });
    zone.addEventListener('click',async e=>{
      const b=e.target.closest('button[data-ck-action]');
      if(!b||ui.attente)return;
      const {ckAction:a,ckId:id}=b.dataset, etat=scope();
      const propres=ref?etat.brouillons.filter(x=>x.ref===ref):etat.modeles;
      if(a==='nouveau'){ouvrir(null,crypto.randomUUID());return;}
      if(a==='fermer'){ui.edition=null;dessiner();return;}
      if(a==='utiliser'){const m=liste(etat).find(x=>x.id===id);if(m)ouvrir(m,crypto.randomUUID());return;}
      const m=propres.find(x=>x.id===id);
      if(!m)return;
      if(a==='modifier'){ouvrir(m,m.id);return;}
      if(a==='copier'){
        try{await navigator.clipboard.writeText(m.texte);zone.querySelector('[role=status]').textContent='Conseil copié.';}
        catch(e){zone.querySelector('[role=status]').textContent='Copie indisponible. Tu peux sélectionner le texte du brouillon.';}
        return;
      }
      if(a==='supprimer'&&window.confirm('Supprimer « '+m.titre+' » ?')){
        const ok=await ecrire(s=>{
          if(ref)s.brouillons=s.brouillons.filter(x=>x.id!==id||x.ref!==ref);
          else s.modeles=s.modeles.filter(x=>x.id!==id);
        },b);
        if(ok){ui.edition=null;ui.message='Suppression enregistrée.';dessiner();}
      }
    });
    zone.addEventListener('submit',async e=>{
      if(!e.target.matches('[data-ck-edition]'))return;
      e.preventDefault();
      if(!ui.edition||ui.attente)return;
      let contenu;
      try{
        contenu=modele(champ(e.target,'titre'),champ(e.target,'texte'));
        if(!ref&&/https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+33|0)[1-9](?:[ .-]?\d{2}){4}/i.test(contenu.titre+' '+contenu.texte))throw Error('Retire les liens, adresses e-mail et numéros de téléphone du modèle.');
      }catch(err){zone.querySelector('[role=status]').textContent=err.message;return;}
      const id=ui.edition.id;
      const ok=await ecrire(s=>{
        const collection=ref?s.brouillons:s.modeles;
        const index=collection.findIndex(x=>x.id===id&&(!ref||x.ref===ref));
        const valeur=ref?{id,ref,...contenu}:{id,...contenu};
        if(index<0)collection.unshift(valeur);else collection[index]=valeur;
      },e.submitter);
      if(ok){ui.edition=null;ui.message=ref?'Brouillon enregistré.':'Modèle enregistré.';dessiner();}
    });
    dessiner();
  }

  root.NK_COACH_CONSEILS={afficher,lier};
})(window);
