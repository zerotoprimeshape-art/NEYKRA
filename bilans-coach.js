(function () {
  'use strict';
  const groupes = [['a-faire','À faire'],['en-cours','En cours'],['termine','Terminés']];

  function lier(zone,clients,api,esc,ouverture,confirme) {
    if (!clients) { zone.textContent='Chargement des clients…'; return; }
    if (!clients.length) { zone.textContent='Aucun client.'; return; }
    const clientsTries = clients.slice().sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));
    const resultats = new Map(), brouillons = new Map();
    const cle = (ref,semaine) => JSON.stringify([ref,semaine]);
    let filtre=clientsTries.some(c=>c.ref===ouverture?.ref)?ouverture.ref:'', lecture=false, economie=false;
    if (filtre && ouverture.semaine != null) brouillons.set(cle(filtre,ouverture.semaine),{ouvert:true});
    const lien = url => /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+\//.test(url||'')
      ? '<a class="s ad-lien" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Ouvrir le Google Sheet</a>' : '';

    function afficher() {
      if (!zone.isConnected) return;
      const selection = filtre ? clientsTries.filter(c=>c.ref===filtre) : clientsTries;
      const aucunConnecte = !lecture&&selection.length&&selection.every(c=>!resultats.get(c.ref)?.bilans);
      const bilans = selection.flatMap(c=>(resultats.get(c.ref)?.bilans||[]).map(b=>({...b,client:c})));
      zone.innerHTML='<div class="ad-actions"><label>Client <select data-client><option value="">Tous les clients</option>'+
        clientsTries.map(c=>'<option value="'+esc(c.ref)+'"'+(filtre===c.ref?' selected':'')+'>'+esc(c.nom)+'</option>').join('')+
        '</select></label><button class="s" type="button" data-actualiser'+(lecture||economie?' disabled':'')+'>Actualiser</button></div>'+
        (lecture?'<p role="status" class="lib">Chargement des bilans…</p>':'')+
        (aucunConnecte?'<p role="status" class="lib">Le suivi des bilans est indisponible. Tu peux toujours ouvrir les classeurs depuis la liste ci-dessous.</p>':'')+
        groupes.map(([statut,titre])=>{
          const liste=bilans.filter(b=>b.statut===statut);
          return '<section><h2>'+titre+' ('+liste.length+')</h2>'+
            (liste.map(b=>{
              const draft=brouillons.get(cle(b.client.ref,b.semaine));
              return '<details class="card nk-bilan-fiche"'+(draft?.ouvert?' open':'')+'><summary><strong>'+esc(b.client.nom)+'</strong> · Semaine '+b.semaine+
                (b.note?'<small>'+esc(b.note.slice(0,100))+(b.note.length>100?'…':'')+'</small>':'')+'</summary>'+
                '<form data-bilan><label>Statut<select name="statut">'+groupes.map(([id,label])=>
                  '<option value="'+id+'"'+((draft?.statut??b.statut)===id?' selected':'')+'>'+(id==='termine'?'Terminé':label)+'</option>').join('')+
                '</select></label><label>Note privée<textarea name="note" rows="3" maxlength="1500" placeholder="Points à ajuster pendant le bilan">'+esc(draft?.note??b.note)+'</textarea></label>'+
                '<div class="ad-actions"><button class="p" type="submit">Enregistrer</button>'+lien(b.url)+'</div><p role="status" class="lib">'+esc(draft?.message||'')+'</p>'+
                '</form></details>';
            }).join('')||'<p class="lib">Aucun bilan.</p>')+'</section>';
        }).join('')+
        (!lecture?'<details class="card"'+(aucunConnecte?' open':'')+'><summary>Clients sans bilan disponible</summary>'+selection.filter(c=>!resultats.get(c.ref)?.bilans?.length).map(c=>{
          const r=resultats.get(c.ref);
          return '<p><strong>'+esc(c.nom)+'</strong> · '+(r?.bilans?'Aucun bilan transmis.':'Bilans indisponibles.')+'</p>'+lien(r?.classeur);
        }).join('')+'</details>':'');
      zone.querySelector('[data-client]').onchange=ev=>{filtre=ev.target.value;afficher();};
      zone.querySelector('[data-actualiser]').onclick=charger;
      const ordre=groupes.flatMap(([statut])=>bilans.filter(b=>b.statut===statut));
      zone.querySelectorAll('[data-bilan]').forEach((form,i)=>{
        const b=ordre[i], id=cle(b.client.ref,b.semaine), status=form.querySelector('[role=status]');
        const bouton=form.querySelector('button');
        const details=form.closest('details');
        function garder() {
          brouillons.set(id,{...brouillons.get(id),statut:form.elements.statut.value,note:form.elements.note.value,ouvert:details.open});
        }
        form.oninput=garder;
        details.ontoggle=garder;
        form.onsubmit=async ev=>{
          ev.preventDefault();
          if(economie)return;
          garder();
          const draft=brouillons.get(id);
          bouton.disabled=form.elements.note.disabled=form.elements.statut.disabled=true;
          zone.querySelector('[data-actualiser]').disabled=true;
          economie=true;
          status.textContent='Enregistrement…';
          try {
            const result=await api({a:'coach_bilans',op:'enregistrer',ref:b.client.ref,
              semaine:b.semaine,version:b.version,revision:b.revision,statut:draft.statut,note:draft.note});
            if (result.bilan?.semaine!==b.semaine || result.bilan.statut!==draft.statut) throw Error();
            const data=resultats.get(b.client.ref);
            data.bilans=data.bilans.map(x=>x.semaine===b.semaine?result.bilan:x);
            brouillons.set(id,{ouvert:true,message:'Enregistré.'});
            confirme?.(b.client,result.bilan);
            afficher();
          } catch(e) {
            status.textContent=e?.err==='CONFLIT'?'Ce bilan a changé. Actualise avant de réessayer.':'Enregistrement impossible. Ta saisie est toujours affichée.';
          } finally {
            economie=false;
            const actualiser=zone.querySelector('[data-actualiser]');
            if(actualiser)actualiser.disabled=lecture;
            bouton.disabled=form.elements.note.disabled=form.elements.statut.disabled=false;
          }
        };
      });
    }
    async function charger() {
      if(lecture||economie)return;
      lecture=true;
      afficher();
      let index=0;
      async function suivant() {
        while(index<clientsTries.length&&zone.isConnected){
          const c=clientsTries[index++];
          try {resultats.set(c.ref,await api({a:'coach_bilans',op:'lire',ref:c.ref}));}
          catch (_) {
            try {
              const acces=await api({a:'coach_admin_acces',op:'lire',ref:c.ref});
              resultats.set(c.ref,{classeur:acces.classeur});
            } catch (_) {resultats.set(c.ref,{});}
          }
        }
      }
      await Promise.all(Array.from({length:Math.min(3,clientsTries.length)},suivant));
      lecture=false;
      afficher();
    }
    charger();
  }
  window.NK_BILANS_COACH={lier};
}());
