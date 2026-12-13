(function () {
  'use strict';
  const Finance = window.NK_FINANCE_COACH;
  const {euros,aujourd,dateFr,montant,capacite,utilises,creditDisponible}=Finance;
  const erreurs = {
    ACCES:'Accès réservé au coach.', CLIENT:'Fiche client introuvable.',
    NOM:'Indique un nom de client valide.', CLASSEUR:'Choisis un classeur de suivi NEYKRA issu d’un modèle.',
    LIEN_INDISPONIBLE:'Ce lien ne peut pas être récupéré. Génère un lien géré depuis cette fiche.'
  };
  const msg = e=>erreurs[e?.err]||e?.message||'Action indisponible. Réessaie dans un instant.';

  function solde(courant,etat) {
    const lignes=courant.seances, avoirs=courant.avances;
    const reglements=lignes.map(s=>({s,p:Finance.paiementsSeance(etat,s)}));
    return {
      prevues:lignes.filter(s=>!s.realisee).length,
      faites:lignes.filter(s=>s.realisee).length,
      payees:reglements.filter(({p})=>!p.reste&&p.total>0).length,
      attente:reglements.filter(({s,p})=>s.realisee&&p.reste>0).length,
      du:reglements.filter(({s})=>s.realisee).reduce((a,{p})=>a+p.reste,0),
      encaisses:reglements.reduce((a,{p})=>a+p.recu,0)+avoirs.reduce((a,x)=>a+x.montant,0),
      avance:avoirs.reduce((a,x)=>a+x.montant,0),
      credits:avoirs.reduce((a,x)=>a+capacite(x),0),
      utilises:lignes.filter(s=>s.paiement==='credit').length,
      disponible:avoirs.reduce((a,x)=>a+x.montant-utilises(courant,x)*x.tarif,0)
    };
  }
  function affecter(etat,s) {
    const a=creditDisponible(etat,s);
    if(!a)return false;
    s.paiement='credit';s.avance=a.id;
    return true;
  }
  function bilan(x) {
    return '<dl class="ad-chiffres"><div><dt>Programmées</dt><dd>'+x.prevues+'</dd></div><div><dt>Réalisées</dt><dd>'+x.faites+'</dd></div><div><dt>Payées</dt><dd>'+x.payees+'</dd></div>'+
      '<div><dt>À encaisser</dt><dd>'+euros(x.du)+'</dd></div><div><dt>Séances à payer</dt><dd>'+x.attente+'</dd></div><div><dt>Encaissé</dt><dd>'+euros(x.encaisses)+'</dd></div></dl>';
  }
  const store = ()=>window.neykraGestionCoach;

  function lierPresentiel(zone,clients,esc,cible,majFinance) {
    let filtre=cible?.ref||zone.dataset.adminSeances||'', message='', occupe=false, sessionOuverte=cible?.id||'';
    const vuePaiements=zone.hasAttribute('data-admin-finance');
    const ouvert=zone.tagName==='DETAILS' ? zone.open : true;
    function afficher() {
      if(!zone.isConnected)return;
      const etat=store().presentiel();
      if(!etat){
        zone.innerHTML=(vuePaiements?'':'<summary>Séances en présentiel</summary>')+'<p class="lib">Chargement du suivi financier…</p>';
        return;
      }
      const courant=filtre?{seances:etat.seances.filter(s=>s.ref===filtre),avances:etat.avances.filter(a=>a.ref===filtre)}:etat;
      const suivi=store().etatFinancier(), x=solde(courant,suivi), nom=clients.find(c=>c.ref===filtre)?.nom;
      let h=(vuePaiements?'<h2>Séances planifiées et avances</h2>':'<summary>Séances en présentiel</summary>')+
        '<div class="ad-interieur"><p class="lib" role="status">'+esc(message)+'</p>';
      if(vuePaiements){
        h+='<label>Client <select data-filtre><option value="">Tous les clients</option>'+
          clients.map(c=>'<option value="'+esc(c.ref)+'"'+(c.ref===filtre?' selected':'')+'>'+esc(c.nom)+'</option>').join('')+'</select></label>';
        if(!filtre)h+='<p class="ad-total"><b>Total encaissé, tous suivis</b> '+euros(x.encaisses+store().encaisseHistorique())+'</p>';
      }
      h+=bilan(x)+
        '<h3>Crédits prépayés</h3><dl class="ad-chiffres"><div><dt>Avances encaissées</dt><dd>'+euros(x.avance)+'</dd></div>'+
        '<div><dt>Crédits achetés</dt><dd>'+x.credits+'</dd></div><div><dt>Utilisés</dt><dd>'+x.utilises+'</dd></div><div><dt>Restants</dt><dd>'+(x.credits-x.utilises)+'</dd></div><div><dt>Solde disponible</dt><dd>'+euros(x.disponible)+'</dd></div></dl>';
      if(filtre)h+='<div class="ad-actions"><button class="p" data-nouveau>Programmer une séance</button><button class="s" data-avance>Enregistrer une avance</button></div>';
      else h+='<p class="lib">Sélectionne un client pour programmer une séance ou enregistrer une avance.</p>';
      if(courant.avances.length)h+='<details><summary>Détail des avances</summary>'+courant.avances.slice().reverse().map(a=>{
        const u=utilises(etat,a), nomAvance=clients.find(c=>c.ref===a.ref)?.nom||'Client';
        return '<article class="ad-ligne" data-avance-id="'+esc(a.id)+'"><strong>'+(filtre?'':esc(nomAvance)+' · ')+dateFr(a.date)+' · '+euros(a.montant)+'</strong><p class="lib">'+u+' / '+capacite(a)+' crédits utilisés · '+euros(a.tarif)+' par crédit'+
          (a.montant%a.tarif?' · '+euros(a.montant%a.tarif)+' de solde hors crédit':'')+'</p>'+
          (filtre&&!u?'<button class="s" data-ravance="'+esc(a.id)+'">Annuler cette avance</button>':'')+'</article>';
      }).join('')+'</details>';
      h+='<h3>Séances'+(nom?' · '+esc(nom):'')+'</h3>';
      if(!courant.seances.length)h+='<p class="lib">Aucune séance programmée.</p>';
      h+=courant.seances.slice().sort((a,b)=>(b.date+b.heure).localeCompare(a.date+a.heure)).map(s=>{
        const client=clients.find(c=>c.ref===s.ref)?.nom||'Client';
        const paiement=Finance.paiementsSeance(suivi,s);
        const statut=s.paiement==='credit'?'Réglée par crédit':s.paiement==='forfait'?'Réglée par forfait':
          s.prix&&!paiement.reste?'Payée à l’unité':paiement.recu?'Paiement partiel · '+euros(paiement.reste)+' à payer':s.realisee&&s.prix?'À payer':'À régler';
        const credit=!!creditDisponible(etat,s);
        const libre=!s.paiement&&!paiement.recu;
        return '<details class="ad-ligne" data-seance="'+esc(s.id)+'"'+(sessionOuverte===s.id?' open':'')+'><summary><b>'+(filtre?'':esc(client)+' · ')+dateFr(s.date)+' à '+esc(s.heure)+'</b> · '+euros(s.prix)+'<span class="lib">'+(s.realisee?'Réalisée':'Programmée')+' · '+statut+'</span></summary>'+
          '<label class="ad-check"><input type="checkbox" data-act="realisee"'+(s.realisee?' checked':'')+(s.date>aujourd()?' disabled':'')+'> Réalisée</label>'+
          (paiement.couvert?
            '<button class="s" data-act="liberer">'+(s.paiement==='credit'?'Restituer le crédit':'Retirer le règlement par forfait')+'</button>':
            '<div data-ad-versements>'+Finance.lignesVersements(paiement,esc)+'</div>')+
          (libre&&s.prix>0?'<label class="ad-check"><input type="checkbox" data-act="direct"> Payée à l’unité</label>':'')+
          (libre&&s.realisee&&credit?'<button class="s" data-act="credit">Utiliser un crédit</button>':'')+
          (libre?'<button class="s" data-act="forfait">Réglée via un forfait déjà payé</button>':'')+
          '<div class="ad-actions"><button class="s" data-act="modifier">Modifier</button>'+
          (libre&&!s.realisee?'<button class="s" data-act="annuler">Annuler la séance</button>':'')+'</div></details>';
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
      zone.querySelectorAll('[data-ad-versements]').forEach(b=>{
        const id=b.closest('[data-seance]').dataset.seance, s=etat.seances.find(s=>s.id===id);
        Finance.lierVersements(b,Finance.paiementsSeance(suivi,s),esc,async fn=>{
          sessionOuverte=id;
          if(!await sauver((_,e)=>fn(e)))throw Error(message);
        },texte=>{message=texte;afficher();});
      });
      zone.querySelectorAll('[data-ravance]').forEach(b=>b.onclick=()=>{
        if(window.confirm('Annuler cette avance et corriger le total encaissé ?'))sauver((p,e)=>{
          const a=p.avances.find(x=>x.id===b.dataset.ravance);
          if(!a)throw Error('Cette avance a changé. Recharge la page.');
          Finance.annuler(e,Finance.totalAvance(e,a));
        });
      });
      if(occupe)zone.querySelectorAll('button,input,select').forEach(el=>el.disabled=true);
    }

    async function sauver(fn) {
      if(occupe)return false;
      occupe=true;message='Enregistrement…';afficher();
      try{
        await store().modifierPresentiel(fn);message='Enregistré.';if(majFinance)majFinance();return true;
      }catch(e){message=msg(e);return false;}
      finally{occupe=false;afficher();}
    }
    function action(a,x,val) {
      sessionOuverte=x.id;
      if(a==='modifier'){editeur('seance',x);return;}
      if(a==='annuler'&&!window.confirm('Annuler cette séance programmée ?'))return;
      sauver((etat,e)=>{
        const s=etat.seances.find(ligne=>ligne.id===x.id);
        if(!s)throw Error('Cette séance a changé. Recharge la page.');
        const p=Finance.paiementsSeance(e,s);
        if(a==='annuler'){
          if(s.realisee||s.paiement||p.recu)throw Error('Cette séance a changé. Vérifie ses règlements.');
          etat.seances=etat.seances.filter(ligne=>ligne.id!==s.id);
        }else if(a==='realisee'){
          s.realisee=val;
          if(!val&&s.paiement==='credit')Finance.restituer(e,s);
          if(val&&s.auto&&!s.paiement&&!p.recu)affecter(etat,s);
        }else if(a==='liberer'){
          Finance.restituer(e,s);
        }else{
          if(s.paiement||p.recu)throw Error('Un règlement existe déjà pour cette séance.');
          if(a==='direct'){s.paiement='direct';s.encaisse=aujourd();}
          if(a==='forfait')s.paiement='forfait';
          if(a==='credit'&&(!s.realisee||!affecter(etat,s)))throw Error('Aucun crédit disponible à ce tarif.');
        }
      });
    }
    function editeur(type,x) {
      const estSeance=type==='seance', d=document.createElement('dialog'), id=x?.id||crypto.randomUUID();
      const dejaRecu=x&&Finance.paiementsSeance(store().etatFinancier(),x).recu;
      d.className='ad-dialogue';
      d.setAttribute('aria-label',estSeance?'Séance en présentiel':'Paiement anticipé');
      d.innerHTML='<form class="ad-form"><header><h2>'+(estSeance?'Séance en présentiel':'Paiement anticipé')+'</h2><button class="s" type="button" data-fermer>Fermer</button></header>'+
        '<label>'+(estSeance?'Date de la séance':'Date d’encaissement')+'<input type="date" name="date" required value="'+esc(x?.date||aujourd())+'"'+(!estSeance?' max="'+aujourd()+'"':'')+'></label>'+
        (estSeance?
          '<label>Horaire<input type="time" required name="heure" value="'+esc(x?.heure||'')+'"></label><label>Prix (€)<input name="prix" inputmode="decimal" required value="'+(x?x.prix/100:'')+'"'+(x?.paiement||dejaRecu?' readonly':'')+'></label>'+
          '<label class="ad-check"><input type="checkbox" name="auto"'+(!x||x.auto?' checked':'')+'> Utiliser automatiquement un crédit au même tarif quand la séance est réalisée</label>':
          '<label>Montant encaissé (€)<input name="montant" inputmode="decimal" required></label><label>Tarif d’une séance (€)<input name="tarif" inputmode="decimal" required></label>'+
          '<label>Mode de règlement<select name="moyen"><option value="">Non renseigné</option>'+
          Finance.moyens.map(m=>'<option>'+esc(m)+'</option>').join('')+'</select></label><p class="lib" data-simu></p>')+
        '<p class="lib" role="status"></p><button class="p" type="submit">Enregistrer</button></form>';
      document.body.append(d);
      d.addEventListener('close',()=>d.remove(),{once:true});
      const f=d.querySelector('form'), status=d.querySelector('[role=status]'), ferme=d.querySelector('[data-fermer]');
      ferme.onclick=()=>{if(!occupe)d.close();};
      d.addEventListener('cancel',e=>{if(occupe)e.preventDefault();});
      if(!estSeance)f.oninput=()=>{
        let texte='';
        try{
          const m=montant(f.elements.montant.value), t=montant(f.elements.tarif.value);
          if(m&&t)texte=Math.floor(m/t)+' crédit(s) · '+euros(m%t)+' de solde hors crédit';
        }catch(e){}
        d.querySelector('[data-simu]').textContent=texte;
      };
      f.onsubmit=async e=>{
        e.preventDefault();
        const a=f.elements, ref=filtre, date=a.date.value;
        let ligne;
        try{
          if(estSeance)ligne={id,ref,date,heure:a.heure.value,prix:montant(a.prix.value),auto:a.auto.checked,realisee:false,paiement:''};
          else {
            const total=montant(a.montant.value), tarif=montant(a.tarif.value);
            if(!total||!tarif)throw Error('Le montant et le tarif doivent être supérieurs à zéro.');
            ligne={id,ref,date,montant:total,tarif};
          }
        }catch(e2){status.textContent=msg(e2);return;}
        const b=f.querySelector('[type=submit]'), moyen=estSeance?'':a.moyen.value;
        b.disabled=true;status.textContent='Enregistrement…';
        const ok=await sauver((etat,e)=>{
          if(estSeance){
            const avant=etat.seances.find(s=>s.id===id);
            if(avant){
              avant.date=ligne.date;avant.heure=ligne.heure;avant.auto=ligne.auto;
              if(!avant.paiement&&!Finance.paiementsSeance(e,avant).recu)avant.prix=ligne.prix;
            }else etat.seances.push(ligne);
          }else Finance.ajouterAvance(e,ligne,moyen);
        });
        if(ok)d.close();else {status.textContent=message;b.disabled=false;}
      };
      d.showModal();
    }
    if(ouvert && zone.tagName==='DETAILS')zone.open=true;
    afficher();
  }

  function lierAcces(zone,api,esc) {
    const ref=zone.dataset.adminAcces;
    const acces=(op,data)=>api(Object.assign({a:'coach_admin_acces',op,ref},data));
    const lib={gere:'Actif · lien récupérable',historique:'Actif · ancien accès',revoque:'Révoqué',absent:'Aucun accès'};
    let info, minuteur;
    function cacher(){clearTimeout(minuteur);document.removeEventListener('visibilitychange',masquerInactif);zone.querySelector('[data-secret]')?.replaceChildren();}
    function masquerInactif(){if(document.hidden)cacher();}
    async function lire(){
      try{info=await acces('lire');afficher();}
      catch(e){if(zone.isConnected)zone.querySelector('[role=status]').textContent=msg(e);}
    }
    function afficher(){
      if(!zone.isConnected)return;
      cacher();
      const p=info.statut;
      zone.innerHTML='<summary>Classeur et accès client</summary><div class="ad-interieur"><p><b>'+esc(info.nom)+'</b> · '+esc(lib[p])+'</p>'+
        '<p><a class="s ad-lien" href="'+esc(info.classeur)+'" target="_blank" rel="noopener noreferrer">Ouvrir le classeur</a></p>'+
        (p==='gere'?'<p class="lib">Jeton masqué</p><div class="ad-actions"><button class="p" data-copier>Copier le lien personnel</button><button class="s" data-reveler>Afficher le jeton</button></div>':
        (p==='historique'?'<p class="lib">L’ancien accès reste utilisable. Génère un deuxième lien pour pouvoir le retrouver ici.</p>':'')+'<button class="p" data-op="generer">Générer un lien personnel</button>')+
        '<div data-secret></div><p class="lib" role="status"></p>'+
        (p==='gere'||p==='historique'?'<details><summary>Gérer un accès compromis</summary><div class="ad-actions"><button class="s" data-op="rotation">Régénérer et invalider les anciens liens</button><button class="s" data-op="revoquer">Révoquer tous les liens</button></div></details>':'')+'</div>';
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
        if(op!=='generer'&&!window.confirm(op==='rotation'?'Remplacer l’accès ? Tous les anciens liens de ce client cesseront de fonctionner.':'Révoquer l’accès ? Tous les liens de ce client cesseront de fonctionner.'))return;
        cacher();zone.querySelectorAll('button').forEach(x=>x.disabled=true);
        try{info=await acces(op);afficher();zone.querySelector('[role=status]').textContent='Accès mis à jour.';}
        catch(e){status.textContent=msg(e);zone.querySelectorAll('button').forEach(x=>x.disabled=false);}
      });
    }
    let charge=false;
    zone.ontoggle=()=>{
      if(zone.open&&!charge){charge=true;lire();}else if(!zone.open)cacher();
    };
  }

  function lierNouveau(zone,api,selectionner){
    const f=zone.querySelector('form'), champs=f.elements, statut=zone.querySelector('[role=status]'), besoin=zone.querySelector('[data-fichier]');
    let demande=crypto.randomUUID(), derniere='';
    champs.mode.onchange=()=>{besoin.hidden=champs.mode.value==='creer';champs.fichier.required=!besoin.hidden;};
    f.onsubmit=async e=>{
      e.preventDefault();
      const op=champs.mode.value, nom=champs.nom.value.trim(), lien=champs.fichier.value.trim();
      const id=/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([a-z0-9_-]+)/i.exec(lien)?.[1]||lien;
      if(op==='rattacher'&&!/^[a-z0-9_-]{20,}$/i.test(id)){statut.textContent='Indique l’URL ou l’identifiant Google Sheets.';return;}
      if(derniere&&derniere!==nom)demande=crypto.randomUUID();
      derniere=nom;
      const b=f.querySelector('button');b.disabled=true;statut.textContent='Enregistrement…';
      try{
        const r=await api({a:'coach_admin_acces',op,nom,id,demande});
        selectionner(r.ref);
      }catch(e2){statut.textContent=msg(e2);b.disabled=false;}
    };
  }

  function nouveau(){
    return '<details class="card ad"><summary>Créer ou rattacher un suivi client</summary><form class="ad-form"><label>Nom du client<input name="nom" required maxlength="120"></label>'+
      '<label>Classeur<select name="mode"><option value="rattacher">Rattacher un fichier de suivi existant</option><option value="creer">Créer à partir du modèle Homme 6 mois</option></select></label>'+
      '<label data-fichier>URL Google Sheets ou identifiant<input name="fichier" required></label><p class="lib" role="status"></p><button class="p">Enregistrer le suivi et l’accès</button></form></details>';
  }
  const style=document.createElement('style');style.textContent=
    '.ad button,.ad-dialogue button,.ad-lien{min-height:44px}.ad-interieur,.ad-form{padding-top:10px}.ad select,.ad-form input,.ad-form select,[data-secret] input{display:block;width:100%;box-sizing:border-box;min-height:44px;color-scheme:dark;font-size:16px;margin:4px 0 10px}.ad-check{min-height:42px;display:flex;align-items:center;gap:8px}.ad-check input,.ad-form .ad-check input{width:20px;min-height:0;margin:0;flex:none}.ad-actions{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.ad-ligne{border-top:1px solid var(--line);padding:10px 0}.ad-ligne summary{cursor:pointer}.ad-ligne summary span{display:block;margin-left:10px}.ad-chiffres{display:grid;grid-template-columns:repeat(auto-fit,minmax(98px,1fr));gap:10px}.ad-chiffres div{background:var(--card2);border-radius:8px;padding:8px}.ad-chiffres dt{color:var(--mut);font-size:12px}.ad-chiffres dd{margin:4px 0 0;font-weight:800;overflow-wrap:anywhere}.ad-lien{display:inline-flex;align-items:center}.ad-dialogue{width:min(100%,520px);box-sizing:border-box;max-width:100%;max-height:90dvh;margin:auto auto 0;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}.ad-dialogue::backdrop{background:#000a}.ad-dialogue header{display:flex;justify-content:space-between;align-items:center;gap:10px}.ad-total{display:flex;justify-content:space-between;gap:8px}';
  document.head.append(style);
  window.NK_ADMIN_COACH={lierPresentiel,lierAcces,lierNouveau,nouveau};
})();
