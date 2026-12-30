/* Calendrier de suivi privé : uniquement des états confirmés, sans poids, aliments ni valeurs individuelles. */
(function(root,factory){
  var lib=factory(root); if(typeof module==='object'&&module.exports)module.exports=lib;else root.NK_REGULARITE=lib;
})(typeof window==='object'?window:globalThis,function(root){
  'use strict';
  var jours=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
  var labels={complet:'Complète',partiel:'Partielle',vide:'Non renseignée',inconnu:'Données indisponibles',repos:'Repos',futur:'À venir'};
  var comptes=new Map(),seq=0;
  function valideDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;}
  function ajoute(s,n){var d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
  function aujourdHui(now){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'}).format(now||new Date());}
  function semaine(x){var m=/^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(x??'').trim());return m&&+m[1]>0?+m[1]:null;}
  function dateJour(raw,ref){
    var s=String(raw??'').trim(),iso=/^(\d{4}-\d{2}-\d{2})(?:$|T)/.exec(s);
    if(iso)return valideDate(iso[1])?iso[1]:null;
    var m=/(?:^|\s)(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?$/.exec(s);
    if(!m)return null;
    var y=+ref.slice(0,4),annees=m[3]?(m[3].length===2?[Math.floor(y/100)*100+ +m[3]]:[+m[3]]):[y-1,y,y+1];
    var ds=annees.map(a=>a+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')).filter(valideDate).sort((a,b)=>Math.abs(Date.parse(a)-Date.parse(ref))-Math.abs(Date.parse(b)-Date.parse(ref)));
    if(!ds.length||(!m[3]&&Math.abs(Date.parse(ds[0])-Date.parse(ref))>31*864e5))return null;
    return ds[0];
  }
  function dates(d,ref){
    if(!Array.isArray(d?.jours)||d.jours.length!==7)return null;
    var arr=d.jours.map((j,i)=>{
      var date=dateJour(j?.date,ref),nom=String(j?.nom||'').trim().toLowerCase().split(/[\s.]/)[0];
      return date&&new Date(date+'T12:00:00Z').getUTCDay()===i&&(!nom||nom===jours[i]||nom===jours[i].slice(0,3))?date:null;
    });
    if(arr.some((x,i)=>!x||(i&&x!==ajoute(arr[0],i))))return null;
    return arr;
  }
  function champUsager(c){return c&& !c.l&&!c.s&&c.y!=='calc'&&c.y!=='readonly';}
  function saisi(x,c){if(c?.c==='I')return Number(x)>0;return typeof x==='number'?Number.isFinite(x):typeof x==='string'?!!x.trim()&&!/^[-–—\s]+$/.test(x):x===true;}
  function tracking(d,i){
    var row=d?.v?.[i],ch=d?.champs;
    if(!Array.isArray(row)||!Array.isArray(ch))return null;
    function estRepos(c,k){return champUsager(c)&&/entra[iî]nement|training|séance/i.test(String(c.t||'')+' '+String(c.g||''))&&/^(?:repos|jour de repos|rest day)$/i.test(String(row[k]??'').trim());}
    var renseign=ch.some((c,k)=>champUsager(c)&&!estRepos(c,k)&&saisi(row[k],c));
    var repos=ch.some(estRepos);
    return {s:d.validations?.[i]===true?2:renseign?1:0,repos};
  }
  function repas(j,validation){
    if(!Array.isArray(j?.sections))return null;
    var renseign=j.sections.some(s=>Number(s.m)!==0&&(!!String(s.recette||'').trim()||(s.items||[]).some(a=>String(a.a||a.aliment||'').trim()&&saisi(a.q??a.quantite)&&!/^0(?:[.,]0+)?(?:\s|$)/.test(String(a.q??a.quantite).trim()))));
    return validation===true?2:renseign?1:0;
  }
  function etat(r,date,today){
    if(date>today)return 'futur';
    if(r?.t===2&&r?.r===2)return 'complet';
    if((r?.t||0)>0||(r?.r||0)>0)return 'partiel';
    if(r?.repos===true||r?.reposAuto===true)return 'repos';
    return r?.t===0&&r?.r===0?'vide':'inconnu';
  }
  function mois(date){return date.slice(0,7);}
  function moisDecale(m,n){
    var d=new Date(m+'-01T12:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,7);
  }
  function grille(m){
    var debut=m+'-01',fin=moisDecale(m,1)+'-01';
    if(!valideDate(debut))return [];
    var n=new Date(debut+'T12:00:00Z').getUTCDay(),out=Array(n).fill(null);
    for(var d=debut;d<fin;d=ajoute(d,1))out.push(d);
    while(out.length%7)out.push(null);return out;
  }
  function propre(r){var x={};for(var k of ['t','r'])if([0,1,2].includes(r?.[k]))x[k]=r[k];if(typeof r?.repos==='boolean')x.repos=r.repos;if(typeof r?.reposAuto==='boolean')x.reposAuto=r.reposAuto;return x;}
  function lire(key){
    if(!key)return {};
    try{var x=JSON.parse(root.localStorage.getItem(key)||'{}');var out=Object.create(null);if(!x||typeof x!=='object'||Array.isArray(x))return out;Object.keys(x).filter(valideDate).forEach(d=>out[d]=propre(x[d]));return out;}catch(_){return {};}
  }
  function compte(scope){
    if(!scope)return null;
    if(comptes.has(scope))return comptes.get(scope);
    var c={key:null,rows:Object.create(null),sources:{},stamp:Object.create(null),listeners:new Set(),durable:false,ready:null};
    c.ready=Promise.resolve().then(async()=>{
      try{if(!root.crypto?.subtle||!root.TextEncoder)return;
        var hash=await root.crypto.subtle.digest('SHA-256',new root.TextEncoder().encode(scope));
        c.key='nk_regularite_v1:'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
        c.rows=lire(c.key);root.localStorage.getItem(c.key);c.durable=true;
      }catch(_){c.key=null;c.durable=false;}
    });comptes.set(scope,c);return c;
  }
  root.addEventListener?.('nk-prive-restaure',()=>{for(const c of comptes.values())if(c.key){c.rows=lire(c.key);notifier(c)}});
  function notifier(c){c.listeners.forEach(f=>{try{f();}catch(_){}});}
  function enregistrer(c,changes,ref){
    // Relecture avant fusion pour ne pas effacer d'autres dates enregistrées dans un autre onglet.
    var old=c.key?lire(c.key):c.rows,merged=Object.assign(Object.create(null),old,c.rows);
    Object.keys(old).forEach(d=>merged[d]=Object.assign({},c.rows[d],old[d]));
    Object.entries(changes).forEach(([d,patch])=>{if(valideDate(d)&&d<=ref)merged[d]=Object.assign({},merged[d],propre(patch));});
    var min=ajoute(ref,-730);Object.keys(merged).forEach(d=>{if(d<min||d>ref)delete merged[d];});
    c.rows=merged;
    if(c.key)try{root.localStorage.setItem(c.key,JSON.stringify(merged));c.durable=true;}catch(_){c.durable=false;c.key=null;}
    notifier(c);
  }
  function debut(req){
    var a=req?.a;
    return a==='tracking'||a==='repas'||a==='tracking_ecrire'||a==='repas_validation'||a==='suivi_validation'&&req.type==='tracking'||/^repas_(?:ecrire|recette|vider|copie_jour)$/.test(a||'')?++seq:0;
  }
  function lireMensuel(c){
    if(!c.key)return c.mensuel||{semaines:{},savoirs:{}};
    try{var d=JSON.parse(root.localStorage.getItem(c.key+':mensuel23')||'null');return d&&typeof d.semaines==='object'&&d.semaines&&typeof d.savoirs==='object'&&d.savoirs?d:{semaines:{},savoirs:{}};}catch(_){return {semaines:{},savoirs:{}};}
  }
  function modifierMensuel(c,fn){var d=lireMensuel(c);fn(d);c.mensuel=d;if(c.key)try{root.localStorage.setItem(c.key+':mensuel23',JSON.stringify(d));}catch(_){}}
  function noterSemaine(c,sem,ds){
    if(!sem||sem>104||!ds||ds.length!==7)return;
    modifierMensuel(c,d=>{var old=d.semaines[sem];if(old===false)return;if(old&&old!==ds[0]){d.semaines[sem]=false;return;}var autres=Object.keys(d.semaines).filter(k=>+k!==sem&&d.semaines[k]===ds[0]);if(autres.length){autres.forEach(k=>d.semaines[k]=false);d.semaines[sem]=false;return;}d.semaines[sem]=ds[0];});
  }
  function noterSavoir(scope,w,id,type){
    if(!scope||!Number.isInteger(w)||w<1||w>104||typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||!['lu','quiz'].includes(type))return Promise.resolve();
    var c=compte(scope);return c.ready.then(()=>{modifierMensuel(c,d=>{
      var k=String(w),x=d.savoirs[k]||{lu:[],quiz:[]},l=Array.isArray(x[type])?x[type]:[];
      x[type]=Array.from(new Set(l.concat(id))).slice(0,400);d.savoirs[k]=x;
    });});
  }
  async function resumeMensuel(scope,p){
    if(!scope||!p||!Number.isInteger(p.start)||p.end!==p.start+3||p.start<1||p.end>104)return null;
    var c=compte(scope);await c.ready;var d=lireMensuel(c),rows=c.key?Object.assign({},c.rows,lire(c.key)):c.rows;
    var datesVues=new Set(),rep=0,tr=0,connues=0,lu=new Set(),quiz=new Set();
    for(var w=p.start;w<=p.end;w++){
      var debut=d.semaines[w];if(valideDate(debut)){for(var i=0;i<7;i++){
        var dt=ajoute(debut,i);if(datesVues.has(dt)||dt>aujourdHui())continue;datesVues.add(dt);
        var r=rows[dt];if(r?.r!==undefined||r?.t!==undefined)connues++;
        if(r?.r===2)rep++;if(r?.t===2)tr++;
      }}
      var k=d.savoirs[w];if(k){if(Array.isArray(k.lu))k.lu.forEach(x=>lu.add(x));if(Array.isArray(k.quiz))k.quiz.forEach(x=>quiz.add(x));}
    }
    return {habitudes:connues?{repas:rep,tracking:tr,joursObserves:connues}:null,connaissances:lu.size||quiz.size?{fiches:lu.size,quiz:quiz.size}:null};
  }
  function observer(scope,req,rep,n){
    if(!n||!scope||!rep?.ok)return Promise.resolve();
    var c=compte(scope),ref=aujourdHui(),a=req.a; if(a!=='tracking'&&a!=='repas')n=++seq; var source=a==='tracking'||a==='tracking_ecrire'||a==='suivi_validation'?'t':'r';
    return c.ready.then(()=>{
      var patch=Object.create(null);
      function add(date,value){
        if(!date||date>ref||!value)return;
        var k=source+':'+date;if(n<(c.stamp[k]||0))return;c.stamp[k]=n;patch[date]=value;
      }
      if(a==='tracking'||a==='repas'){
        var sem=semaine(rep.sem??rep.semaine),ds=dates(rep,ref);
        if(rep.pause||!sem||!ds)return;
        noterSemaine(c,sem,ds);
        var old=c.sources[source];if(!old||n>=old.n)c.sources[source]={sem,ds,champs:source==='t'?rep.champs:null,n};
        ds.forEach((date,i)=>{if(source==='t'){var v=tracking(rep,i);if(v)add(date,{t:v.s,reposAuto:v.repos});}else{var v=repas(rep.jours[i],rep.validations?.[i]);if(v!==null)add(date,{r:v});}});
      }else{
        var cur=c.sources[source],i=req.j;
        if(!cur||semaine(req.sem)!==cur.sem||!Number.isInteger(i)||i<0||i>6)return;
        var d=cur.ds[i],prior=c.rows[d]?.[source];
        if(a==='repas_validation'||a==='suivi_validation'){
          if(typeof rep.valide!=='boolean'||(!rep.valide&&prior===undefined))return;
          // Une réouverture ne présume pas que les données ont été effacées.
          add(d,{[source]:rep.valide?2:prior===0?0:1});
        }else if(source==='t'){
          var t=tracking({champs:cur.champs,v:[rep.jour?.v],validations:[prior===2]},0);
          if(t)add(d,{t:t.s,reposAuto:t.repos});
        }else{
          var r=repas(rep.jour,prior===2);if(r!==null)add(d,{r:r});
        }
      }
      if(Object.keys(patch).length)enregistrer(c,patch,ref);
    }).catch(()=>{});
  }
  function echappe(s){return String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
  function libDate(d,opts){return new Intl.DateTimeFormat('fr-FR',Object.assign({timeZone:'UTC'},opts)).format(new Date(d+'T12:00:00Z'));}
  function libSource(v){return v===2?'Validé':v===1?'Renseigné, non validé':v===0?'Non renseigné':'Données indisponibles';}
  function repos(r){return r?.repos===true||r?.reposAuto===true;}
  function mount(el,scope,api){
    if(!el||!scope)return;
    var c=compte(scope),today=aujourdHui(),m=mois(today),selection=today,chargement=true,erreur=false;
    // Le choix de mois reste stable tant que le même compte consulte Roadmap.
    if(c.ui){m=c.ui.m;selection=c.ui.selection;}else c.ui={m,selection};
    var rendu=function(){
      if(!el.isConnected){c.listeners.delete(rendu);return;}
      var date=selection,r=c.rows[date],e=etat(r,date,today),cal=grille(m),counts={complet:0,partiel:0};
      cal.forEach(d=>{if(d&&etat(c.rows[d],d,today) in counts)counts[etat(c.rows[d],d,today)]++;});
      var focus=el.contains(root.document.activeElement)?root.document.activeElement?.dataset?.rcDate:null;
      el.innerHTML='<h2>Mon calendrier de régularité</h2><div class="rc-month"><button type="button" class="s" data-rc-prev aria-label="Mois précédent"'+(m<=mois(ajoute(today,-730))?' disabled':'')+'>‹</button><strong aria-live="polite">'+echappe(libDate(m+'-01',{month:'long',year:'numeric'}))+'</strong><button type="button" class="s" data-rc-next aria-label="Mois suivant"'+(m>=mois(today)?' disabled':'')+'>›</button></div>'+
      '<div class="rc-grid" role="group" aria-label="Calendrier mensuel">'+['D','L','M','M','J','V','S'].map((l,i)=>'<span class="rc-weekday" aria-label="'+jours[i]+'">'+l+'</span>').join('')+cal.map(d=>{
        if(!d)return '<span aria-hidden="true"></span>';
        var x=c.rows[d],st=etat(x,d,today),rp=repos(x)&&d<=today;
        var symbole={complet:'✓',partiel:'◐',vide:'·',inconnu:'–',repos:'R',futur:'·'}[st];
        return '<button type="button" data-rc-date="'+d+'" data-rc-etat="'+st+'" aria-label="'+echappe(libDate(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' · '+labels[st]+(rp&&st!=='repos'?' · Repos':'') )+'" aria-pressed="'+(d===date)+'"'+(d===today?' aria-current="date"':'')+'><span>'+Number(d.slice(-2))+'</span><small aria-hidden="true">'+symbole+(rp&&st!=='repos'?' R':'')+'</small></button>';
      }).join('')+'</div><div class="rc-legend"><span>✓ Complète</span><span>◐ Partielle</span><span>R Repos</span><span>· Non renseignée / à venir</span><span>– Données indisponibles</span></div>'+
      '<p class="rc-total">'+counts.complet+' journée(s) complète(s) · '+counts.partiel+' partielle(s)</p>'+
      '<section class="rc-detail" aria-live="polite"><h3>'+echappe(libDate(date,{weekday:'long',day:'numeric',month:'long'}))+' · '+labels[e]+'</h3>'+
      (date>today?'<p>Cette journée n’a pas encore commencé.</p>':'<dl><div><dt>Repas</dt><dd>'+libSource(r?.r)+'</dd></div><div><dt>Tracking</dt><dd>'+libSource(r?.t)+'</dd></div><div><dt>Repos d’entraînement</dt><dd>'+(repos(r)?'Indiqué':'Non indiqué')+'</dd></div></dl>'+(r?.reposAuto===true&&!r?.repos?'<p class="notes">Repos renseigné dans le Tracking.</p>':'<button type="button" class="s" data-rc-repos aria-pressed="'+(r?.repos===true)+'">'+(r?.repos===true?'Retirer mon indication de repos':'Indiquer un jour de repos (sur cet appareil)')+'</button>'))+
      '</section><p class="notes rc-info">'+(chargement?'Actualisation de la semaine…':erreur?'Synchronisation indisponible : les états déjà enregistrés restent visibles. ':'')+'Une journée est complète lorsque Repas et Tracking sont validés. Repos d’entraînement ne signifie pas absence de suivi. Historique local depuis la mise à jour ; les dates non observées restent inconnues.'+(!c.durable?' Enregistrement local indisponible.':'')+'</p>'+
      (!chargement&&erreur?'<button type="button" class="s" data-rc-retry>Réessayer</button>':'');
      function choisir(d){selection=d;c.ui={m,selection};rendu();}
      el.querySelector('[data-rc-prev]').onclick=()=>{m=moisDecale(m,-1);choisir(m+'-01');};
      el.querySelector('[data-rc-next]').onclick=()=>{m=moisDecale(m,1);choisir(m===mois(today)?today:m+'-01');};
      el.querySelectorAll('[data-rc-date]').forEach(b=>b.onclick=()=>{choisir(b.dataset.rcDate);el.querySelector('[data-rc-date="'+selection+'"]')?.focus({preventScroll:true});});
      var rest=el.querySelector('[data-rc-repos]');if(rest)rest.onclick=()=>{enregistrer(c,{[selection]:{repos:c.rows[selection]?.repos!==true}},today);el.querySelector('[data-rc-repos]')?.focus({preventScroll:true});};
      var retry=el.querySelector('[data-rc-retry]');if(retry)retry.onclick=()=>actualiser(true);
      if(focus)el.querySelector('[data-rc-date="'+focus+'"]')?.focus({preventScroll:true});
    };
    function actualiser(force){
      if(!force&&c.lastRefresh&&Date.now()-c.lastRefresh<20000){chargement=false;erreur=c.lastResults.some(x=>x.status==='rejected');rendu();return;}
      chargement=true;erreur=false;rendu();
      if(!c.refresh){
        c.refresh=Promise.allSettled(['tracking','repas'].map(a=>Promise.resolve().then(()=>api({a},18000)))).then(res=>{c.refresh=null;c.lastRefresh=Date.now();c.lastResults=res;return res;});
      }
      c.refresh.then(res=>{
        if(!el.isConnected)return;chargement=false;erreur=res.some(x=>x.status==='rejected');rendu();
      });
    }
    c.listeners.add(rendu);c.ready.then(()=>{if(el.isConnected){rendu();actualiser();}else c.listeners.delete(rendu);});
  }
  // Historique d'entraînement distinct des habitudes mensuelles. Seules les séries
  // confirmées et datées par ce navigateur alimentent le calendrier.
  function lireTraining(c){
    try{var j=c.key&&!c.trainingEchec?JSON.parse(root.localStorage.getItem(c.key+':training28')||'null'):c.training;
      return j&&j.events&&j.observed?j:{events:{},observed:{}};
    }catch(_){return {events:{},observed:{}};}
  }
  function modifierTraining(scope,fn){
    if(!scope)return Promise.resolve();
    var c=compte(scope);return c.ready.then(()=>{var j=lireTraining(c),avant=JSON.stringify(j);fn(j);
      var min=ajoute(aujourdHui(),-730);
      Object.keys(j.events).forEach(k=>{if(!valideDate(j.events[k]?.date)||j.events[k].date<min)delete j.events[k];});
      Object.keys(j.observed).forEach(k=>{if(k<min||!valideDate(k))delete j.observed[k]});
      if(JSON.stringify(j)===avant)return;c.training=j;if(c.key)try{root.localStorage.setItem(c.key+':training28',JSON.stringify(j));c.trainingEchec=false;}catch(_){c.trainingEchec=true;}
      notifier(c);
    }).catch(()=>{});
  }
  function trainingState(d){
    if(!d||!Array.isArray(d.exos))return null;
    var series=d.exos.flatMap(e=>e.series||[]),n=series.filter(x=>x.reps!==null&&x.reps!==undefined&&x.reps!=='').length;
    return {n,total:series.length,status:n&&n===series.length?'complet':n?'partiel':'vide'};
  }
  function observerTraining(scope,d,ref){
    ref=ref||aujourdHui();var sem=semaine(d?.semaine);
    if(!sem||!d?.donnees||!valideDate(ref)||ref!==aujourdHui()||!Array.isArray(d.seances))return Promise.resolve();
    return modifierTraining(scope,j=>{
      // Repos estimé uniquement sur une journée réellement observée, sans séance
      // enregistrée ni performance présente dont la date est inconnue.
      var connu=d.seances.every(x=>{var st=trainingState(d.donnees[x.i]);return st&&(!st.n||Object.values(j.events).some(e=>e.sem===sem&&e.s===Number(x.i)));});
      j.observed[ref]=!!connu;
    });
  }
  function noterTraining(scope,d,p){
    var sem=semaine(d?.semaine),s=Number(p?.s),date=p?.dateTraining,st=trainingState(d?.donnees?.[s]);
    if(!scope||!sem||sem!==semaine(p?.sem)||!Number.isInteger(s)||s<0||!st||!Array.isArray(d.seances))return Promise.resolve();
    var no=d.seances.findIndex(x=>Number(x.i)===s)+1;if(!no)return Promise.resolve();var titre=String(d.seances[no-1].titre||d.donnees[s].titre||'Séance '+no).slice(0,100);
    var neuf=(p.cells||[]).some(x=>x.c==='reps'&&x.v!==''&&x.v!==null&&x.v!==undefined&&(x.avant===''||x.avant===null));
    return modifierTraining(scope,j=>{
      if(j.events["fin:"+sem+"|"+s])return;
      var same=e=>e.sem===sem&&e.s===s&&e.titre===titre;
      var events=Object.values(j.events).filter(same).sort((a,b)=>a.date.localeCompare(b.date));
      if(!st.n){Object.keys(j.events).forEach(k=>{if(same(j.events[k]))delete j.events[k]});return;}
      if(neuf&&valideDate(date)&&date<=aujourdHui()){
        var key=JSON.stringify([sem,s,titre,date]);
        j.events[key]={sem,s,num:no,titre,date,heure:Number.isFinite(p.heureTraining)?p.heureTraining:0,status:st.status};
      }
      // Une séance terminée n'est comptée qu'une fois ; les jours antérieurs
      // où elle a été commencée restent partiels.
      events=Object.values(j.events).filter(same).sort((a,b)=>a.date.localeCompare(b.date));
      events.forEach((e,i)=>e.status=i===events.length-1?st.status:'partiel');
      if(valideDate(date)&&date<=aujourdHui())j.observed[date]=d.seances.every(x=>{var t=trainingState(d.donnees[x.i]);return t&&(!t.n||Object.values(j.events).some(e=>e.sem===sem&&e.s===Number(x.i)));});
    });
  }
  function finTraining(scope,d,s,liste,date=aujourdHui()){
    const sem=semaine(d?.semaine),index=liste?.findIndex(x=>+x.i===s);
    if(!scope||!sem||!(index>=0)||d.cloturePartielle||trainingState(d)?.status!=='complet')return;
    return modifierTraining(scope,j=>{
      const key='fin:'+sem+'|'+s;
      if(j.events[key])return;
      for(const [k,e] of Object.entries(j.events))if(e.sem===sem&&e.s===s){
        if(e.date===date)delete j.events[k];else e.status='partiel';
      }
      j.events[key]={sem,s,num:index+1,titre:String(d.titre||liste[index].titre||'Séance '+(index+1)).slice(0,100),date,heure:Date.now(),status:'complet',explicite:true};
    });
  }
  function journalConfirme(scope,j,today){
    const events={},fins=new Map(),lire=(k,def)=>{try{return JSON.parse(root.localStorage.getItem(k+':'+scope))||def}catch{return def}};
    const key=e=>e.sem+'|'+e.s;
    for(const e of Object.values(j.events))if(e.explicite&&e.status==='complet')fins.set(key(e),e);
    function ajouter(id,date){
      const [n,i]=String(id).split('|'),sem=semaine(n),s=Number(i);
      if(!sem||!Number.isInteger(s)||s<0||!valideDate(date)||date>today||date<ajoute(today,-730)||fins.has(sem+'|'+s))return;
      const ancien=Object.values(j.events).find(e=>e.sem===sem&&e.s===s);
      fins.set(sem+'|'+s,{sem,s,num:ancien?.num||s+1,titre:ancien?.titre||'Séance '+(s+1),date,status:'complet',explicite:true});
    }
    const actions=lire('nk_training_v4',{}).actions;
    if(Array.isArray(actions))for(const a of actions)if(a.type==='fin_explicite'&&a.confirmee===true&&Number.isFinite(a.date))ajouter(a.seance,aujourdHui(new Date(a.date)));
    for(const [id,date] of Object.entries(lire('nk_muscu_fin',{})))ajouter(id,date);
    for(const [id,e] of Object.entries(j.events))if(!fins.has(key(e))&&e.status==='partiel')events[id]=e;
    for(const [id,e] of fins)events['fin:'+id]=e;
    return {events,observed:j.observed};
  }
  function statsSuivi(events,today){
    const sessions=events.filter(e=>e.status==='complet'&&e.date<=today);
    const mois={},weeks=new Set();
    for(const e of sessions){
      const m=e.date.slice(0,7);mois[m]=(mois[m]||0)+1;
      weeks.add(ajoute(e.date,-new Date(e.date+'T12:00Z').getUTCDay()));
    }
    let previous='',best=0,n=0;
    for(const w of [...weeks].sort()){n=previous&&ajoute(previous,7)===w?n+1:1;best=Math.max(best,n);previous=w;}
    const top=Object.keys(mois).sort((a,b)=>mois[b]-mois[a]||b.localeCompare(a))[0];
    const current=semaine(root.document?.querySelector('#sem')?.textContent);
    const duration=Math.max(current||0,...sessions.map(e=>e.sem),1);
    return {total:sessions.length,best,avg:(sessions.length/duration).toFixed(1).replace('.',','),top:top?libDate(top+'-01',{month:'short'})+' · '+mois[top]:'—'};
  }
  function trainingDay(j,date,today){
    var list=Object.values(j.events||{}).filter(e=>e.date===date).sort((a,b)=>a.num-b.num);
    if(date>today)return {state:'futur',list:[]};
    if(list.length)return {state:list.every(e=>e.status==='complet')?'complet':'partiel',list};
    return {state:date<today&&j.observed?.[date]===true?'repos':date===today?'vide':'inconnu',list:[]};
  }
  function mountTraining(el,scope){
    if(!el||!scope)return;
    var c=compte(scope),today=aujourdHui(),m=c.trainingUI?.m||mois(today),selection=c.trainingUI?.selection||'',open=c.trainingUI?.open??false;
    // Le plein écran a sa propre ouverture, même si les données arrivent après le geste.
    el.addEventListener('nk-cal-vue',()=>{
      open=!!el.closest('dialog[data-etape="cal"]');
      if(!open&&c.trainingUI)c.trainingUI.open=false;
      if(el.querySelector('.nc-head'))rendu();
    });
    function rendu(){
      if(!el.isConnected){c.listeners.delete(rendu);return;}
      var j=journalConfirme(scope,lireTraining(c),today),cal=grille(m),events=Object.values(j.events).filter(e=>e.date<=today);
      var count=events.filter(e=>e.date.startsWith(m)&&e.status==='complet').length;
      var stats=statsSuivi(events,today),last=events.filter(e=>e.status==='complet').sort((a,b)=>b.date.localeCompare(a.date)||(b.heure||0)-(a.heure||0)||b.num-a.num)[0],sel=trainingDay(j,selection,today);
      var labels28={complet:'Terminée',partiel:'Partielle',repos:'Repos estimé',vide:'Aucune séance enregistrée',futur:'À venir',inconnu:'Données indisponibles'};
      var focus=root.document.activeElement?.dataset?.rcDate;
      var nomMois=libDate(m+'-01',{month:'long'});
      const chosen=sel.list.length?sel.list:[];
      el.innerHTML='<div class="nc-head"><small>TRAINING · '+stats.total+' SÉANCE'+(stats.total>1?'S':'')+' DEPUIS LE DÉBUT</small><h2>Mon calendrier d’entraînement</h2></div>'+
      '<div id="rc28-contenu"><div class="rc-month"><button type="button" class="s" data-rc-prev aria-label="Mois précédent"'+(m<=mois(ajoute(today,-730))?' disabled':'')+'>‹</button><strong aria-live="polite">'+echappe(libDate(m+'-01',{month:'long',year:'numeric'}))+'<small>'+count+' séance'+(count>1?'s réalisées':' réalisée')+'</small></strong><button type="button" class="s" data-rc-next aria-label="Mois suivant"'+(m>=mois(today)?' disabled':'')+'>›</button></div>'+
      '<div class="rc-grid rc28-grid" role="group" aria-label="Calendrier des entraînements">'+['D','L','M','M','J','V','S'].map((l,i)=>'<span class="rc-weekday" aria-label="'+jours[i]+'">'+l+'</span>').join('')+cal.map(d=>{
        if(!d)return '<span aria-hidden="true"></span>';
        var x=trainingDay(j,d,today);
        return '<button type="button" data-rc-date="'+d+'" data-rc-etat="'+x.state+'" aria-pressed="'+(d===selection)+'"'+(d===today?' aria-current="date"':'')+' aria-label="'+echappe(libDate(d,{weekday:'long',day:'numeric',month:'long'})+' · '+(x.list.length?x.list.map(e=>'Séance '+e.num+' '+e.titre+' '+labels28[e.status]).join(', '):labels28[x.state]))+'"><span>'+Number(d.slice(-2))+'</span><small aria-hidden="true">'+(x.list.length?x.list.map(e=>'<span class="nc-num">'+(e.status==='complet'?'🏋️':'◐')+e.num+'</span>').join(''):x.state==='repos'?'💤':'')+'</small></button>';
      }).join('')+'</div><section class="nc-last" aria-live="polite">'+(chosen.length?'<small>'+echappe(libDate(selection,{weekday:'long',day:'numeric',month:'long'}))+'</small>'+chosen.map(e=>'<strong>'+echappe(e.titre)+'</strong>'+labels28[e.status]).join(''):last?'<small>DERNIÈRE SÉANCE</small><strong>'+echappe(last.titre)+'</strong>'+echappe(libDate(last.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})):'Ta première séance terminée apparaîtra ici.')+'</section>'+
      '<div class="nc-stats"><div><b>'+stats.avg+'</b>Séances / sem.</div><div><b>'+stats.best+' sem.</b>Record de régularité</div><div><b>'+echappe(stats.top)+'</b>Meilleur mois</div></div></div>';
      function save(){c.trainingUI={m,selection,open};rendu();}
      el.querySelector('[data-rc-prev]').onclick=()=>{m=moisDecale(m,-1);selection='';save();};
      el.querySelector('[data-rc-next]').onclick=()=>{m=moisDecale(m,1);selection='';save();};
      el.querySelectorAll('[data-rc-date]').forEach(b=>b.onclick=()=>{selection=b.dataset.rcDate;save();el.querySelector('[data-rc-date="'+selection+'"]')?.focus({preventScroll:true});});
      if(focus&&open)el.querySelector('[data-rc-date="'+focus+'"]')?.focus({preventScroll:true});
    }
    c.listeners.add(rendu);c.ready.then(rendu);
  }
  return {valideDate,ajoute,aujourdHui,dateJour,dates,tracking,repas,etat,moisDecale,grille,propre,debut,observer,mount,compte,noterSavoir,resumeMensuel,observerTraining,noterTraining,finTraining,statsSuivi,journalConfirme,trainingState,trainingDay,lireTraining,mountTraining};
});
