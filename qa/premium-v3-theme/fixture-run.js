(() => {
  const qa=window.QA, v=document.querySelector('#vue');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const completed=qa.mode==='complete', empty=qa.mode==='empty', bad=qa.mode==='error', sem=qa.mode==='normal'?'S1':completed?'S4':'S8';
  const days=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'].map((nom,i)=>({nom,date:'2026-12-'+((qa.mode==='normal'?20:13)+i)}));
  const validations=Array(7).fill(completed);
  const data={
    bilan:{semaine:sem,valide:completed,reponses:[],physique:{champs:[{titre:'Taille',valeur:completed?82:''}]}},
    repas:{semaine:sem,jours:days,validations},
    tracking:{sem:sem,jours:days,validations,champs:[{c:'I',t:'Poids',obligatoire:true},{c:'J',t:'Pas',obligatoire:true}],v:days.map(()=>completed?[75,8000]:['','']),serie:{avant:0,meilleure:3}},
    photo_liste:{photos:[]},soutien_etat:{ok:true,recu:false},soutien_signaler:{ok:true,recu:true}
  };
  async function lire(o){
    qa.calls.push(o.a);
    if(qa.mode==='loading')await new Promise(r=>setTimeout(r,1100));
    if(bad && !o.a.startsWith('soutien'))throw {err:'RESEAU'};
    if(!Object.hasOwn(data,o.a)){qa.unexpected.push(o.a);throw Error('Lecture inattendue');}
    return structuredClone(data[o.a]);
  }
  // Programme et journées exclusivement fictifs, même contrat que le module publié.
  const fields=['AI','AJ','AK','AL','AM','AR','AS','P','Q','R','S','U','V','W','X','Y','Z','AA','AB','AC','AE','BO','BP','BQ','BJ','BK','BL','BM','BW','BX'];
  const row=[80,8/24,'23:00','07:00',5,4,2,5000,'','','','','','','Vélo',20,100,'','','',100,150,100,250,2100,150,220,70,true,224.2];
  window.nkApi=async o=>{if(o.a!=='tracking'||o.indicateursV3!==1){qa.unexpected.push(o.a);throw Error('Lecture inattendue');}qa.calls.push('tracking-indicateurs');if(bad)throw Error('RESEAU');const n=Number(sem.slice(1));return {ok:true,sem:n,champs:fields.map(c=>({c,t:c})),v:Array.from({length:7},()=>row.slice()),validations:Array(7).fill(true),indicateursV3:{version:1,semaine:n,plan:{modele:'CALCU_F31_F52_BX_V1',snapshotSemaine:true,composantsSansRecouvrement:true,f31:2000,f52:200},jours:Array.from({length:7},()=>({pasHorsActivitesConfirmes:true}))}};};
  window.NK_CORR_N=completed||empty||bad||qa.mode==='normal'?0:1;
  document.querySelector('#sem').textContent=empty?'':sem;
  document.querySelector('#sync').textContent=empty?'Non vérifié':'Sandbox';
  function navigate(id){
    qa.nav.push(id);
    document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===id));
    v.dataset.tab=id==='progression'?'roadmap':id;
    const group=document.querySelector('#qa-secondary'),prog=['progression','roadmap','photos','bilan'].includes(id),train=['logbook','seance','medias'].includes(id);
    group.hidden=!(prog||train);group.innerHTML=group.hidden?'':'<div class="seances" style="grid-template-columns:repeat('+ (prog?3:2) +',minmax(0,1fr));gap:8px;margin:10px 0">'+(prog?[['roadmap','Roadmap'],['photos','Photos'],['bilan','Bilan']]:[['logbook','Logbook'],['medias','Corrections']]).map(([t,l])=>'<button type="button" data-qa-sub="'+t+'" style="text-align:center;min-height:44px;padding:4px">'+l+'</button>').join('')+'</div>';
    group.querySelectorAll('[data-qa-sub]').forEach(b=>b.onclick=()=>navigate(b.dataset.qaSub));
    if(prog)document.querySelector('[data-t="progression"]').classList.add('on');if(train)document.querySelector('[data-t="logbook"]').classList.add('on');
    if(id==='aujourdhui')mount();
    else qa.renderOther(v.dataset.tab,v,esc);
    v.querySelector('#qa-back')?.addEventListener('click',()=>navigate('aujourdhui'));
    scrollTo(0,0);
  }
  function mount(){
    v.dataset.tab='aujourdhui';
    const suivi=empty?{semaine:'',total:0,restantes:null,confirme:false}:{semaine:sem,total:5,restantes:completed?0:2,confirme:true,seance:completed||bad||qa.mode==='normal'?null:{titre:'Séance haut du corps fictive'}};
    window.NK_AUJOURDHUI.ouvrir(v,lire,esc,{verifie:!empty,suivi,naviguer:navigate,storyAPartager:()=>completed,story:()=>navigate('recapitulatif'),notifier:()=>qa.ready=true});
    if(!empty)window.rendreInfosAccueil(v.querySelector('#aj-infos'),esc,navigate);
    if(empty)qa.ready=true;
  }
  qa.navigate=navigate;
  qa.mount=mount;
  window.NK_OUVRIR=navigate;
  document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>navigate(b.dataset.t));
  if(qa.mode==='login'){v.dataset.tab='aujourdhui';v.innerHTML='<h1>Accès fictif</h1><div class="card">Authentification requise</div>';qa.ready=true;} else mount();
})();
