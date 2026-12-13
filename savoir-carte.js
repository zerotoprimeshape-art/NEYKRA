(function () {
  'use strict';
  var RUB = { 'Mindset': '🧠', 'Nutrition': '🥗', 'Entraînement': '🏋️', 'Sommeil': '😴', 'Corps': '🫀', 'Matériel': '🧰' };
  function imgKn(it, esc, source) {
    if (!it.im) {
      if (!/^images\/savoir\/[a-z0-9-]+\.jpg$/.test(it.img || '')) return '';
      return '<img src="' + esc(it.img) + '" alt="' + esc(it.alt || '') + '" loading="lazy" style="display:block;width:100%;max-width:320px;height:auto;border-radius:10px;margin:10px 0">';
    }
    var c = /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(source || '') ? source : '';
    return '<img data-kimg="' + esc(it.id) + '" alt="" ' + (c ? 'src="' + c + '" ' : '') + 'onclick="event.preventDefault();this.style.maxWidth=this.style.maxWidth===\'100%\'?\'140px\':\'100%\';this.style.maxHeight=this.style.maxWidth===\'100%\'?\'none\':\'140px\'" style="display:block;margin:10px 0 0;max-width:140px;max-height:140px;border-radius:10px;background:#fff">';
  }
  function achatKn(it, esc) {
    var l = (it.lk || []).filter(function (x) { return x && /^https?:\/\//.test(x.u || ''); });
    if (!l.length) return '';
    return '<div style="margin-top:12px">' + l.map(function (x) {
      return '<a class="s" href="' + esc(x.u) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 14px;text-decoration:none">🛒 ' + esc(x.l || 'Acheter') + '</a>';
    }).join('') + '<p class="notes" style="margin:2px 0 0">NEYKRA ne touche aucune commission sur ces liens : ils sont là pour t’aider à bien choisir.</p></div>';
  }
  function carteKn(it, esc, source, rep) {
    var ent = '<span style="font-size:12px;font-weight:700;letter-spacing:.04em;color:#6db0ff;text-transform:uppercase">' + (RUB[it.r] || '💡') + ' ' + esc(it.r) + (it.type === 'quiz' ? ' · mini-quiz' : it.type === 'citation' ? ' · mindset' : it.type === 'astuce' ? ' · astuce' : it.type === 'produit' ? (it.r === 'Nutrition' ? ' · complément' : ' · accessoire') : '') + '</span>';
    var st = 'margin-bottom:10px;border-color:#0770f9';
    if (it.type === 'citation') return '<div class="card" style="' + st + '">' + ent + '<p style="margin:10px 0 0;font-size:20px;line-height:1.35;font-weight:700">' + (it.a ? '« ' : '') + esc(it.p[0]) + (it.a ? ' »' : '') + '</p>' + (it.a ? '<p style="margin:8px 0 0;font-weight:700">— ' + esc(it.a) + '</p>' : '') + (it.vo ? '<p class="notes" style="margin:4px 0 0;font-style:italic">' + esc(it.vo) + '</p>' : '') + (it.c ? '<p class="notes" style="margin:10px 0 0">' + esc(it.c) + '</p>' : '') + '</div>';
    if (it.type === 'quiz') {
      return '<div class="card" style="' + st + '" data-kn="' + esc(it.id) + '">' + ent + '<p style="margin:10px 0;font-weight:700">' + esc(it.q) + '</p>' +
        it.o.map(function (o, i) { return '<button class="s" data-qi="' + i + '" style="width:100%;margin-bottom:6px;text-align:left"' + (rep != null ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '<p class="notes" data-qe style="margin:8px 0 0"></p></div>';
    }
    return '<details class="card" style="' + st + '"><summary style="list-style:none;cursor:pointer">' + ent + imgKn(it, esc, source) + '<div style="font-weight:700;font-size:17px;margin-top:6px">' + esc(it.t) + '</div><div class="notes" style="margin-top:4px">⏱ Lecture ' + (it.min || 1) + ' min · touche pour lire</div></summary>' +
      it.p.map(function (t) { return '<p style="margin:10px 0 0">' + esc(t) + '</p>'; }).join('') + achatKn(it, esc) + '</details>';
  }
  function brancherQuiz(v, it, rep, enregistrer) {
    if (!it || it.type !== 'quiz') return;
    var bloc = v.querySelector('[data-kn]'); if (!bloc || !it || it.type !== 'quiz') return;
    var fin = function (choix) {
      Array.prototype.forEach.call(bloc.querySelectorAll('[data-qi]'), function (b) {
        var i = +b.dataset.qi; b.disabled = true;
        if (i === it.ok) { b.style.borderColor = '#22c55e'; b.style.background = 'rgba(34,197,94,.16)'; }
        else if (i === choix) { b.style.borderColor = '#e5484d'; b.style.background = 'rgba(229,72,77,.16)'; }
      });
      bloc.querySelector('[data-qe]').textContent = (choix === it.ok ? '✅ Bonne réponse. ' : '❌ Pas tout à fait. ') + it.e;
    };
    if (rep != null) fin(rep);
    Array.prototype.forEach.call(bloc.querySelectorAll('[data-qi]'), function (b) {
      b.onclick = function () { if (enregistrer) enregistrer(+b.dataset.qi); fin(+b.dataset.qi); };
    });
  }
  window.NK_SAVOIR_CARTE = { rendre: carteKn, lierQuiz: brancherQuiz };
})();
