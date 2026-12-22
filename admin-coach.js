(function () {
  'use strict';
  const euros = n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n/100);
  const aujourd = ()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const dateFr = s=>s.split('-').reverse().join('/');
  const erreurs = {
    ACCES:'Accès réservé au coach.', CLIENT:'Fiche client introuvable.',
    NOM:'Indique un nom de client valide.', CLASSEUR:'Choisis un classeur de suivi NEYKRA issu d’un modèle.',
    CLASSEUR_FORMAT:'Colle le lien ou l’identifiant du classeur Google Sheets.',
    CLASSEUR_ACCES:'Ce classeur est inaccessible à NEYKRA. Vérifie le lien et donne l’accès en modification au compte Google de NEYKRA.',
    CLASSEUR_PRESENTIEL:'Choisis une copie de suivi contenant les feuilles Training, Roadmap et Base Performances.',
    LIEN_INDISPONIBLE:'Ce lien ne peut pas être récupéré. Génère un lien géré depuis cette fiche.'
  };
  const msg = e=>erreurs[e?.err]||e?.message||'Action indisponible. Réessaie dans un instant.';

  function montant(s) {
    const m=/^(\d{1,6})(?:[,.](\d{1,2}))?$/.exec(String(s).trim());
    if(!m)throw Error('Indique un prix valide en euros.');
    return Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));
  }
  const finance=window.NK_COACH_PAIEMENTS;
  const utilise = (etat,a)=>finance.utilise(etat,a.id);
  function solde(etat) {
    const lignes=etat.seances, avoirs=etat.avances;
    const avance=avoirs.reduce((a,x)=>a+x.montant,0), disponible=finance.disponible(etat);
    return {
      prevues:lignes.filter(s=>!s.realisee).length,
      faites:lignes.filter(s=>s.realisee).length,
      payees:lignes.filter(s=>s.paiement).length,
      attente:lignes.filter(s=>s.realisee&&!s.paiement&&s.prix>0).length,
      du:lignes.filter(s=>s.realisee&&!s.paiement).reduce((a,s)=>a+s.prix,0),
      encaisses:lignes.filter(s=>s.paiement==='direct').reduce((a,s)=>a+finance.montantDirect(s),0)+avance,
      avance, consomme:avance-disponible, disponible
    };
  }
  function affecter(etat,s) { return finance.affecter(etat,s,true); }
  function bilan(x) {
    return '<dl class="ad-chiffres"><div><dt>Programmées</dt><dd>'+x.prevues+'</dd></div><div><dt>Réalisées</dt><dd>'+x.faites+'</dd></div><div><dt>Payées</dt><dd>'+x.payees+'</dd></div>'+
      '<div><dt>À encaisser</dt><dd>'+euros(x.du)+'</dd></div><div><dt>Séances à payer</dt><dd>'+x.attente+'</dd></div><div><dt>Encaissé</dt><dd>'+euros(x.encaisses)+'</dd></div></dl>';
  }
  const store = ()=>window.neykraGestionCoach;

  const heureParis = ()=>new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'}).format(new Date());

  function saisirNote(note) {
    return '<label class="ad-pr-note">Exercices et notes (facultatif)<textarea name="note" rows="2" maxlength="2000">'+note+'</textarea></label>';
  }
  function ajouterPresentiel(api,journal,actualiser,mode) {
    if(journal.occupe||document.querySelector('[data-pr-dialogue]'))return;
    const ponctuelle=mode!=='liaison';
    const d=document.createElement('dialog');
    d.className='ad-dialogue';
    d.setAttribute('data-pr-dialogue','');
    d.setAttribute('aria-labelledby','pr-ajout-titre');
    d.innerHTML='<form class="ad-form"><header><h2 id="pr-ajout-titre">'+(ponctuelle?'Ajouter une séance ponctuelle':'Rattacher un suivi Google Sheets')+'</h2><button class="s" type="button" data-pr-fermer>Fermer</button></header>'+
      '<label>Nom du client<input name="nom" required maxlength="120"></label>'+
      (ponctuelle?'<fieldset class="ad-pr-champs" data-pr-manuel><label>Date<input type="date" name="date" required value="'+aujourd()+'"></label>'+
        '<label>Horaire<input type="time" name="heure" required value="'+heureParis()+'"></label>'+
        '<label>Tarif (€)<input name="prix" inputmode="decimal" value="'+(store().tarifPonctuel()/100)+'" required></label>'+
        '<label class="ad-check"><input type="checkbox" name="realisee" checked> Réalisée</label>'+
        '<label class="ad-check"><input type="checkbox" name="payee"> Payée à l’unité</label>'+saisirNote('')+'</fieldset>':
        '<label>Lien ou identifiant Google Sheets<input name="classeur" required autocapitalize="off" spellcheck="false"></label>')+
      '<p class="lib" role="status"></p><button class="p" type="submit">'+(ponctuelle?'Enregistrer la séance':'Rattacher le suivi')+'</button></form>';
    const f=d.querySelector('form'), c=f.elements, b=f.querySelector('[type=submit]');
    const statut=f.querySelector('[role=status]');
    if(ponctuelle)c.date.onchange=()=>{
      c.realisee.disabled=c.date.value>aujourd();
      if(c.realisee.disabled)c.realisee.checked=false;
    };
    let occupe=false;
    const refManuel='pr_'+crypto.randomUUID();
    const idSeance=crypto.randomUUID();
    f.querySelector('[data-pr-fermer]').onclick=()=>{if(!occupe)d.close();};
    d.addEventListener('cancel',e=>{if(occupe)e.preventDefault();});
    d.addEventListener('close',()=>d.remove(),{once:true});
    f.onsubmit=async e=>{
      e.preventDefault();
      if(occupe||journal.occupe)return;
      const nom=c.nom.value.trim();
      if(!nom){statut.textContent=erreurs.NOM;c.nom.focus();return;}
      occupe=b.disabled=journal.occupe=true;
      statut.textContent='Enregistrement…';
      try{
        let fiche={ref:refManuel,nom}, seance;
        if(ponctuelle){
          const date=c.date.value, prix=montant(c.prix.value), payee=c.payee.checked;
          if(payee&&!prix)throw Error('Indique le montant du paiement.');
          seance={id:idSeance,ref:refManuel,date,heure:c.heure.value,prix,realisee:c.realisee.checked,auto:false,paiement:payee?'direct':'',note:c.note.value.trim()};
          if(payee)seance.encaisse=aujourd();
        }else{
          const classeur=idClasseur(c.classeur.value);
          if(!/^[a-z0-9_-]{20,}$/i.test(classeur)){statut.textContent=erreurs.CLASSEUR_FORMAT;c.classeur.focus();return;}
          const r=await api({a:'coach_presentiel_classeur',id:classeur});
          fiche={ref:r.ref,nom,classeur};
        }
        let ajoutee=false;
        await store().modifierPresentiel(suivi=>{
          const clients=suivi.clients||(suivi.clients=[]);
          if(clients.some(x=>x.ref===fiche.ref))return;
          clients.push(fiche);
          ajoutee=true;
          if(seance)suivi.seances.push(seance);
        });
        if(seance&&ajoutee)journal.derniere={credit:false,apres:{...seance},fiche};
        occupe=journal.occupe=false;
        d.close();
        actualiser(fiche.ref,true,seance?'Séance ponctuelle enregistrée.':ajoutee?'Suivi rattaché au présentiel.':'Ce suivi est déjà rattaché au présentiel.',seance?.id);
      }catch(e2){statut.textContent=msg(e2);}
      finally{occupe=b.disabled=journal.occupe=false;}
    };
    document.body.append(d);
    d.showModal();
  }

  function lierPresentielRapide(zone,clients,esc,saisie,journal,actualiser) {
    const etat = store().presentiel();
    if (!etat) {
      zone.textContent = 'Chargement des crédits et des séances…';
      return;
    }
    const ordre = clients.slice().sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));
    zone.innerHTML = ordre.length ? ordre.map(c=>{
      const avances = etat.avances.filter(a=>a.ref===c.ref);
      const seances = etat.seances.filter(s=>s.ref===c.ref);
      const bilanClient = solde({avances,seances});
      const tarif=store().tarifPresentiel(c.ref);
      const brouillon = saisie.get(c.ref)||{};
      return '<article class="card ad-pr-ligne" data-pr-client="'+esc(c.ref)+'">'+
        '<div class="ad-pr-identite"><button type="button" class="s" data-pr-action="selection">'+esc(c.nom)+'</button>'+
        '<div class="ad-pr-solde"><span>Crédit</span> <strong>'+euros(bilanClient.disponible)+'</strong></div></div>'+
        '<div class="ad-pr-controle"><label>Prix / séance (€)<input data-pr-prix inputmode="decimal" value="'+esc(brouillon.prix??(tarif/100))+'"></label>'+
        '<button type="button" class="s" data-pr-action="credit" aria-label="Ajouter un crédit pour '+esc(c.nom)+'">+</button></div>'+
        '<div class="ad-pr-controle"><label>Horaire<input data-pr-heure type="time" value="'+esc(brouillon.heure||'')+'"></label>'+
        '<button type="button" class="p" data-pr-action="seance" aria-label="Enregistrer la séance du jour pour '+esc(c.nom)+'">+</button></div></article>';
    }).join(''):'<p class="lib">Aucun client présentiel ajouté.</p>';

    const statut=zone.closest('#vue').querySelector('[data-pr-statut]');
    const annuler=zone.closest('#vue').querySelector('[data-pr-annuler]');
    function mettreEnAttente(occupe) {
      journal.occupe=occupe;
      zone.querySelectorAll('button').forEach(el=>{el.disabled=occupe;});
      annuler.disabled=occupe||!journal.derniere;
    }
    const memeLigne=(a,b)=>a&&b&&[...new Set(Object.keys(a).concat(Object.keys(b)))].every(c=>JSON.stringify(a[c])===JSON.stringify(b[c]));
    mettreEnAttente(Boolean(journal.occupe));
    annuler.onclick=async()=>{
      if(journal.occupe||!journal.derniere)return;
      const derniere=journal.derniere;
      mettreEnAttente(true);
      statut.textContent='Annulation…';
      try {
        await store().modifierPresentiel(suivi=>{
          const lignes=derniere.credit?suivi.avances:suivi.seances;
          const i=lignes.findIndex(l=>l.id===derniere.apres.id);
          if(!memeLigne(lignes[i],derniere.apres))throw Error('Cette opération a changé. Vérifie son état dans l’historique.');
          if(derniere.credit&&utilise(suivi,lignes[i]))throw Error('Ce crédit a déjà été utilisé par une séance.');
          if(derniere.avant)lignes[i]=derniere.avant;
          else lignes.splice(i,1);
          if(derniere.fiche && !suivi.seances.some(s=>s.ref===derniere.fiche.ref) && !suivi.avances.some(a=>a.ref===derniere.fiche.ref)){
            suivi.clients=suivi.clients.filter(c=>!memeLigne(c,derniere.fiche));
          }
        });
        journal.derniere=null;
        mettreEnAttente(false);
        actualiser(derniere.apres.ref,false,derniere.credit?'Ajout du crédit annulé.':derniere.apres.paiement==='credit'?'Séance annulée · crédit restitué.':'Séance annulée.');
      } catch(e) {
        statut.textContent=msg(e);
      } finally {
        mettreEnAttente(false);
      }
    };
    zone.querySelectorAll('[data-pr-client]').forEach(ligne=>{
      const ref = ligne.dataset.prClient;
      const prix = ligne.querySelector('[data-pr-prix]'), heure = ligne.querySelector('[data-pr-heure]');
      const garder = ()=>saisie.set(ref,{prix:prix.value,heure:heure.value});
      prix.oninput = heure.oninput = garder;
      ligne.querySelectorAll('[data-pr-action]').forEach(b=>b.onclick=async()=>{
        if (journal.occupe) return;
        const action=b.dataset.prAction, credit=action==='credit';
        if (action==='selection') { actualiser(ref,true); return; }
        let tarif;
        try {
          tarif=montant(prix.value);
          if (!tarif) throw Error('Indique un prix de séance supérieur à zéro.');
        } catch(e) { statut.textContent=msg(e); prix.focus(); return; }
        const id=crypto.randomUUID(), date=aujourd();
        const horaire=heure.value||heureParis();
        mettreEnAttente(true);
        statut.textContent='Enregistrement…';
        let annulation;
        try {
          await store().modifierPresentiel(suivi=>{
            if(credit){
              const avance={id,ref,date,montant:tarif,tarif};
              suivi.avances.push(avance);
              annulation={credit:true,apres:{...avance}};
              return;
            }
            if(suivi.seances.some(s=>s.id===id))return;
            const prevue=suivi.seances.find(s=>s.ref===ref&&s.date===date&&s.heure===horaire);
            if(prevue?.realisee)throw Error('Une séance est déjà enregistrée à cet horaire.');
            if(prevue&&(prevue.paiement||prevue.prix!==tarif))throw Error('Vérifie le tarif ou le règlement de cette séance dans l’historique.');
            const avant=prevue?{...prevue}:null;
            const seance=prevue||{id,ref,date,heure:horaire,prix:tarif,auto:true,paiement:''};
            if(seance.auto)affecter(suivi,seance);
            seance.realisee=true;
            if(!prevue)suivi.seances.push(seance);
            annulation={credit:false,avant,apres:{...seance}};
          });
          if(annulation)journal.derniere=annulation;
          mettreEnAttente(false);
          if(!credit)heure.value='';
          garder();
          actualiser(ref,false,credit?'Crédit ajouté · + '+euros(tarif):'Séance enregistrée à '+horaire+(annulation?.apres.paiement==='credit'?' · − '+euros(tarif)+' de crédit.':' · À régler.'));
        } catch(e) {
          statut.textContent=msg(e);
        } finally {
          mettreEnAttente(false);
        }
      });
    });
  }

  function lierPresentiel(zone,clients,esc,actualiser,naviguer) {
    let filtre=zone.dataset.adminSeances||zone.dataset.filtreDossier||zone.dataset.filtreInitial||'', message='', occupe=false, sessionOuverte=zone.dataset.ouvrirSeance||'';
    const vuePaiements=zone.hasAttribute('data-admin-finance');
    const ouvert=zone.tagName==='DETAILS' ? zone.open : true;
    function afficher() {
      if(!zone.isConnected)return;
      const etat=store().presentiel();
      if(!etat){
        zone.innerHTML=(vuePaiements?'<summary>Séances et crédits · Historique</summary>':'<summary>Séances en présentiel</summary>')+'<p class="lib">Chargement du suivi financier…</p>';
        return;
      }
      const courant=filtre?{seances:etat.seances.filter(s=>s.ref===filtre),avances:etat.avances.filter(a=>a.ref===filtre)}:etat;
      const x=solde(courant), nom=clients.find(c=>c.ref===filtre)?.nom;
      let h=(zone.tagName==='DETAILS'?(vuePaiements?'<summary>Séances et crédits · Historique</summary>':'<summary>Séances en présentiel</summary>'):'')+
        '<div class="ad-interieur"><p class="lib" role="status">'+esc(message)+'</p>';
      if(vuePaiements && !zone.dataset.filtreDossier){
        h+='<label>Client <select data-filtre><option value="">Tous les clients</option>'+
          clients.map(c=>'<option value="'+esc(c.ref)+'"'+(c.ref===filtre?' selected':'')+'>'+esc(c.nom)+'</option>').join('')+'</select></label>';
        if(!filtre)h+='<p class="ad-total"><b>Total encaissé, tous suivis</b> '+euros(x.encaisses+store().encaisseHistorique())+'</p>';
      }
      if(!zone.hasAttribute('data-pr-agenda'))h+=bilan(x)+
        '<h3>Crédits prépayés</h3><dl class="ad-chiffres"><div><dt>Avances encaissées</dt><dd>'+euros(x.avance)+'</dd></div>'+
        '<div><dt>Crédit utilisé</dt><dd data-credit-utilise>'+euros(x.consomme)+'</dd></div><div><dt>Solde disponible</dt><dd data-credit-restant>'+euros(x.disponible)+'</dd></div></dl>';
      if(filtre)h+='<div class="ad-actions"><button class="p" data-nouveau>Programmer une séance</button><button class="s" data-avance>Enregistrer une avance</button></div>';
      else h+='<p class="lib">Sélectionne un client pour programmer une séance ou enregistrer une avance.</p>';
      if(courant.avances.length)h+='<details data-pr-avances'+(zone.querySelector('[data-pr-avances]')?.open?' open':'')+'><summary>Détail des avances</summary>'+courant.avances.slice().reverse().map(a=>{
        const u=finance.utilise(etat,a.id), nomAvance=clients.find(c=>c.ref===a.ref)?.nom||'Client';
        const liens=courant.seances.flatMap(s=>finance.debits(s).filter(d=>d.avance===a.id).map(d=>
          '<button class="s" type="button" data-pr-lien-seance="'+esc(s.id)+'">'+dateFr(s.date)+' · '+esc(s.heure)+' · '+euros(d.montant)+'</button>'));
        return '<article class="ad-ligne" data-avance-id="'+esc(a.id)+'"><strong>'+(filtre?'':esc(nomAvance)+' · ')+dateFr(a.date)+' · '+euros(a.montant)+'</strong><p class="lib">'+
          euros(u)+' utilisés · '+euros(a.montant-u)+' restants · tarif de référence '+euros(a.tarif)+'</p>'+
          (liens.length?'<div class="ad-actions">'+liens.join('')+'</div>':'')+
          (filtre?'<button class="s" data-modavance="'+esc(a.id)+'">Corriger cette avance</button>':'')+
          (filtre&&!u?'<button class="s" data-ravance="'+esc(a.id)+'">Annuler cette avance</button>':'')+'</article>';
      }).join('')+'</details>';
      h+='<h3>Séances'+(nom?' · '+esc(nom):'')+'</h3>';
      if(!courant.seances.length)h+='<p class="lib">Aucune séance programmée.</p>';
      h+=courant.seances.slice().sort((a,b)=>(b.date+b.heure).localeCompare(a.date+a.heure)).map(s=>{
        const client=clients.find(c=>c.ref===s.ref)?.nom||'Client';
        const statut=s.paiement==='credit'?'Réglée par crédit':s.paiement==='forfait'?'Réglée par forfait':s.paiement==='direct'?'Payée à l’unité':!s.prix?'Sans règlement':s.realisee?'À payer':'À régler';
        const credit=Boolean(!s.paiement&&s.realisee&&finance.repartition(etat,s));
        const debits=finance.debits(s);
        return '<details class="ad-ligne" data-seance="'+esc(s.id)+'"'+(sessionOuverte===s.id?' open':'')+'><summary><b>'+(filtre?'':esc(client)+' · ')+dateFr(s.date)+' à '+esc(s.heure)+'</b> · '+euros(s.prix)+'<span class="lib">'+(s.realisee?'Réalisée':'Programmée')+' · '+statut+'</span></summary>'+
          (s.note?'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(s.note)+'</p>':'')+
          '<label class="ad-check"><input type="checkbox" data-act="realisee"'+(s.realisee?' checked':'')+(s.date>aujourd()?' disabled':'')+'> Réalisée</label>'+
          (s.paiement==='credit'||s.paiement==='forfait'?
            '<button class="s" data-act="liberer">'+(s.paiement==='credit'?'Restituer le crédit':'Retirer le règlement par forfait')+'</button>':
            '<label class="ad-check"><input type="checkbox" data-act="direct"'+(s.paiement==='direct'?' checked':'')+'> Payée à l’unité</label>')+
          (!s.paiement&&s.realisee&&credit?'<button class="s" data-act="credit">Utiliser un crédit</button>':'')+
          (!s.paiement?'<button class="s" data-act="forfait">Réglée via un forfait déjà payé</button>':'')+
          (s.paiement==='direct'?'<p class="lib">Reçu le '+dateFr(s.encaisse||s.date)+' · '+euros(finance.montantDirect(s))+'</p>':'')+
          (debits.length?'<div class="ad-actions">'+debits.map(d=>'<button class="s" type="button" data-pr-lien-avance="'+esc(d.avance)+'">Crédit utilisé · '+euros(d.montant)+'</button>').join('')+'</div>':'')+
          '<div class="ad-actions"><button class="s" data-act="modifier">Modifier</button>'+
          (!vuePaiements&&s.prix?'<button class="s" data-act="paiement">Ouvrir le paiement</button>':'')+
          (s.paiement&&s.paiement!=='forfait'?'<button class="s" data-act="journal">Historique du paiement</button>':'')+
          (!s.realisee?'<button class="s" data-act="rappel">Ouvrir le rappel</button>':'')+
          (s.paiement==='direct'?'<button class="s" data-act="corriger-direct">Corriger l’encaissement</button>':'')+
          (!s.paiement&&!s.realisee?'<button class="s" data-act="annuler">Annuler la séance</button>':'')+'</div></details>';
      }).join('')+'</div>';
      zone.innerHTML=h;
      const select=zone.querySelector('[data-filtre]');
      if(select)select.onchange=()=>{filtre=select.value;sessionOuverte='';afficher();};
      const nouveau=zone.querySelector('[data-nouveau]'), avance=zone.querySelector('[data-avance]');
      if(nouveau)nouveau.onclick=()=>editeur('seance');
      if(avance)avance.onclick=()=>editeur('avance');
      zone.querySelectorAll('[data-seance] [data-act]').forEach(b=>{
        const id=b.closest('[data-seance]').dataset.seance, a=b.dataset.act;
        const x=etat.seances.find(s=>s.id===id);
        const faire=()=>action(a,x,b.checked);
        if(b.type==='checkbox')b.onchange=faire;else b.onclick=faire;
      });
      zone.querySelectorAll('[data-pr-lien-avance]').forEach(b=>b.onclick=()=>{
        const id=b.closest('[data-seance]').dataset.seance;
        const s=etat.seances.find(s=>s.id===id);
        if(s)zone.ouvrirEcriture({ref:s.ref,avance:b.dataset.prLienAvance});
      });
      zone.querySelectorAll('[data-modavance]').forEach(b=>b.onclick=()=>{
        const a=etat.avances.find(x=>x.id===b.dataset.modavance);
        if(a)editeur('avance',a);
      });
      zone.querySelectorAll('[data-pr-lien-seance]').forEach(b=>b.onclick=()=>{
        const s=[...zone.querySelectorAll('[data-seance]')].find(x=>x.dataset.seance===b.dataset.prLienSeance);
        if(s){s.open=true;s.scrollIntoView({block:'nearest'});}
      });
      zone.querySelectorAll('[data-ravance]').forEach(b=>b.onclick=()=>{
        if(window.confirm('Annuler cette avance et corriger le total encaissé ?'))sauver(etat=>{
          const a=etat.avances.find(x=>x.id===b.dataset.ravance);
          if(!a||utilise(etat,a))throw Error('Cette avance a déjà servi.');
          etat.avances=etat.avances.filter(x=>x.id!==a.id);
        },'Annulation de l’avance').then(ok=>{if(ok&&actualiser)actualiser(true,filtre);});
      });
      if(occupe)zone.querySelectorAll('button,input,select').forEach(el=>el.disabled=true);
    }

    async function sauver(fn,motif) {
      if(occupe)return false;
      occupe=true;message='Enregistrement…';afficher();
      try{
        await store().modifierPresentiel(fn,motif);message='Enregistré.';return true;
      }catch(e){message=msg(e);return false;}
      finally{occupe=false;afficher();}
    }
    function action(a,x,val) {
      sessionOuverte=x.id;
      if(['paiement','journal','rappel'].includes(a)){naviguer?.(a,x);return;}
      if(a==='corriger-direct'){editeur('encaissement',x);return;}
      if(a==='modifier'){editeur('seance',x);return;}
      if(a==='annuler'&&!window.confirm('Annuler cette séance programmée ?'))return;
      if(a==='direct'&&!val&&!window.confirm('Retirer cet encaissement du suivi ?')){afficher();return;}
      sauvegarderAction();
      function sauvegarderAction(){
        sauver(etat=>{
          const s=etat.seances.find(e=>e.id===x.id);
          if(!s)throw Error('Cette séance a changé. Recharge la page.');
          if(a==='annuler'){etat.seances=etat.seances.filter(e=>e.id!==s.id);return;}
          if(a==='realisee'){
            s.realisee=val;
            if(!val&&s.paiement==='credit'){s.paiement='';delete s.avance;delete s.debitsCredit;}
            if(val&&s.auto&&!s.paiement)affecter(etat,s);
          }else if(a==='direct'){
            s.paiement=val?'direct':'';
            if(val)s.encaisse=aujourd();else {delete s.encaisse;delete s.encaisseMontant;}
          }else if(a==='forfait')s.paiement='forfait';
          else if(a==='credit'&&!finance.affecter(etat,s))throw Error('Solde de crédit insuffisant.');
          else if(a==='liberer'){s.paiement='';delete s.avance;delete s.debitsCredit;}
        },a==='liberer'?'Restitution du crédit ou retrait du forfait':a==='direct'&&!val?'Annulation de l’encaissement':undefined)
          .then(ok=>{if(ok&&actualiser)actualiser(true,filtre,x.id);});
      }
    }
    function editeur(type,x,rapide=false) {
      const estSeance=type==='seance', correctionDirecte=type==='encaissement', d=document.createElement('dialog'), id=x?.id||crypto.randomUUID();
      const soldeClient=store().presentiel().avances.filter(a=>a.ref===filtre&&finance.reste(store().presentiel(),a)>0);
      const tarifs=[...new Set(soldeClient.map(a=>a.tarif))];
      const tarifParDefaut=(estSeance||tarifs.length!==1?store().tarifPresentiel(filtre):tarifs[0])/100;
      d.className='ad-dialogue';
      const titre=estSeance?'Séance en présentiel':correctionDirecte?'Corriger l’encaissement':x?'Corriger l’avance':'Paiement anticipé';
      d.setAttribute('aria-label',titre);
      d.innerHTML='<form class="ad-form"><header><h2>'+titre+'</h2><button class="s" type="button" data-fermer>Fermer</button></header>'+
        '<label>'+(estSeance ? 'Date de la séance'+(rapide?' (facultative)':'') : 'Date d’encaissement')+'<input type="date" name="date"'+(rapide&&estSeance?'':' required')+' value="'+esc((correctionDirecte?x?.encaisse:x?.date)||(rapide&&estSeance?'':aujourd()))+'"'+(!estSeance||rapide?' max="'+aujourd()+'"':'')+'></label>'+
        (estSeance?
          (rapide ? '<p class="lib">Si la date est vide, la séance est enregistrée à la date du jour.</p>' : '<label>Horaire<input type="time" required name="heure" value="'+esc(x?.heure||heureParis())+'"></label>')+
          '<label>Prix (€)<input name="prix" inputmode="decimal" required value="'+(x?x.prix/100:tarifParDefaut)+'"'+(x?.paiement?' readonly':'')+'></label>'+saisirNote(esc(x?.note||''))+
          (rapide ? '<label class="ad-check"><input type="checkbox" name="realisee" required> Séance réalisée · débiter le crédit disponible à ce tarif</label>' :
          '<label class="ad-check"><input type="checkbox" name="auto"'+(!x||x.auto?' checked':'')+'> Utiliser automatiquement un crédit au même tarif quand la séance est réalisée</label>'):
          '<label>Montant encaissé (€)<input name="montant" inputmode="decimal" value="'+esc(correctionDirecte?finance.montantDirect(x)/100:x?x.montant/100:'')+'" required></label>'+
          (correctionDirecte?'':'<label>Tarif d’une séance (€)<input name="tarif" inputmode="decimal" value="'+esc(x?x.tarif/100:tarifParDefaut)+'"'+(x&&utilise(store().presentiel(),x)?' readonly':'')+' required></label><p class="lib" data-simu></p>')+
          (x?'<label>Motif de la correction<input name="motif" maxlength="500" required></label>':''))+
        '<p class="lib" role="status"></p><button class="p" type="submit">Enregistrer</button></form>';
      document.body.append(d);
      d.addEventListener('close',()=>d.remove(),{once:true});
      const f=d.querySelector('form'), status=d.querySelector('[role=status]'), ferme=d.querySelector('[data-fermer]');
      ferme.onclick=()=>{if(!occupe)d.close();};
      d.addEventListener('cancel',e=>{if(occupe)e.preventDefault();});
      if(!estSeance&&!correctionDirecte)f.oninput=()=>{
        let texte='';
        try{
          const m=montant(f.elements.montant.value), t=montant(f.elements.tarif.value);
          if(m&&t)texte=euros(m)+' disponibles au total · '+Math.floor(m/t)+' séance(s) complète(s) à ce tarif';
        }catch(e){}
        d.querySelector('[data-simu]').textContent=texte;
      };
      f.onsubmit=async e=>{
        e.preventDefault();
        const a=f.elements, ref=filtre, date=a.date.value||aujourd();
        let ligne;
        try{
          if(estSeance)ligne={id,ref,date,heure:a.heure?.value||'00:00',prix:montant(a.prix.value),auto:rapide||a.auto.checked,realisee:rapide,paiement:'',note:a.note.value.trim()};
          else if(correctionDirecte) {
            const total=montant(a.montant.value);
            if(!total)throw Error('Indique un montant supérieur à zéro.');
            ligne={date,montant:total};
          }else {
            const total=montant(a.montant.value), tarif=montant(a.tarif.value);
            if(!total||!tarif)throw Error('Le montant et le tarif doivent être supérieurs à zéro.');
            ligne={id,ref,date,montant:total,tarif};
          }
        }catch(e2){status.textContent=msg(e2);return;}
        const b=f.querySelector('[type=submit]');b.disabled=true;status.textContent='Enregistrement…';
        const ok=await sauver(etat=>{
          if(estSeance){
            const avant=etat.seances.find(s=>s.id===id);
            if(etat.seances.some(s=>s.id!==id&&s.ref===ref&&s.date===ligne.date&&s.heure===ligne.heure))throw Error('Une séance existe déjà à cet horaire.');
            if(avant){
              avant.date=ligne.date;avant.heure=ligne.heure;avant.auto=ligne.auto;avant.note=ligne.note;
              if(!avant.paiement)avant.prix=ligne.prix;
            }else {
              if(ligne.realisee&&ligne.prix>0&&!affecter(etat,ligne))throw Error('Aucun crédit disponible à ce tarif.');
              etat.seances.push(ligne);
            }
          }else if(correctionDirecte) {
            const s=etat.seances.find(e=>e.id===id&&e.paiement==='direct');
            if(!s)throw Error('Cet encaissement a changé.');
            s.encaisse=ligne.date;s.encaisseMontant=ligne.montant;
          }else {
            const ancienne=etat.avances.find(a=>a.id===id);
            if(ancienne) {
              if(ligne.montant<finance.utilise(etat,id))throw Error('Le montant ne peut pas être inférieur au crédit déjà utilisé.');
              ancienne.date=ligne.date;ancienne.montant=ligne.montant;ancienne.tarif=ligne.tarif;
            }else etat.avances.push(ligne);
          }
        }, a.motif?.value);
        if(ok){d.close();if(estSeance)sessionOuverte=id; if(actualiser)actualiser(true,filtre,estSeance?id:correctionDirecte?x.id:sessionOuverte);else afficher();}else {status.textContent=message;b.disabled=false;}
      };
      d.showModal();
    }
    zone.ouvrirEcriture=m=>{
      const refVerrouille=zone.dataset.filtreDossier||zone.dataset.adminSeances;
      if(occupe||!m.ref||refVerrouille&&refVerrouille!==m.ref)return false;
      filtre=m.ref;sessionOuverte=m.seance||'';
      if(zone.tagName==='DETAILS')zone.open=true;
      afficher();
      const cible=m.seance?[...zone.querySelectorAll('[data-seance]')].find(x=>x.dataset.seance===m.seance):
        [...zone.querySelectorAll('[data-avance-id]')].find(x=>x.dataset.avanceId===m.avance);
      if(!cible)return false;
      if(m.avance)cible.closest('details').open=true;
      cible.scrollIntoView({block:'nearest'});
      return true;
    };
    if(vuePaiements)zone.parentElement.querySelectorAll('[data-paie-action]').forEach(b=>b.onclick=()=>{
      if(occupe)return;
      filtre=b.dataset.ref;
      editeur(b.dataset.paieAction,undefined,true);
    });
    if(ouvert && zone.tagName==='DETAILS')zone.open=true;
    afficher();
  }

  function lierAcces(zone,api,esc,confirme) {
    const ref=zone.dataset.adminAcces;
    const acces=(op,data)=>api(Object.assign({a:'coach_admin_acces',op,ref},data));
    const lib={gere:'Actif · lien récupérable',historique:'Actif · ancien accès',revoque:'Révoqué',absent:'Aucun accès'};
    let info, minuteur;
    function cacher(){clearTimeout(minuteur);document.removeEventListener('visibilitychange',masquerInactif);zone.querySelector('[data-secret]')?.replaceChildren();}
    function masquerInactif(){if(document.hidden)cacher();}
    async function lire(){
      try{info=await acces('lire');afficher();}
      catch(e){
        if(!zone.isConnected)return;
        zone.innerHTML='<summary>Classeur et accès client</summary><p role="status" class="lib">'+esc(msg(e))+'</p><button class="s" type="button" data-reessayer-acces>Réessayer</button>';
        zone.querySelector('[data-reessayer-acces]').onclick=function () { this.disabled=true;lire(); };
      }
    }
    function afficher(){
      if(!zone.isConnected)return;
      cacher();
      const p=info.statut, lien=window.NK_COACH_DOSSIER.urlClasseur(info.classeur);
      zone.innerHTML='<summary>Classeur et accès client</summary><div class="ad-interieur"><p><b>'+esc(info.nom)+'</b> · '+esc(lib[p]||'État de l’accès indisponible')+'</p>'+
        (lien?'<p><a class="s ad-lien" href="'+esc(lien)+'" target="_blank" rel="noopener noreferrer">Ouvrir le classeur</a></p>':'<p class="lib">Classeur indisponible. Vérifie le rattachement et le partage avec NEYKRA.</p>')+
        (p==='gere'?'<p class="lib">Jeton masqué</p><div class="ad-actions"><button class="p" data-copier>Copier le lien personnel</button><button class="s" data-reveler>Afficher le jeton</button></div>':
        (p==='historique'?'<p class="lib">L’ancien accès reste utilisable. Génère un deuxième lien pour pouvoir le retrouver ici.</p>':'')+(['historique','absent','revoque'].includes(p)&&lien?'<button class="p" data-op="generer">Générer un lien personnel</button>':''))+
        '<div data-secret></div><p class="lib" role="status"></p>'+
        (p==='gere'||p==='historique'?'<details><summary>Gérer un accès compromis</summary><div class="ad-actions"><button class="s" data-op="rotation">Régénérer et invalider les anciens liens</button><button class="s" data-op="revoquer">Révoquer tous les liens</button></div></details>':'')+'</div>';
      confirme?.({classeur:lien,statut:p,alias:info.alias,pseudo:info.pseudo});
      const status=zone.querySelector('[role=status]');
      const copier=zone.querySelector('[data-copier]'), reveler=zone.querySelector('[data-reveler]');
      function montrer(token,url) {
        if(!zone.isConnected||!zone.open||document.hidden)return;
        cacher();
        const bloc=zone.querySelector('[data-secret]');
        bloc.innerHTML='<label>'+ (token?'Jeton d’accès':'Lien personnel')+'<input readonly autocomplete="off" spellcheck="false"></label><button class="s" data-masquer>Masquer</button>';
        const input=bloc.querySelector('input');input.value=token||url;if(!token){input.focus();input.select();}
        bloc.querySelector('[data-masquer]').onclick=cacher;
        document.addEventListener('visibilitychange',masquerInactif);
        minuteur=setTimeout(cacher,45000);
      }
      if(reveler)reveler.onclick=async()=>{try{const r=await acces('reveler');montrer(r.token);}catch(e){status.textContent=msg(e);}};
      if(copier)copier.onclick=async()=>{
        status.textContent='Récupération du lien…';
        const r=acces('reveler');let f;
        try{
          if(navigator.clipboard?.write&&window.ClipboardItem){
            await navigator.clipboard.write([new ClipboardItem({'text/plain':r.then(x=>new Blob([x.url],{type:'text/plain'}))})]);
          }else{f=await r;await navigator.clipboard.writeText(f.url);}
          status.textContent='Lien copié pour WhatsApp.';
        }catch(e){
          try{f=f||await r;montrer('',f.url);status.textContent='Lien sélectionné. Copie-le depuis le champ.';}
          catch(e2){status.textContent=msg(e2);}
        }
      };
      zone.querySelectorAll('[data-op]').forEach(b=>b.onclick=async()=>{
        const op=b.dataset.op;
        if(enPreparation.has(ref)){status.textContent='Un accès est déjà en cours de préparation.';return;}
        if(op!=='generer'&&!window.confirm(op==='rotation'?'Remplacer l’accès ? Tous les anciens liens de ce client cesseront de fonctionner.':'Révoquer l’accès ? Tous les liens de ce client cesseront de fonctionner.'))return;
        cacher();zone.querySelectorAll('button').forEach(x=>x.disabled=true);
        enPreparation.add(ref);
        try{info=await acces(op);afficher();if(zone.isConnected)zone.querySelector('[role=status]').textContent='Accès mis à jour.';}
        catch(e){status.textContent=msg(e);zone.querySelectorAll('button').forEach(x=>x.disabled=false);}
        finally{enPreparation.delete(ref);}
      });
    }
    let charge=false;
    zone.addEventListener('acces-actualiser',()=>{charge=false;cacher();});
    zone.ontoggle=()=>{
      if(zone.open&&!charge){charge=true;lire();}else if(!zone.open)cacher();
    };
    zone.ontoggle();
  }

  function idClasseur(lien) {
    const texte=lien.trim();
    if (/^[a-z0-9_-]{20,}$/i.test(texte))return texte;
    try {
      const url=new URL(texte);
      if(url.protocol!=='https:'||url.port||url.username||url.password)return '';
      if(url.hostname==='docs.google.com')return /^\/spreadsheets\/(?:u\/\d+\/)?d\/([a-z0-9_-]+)(?:\/|$)/i.exec(url.pathname)?.[1]||'';
      if(url.hostname==='drive.google.com')return /^\/file\/d\/([a-z0-9_-]+)(?:\/|$)/i.exec(url.pathname)?.[1]||
        (url.pathname==='/open'?url.searchParams.get('id')||'':'');
    }catch(e){}
    return '';
  }

  // Un seul traitement par référence, avec relecture après une réponse perdue.
  const enPreparation=new Set();
  async function preparerAcces(api,ref,attendu,actif){
    const erreur=()=>Error('Vérifie le dossier et le classeur avant de reprendre.');
    if(!ref||!actif()||enPreparation.has(ref))throw erreur();
    enPreparation.add(ref);
    try{
      const appel=op=>api({a:'coach_admin_acces',op,ref});
      async function lire(){
        if(!actif())throw erreur();
        const info=await appel('lire');
        const id=idClasseur(String(info.classeur||''));
        if(!actif()||!/^[a-z0-9_-]{20,}$/i.test(id)||(info.ref!=null&&info.ref!==ref)||
           (attendu.id&&id!==attendu.id)||!info.nom||
           String(info.nom).trim().normalize()!==attendu.nom.trim().normalize())throw erreur();
        return info;
      }
      const initial=await lire();
      if(['gere','historique'].includes(initial.statut))return initial.statut;
      if(initial.statut!=='absent')throw erreur();
      attendu={...attendu,id:idClasseur(String(initial.classeur))};
      try{await appel('generer');}catch(e){if(e?.err)throw e;}
      const apres=await lire();
      if(apres.statut!=='gere')throw erreur();
      return apres.statut;
    }finally{enPreparation.delete(ref);}
  }

  function lierNouveau(zone,api,selectionner,autorise=()=>true){
    const f=zone.querySelector('form'), champs=f.elements, statut=zone.querySelector('[role=status]'), besoin=zone.querySelector('[data-fichier]');
    const demandes=new Map();
    let enCours=false;
    champs.mode.onchange=()=>{besoin.hidden=champs.mode.value==='creer';champs.fichier.required=!besoin.hidden;};
    f.onsubmit=async e=>{
      e.preventDefault();
      const op=champs.mode.value, nom=champs.nom.value.trim(), lien=champs.fichier.value.trim();
      if(enCours)return;
      if(!autorise()){statut.textContent='Connexion complète requise pour préparer un accès.';return;}
      const id=op==='rattacher'?idClasseur(lien):'';
      if(op==='rattacher'&&!/^[a-z0-9_-]{20,}$/i.test(id)){statut.textContent='Indique l’URL ou l’identifiant Google Sheets.';return;}
      const cle=JSON.stringify([op,nom,id]);
      if(!demandes.has(cle))demandes.set(cle,crypto.randomUUID());
      const demande=demandes.get(cle);
      enCours=true;
      const b=f.querySelector('button');b.disabled=true;statut.textContent='Enregistrement…';
      const actif=()=>zone.isConnected && autorise();
      const champsFixes=[champs.nom,champs.mode,champs.fichier];
      champsFixes.forEach(x=>x.disabled=true);
      try{
        const r=await api({a:'coach_admin_acces',op,nom,id,demande});
        if(!r.ref)throw Error('Référence absente. Vérifie l’annuaire avant de reprendre.');
        statut.textContent='Suivi enregistré. Vérification du lien personnel…';
        let etat;
        try{etat=await preparerAcces(api,r.ref,{nom,id},actif);}
        catch{etat='incertain';}
        if(actif())selectionner(r.ref,etat);

      }catch(e2){enCours=false;champsFixes.forEach(x=>x.disabled=false);statut.textContent=msg(e2);b.disabled=false;}
    };
  }

  function nouveau(){
    return '<form class="ad-form"><label>Nom du client<input name="nom" required maxlength="120"></label>'+
      '<label>Classeur<select name="mode"><option value="rattacher">Rattacher un fichier de suivi existant</option><option value="creer">Créer à partir du modèle Homme 6 mois</option></select></label>'+
      '<label data-fichier>URL Google Sheets ou identifiant<input name="fichier" required></label><p class="lib" role="status"></p><button class="p">Enregistrer et préparer le lien personnel</button></form>';
  }
  const style=document.createElement('style');style.textContent=
    '.ad button,.ad-dialogue button,.ad-lien{min-height:44px}.ad-interieur,.ad-form{padding-top:10px}.ad select,.ad-form input,.ad-form select,[data-secret] input{display:block;width:100%;box-sizing:border-box;min-height:44px;color-scheme:dark;font-size:16px;margin:4px 0 10px}.ad-check{min-height:42px;display:flex;align-items:center;gap:8px}.ad-check input,.ad-form .ad-check input{width:20px;min-height:0;margin:0;flex:none}.ad-actions{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.ad-ligne{border-top:1px solid var(--line);padding:10px 0}.ad-ligne summary{cursor:pointer}.ad-ligne summary span{display:block;margin-left:10px}.ad-chiffres{display:grid;grid-template-columns:repeat(auto-fit,minmax(98px,1fr));gap:10px}.ad-chiffres div{background:var(--card2);border-radius:8px;padding:8px}.ad-chiffres dt{color:var(--mut);font-size:12px}.ad-chiffres dd{margin:4px 0 0;font-weight:800;overflow-wrap:anywhere}.ad-lien{display:inline-flex;align-items:center}.ad-dialogue{width:min(100%,520px);box-sizing:border-box;max-width:100%;max-height:90dvh;margin:auto auto 0;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}.ad-dialogue::backdrop{background:#000a}.ad-dialogue header{display:flex;justify-content:space-between;align-items:center;gap:10px}.ad-total{display:flex;justify-content:space-between;gap:8px}[data-pr-manuel]{padding:0;border:0;margin:0;min-width:0}[data-pr-manuel] textarea{display:block;width:100%;box-sizing:border-box}';
  document.head.append(style);
  window.NK_ADMIN_COACH={preparerAcces,idClasseur,ajouterPresentiel,lierPresentielRapide,lierPresentiel,lierAcces,lierNouveau,nouveau};
})();

