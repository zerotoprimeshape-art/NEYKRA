/* NEYKRA Premium V3 — préférence d’apparence de cet appareil, sans données métier. */
(function () {
  'use strict';
  var CLE = 'nk_theme_v3', DEFAUT = 'premium', root = document.documentElement;
  var choix = DEFAUT, select = null, note = null, nonMemorise = false;
  function valide(v) { return v === 'classic' || v === 'premium'; }
  function appliquer(v) {
    choix = valide(v) ? v : DEFAUT;
    root.dataset.nkTheme = choix;
    if (select) select.value = choix;
  }
  function lire() {
    try { appliquer(localStorage.getItem(CLE)); } catch (_) { /* Préférence en mémoire ou défaut. */ }
  }
  function statut() {
    if (!note) return;
    note.hidden = !nonMemorise;
    note.textContent = nonMemorise ? 'Choix appliqué, non mémorisé sur cet appareil.' : '';
  }
  // Chargé avant la feuille CSS : le choix enregistré est prêt pour le premier rendu.
  lire();
  function monter() {
    var control = document.getElementById('nk-apparence');
    select = document.getElementById('nk-theme');
    note = document.getElementById('nk-theme-note');
    if (!control || !select) return;
    select.value = choix;
    select.addEventListener('change', function () {
      if (!valide(select.value)) { select.value = choix; return; }
      appliquer(select.value);
      try { localStorage.setItem(CLE, choix); nonMemorise = false; }
      catch (_) { nonMemorise = true; }
      statut();
    });
    control.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monter, {once:true});
  else monter();
  // Synchroniser uniquement la préférence locale, jamais les jetons ni les brouillons.
  window.addEventListener('storage', function (e) {
    if (e.key !== CLE) return;
    try { if (e.storageArea !== localStorage) return; } catch (_) { return; }
    appliquer(e.newValue); nonMemorise = false; statut();
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted && !nonMemorise) lire();
  });
})();
