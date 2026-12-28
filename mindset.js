/* Construction de soi • réponses et versions privées par compte. */
(function(){
  'use strict';
  const chapitres = [
    ['Mon pourquoi','Retrouve ce qui compte pour toi, même quand la motivation baisse.',
      ['Qu’est-ce qui t’a donné envie de commencer maintenant ?','J’ai refusé une sortie à la plage alors que j’avais envie d’y aller.','Mon point de départ'],
      ['Qu’aimerais-tu pouvoir faire plus librement ?','Je veux me baigner avec mes amis sans passer la journée à me comparer.','Ce que je veux retrouver'],
      ['Si la balance ne bougeait pas cette semaine, pourquoi continuerais-tu ?','Je veux pouvoir compter sur moi.','Ma raison de continuer']],
    ['La personne que je deviens','Écris au présent, comme si tu y étais déjà. Choisis des actes que tu peux observer.',
      ['Dans six mois, qu’est-ce qui a changé dans ta façon d’agir ?','Je garde mes rendez-vous avec moi-même.','Dans six mois'],
      ['Dans un an, que sais-tu faire en autonomie ?','Je sais adapter mes repas quand je voyage.','Dans un an'],
      ['Dans trois ans, quelle place le sport a-t-il dans ta vie ?','Je fais du sport avec plaisir et je garde du temps pour mes proches.','Dans trois ans']],
    ['Ma journée idéale','Imagine une journée ordinaire que tu pourrais vraiment vivre. Décris aussi ce que tu ressens.',
      ['À ton réveil, où es-tu et quel est ton premier geste ?','J’ouvre les volets. Je prends le temps de déjeuner au calme.','Mon réveil'],
      ['Comment organises-tu une journée avec entraînement ?','Mon sac est prêt. Je passe à la salle en sortant du travail.','Avec entraînement'],
      ['Un jour de repos, qu’est-ce qui te fait du bien ?','Je vais marcher avec un ami et je cuisine pour demain.','Au repos']],
    ['Mes habitudes','Choisis des repères simples, adaptés à tes horaires.',
      ['Après quelle action quotidienne peux-tu installer une habitude ?','Après le dîner, je prépare mon déjeuner du lendemain.','Mon repère'],
      ['Que peux-tu préparer pour te faciliter la vie ?','Je laisse ma tenue sur la chaise près de la porte.','Mon environnement'],
      ['Quel est le minimum réaliste les jours compliqués ?','Je vérifie mon agenda et je réserve mon prochain créneau.','Mon minimum']],
    ['Mon code de conduite','Écris des règles que tu acceptes de suivre, y compris après un imprévu.',
      ['Quel engagement prends-tu pour tes séances ?','Je réserve mes créneaux le dimanche.','Entraînement'],
      ['Comment veux-tu gérer les repas imprévus ?','Je profite du repas et je reprends mes habitudes au suivant.','Alimentation'],
      ['Quelle limite veux-tu respecter pour récupérer ?','Je préserve une soirée libre chaque semaine.','Récupération']],
    ['Mes affirmations','Choisis des mots auxquels tu peux croire. Appuie-toi sur une expérience vécue.',
      ['Quelle qualité souhaites-tu cultiver ?','Je veux devenir plus constant.','Ma qualité'],
      ['Quel geste récent montre déjà cette qualité ?','J’ai repris après une semaine difficile.','Ma preuve'],
      ['Quelle phrase veux-tu relire quand tu doutes ?','Je peux reprendre aujourd’hui, même si hier a été compliqué.','Ma phrase']],
    ['Quand ça se complique','Prépare ta réponse à un obstacle fréquent.',
      ['Dans quelle situation as-tu tendance à décrocher ?','Je finis tard et j’ai envie de tout reporter.','Mon obstacle'],
      ['Quel plan peux-tu formuler avec « si » et « alors » ?','Si ma journée déborde, alors je déplace ma séance au créneau de secours.','Mon plan'],
      ['Que dirais-tu à un ami dans cette situation ?','Une journée difficile ne décide pas de ta semaine.','Ce que je veux me rappeler']],
    ['Mes objectifs','Donne-toi un horizon et un moyen simple de constater tes progrès.',
      ['Dans 30 jours, quelle action aimerais-tu avoir répétée ?','J’aurai planifié mes séances quatre dimanches de suite.','À 30 jours'],
      ['Dans trois mois, quel progrès physique aimerais-tu constater ?','Je monterai les escaliers jusqu’à chez moi sans faire de pause.','À trois mois'],
      ['Dans six mois, quel projet personnel ou professionnel veux-tu avoir avancé ?','J’aurai rejoint un club de randonnée.','À six mois']],
    ['Le chemin parcouru','Relis ton point de départ. Même une petite victoire mérite une place ici.',
      ['Qu’as-tu fait récemment dont tu peux être fier ?','J’ai osé demander de l’aide sur un exercice.','Ma victoire'],
      ['Que veux-tu dire à la personne que tu étais au départ ?','Tu avais peur de commencer. Tu y es allé quand même.','À moi, au départ'],
      ['Quel engagement veux-tu garder pour la suite ?','Chaque dimanche, je prendrai une minute pour reconnaître un progrès.','Pour la suite']]
  ];
  const num=i=>String(i+1).padStart(2,'0');
  function el(tag, classe, texte) { var x = document.createElement(tag); if (classe) x.className = classe; if (texte != null) x.textContent = texte; return x; }
  function bouton(classe, texte, action) { var b = el('button', classe, texte); b.type = 'button'; b.addEventListener('click', action); return b; }
  function dialogue(titre) {
    var d = el('dialog', 'nk-ms'), h = el('header'), c = el('div', 'nk-ms-c');
    d.setAttribute('aria-label', titre);
    h.append(el('h2', '', titre), bouton('nk-ms-x', '✕', function () {
      if(d.nkRetour && !d.nkGarde) return d.nkRetour();
      if(!d.nkGarde||confirm('Une réponse n’a pas pu être sauvegardée. Quitter malgré tout ?')) d.close();
    }));
    h.lastChild.setAttribute('aria-label', 'Fermer');
    d.append(h, c); document.body.append(d);
    d.addEventListener('close', function () { d.remove(); });
    d.showModal();
    return { d: d, c: c, h: h.firstChild };
  }
    const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
    async function seal(s,secret){
      const iv=crypto.getRandomValues(new Uint8Array(12));
      const b=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},secret,new TextEncoder().encode(s)));
      let bin=String.fromCharCode(...iv);
      for(let i=0;i<b.length;i+=8192)bin+=String.fromCharCode(...b.subarray(i,i+8192));
      return btoa(bin);
    }

    const valide=a=>Array.isArray(a)&&a.length===chapitres.length&&a.every(r=>Array.isArray(r)&&r.length===3&&r.every(x=>typeof x==='string'));
  const allowed=()=>window.NK_RGPD?.mindsetAutorise?.()===true;
  let migration=null;
  // Rattraper les réponses locales du compte, même si le module est fermé.
  async function reprendreSauvegarde(){
    if(!allowed()||migration||document.querySelector('dialog.nk-ms[open]'))return;
    migration=(async()=>{
      const k=await window.NK_CLE_MINDSET();if(!k||!allowed())return;
      const raw=localStorage.getItem(k);if(!raw)return;
      const mk=k+':cloud1',before=localStorage.getItem(mk);
      const old=JSON.parse(before||'null')||{rev:'0',dirty:true};
      if(!old.dirty&&old.enabled)return;
      const v=JSON.parse(raw);
      if(!valide(v.a)||!Array.isArray(v.ok)||!Array.isArray(v.h)||!v.h.every(x=>valide(x.a)&&Number.isFinite(x.t))||!Number.isInteger(v.i)||!chapitres[v.i]||![0,1,2].includes(v.j))return;
      const valid=()=>allowed()&&raw===localStorage.getItem(k)&&before===localStorage.getItem(mk);
      const r=await window.NK_MINDSET_API(k,{op:'read'});
      if(!valid()||!r.ok||r.rev!==old.rev)return;
      const secret=await crypto.subtle.importKey('raw',bytes(r.key),'AES-GCM',false,['encrypt','decrypt']);
      const data=await seal(raw,secret);if(!valid())return;
      const saved=await window.NK_MINDSET_API(k,{op:'save',rev:r.rev,data});
      if(valid()&&saved.ok)localStorage.setItem(mk,JSON.stringify({rev:saved.rev,enabled:true,dirty:false}));
    })().catch(()=>{}).finally(()=>{migration=null;window.NK_SYNC_REFRESH?.()});
    return migration;
  }
  window.addEventListener('online',reprendreSauvegarde);
  async function ouvrir(retourMenu){
    if(migration)await migration;
    const v=dialogue('Construction de soi'),{d,c}=v;
    let key,state,raw;
    const note=t=>el('p','nk-ms-note',t),tag=t=>el('div','ms-tag',t);
    const action=(t,f)=>bouton('ms-action',t,f),soft=(t,f)=>bouton('ms-soft',t,f);
    const statut=note('');statut.setAttribute('role','status');
    const vide=()=>({a:chapitres.map(()=>['','','']),ok:[],i:0,j:0,h:[]});

    const date=t=>new Date(t).toLocaleString('fr-FR',{dateStyle:'long',timeStyle:'short'});
    let imprime;
    function nettoyer(){imprime?.remove();imprime=null;document.body.classList.remove('ms-imprime');}
    d.addEventListener('close',()=>{nettoyer();window.removeEventListener('afterprint',nettoyer);});
    window.addEventListener('afterprint',nettoyer);
    d.addEventListener('cancel',e=>{if(d.nkGarde)e.preventDefault();});
    if(typeof retourMenu==='function')d.querySelector('.nk-ms-x').addEventListener('click',()=>{if(!d.open)retourMenu();});
    c.append(note('Ouverture du parcours…'));
    try{
      key=await window.NK_CLE_MINDSET();
      if(!d.open)return;
      if(!key)throw Error();
      raw=localStorage.getItem(key);
      state=raw===null?vide():JSON.parse(raw);
      // Ancien parcours à dix chapitres. Garder les réponses retirées hors de la lecture.
      if(state.a.length===10){
        for(const version of [state,...state.h]){
          if(version.a.length!==10)throw Error();
          version.ancien9=version.a.splice(8,1)[0];
        }
        state.ok.splice(8,1);
        if(state.i===8)state.j=0;
        if(state.i===9)state.i=8;
      }
      if(!valide(state.a)||!Array.isArray(state.ok)||!Array.isArray(state.h)||!state.h.every(x=>valide(x.a))||!chapitres[state.i]||![0,1,2].includes(state.j))throw Error();
    }catch(_){c.replaceChildren(note('Parcours indisponible. Vérifie ton accès et le stockage du navigateur. Aucune réponse n’a été remplacée.'));return;}
    const mk=key+':cloud1', panel=el('section','ms-bloc'), msg=note(''), actions=el('div','');
    msg.setAttribute('role','status');panel.append(msg,actions);
    let meta,secret,remote,conflict=false,busy=false,timer,ready=false,failed=false;
    try{meta=JSON.parse(localStorage.getItem(mk)||'null')||{rev:'0',enabled:false,dirty:!!raw};}
    catch(_){c.replaceChildren(note('Stockage local indisponible. Aucune réponse n’a été remplacée.'));return;}
    meta.enabled=allowed();
    const remember=()=>{localStorage.setItem(mk,JSON.stringify(meta));window.NK_SYNC_REFRESH?.()};
    const same=()=>localStorage.getItem(key)===raw;
    const call=async body=>{
      if(!allowed()||key!==await window.NK_CLE_MINDSET())throw Error('session');
      const r=await window.NK_MINDSET_API(key,body);
      if(!allowed()||!r?.ok||key!==await window.NK_CLE_MINDSET())throw Error('session');
      return r;
    };
    async function unpack(s){
      if(!s)return null;
      const b=bytes(s),value=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},secret,b.slice(12))));
      if(!valide(value.a)||!Array.isArray(value.h)||!value.h.every(x=>valide(x.a)&&Number.isFinite(x.t))||!Array.isArray(value.ok)||!Number.isInteger(value.i)||!chapitres[value.i]||![0,1,2].includes(value.j))throw Error('format');
      return value;
    }
    function display(){
      actions.replaceChildren();
      const add=(t,f)=>actions.append(soft(t,f));
      if(!allowed()){msg.textContent='Enregistré uniquement sur cet appareil. Pour modifier ton choix, touche le statut en haut de l’écran, puis Mes données.';return;}
      if(conflict){
        msg.textContent='Deux versions différentes. Rien n’a été remplacé. Tu peux exporter ta copie locale avant de choisir.';
        add(remote.value?'Utiliser la version du compte':'Appliquer la suppression du compte',()=>{
          if(!confirm('Remplacer les réponses de cet appareil par la version du compte ?'))return;
          if(!same())return;
          restore();liste();
        });
        add('Conserver cet appareil',()=>{if(confirm('Remplacer la version du compte par celle de cet appareil ?'))enable();});
      }else if(busy)msg.textContent='Synchronisation en cours…';
      else if(failed){
        msg.textContent='Sauvegarde locale uniquement. Reconnecte-toi ici avant de changer d’appareil.';
        add('Réessayer',connect);
      }else{
        msg.textContent=meta.dirty?'Sauvegardé ici · envoi en attente':'Synchronisé avec ton compte NEYKRA';
        if(meta.dirty)add('Synchroniser maintenant',send);
      }
    }
    function restore(){
      const s=remote.value?JSON.stringify(remote.value):null;
      if(s)localStorage.setItem(key,s);else localStorage.removeItem(key);
      raw=s;state=remote.value||vide();meta={rev:remote.rev,dirty:false,enabled:allowed()};remember();
      conflict=false;display();
    }
    function enable(){
      if(!same()||!ready||busy)return;
      conflict=false;meta={rev:remote.rev,enabled:true,dirty:!!raw};remember();display();
      if(raw)send();
    }
    function schedule(){
      clearTimeout(timer);
      if(meta.enabled&&!conflict&&!busy&&!failed)timer=setTimeout(send,1200);
    }
    let retryMS=0;
    const resumeMS=()=>{if(d.open&&same()&&meta.enabled&&meta.dirty&&!busy&&!conflict)connect()};
    window.addEventListener('online',resumeMS);
    d.addEventListener('close',()=>window.removeEventListener('online',resumeMS),{once:true});
    async function send(){
      if(!allowed()||!same()||busy||!ready||conflict||!meta.enabled||!meta.dirty||!raw||d.nkGarde)return;
      const snapshot=JSON.stringify(state);
      busy=true;display();
      try{
        const r=await call({op:'save',rev:meta.rev,data:await seal(snapshot,secret)});
        if(!same())return;
        meta.rev=r.rev;meta.dirty=JSON.stringify(state)!==snapshot;remember();
        remote={rev:r.rev,value:JSON.parse(snapshot)};failed=false;
      }catch(e){failed=true;}
      finally{busy=false;display();if(meta.dirty&&!failed)schedule();else if(failed&&retryMS++<4)setTimeout(resumeMS,3000*retryMS);}
    }
    async function connect(){
      if(!allowed()||busy||!same()||!d.open)return;
      busy=true;failed=false;ready=false;display();
      try{
        const r=await call({op:'read'});
        secret=await crypto.subtle.importKey('raw',bytes(r.key),'AES-GCM',false,['encrypt','decrypt']);
        const value=await unpack(r.data);
        if(!allowed()||!d.open||!same()||key!==await window.NK_CLE_MINDSET()||(!c.contains(panel)&&!c.textContent.includes('Ouverture du parcours')))throw Error('session');
        remote={rev:r.rev,value};ready=true;
        meta.enabled=allowed();
        const equal=JSON.stringify(value)===JSON.stringify(state);
        if(!raw&&value||equal||(!meta.dirty&&meta.enabled&&meta.rev!==r.rev)){
          restore();
        }else if(raw&&meta.rev!==r.rev){
          conflict=true;
        }else if(!raw){meta.rev=r.rev;remember();}
      }catch(_){failed=true;}
      finally{
        busy=false;display();
        if(d.open&&c.contains(panel))liste();
        if(ready&&meta.dirty)schedule();
      }
    }
    async function erase(){
      if(busy||conflict||!same()){c.prepend(note('Attends la fin de la synchronisation ou règle le conflit avant de supprimer.'));return;}
      if(!confirm(meta.enabled?'Effacer le parcours et les versions du compte et de cet appareil ? Les autres appareils seront actualisés à la prochaine ouverture.':'Effacer le parcours et les versions de cet appareil ?'))return;
      clearTimeout(timer);busy=true;c.inert=true;display();
      try{
        if(meta.enabled)await call({op:'delete',rev:meta.rev});
        if(!same()||!c.contains(panel))return;
        localStorage.removeItem(key);localStorage.removeItem(mk);raw=null;state=vide();
        meta={rev:'0',enabled:false,dirty:false};ready=false;failed=false;
        liste();
      }catch(_){failed=true;c.prepend(note('Suppression non confirmée. Tes réponses locales sont conservées.'));}
      finally{busy=false;c.inert=false;display();if(!failed)connect();}
    }
    const resume=()=>{if(failed&&d.open&&c.contains(panel))connect();};
    const revoke=()=>{clearTimeout(timer);secret=null;ready=false;d.close();};
    window.addEventListener('nk-acces-revoque',revoke);
    window.addEventListener('online',resume);
    d.addEventListener('close',()=>{window.removeEventListener('nk-acces-revoque',revoke);window.removeEventListener('online',resume);clearTimeout(timer);if(!failed)send();});
    function garder(){
      try{
        if(localStorage.getItem(key)!==raw)throw Error('conflit');
        const s=JSON.stringify(state);
        if(s!==raw){meta.dirty=true;remember();localStorage.setItem(key,s);raw=s;schedule();display();}d.nkGarde=false;
        statut.textContent='Enregistré sur cet appareil';statut.classList.remove('ms-error');return true;
      }catch(e){
        d.nkGarde=true;statut.classList.add('ms-error');
        statut.textContent=e.message==='conflit'?'Parcours modifié ailleurs. Copie ton texte puis rouvre le parcours.':'Sauvegarde impossible. Copie ton texte avant de quitter.';
        if(!c.contains(statut))c.prepend(statut);return false;
      }
    }
    function page(t,retour){
      d.nkLecture=null;v.h.textContent=t;c.replaceChildren();d.scrollTop=0;
      d.nkRetour=retour;
      d.querySelector('.nk-ms-x').setAttribute('aria-label',retour?'Retour aux chapitres':'Fermer');
      if(retour)c.append(bouton('nk-ms-retour','‹ Tous les chapitres',retour));
    }
    function fini(i){return !!state.ok[i]&&state.a[i].some(x=>x.trim());}
    function liste(){
      page('Construction de soi');
      const n=chapitres.filter((_,i)=>fini(i)).length;
      const bloc=el('section','ms-bloc');
      bloc.append(tag('NEYKRA   /   MINDSET'),el('h3','',n===chapitres.length?'Mon manifeste est prêt':n+' sur 9 chapitres terminés'));
      const barre=el('div','ms-bar');barre.setAttribute('aria-hidden','true');
      chapitres.forEach((_,i)=>barre.append(el('span',fini(i)?'fait':'')));
      bloc.append(barre);
      if(n===chapitres.length){
        bloc.append(action('Lire le matin',()=>lecture(state.a,0)),soft('Voir la fiche complète et imprimer',()=>fiche(state.a)));
      }else{
        const i=fini(state.i)?chapitres.findIndex((_,k)=>!fini(k)):state.i;
        const j=i===state.i?state.j:0;
        bloc.append(note('Trois questions par chapitre. Avance à ton rythme. Ta fiche de lecture sera prête après les neuf chapitres.'),
          action((state.a.flat().some(Boolean)||i||j?'Reprendre':'Commencer')+' · '+num(i)+' / '+chapitres[i][0],()=>question(i,j)));
      }
      panel.prepend(msg);c.append(bloc,panel);display();
      chapitres.forEach(([titre],i)=>{
        const b=bouton('nk-ms-carte ms-ligne','',()=>question(i,i===state.i&&!fini(i)?state.j:0));
        b.append(tag(num(i)),el('strong','',titre),el('small','',fini(i)?'✓ Terminé':state.a[i].some(Boolean)?'En cours':'›'));c.append(b);
      });
      if(state.h.length){
        c.append(el('h3','','Mes versions enregistrées'));
        state.h.forEach(x=>c.append(soft(date(x.t),()=>fiche(x.a,x.t))));
      }
      c.append(el('h3','','Sauvegarde privée'));
      if(raw)c.append(soft('Créer une sauvegarde chiffrée',()=>transfert(false)));
      c.append(soft('Restaurer une sauvegarde',()=>transfert(true)));
      if(raw)c.append(soft('Effacer mon parcours et mes versions',erase));
    }
    function transfert(importer){
      page(importer?'Restaurer mon parcours':'Sauvegarde privée',liste);
      const fichier=el('input'),mdp=el('input'),rep=el('input'),info=note('');
      fichier.type='file';fichier.accept='.neykra,application/octet-stream';
      fichier.setAttribute('aria-label','Fichier de sauvegarde');
      info.setAttribute('role','status');
      c.append(note(importer?'Choisis ton fichier .neykra et sa phrase secrète. La restauration remplace les réponses et les versions de ce profil sur cet appareil.':'Conserve ce fichier dans un endroit sûr. Il contient tes réponses et tes versions datées. Pour le restaurer, il te faudra ta phrase secrète. NEYKRA ne peut pas la récupérer.'));
      if(importer)c.append(fichier);
      for(const champ of importer?[mdp]:[mdp,rep]){
        const lab=el('label','',champ===rep?'Confirme ta phrase':'Phrase secrète · 12 caractères minimum');
        champ.type='password';champ.autocomplete=importer?'current-password':'new-password';
        champ.style.cssText='display:block;width:100%;margin:8px 0;padding:12px;border-radius:12px;font-size:16px;background:#17142e;color:white;border:1px solid #62548a';
        lab.append(champ);c.append(lab);
      }
      const boutonOk=action(importer?'Restaurer le fichier':'Créer mon fichier chiffré',async()=>{
        if(mdp.value.trim().length<12||(!importer&&mdp.value!==rep.value)){
          info.textContent='Utilise au moins 12 caractères'+(importer?'.':' et saisis deux fois la même phrase.');return;
        }
        const f=fichier.files[0];
        if(importer&&(!f||f.size>3000000||f.size<50)){info.textContent='Choisis une sauvegarde NEYKRA valide.';return;}
        boutonOk.disabled=true;info.textContent='Préparation…';
        try{
          const enc=new TextEncoder(),magic=enc.encode('NKMS1');
          const data=importer?new Uint8Array(await f.arrayBuffer()):null;
          if(data&&!magic.every((x,i)=>data[i]===x))throw Error();
          const sel=data?data.slice(5,21):crypto.getRandomValues(new Uint8Array(16));
          const iv=data?data.slice(21,33):crypto.getRandomValues(new Uint8Array(12));
          const secret=await crypto.subtle.importKey('raw',enc.encode(mdp.value),'PBKDF2',false,['deriveKey']);
          const aes=await crypto.subtle.deriveKey({name:'PBKDF2',salt:sel,iterations:600000,hash:'SHA-256'},secret,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
          const param={name:'AES-GCM',iv,additionalData:magic};
          if(!importer){
            const contenu=await crypto.subtle.encrypt(param,aes,enc.encode(JSON.stringify(state)));
            if(!d.open||!boutonOk.isConnected||key!==await window.NK_CLE_MINDSET())return;
            const a=el('a','','Télécharger ma sauvegarde');
            a.href=URL.createObjectURL(new Blob([magic,sel,iv,contenu],{type:'application/octet-stream'}));
            a.download='NEYKRA-parcours-'+new Date().toISOString().slice(0,10)+'.neykra';
            a.style.color='#c4b5fd';info.replaceChildren(a);a.click();
            setTimeout(()=>{URL.revokeObjectURL(a.href);if(a.isConnected)info.textContent='Lien expiré. Tu peux recréer le fichier.';},120000);
          }else{
            const recu=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(param,aes,data.slice(33))));
            if(!valide(recu.a)||!Array.isArray(recu.ok)||!Array.isArray(recu.h)||recu.h.length>12||
              !recu.h.every(x=>valide(x.a)&&Number.isFinite(x.t))||!Number.isInteger(recu.i)||!chapitres[recu.i]||![0,1,2].includes(recu.j))throw Error();
            if(!d.open||!boutonOk.isConnected||key!==await window.NK_CLE_MINDSET())return;
            if(!confirm('Restaurer ce parcours sur le profil ouvert ? Les réponses et versions seront remplacées, y compris sur le compte si la synchronisation est activée.')){info.textContent='Restauration annulée.';return;}
            const avant=state;state=recu;
            if(garder()){liste();c.prepend(note('Parcours restauré sur cet appareil.'));}
            else state=avant;
          }
          mdp.value=rep.value='';
        }catch(_){info.textContent=importer?'Phrase incorrecte ou fichier illisible. Tes réponses restent intactes.':'Création impossible dans ce navigateur.';}
        finally{boutonOk.disabled=false;}
      });
      c.append(boutonOk,info);
    }
    function question(i,j){
      const ch=chapitres[i], [lib,ex]=ch[j+2];
      state.i=i;state.j=j;
      page(ch[0],()=>{if(garder())liste();});
      // Les deux sens ramènent au sommaire uniquement pendant les questions.
      d.nkLecture=()=>{if(!d.nkGarde)d.nkRetour();return true;};
      c.append(tag('Chapitre '+num(i)+' / 9   ·   Question '+(j+1)+' / 3'),note(ch[1]));
      const champ=el('textarea'),label=el('label','ms-question',lib);
      champ.rows=5;champ.maxLength=500;champ.value=state.a[i][j];champ.placeholder='Écris avec tes mots…';
      const exemple=el('details','ms-ex');exemple.append(el('summary','','Voir un exemple'),note(ex));
      label.append(champ);
      champ.oninput=()=>{
        state.a[i][j]=champ.value;
        if(!state.a[i].some(x=>x.trim()))state.ok[i]=false;
        garder();
      };
      const suivant=action(j===2?'Terminer ce chapitre':'Continuer',()=>{
        if(!garder())return;
        if(j<2)return question(i,j+1);
        if(!state.a[i].some(x=>x.trim())){
          statut.textContent='Écris au moins une réponse dans ce chapitre pour le terminer.';return;
        }
        state.ok[i]=true;
        const k=chapitres.findIndex((_,n)=>!fini(n)&&n>i);
        if(k>=0){state.i=k;state.j=0;}
        if(garder())liste();
      });
      c.append(label,statut,exemple,suivant);if(meta.enabled)c.append(msg);
      if(j)c.append(soft('Question précédente',()=>{if(garder())question(i,j-1);}));
      if(j<2)c.append(soft('Passer cette question',()=>{if(garder())question(i,j+1);}));
      c.append(soft('Enregistrer et reprendre plus tard',()=>{if(garder())liste();}));
      garder();
    }
    function chapitre(a,i){
      const ch=chapitres[i],s=el('section','ms-texte'),ul=el('ul');
      s.append(tag('Chapitre '+num(i)),el('h3','',ch[0]),ul);
      a[i].forEach((x,j)=>{
        if(!x.trim())return;
        const li=el('li');li.append(el('b','',ch[j+2][2]),el('div','',x.trim()));ul.append(li);
      });
      return s;
    }
    function feuille(a,t){
      const doc=el('article','ms-doc');
      doc.append(tag('NEYKRA   /   CONSTRUCTION DE SOI'),el('h2','','Mon manifeste'),note(date(t||Date.now())));
      chapitres.forEach((_,i)=>doc.append(chapitre(a,i)));return doc;
    }
    function fiche(a,t){
      page('Mon manifeste',liste);
      c.append(action('Imprimer ou enregistrer en PDF',()=>{
        nettoyer();imprime=feuille(a,t);imprime.id='ms-papier';document.body.append(imprime);
        document.body.classList.add('ms-imprime');window.print();
      }),soft('Lire chapitre par chapitre',()=>lecture(a,0,t)));
      if(!t)c.append(soft('Garder une version datée',()=>{
        if(state.h.length>=12){statut.textContent='Supprime une ancienne version pour en garder une nouvelle.';c.append(statut);return;}
        state.h.unshift({a:a.map(r=>r.slice()),t:Date.now()});
        if(garder())liste();else state.h.shift();
      }));
      else c.append(soft('Supprimer cette version',()=>{
        if(!confirm('Supprimer uniquement cette version du manifeste ?'))return;
        const avant=state.h;state.h=avant.filter(x=>x.t!==t);
        if(garder())liste();else state.h=avant;
      }));
      c.append(feuille(a,t));
    }
    function lecture(a,i,t){
      page('Lecture du matin',liste);
      const avancer=avant=>{
        if(!avant&&i===0)liste();
        else if(avant&&i===chapitres.length-1)fiche(a,t);
        else lecture(a,i+(avant?1:-1),t);
        return true;
      };
      d.nkLecture=avancer;
      c.append(note('Prends 35 à 65 secondes par chapitre. Relis tes mots et imagine une action pour aujourd’hui.'),
        chapitre(a,i),action(i===chapitres.length-1?'Voir mon manifeste':'Suivant · '+(i+2)+' / 9',()=>avancer(true)));
      if(i)c.append(soft('Précédent',()=>avancer(false)));
    }
    const accord=()=>{clearTimeout(timer);meta.enabled=allowed();secret=null;ready=false;conflict=false;display();if(meta.enabled)connect()};
    window.addEventListener('nk-accord-suivi',accord);
    d.addEventListener('close',()=>window.removeEventListener('nk-accord-suivi',accord),{once:true});
    if(allowed())await connect();if(d.open)liste();
  }
  function choisir(flux) {
    if (document.querySelector('dialog[open]')) return;
    var v = dialogue('Connaissances');
    var aide = el('p','nk-ms-note','← Vers le Flux · Glisse vers le bas depuis le titre pour fermer');
    v.c.append(aide);
    window.NK_DECOUVRIR?.preparer?.();
    function carte(titre, texte, action) { var b = bouton('nk-ms-carte nk-ms-grand', '', function () { if (action === flux) v.d.close(); action(); }); b.append(el('strong', '', titre), el('small', '', texte)); v.c.append(b); }
    carte('📚 Le Flux', 'Fiches, citations, astuces et quiz à faire défiler', flux);
    carte('🧠 Mindset · Construction de soi', 'Neuf chapitres pour écrire ton manifeste', ouvrir);
  }
  var css = document.createElement('style');
  css.textContent = 'dialog.nk-ms{box-sizing:border-box;position:fixed;inset:0;width:100%;max-width:100%;height:100dvh;max-height:none;margin:0;padding:0;border:0;overflow-y:auto;overscroll-behavior:contain;color:#f4f7ff;background:#0b0a1a;font-family:inherit}' +
    '.nk-ms header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;background:#0b0a1a;border-bottom:1px solid #2c2a4a}.nk-ms h2{margin:0;font-size:20px;line-height:1.25;color:#fff}' +
    '.nk-ms button{font-family:inherit;color:#fff;cursor:pointer}.nk-ms-x{flex:none;width:44px;height:44px;border:0;border-radius:99px;background:rgba(255,255,255,.12);font-size:17px}' +
    '.nk-ms-carte,.nk-ms-note,.nk-ms-intro{touch-action:pan-y pinch-zoom}.nk-ms-c{box-sizing:border-box;max-width:560px;margin:0 auto;padding:14px 16px calc(30px + env(safe-area-inset-bottom))}' +
    '.nk-ms-carte{display:block;width:100%;margin:0 0 10px;padding:14px 16px;border:1px solid #c4b5fd66;border-radius:14px;background:#17142e;text-align:left}.nk-ms-carte strong{display:block;font-size:16px;line-height:1.35}.nk-ms-carte small{display:block;margin-top:4px;font-size:13.5px;line-height:1.45;color:#c9d4ea}.nk-ms-grand{padding:26px 18px}.nk-ms-grand strong{font-size:20px}' +
    '.nk-ms-intro{font-size:17px;line-height:1.5}.nk-ms-note{font-size:13.5px;line-height:1.5;color:#c9d4ea}' +
    '.nk-ms label{display:block;margin:14px 0 0;font-size:15px;font-weight:700;color:#c4b5fd}.nk-ms textarea{box-sizing:border-box;display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid #4a4670;border-radius:12px;background:#12102a;color:#fff;font:inherit;font-size:16px;font-weight:400;resize:vertical}' +
    '.nk-ms-retour{min-height:44px;margin:6px 0;padding:0 16px;border:1px solid #4a4670;border-radius:99px;background:transparent}.nk-ms-src{display:block;margin-top:10px;min-height:44px;color:#a8d1ff;font-size:14px}';
  css.textContent+=`
  .nk-ms .ms-bloc,.nk-ms .ms-texte{border:1px solid #62548a;border-radius:20px;padding:18px;margin:12px 0 18px;background:linear-gradient(145deg,#282145,#14122c)}
  .nk-ms .ms-tag{font-size:12px;letter-spacing:.1em;color:#c7b9ff;font-weight:700;margin:12px 0;text-transform:uppercase}
  .nk-ms .ms-bloc .ms-tag,.nk-ms .ms-texte .ms-tag{margin-top:0}
  .nk-ms h3,.nk-ms .ms-question{display:block;color:#f8f6ff;font-size:21px;line-height:1.32;margin:10px 0 16px}
  .nk-ms .ms-bar{display:flex;gap:4px;margin:14px 0}
  .ms-bar span{height:5px;border-radius:10px;flex:1;background:#494361}
  .ms-bar .fait{background:#a2e3cd}
  .nk-ms .ms-action,.nk-ms .ms-soft{display:block;width:100%;border-radius:13px;border:1px solid #685c90;background:#211e39;color:#eeeaff;font-size:15px;line-height:1.35;font-weight:600;min-height:46px;padding:12px;margin:9px 0;white-space:normal}
  .nk-ms .ms-action{background:#d1c5ff;color:#21173e;font-weight:750}
  .nk-ms .ms-ligne{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;padding:12px}
  .nk-ms .ms-ligne small{margin:0;color:#a2e3cd;font-size:12px}
  .nk-ms .ms-question textarea{font-weight:400;padding:14px;font-size:17px;line-height:1.5;resize:vertical}
  .nk-ms .ms-ex summary{cursor:pointer;padding:12px 0;color:#c7b9ff}
  .nk-ms .ms-error{color:#ffb1ab}
  .ms-texte ul{padding-left:18px}.ms-texte li{margin:16px 0;line-height:1.6;overflow-wrap:anywhere;white-space:pre-wrap}
  .nk-ms .ms-texte li::marker{color:#b4a1f2}.nk-ms .ms-texte b{font-size:13px;color:#b9acca;display:block}
  #ms-papier{display:none}
  @media print{
    body.ms-imprime>:not(#ms-papier),body.ms-imprime::before,body.ms-imprime::after,body.ms-imprime dialog::backdrop{display:none!important}
    html:has(body.ms-imprime),body.ms-imprime{background:white!important;overflow:visible!important;height:auto!important;position:static!important;padding:0!important;margin:0!important}
    body.ms-imprime #ms-papier{display:block!important;background:white;color:#1b1930;font:11pt/1.4 Arial,sans-serif}
    #ms-papier h2{font-size:24pt;margin:5pt 0}#ms-papier h3{margin:2pt 0 7pt;color:#322557;font-size:15pt;break-after:avoid}
    #ms-papier .ms-tag{font-size:9pt;letter-spacing:1pt;color:#604894;text-transform:uppercase;break-after:avoid}
    #ms-papier .ms-texte{border-top:1pt solid #d5cee5;padding:10pt 0 3pt;break-inside:avoid}
    #ms-papier ul{margin:0}#ms-papier li{margin:4pt 0;line-height:1.35;break-inside:avoid}#ms-papier li b{font-size:10pt;color:#51486c}
  }`;
  document.head.append(css);
  window.NK_MINDSET={ouvrir,choisir,reprendreSauvegarde};
})();