;(function(){
  'use strict';
  var ERR={TITRE:'Le titre doit faire entre 3 et 60 caractères.',DESC:'La description fait 120 caractères au maximum.',POINTS:'Les points doivent être un nombre entier entre 1 et 500.',LIMITE:'Maximum 30 objectifs par client.',INTROUVABLE:'Objectif introuvable.',DEJA_ATTEINT:'Cet objectif est déjà atteint : il ne peut plus être modifié ni supprimé.',DEJA_OUVERT:'Le client a déjà ouvert cette récompense : impossible de l’annuler.',ACCES:'Accès refusé.',CLIENT:'Client introuvable.'};
  var cache={}, ouvertRef=null;
  function msg(e){return (e&&ERR[e.err])||(e&&e.message)||'Action indisponible. Réessaie dans un instant.';}
  function lier(zone,api,esc){
    var ref=zone.dataset.objCoach, liste=cache[ref]||null, edit=null, info='';
    function call(op,d){return api(Object.assign({a:'coach_objectif',op:op,ref:ref},d||{}));}
    function date(s){try{return new Date(s).toLocaleDateString('fr-FR');}catch(e){return '';}}
    function ligne(o){
      var b='';
      if(!o.atteint)b='<button class="p" data-act="atteint" data-oid="'+esc(o.oid)+'">Marquer atteint</button><button class="s" data-act="edit" data-oid="'+esc(o.oid)+'">Modifier</button><button class="s" data-act="suppr" data-oid="'+esc(o.oid)+'">Supprimer</button>';
      else if(!o.ouvert)b='<button class="s" data-act="annuler" data-oid="'+esc(o.oid)+'">Annuler l’atteinte</button>';
      var st=o.atteint?('Atteint le '+date(o.atteint)+(o.ouvert?' · récompense ouverte par le client':' · à ouvrir par le client')):'En cours';
      return '<div class="ad-ligne"><b>'+esc(o.titre)+'</b> · +'+o.pts+' pts'+(o.desc?'<br><span class="lib">'+esc(o.desc)+'</span>':'')+'<br><span class="lib">'+esc(st)+'</span>'+(b?'<div class="ad-actions">'+b+'</div>':'')+'</div>';
    }
    function form(){
      var e=edit?liste.filter(function(o){return o.oid===edit;})[0]:null;
      return '<form class="ad-form" data-form><b>'+(e?'Modifier l’objectif':'Nouvel objectif')+'</b>'+
        '<label>Objectif (3 à 60 caractères)<input name="titre" maxlength="60" autocomplete="off" placeholder="Ex. Squat 120 kg x 5" value="'+esc(e?e.titre:'')+'"></label>'+
        '<label>Détail visible par le client (facultatif)<input name="desc" maxlength="120" autocomplete="off" placeholder="Ex. Avec une bonne amplitude, sur 2 séances" value="'+esc(e?e.desc:'')+'"></label>'+
        '<label>Points offerts (1 à 500)<input name="pts" inputmode="numeric" autocomplete="off" placeholder="Ex. 60" value="'+esc(e?e.pts:'')+'"></label>'+
        '<div class="ad-actions"><button class="p" type="submit">'+(e?'Enregistrer':'Ajouter l’objectif')+'</button>'+(e?'<button class="s" type="button" data-act="annulerEdit">Annuler</button>':'')+'</div></form>';
    }
    function dessiner(){
      if(!zone.isConnected)return;
      var enc=(liste||[]).filter(function(o){return !o.atteint;}), att=(liste||[]).filter(function(o){return o.atteint;});
      zone.innerHTML='<summary>🎯 Objectifs et points</summary><div class="ad-interieur">'+
        '<p class="lib">Un objectif personnalisé rapporte au client les points que tu choisis, en plus de ses succès habituels. Il voit le titre, le détail et les points. Reste sur des objectifs sains et réalistes, surtout pour le poids ou le physique.</p>'+
        (liste===null?'':(enc.length?'<p><b>En cours (' + enc.length + ')</b></p>'+enc.map(ligne).join(''):'<p class="lib">Aucun objectif en cours.</p>')+
          (att.length?'<p><b>Atteints (' + att.length + ')</b></p>'+att.map(ligne).join(''):'')+form())+
        '<p class="lib" role="status">'+esc(info)+'</p></div>';
      if(ouvertRef===ref)zone.open=true;
    }
    function maj(r){liste=r.objectifs;cache[ref]=liste;edit=null;}
    async function lire(){try{maj(await call('lire'));info='';}catch(e){info=msg(e);}dessiner();}
    async function agir(op,d,ok){try{maj(await call(op,d));info=ok||'';}catch(e){info=msg(e);}dessiner();}
    zone.addEventListener('toggle',function(){if(zone.open){ouvertRef=ref;if(liste!==null)lire();}else if(ouvertRef===ref)ouvertRef=null;});
    zone.addEventListener('click',function(ev){
      var bt=ev.target.closest('[data-act]');if(!bt)return;
      var act=bt.dataset.act, oid=bt.dataset.oid, o=liste&&liste.filter(function(x){return x.oid===oid;})[0];
      if(act==='edit'){edit=oid;dessiner();}
      else if(act==='annulerEdit'){edit=null;dessiner();}
      else if(act==='atteint'&&o){if(confirm('Marquer « '+o.titre+' » comme atteint ?\n\nLe client recevra '+o.pts+' points à l’ouverture de sa récompense.'))agir('atteint',{oid:oid},'Objectif marqué comme atteint.');}
      else if(act==='suppr'&&o){if(confirm('Supprimer l’objectif « '+o.titre+' » ?'))agir('suppr',{oid:oid},'Objectif supprimé.');}
      else if(act==='annuler'&&o){if(confirm('Annuler l’atteinte de « '+o.titre+' » ? Les '+o.pts+' points seront retirés.'))agir('annuler',{oid:oid},'Atteinte annulée.');}
    });
    zone.addEventListener('submit',function(ev){
      var f=ev.target.closest('[data-form]');if(!f)return;ev.preventDefault();
      var d={titre:f.titre.value,desc:f.desc.value,pts:String(f.pts.value).trim()};
      if(!/^\d{1,3}$/.test(d.pts)){info=ERR.POINTS;dessiner();return;}
      d.pts=Number(d.pts);
      if(edit){d.oid=edit;agir('modifier',d,'Objectif modifié.');}else agir('creer',d,'Objectif ajouté.');
    });
    if(liste!==null)dessiner();else{dessiner();lire();}
  }
  window.NK_OBJ_COACH={lier:lier};
})();



