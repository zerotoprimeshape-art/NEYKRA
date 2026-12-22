/* Guides Training et Repas : écran fixe. La scène est réduite pour tenir entièrement dans la zone visible, sans défilement. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = '#nk-guide-training .nkg-scroll,#nk-guide-repas .nkg-scroll{overflow:hidden;overscroll-behavior:none;touch-action:none}#nk-guide-training .nkg-scroll.nkg-libre,#nk-guide-repas .nkg-scroll.nkg-libre{overflow-y:auto;touch-action:pan-y}';
  document.head.appendChild(st);
  function ajuster(d) {
    var sc = d.querySelector('.nkg-scroll'), sn = d.querySelector('.nkg-scene');
    if (!sc || !sn || !sc.clientHeight) return;
    sn.style.zoom = ''; sc.classList.remove('nkg-libre'); sc.scrollTop = 0;
    var H = sc.clientHeight, k = 1;
    for (var i = 0; i < 6; i++) {
      var h = sn.getBoundingClientRect().height;
      if (h <= H - 1) break;
      k = Math.max(.45, k * (H - 2) / h * .985);
      sn.style.zoom = String(k);
      if (k <= .45) break;
    }
    if (sn.getBoundingClientRect().height > H + 2) sc.classList.add('nkg-libre');
  }
  function suivre(d) {
    var sn = d.querySelector('.nkg-scene'), t = 0;
    if (!sn) return;
    function plan() { clearTimeout(t); t = setTimeout(function () { if (d.isConnected) ajuster(d); }, 60); }
    new MutationObserver(plan).observe(sn, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    window.addEventListener('resize', plan);
    plan(); setTimeout(plan, 400);
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1 && (n.id === 'nk-guide-training' || n.id === 'nk-guide-repas')) suivre(n);
      });
    });
  }).observe(document.body || document.documentElement, { childList: true });
})();
