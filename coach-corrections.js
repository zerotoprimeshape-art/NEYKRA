/* Métadonnées de correction et disponibilité communes à la file et au détail. */
(function (root) {
  'use strict';
  function contexte(x) {
    const morceaux = String(x.nom || '').split(' · ');
    const nomme = /^S(?:emaine\s*)?(\d+)$/i.exec(morceaux[0]);
    const semaine = Number(String(x.semaine || x.sem || nomme?.[1] || '').replace(/^S/i, ''));
    const serie = Number(x.serie || (nomme && /série\s+(\d+)/i.exec(morceaux[3]))?.[1]);
    return {
      semaine:Number.isInteger(semaine) && semaine > 0 ? semaine : null,
      seance:x.seance || (nomme ? morceaux[1] : '') || '',
      exercice:x.exo || (nomme ? morceaux[2] : '') || '',
      serie:Number.isInteger(serie) && serie > 0 ? serie : null
    };
  }
  function expiration(x) {
    if (Number.isFinite(x.exp) && x.exp > 0) return x.exp;
    const date = typeof x.exp === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(x.exp) ? Date.parse(x.exp) : NaN;
    return Number.isFinite(date) ? date : null;
  }
  const expiree = (x, maintenant = Date.now()) => (expiration(x) ?? Infinity) <= maintenant;
  function groupes(videos, brouillons) {
    const initial = {recues:[],brouillons:[],publiees:[]};
    for (const x of new Map(videos.map(x=>[x.id,x])).values()) {
      if (brouillons[x.id]) initial.brouillons.push(x);
      else if (x.corr) initial.publiees.push(x);
      else initial.recues.push(x);
    }
    return initial;
  }
  root.NK_COACH_CORRECTIONS = { contexte, expiration, expiree, groupes };
})(typeof window === 'object' ? window : globalThis);
