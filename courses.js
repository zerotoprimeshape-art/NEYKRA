/* Lot 11 — Liste personnelle à partir du plan 7J. Aucun changement de programme ni écriture serveur. */
(function(root){
  'use strict';
  var RAYONS=['Fruits et légumes','Viandes, poissons et œufs','Produits laitiers et alternatives','Boulangerie','Épicerie salée','Épicerie sucrée','Surgelés','Boissons','Compléments','Autres · à classer'];
  function nom(v){return String(v??'').trim().replace(/\s+/g,' ').normalize('NFC');}
  function cle(v){return nom(v).toLocaleLowerCase('fr');}
  function normal(v){return cle(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe');}
  function rayon(n){
    var s=normal(n);
    if(/\b(surgele|surgeles|congele|congeles)\b/.test(s))return RAYONS[6];
    if(/\b(gelule|gelules|capsule|capsules|comprime|comprimes|whey|creatine|omega 3|omega-3|proteine en poudre)\b/.test(s))return RAYONS[8];
    if(/\b(lait|yaourt|fromage|skyr|quark|kefir|cottage|faisselle|beurre|creme|mozzarella|ricotta|parmesan|boisson vegetale)\b/.test(s)&&!/beurre de (cacahuete|amande)/.test(s))return RAYONS[2];
    if(/\b(poulet|dinde|boeuf|veau|porc|agneau|jambon|steak|filet de|saumon|thon|cabillaud|sardine|maquereau|crevette|poisson|oeuf|oeufs|truite|viande)\b/.test(s))return RAYONS[1];
    if(/\b(pain|baguette|brioche|wrap|tortilla|pita|biscotte)\b/.test(s))return RAYONS[3];
    if(/\b(riz|pate|pates|quinoa|semoule|boulgour|avoine|flocon|flocons|lentille|lentilles|pois chiches|haricot sec|haricots secs|huile|vinaigre|sel|poivre|epice|epices|sauce|conserve|farine|noix|amande|amandes|noisette|noisettes|cacahuete|cacahuetes|beurre de cacahuete|beurre de amande)\b/.test(s))return RAYONS[4];
    if(/\b(chocolat|miel|confiture|sucre|biscuit|biscuits|sirop|compote|cacao)\b/.test(s))return RAYONS[5];
    if(/\b(eau|jus|cafe|the|infusion|soda|boisson)\b/.test(s))return RAYONS[7];
    if(/\b(pomme|pommes|banane|bananes|orange|oranges|kiwi|fruit|fruits|fraise|fraises|myrtille|myrtilles|framboise|framboises|avocat|avocats|tomate|tomates|courgette|courgettes|carotte|carottes|brocoli|brocolis|salade|epinard|epinards|haricot vert|haricots verts|chou|choux|patate|patates|concombre|poivron|oignon|oignons|champignon|champignons|aubergine|legume|legumes|poire|poires|peche|peches|citron|raisins|mangue)\b/.test(s))return RAYONS[0];
    return RAYONS[9];
  }
  // Les unités ne sont jamais supposées : notamment, aucun passage cuit/cru ni g/ml.
  function quantite(v){
    var raw=nom(v),m=/^(\d+(?:[.,]\d+)?)\s*([\p{L}.]+)$/u.exec(raw);
    if(!m)return null;
    var q=Number(m[1].replace(',','.')),u=normal(m[2]).replace(/\./g,''),a;
    if(!Number.isFinite(q)||q<=0||q>1000000)return null;
    var map={g:[1,'g'],gramme:[1,'g'],grammes:[1,'g'],kg:[1000,'g'],mg:[0.001,'g'],ml:[1,'ml'],cl:[10,'ml'],dl:[100,'ml'],l:[1000,'ml'],litre:[1000,'ml'],litres:[1000,'ml'],unite:[1,'unité'],unites:[1,'unité'],piece:[1,'unité'],pieces:[1,'unité'],gelule:[1,'gélule'],gelules:[1,'gélule'],capsule:[1,'capsule'],capsules:[1,'capsule'],comprime:[1,'comprimé'],comprimes:[1,'comprimé'],cachet:[1,'cachet'],cachets:[1,'cachet'],sachet:[1,'sachet'],sachets:[1,'sachet'],portion:[1,'portion'],portions:[1,'portion']};
    a=Object.prototype.hasOwnProperty.call(map,u)?map[u]:null;
    return a?{q:Math.round(q*a[0]*1000000)/1000000,u:a[1]}:null;
  }
  function jour(n){var k=normal(n).split(/\s+/)[0];return ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'].includes(k)?k:null;}
  function planifier(plan){
    if(!Array.isArray(plan?.jours))return null;
    var seen=new Set(),out=[];
    for(var j of plan.jours){
      var k=jour(j.nom);if(!k||seen.has(k)||!Array.isArray(j.repas))return null;
      seen.add(k);
      var items=[];
      for(var m of j.repas){
        if(!Array.isArray(m.items))return null;
        for(var it of m.items){
          var n=nom(it.n);if(!n||n.length>300)continue;
          var raw=nom(it.q).slice(0,120),q=quantite(raw);
          // Une quantité nulle explicite ne représente pas un achat.
          if(/^0+(?:[.,]0+)?\s*(?:[\p{L}.]+)?$/u.test(raw))continue;
          items.push({n:n,raw:raw,q:q,rayon:m.supp||/complement/.test(normal(m.label))||q&&['gélule','capsule','comprimé','cachet'].includes(q.u)?RAYONS[8]:rayon(n)});
        }
      }
      out.push({jour:k,items:items});
    }
    return out;
  }
  function totaliser(plan,jours){
    var m=new Map(),dset=new Set(jours);
    (plan||[]).filter(j=>dset.has(j.jour)).forEach(j=>j.items.forEach(it=>{
      var k=JSON.stringify([cle(it.n),it.q?.u||'?',it.q?null:it.raw,it.rayon]);
      var row=m.get(k);
      if(!row){row={id:k,n:it.n,rayon:it.rayon,q:it.q?0:null,u:it.q?.u||'',raw:it.raw,occ:0};m.set(k,row);}
      row.occ++;if(it.q)row.q=Math.round((row.q+it.q.q)*1000000)/1000000;
    }));
    return Array.from(m.values()).map(r=>Object.assign(r,{sig:JSON.stringify([r.id,r.q,r.occ])})).sort((a,b)=>RAYONS.indexOf(a.rayon)-RAYONS.indexOf(b.rayon)||a.n.localeCompare(b.n,'fr'));
  }
  function afficherQ(r){
    if(r.q==null)return (r.raw||'Quantité absente')+(r.occ>1?' · '+r.occ+' occurrences':'')+' · à vérifier';
    var n=r.q,u=r.u;
    if(n>=1000&&u==='g'){n=n/1000;u='kg';}else if(n>=1000&&u==='ml'){n=n/1000;u='L';}
    return n.toLocaleString('fr-FR',{maximumFractionDigits:6})+' '+u;
  }
  function nouveau(){return {v:1,plan:null,date:0,jours:null,manual:[],coches:[],retires:[]};}
  function key(scope){return scope?'nk_courses_v2:'+scope:null;}
  function lire(storage,scope){try{var k=key(scope),s=k&&JSON.parse(storage.getItem(k)||'null');if(s?.v===1&&Array.isArray(s.manual)&&Array.isArray(s.coches)&&Array.isArray(s.retires)&&(s.plan===null||Array.isArray(s.plan))&&(s.jours===null||Array.isArray(s.jours)))return s;}catch(_){}return nouveau();}
  function sauver(storage,scope,s){try{var k=key(scope);if(!k)return false;storage.setItem(k,JSON.stringify(s));return true;}catch(_){return false;}}
  function appliquer(s,p,now){
    var out=planifier(p);if(!out)return false;
    var dispo=out.map(x=>x.jour);
    s.jours=s.jours===null?dispo:s.jours.filter(x=>dispo.includes(x));
    s.plan=out;s.date=now;
    nettoyer(s);return true;
  }
  function nettoyer(s){
    var sigs=new Set(totaliser(s.plan,s.jours||[]).map(r=>r.sig).concat(s.manual.map(r=>r.sig)));
    s.coches=s.coches.filter(x=>sigs.has(x));s.retires=s.retires.filter(x=>sigs.has(x));
  }
  function selectionner(s,js){s.jours=(s.plan||[]).map(x=>x.jour).filter(j=>js.includes(j));nettoyer(s);}
  function lignes(s){return totaliser(s.plan,s.jours||[]).filter(r=>!s.retires.includes(r.sig)).concat(s.manual);}
  function ajouter(s,n,q,ray,id){
    n=nom(n);q=nom(q);if(!n||n.length>160||!q||q.length>80||s.manual.length>=200)return false;
    if(!RAYONS.includes(ray))ray=rayon(n);
    s.manual.push({id:'m:'+id,sig:'m:'+id,n:n,rayon:ray,raw:q,manuel:true});return true;
  }
  function basculer(s,sig,on){if(!lignes(s).some(r=>r.sig===sig))return;s.coches=s.coches.filter(x=>x!==sig);if(on)s.coches.push(sig);}
  function retirer(s,r){if(r.manuel)s.manual=s.manual.filter(x=>x.sig!==r.sig);else if(!s.retires.includes(r.sig))s.retires.push(r.sig);s.coches=s.coches.filter(x=>x!==r.sig);}
  root.NK_COURSES={RAYONS,quantite,rayon,planifier,totaliser,afficherQ,nouveau,lire,sauver,appliquer,selectionner,lignes,ajouter,basculer,retirer};

  // Écran indépendant du Logbook alimentaire. Les achats ne modifient jamais les repas.
  function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function cap(v){return v.charAt(0).toUpperCase()+v.slice(1);}
  root.NK_COURSES.ouvrir=function(fen,api,scope,actif){
    var host=fen.el.querySelector('[data-liste-pers]'),s=lire(localStorage,scope),loading=false,etat='',stockOk=true,gen=0;
    if(!host||!scope)return;
    function valide(){return fen.el.isConnected&&(!actif||actif());}
    function sauverEtat(){stockOk=sauver(localStorage,scope,s);}
    function htmlQ(r){return r.manuel?r.raw:afficherQ(r);}
    function ligne(r,i){var checked=s.coches.includes(r.sig);return '<div class="nk-course-row'+(checked?' nk-coché':'')+'"><label class="nk-course-toggle"><input type="checkbox" aria-label="Marquer '+esc(r.n)+' comme acheté" data-course-check="'+i+'"'+(checked?' checked':'')+'></label><span class="nk-course-name"><b>'+esc(r.n)+'</b><small>'+esc(htmlQ(r))+(r.manuel?' · ajout manuel':'')+'</small></span><button type="button" class="s nk-course-remove" data-course-remove="'+i+'" aria-label="Retirer '+esc(r.n)+'">×</button></div>';}
    function rendre(){
      if(!valide())return;
      var rows=lignes(s),jours=s.plan||[],non=rows.filter(r=>!s.coches.includes(r.sig)),faits=rows.filter(r=>s.coches.includes(r.sig));
      var ouvert=host.querySelector('#nk-courses-achetes')?.open, achats=host.querySelector('#nk-courses-a-acheter')?.open??true, scroll=fen.el.querySelector('.rp-feuille').scrollTop;
      var draft={n:host.querySelector('#nk-courses-nom')?.value||'',q:host.querySelector('#nk-courses-q')?.value||'',ray:host.querySelector('#nk-courses-rayon')?.value||'',open:host.querySelector('#nk-courses-ajout')?.open};
      function groupes(list){return RAYONS.map(ray=>{var a=list.filter(r=>r.rayon===ray);return a.length?'<h2 class="eq-cat">'+esc(ray)+'</h2>'+a.map(r=>ligne(r,rows.indexOf(r))).join(''):'';}).join('');}
      host.innerHTML='<div class="nk-courses-head"><div class="lib" role="status">'+esc(loading?'Actualisation du plan…':etat||(s.date?'Plan du '+new Date(s.date).toLocaleDateString('fr-FR')+' · conservé sur cet appareil':'Plan non téléchargé'))+'</div><button class="s" data-course-refresh'+(loading?' disabled':'')+'>Actualiser</button></div>'+
        (stockOk?'':'<p class="lib" role="alert">Stockage indisponible : les modifications ne pourront pas être conservées.</p>')+
        (jours.length?'<label class="nk-courses-select">Nombre de jours<select id="nk-courses-count">'+Array.from({length:jours.length+1},(_,i)=>'<option value="'+i+'"'+(i===(s.jours||[]).length?' selected':'')+'>'+i+' jour'+(i>1?'s':'')+'</option>').join('')+'</select></label><div class="nk-courses-days" aria-label="Jours du plan">'+jours.map(j=>'<button class="s" data-course-day="'+j.jour+'" aria-pressed="'+(s.jours||[]).includes(j.jour)+'">'+esc(cap(j.jour).slice(0,3))+'</button>').join('')+'</div><p class="lib">Quantités du plan, sans conversion cru/cuit. Sélectionne les jours souhaités.</p>':'<p class="lib">Télécharge ton plan pour générer la liste, ou ajoute un produit manuellement.</p>')+
        '<div class="nk-course-progress"><b>'+faits.length+' / '+rows.length+' produits achetés</b><progress value="'+faits.length+'" max="'+Math.max(1,rows.length)+'"></progress></div>'+
        '<details class="nk-course-add" id="nk-courses-ajout"'+(draft.open?' open':'')+'><summary>＋ Ajouter un produit</summary><form id="nk-courses-form"><label>Produit<input required maxlength="160" id="nk-courses-nom" placeholder="Ex. Pommes" value="'+esc(draft.n)+'"></label><label>Quantité<input required maxlength="80" id="nk-courses-q" placeholder="Ex. 500 g" value="'+esc(draft.q)+'"></label><label>Rayon<select id="nk-courses-rayon"><option value="">Automatique</option>'+RAYONS.map(x=>'<option'+(draft.ray===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label><button class="p" type="submit">Ajouter</button></form></details>'+
        '<details id="nk-courses-a-acheter"'+(achats?' open':'')+'><summary>Produits à acheter ('+non.length+')</summary>'+(non.length?groupes(non):'<p class="lib">'+(rows.length?'Tout est coché !':'Aucun produit à acheter pour cette sélection.')+'</p>')+'</details>'+
        (faits.length?'<details id="nk-courses-achetes"'+(ouvert?' open':'')+'><summary>Produits achetés ('+faits.length+')</summary>'+groupes(faits)+'</details>':'')+
        (s.retires.length?'<button class="s" data-course-restore>Restaurer les produits retirés ('+s.retires.length+')</button>':'');
      function change(fn){if(!valide())return;fn();sauverEtat();rendre();}
      var count=host.querySelector('#nk-courses-count');if(count)count.onchange=()=>change(()=>selectionner(s,jours.slice(0,+count.value).map(j=>j.jour)));
      host.querySelectorAll('[data-course-day]').forEach(b=>b.onclick=()=>change(()=>{var j=b.dataset.courseDay,a=s.jours||[];selectionner(s,a.includes(j)?a.filter(x=>x!==j):a.concat(j));}));
      host.querySelectorAll('[data-course-check]').forEach(b=>b.onchange=()=>change(()=>basculer(s,rows[+b.dataset.courseCheck].sig,b.checked)));
      host.querySelectorAll('[data-course-remove]').forEach(b=>b.onclick=()=>change(()=>retirer(s,rows[+b.dataset.courseRemove])));
      var restore=host.querySelector('[data-course-restore]');if(restore)restore.onclick=()=>change(()=>{s.retires=[];});
      host.querySelector('#nk-courses-form').onsubmit=function(e){e.preventDefault();var n=host.querySelector('#nk-courses-nom'),q=host.querySelector('#nk-courses-q'),ray=host.querySelector('#nk-courses-rayon');
        if(!valide())return;if(ajouter(s,n.value,q.value,ray.value,Date.now()+':'+Math.random())){n.value='';q.value='';ray.value='';sauverEtat();rendre();}};
      host.querySelector('[data-course-refresh]').onclick=actualiser;
      fen.el.querySelector('.rp-feuille').scrollTop=scroll;
    }
    async function actualiser(){
      if(!valide()||loading)return;
      if(navigator.onLine===false){etat='Hors connexion · liste conservée';rendre();return;}
      var g=++gen;loading=true;rendre();
      try{
        var p=await api({a:'plan'},20000);if(!valide()||g!==gen)return;
        if(!appliquer(s,p,Date.now()))throw Error('PLAN');
        etat='Plan actualisé · '+new Date(s.date).toLocaleDateString('fr-FR');sauverEtat();
      }catch(e){if(!valide()||g!==gen)return;if(e?.err==='ACCES'){host.textContent='Accès au plan refusé.';return;}etat=s.plan?'Plan non actualisé · liste sauvegardée':'Plan indisponible · ajout manuel possible';}
      finally{if(valide()&&g===gen){loading=false;if(host.textContent!=='Accès au plan refusé.')rendre();}}
    }
    if(!s.plan){var cache=root.NK_PLAN_CACHE?.lire(scope,Number.MAX_SAFE_INTEGER);if(cache&&appliquer(s,cache,0)){etat='Plan en cache · actualisation conseillée';sauverEtat();}}
    rendre();actualiser();
  };
  if(typeof document!=='undefined'){
    var st=document.createElement('style');st.textContent='.nk-courses-head{display:flex;align-items:center;justify-content:space-between;gap:8px}.nk-courses-head button{min-height:44px}.nk-courses-select{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:12px 0 6px}.nk-courses-select select{max-width:145px;min-height:44px}.nk-courses-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}.nk-courses-days button{min-height:44px;padding:4px 0;font-size:12px}.nk-courses-days button[aria-pressed=true]{background:var(--btn);color:#fff}.nk-course-progress{margin:12px 0}.nk-course-progress progress{width:100%;height:8px;accent-color:var(--acc2)}.nk-course-row{display:flex;align-items:center;gap:6px;border-bottom:1px solid var(--line);min-height:56px}.nk-course-row .nk-course-toggle{flex:0 0 44px;display:grid;place-items:center;min-height:44px;margin:0;cursor:pointer}.nk-course-name{flex:1;min-width:0}.nk-course-row input[type=checkbox]{appearance:auto!important;width:22px!important;height:22px!important;min-height:22px!important;padding:0!important;margin:0!important;flex:none;accent-color:var(--acc2)}.nk-course-row small{display:block;color:var(--mut);font-size:13px;font-weight:400}.nk-course-row b{overflow-wrap:anywhere;line-height:1.35}.nk-coché b{text-decoration:line-through;color:var(--mut)}.nk-course-remove{flex:none;min-width:44px;min-height:44px;padding:0;font-size:23px}.nk-course-add{margin:12px 0;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--card2)}.nk-course-add summary,#nk-courses-a-acheter summary,#nk-courses-achetes summary{cursor:pointer;min-height:44px;align-content:center;font-weight:700}.nk-course-add form{display:grid;gap:12px;padding-bottom:12px}.nk-course-add input,.nk-course-add select{width:100%;min-height:44px;box-sizing:border-box}.nk-course-add button{width:100%;min-height:44px}.nk-course-add label{display:grid;gap:6px}.nk-course-add select{background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:10px;padding:8px;font:inherit}.nk-course-add button{margin-top:4px}#nk-courses-a-acheter,#nk-courses-achetes{margin:8px 0;padding:0 8px;border:1px solid var(--line);border-radius:12px}.nk-courses-catalogue{margin-top:16px;border-top:1px solid var(--line);padding-top:8px}.nk-courses-catalogue summary{cursor:pointer;min-height:44px;align-content:center;font-weight:700}';document.head.appendChild(st);
  }
})(typeof window==='undefined'?globalThis:window);
