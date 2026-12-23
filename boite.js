/* Bulle 💬 : messages et rappels du client, au même endroit.
   La pastille ne compte que du réel : correction pas encore vue, rappel pas encore fait, message pas encore ouvert. */
(function (w) {
  'use strict';
  var items = {}, ORDRE = ['saisie', 'corr', 'photos', 'bilan', 'maladie'], bulle = null, dlg = null;
  function liste() { return ORDRE.filter(function (k) { return items[k]; }).map(function (k) { return items[k]; }); }
  function lu(i) { return !!(i.lecture && w.NK_KN && w.NK_KN.messageEstLu(i.lecture)); }
  function compte() { return liste().reduce(function (n, i) { return n + (lu(i) ? 0 : (i.nombre || 1)); }, 0); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }

  function style() {
    if (document.getElementById('nk-boite-css')) return;
    var s = el('style'); s.id = 'nk-boite-css';
    s.textContent = '#nk-msg{position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom) + 184px);width:38px;height:38px;min-height:0;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(20,22,24,.72);color:#e8eefb;font-size:18px;z-index:30;padding:0;display:grid;place-items:center}' +
      '#nk-msg[hidden],body:has(#nk-cuisine) #nk-msg{display:none}' +
      '#nk-msg span{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e5484d;color:#fff;font:700 11px/18px sans-serif;box-sizing:border-box}' +
      '#nk-boite{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;box-sizing:border-box;background:#0b0c0d;color:#f2f4f8;overflow-y:auto;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 24px)}' +
      '#nk-boite header{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 16px}#nk-boite h1{margin:0;font-size:24px}' +
      '#nk-boite header button{width:44px;height:44px;min-height:44px;border-radius:50%;padding:0;border:1px solid rgba(255,255,255,.18);background:#15171a;color:#fff;font-size:18px}' +
      '#nk-boite article{border:1px solid rgba(255,255,255,.12);border-left:4px solid var(--nk-home,#0770f9);border-radius:14px;background:#15171a;padding:14px;margin:0 0 12px}' +
      '#nk-boite h2{margin:0 0 6px;font-size:17px}#nk-boite article p{margin:0;line-height:1.45;color:#d4d9e3}#nk-boite article button{width:100%;min-height:44px;margin-top:12px}' +
      '#nk-boite details{margin-top:10px}#nk-boite summary{min-height:44px;line-height:44px;cursor:pointer}';
    document.head.appendChild(s);
  }

  function dessinerBulle() {
    if (!document.body) return;
    style();
    if (!bulle) {
      bulle = el('button', '', '💬'); bulle.id = 'nk-msg'; bulle.type = 'button';
      bulle.onclick = ouvrir;
    }
    if (!bulle.isConnected) document.body.appendChild(bulle);
    var n = compte(), v = document.getElementById('vue'), e = bulle.querySelector('span');
    /* La bulle messages n'apparaît que sur l'Accueil. */
    bulle.hidden = !(w.NK_ACCESS_READY && w.NK_ACCESS_READY() === true) || !!document.getElementById('nk-splash') || v?.dataset.tab !== 'aujourdhui';
    if (n) { if (!e) { e = el('span'); bulle.appendChild(e); } if (e.textContent !== String(n)) e.textContent = String(n); }
    else if (e) e.remove();
    bulle.setAttribute('aria-label', 'Mes messages' + (n ? ', ' + n + ' à lire' : ''));
  }

  function fermer() { if (dlg) { if (dlg.open) dlg.close(); dlg.remove(); dlg = null; } }

  function ouvrir() {
    fermer(); style();
    dlg = el('dialog'); dlg.id = 'nk-boite'; dlg.setAttribute('aria-label', 'Mes messages');
    var tete = el('header'), x = el('button', '', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer'); x.onclick = fermer;
    tete.append(el('h1', '', 'Messages'), x); dlg.appendChild(tete);
    var tous = liste();
    if (!tous.length) dlg.appendChild(el('p', '', 'Aucun message pour le moment.'));
    tous.forEach(function (i) {
      var a = el('article'); a.append(el('h2', '', i.titre), el('p', '', i.texte));
      if (i.details) { var d = el('details'), c = el('div'); c.innerHTML = i.details; d.append(el('summary', '', 'Voir les consignes'), c); a.appendChild(d); }
      if (i.bouton) { var b = el('button', 's', i.bouton); b.type = 'button'; b.onclick = function () { fermer(); i.action(); }; a.appendChild(b); }
      dlg.appendChild(a);
    });
    dlg.addEventListener('cancel', function (ev) { ev.preventDefault(); fermer(); });
    document.body.appendChild(dlg); dlg.showModal();
    tous.forEach(function (i) { if (i.lecture && w.NK_KN) w.NK_KN.messageLu(i.lecture); });
    dessinerBulle();
  }

  w.NK_BOITE = {
    /* item : {titre, texte, bouton, action, details (HTML fixe de l'appli), nombre, lecture (identifiant d'un message qui se lit)} ; null retire. */
    poser: function (cle, item) { if (item) items[cle] = item; else delete items[cle]; dessinerBulle(); },
    compte: compte, ouvrir: ouvrir
  };
  w.addEventListener('nk-corr', function () {
    var n = w.NK_CORR_N || 0;
    w.NK_BOITE.poser('corr', n ? { nombre: n, titre: n > 1 ? n + ' corrections d’exercice' : 'Une correction d’exercice', texte: 'Ton coach a corrigé ' + (n > 1 ? 'des vidéos' : 'ta vidéo') + '.', bouton: n > 1 ? 'Voir mes corrections' : 'Voir ma correction', action: function () { if (w.NK_OUVRIR) w.NK_OUVRIR('medias'); } } : null);
  });
  setInterval(dessinerBulle, 800);
  var vue = document.getElementById('vue');
  if (vue && w.MutationObserver) new MutationObserver(function () { dessinerBulle(); w.dispatchEvent(new Event('resize')); }).observe(vue, { attributes: true, attributeFilter: ['data-tab'] });
})(window);
