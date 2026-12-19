/* Identité, recherche et liens publics du dossier coach. Aucun jeton n’est repris. */
(function (root) {
  'use strict';
  function normaliser(valeur) {
    return String(valeur || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('fr');
  }
  function clients(enLigne, presentiel) {
    const dossier = new Map((presentiel || []).filter(c=>c.ref).map(c=>[c.ref,{...c,presentiel:true}]));
    (enLigne || []).filter(c=>c.ref).forEach(c=>{
      const ancien=dossier.get(c.ref);
      dossier.set(c.ref,{...ancien,...c,enLigne:true,presentiel:!!ancien});
    });
    return [...dossier.values()].sort((a,b)=>String(a.nom||'').localeCompare(String(b.nom||''),'fr'));
  }
  function correspond(client, recherche) {
    const q=normaliser(recherche);
    return !q || [client.nom,client.alias,client.pseudo,...(Array.isArray(client.aliases)?client.aliases:[])].some(n=>normaliser(n).includes(q));
  }
  function refVideo(video, liste) {
    if (video.ref) return video.ref;
    const nom=normaliser(video.client);
    if (!nom) return null;
    const possibles=liste.filter(c=>normaliser(c.nom)===nom);
    return possibles.length===1 ? possibles[0].ref : null;
  }
  function urlClasseur(valeur) {
    if (typeof valeur!=='string') return '';
    const candidate=/^[\w-]{20,}$/.test(valeur)?'https://docs.google.com/spreadsheets/d/'+valeur+'/edit':valeur;
    try {
      const url=new URL(candidate);
      if (url.origin!=='https://docs.google.com' || url.username || url.password) return '';
      const id=/^\/spreadsheets\/(?:u\/\d+\/)?d\/([\w-]+)(?:\/|$)/.exec(url.pathname)?.[1];
      return id ? 'https://docs.google.com/spreadsheets/d/'+id+'/edit' : '';
    } catch (_) { return ''; }
  }
  function semaine(valeur) {
    return Number.isInteger(valeur) && valeur>=0 && valeur<=520 ? valeur : null;
  }
  root.NK_COACH_DOSSIER={clients,correspond,refVideo,urlClasseur,semaine};
})(typeof window==='undefined'?globalThis:window);
