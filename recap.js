/* Récap de séance partageable (story 1080x1920) : 5 modèles historiques et un modèle Accomplissements, partage local. */
(function () {
  'use strict';
  var W = 1080, H = 1920, BLEU = '#90aed6', GRIS = '#d9d9d9';
  var MODELES = [['accomplissements','Accomplissements'], ['liste', 'Liste'], ['chiffres', 'Chiffres'], ['minimal', 'Minimal']];
  var etat = null;
  var ANTON = function (s) { return 'italic 800 ' + s + 'px "Barlow Condensed","Arial Narrow",sans-serif'; };
  var MONT = function (s, w) { return (w >= 700 ? '700 ' : '500 ') + s + 'px "Barlow Condensed","Arial Narrow",sans-serif'; };
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  // Texte : al = 'l' | 'c' | 'r', y = ligne de base ; pench = inclinaison façon Druk ; sp = espacement des lettres.
  function T(x, t, px, y, font, fill, al, o) {
    o = o || {}; x.save(); x.font = font; x.fillStyle = fill; x.textBaseline = 'alphabetic';
    x.textAlign = al === 'c' ? 'center' : al === 'r' ? 'right' : 'left';
    try { x.letterSpacing = (o.sp || 0) + 'px'; } catch (e) {}
    x.translate(px, y); 
    if (o.max) { var w = x.measureText(t).width; if (w > o.max) x.font=font.replace(/([0-9.]+)px/,(_,n)=>(Number(n)*o.max/w)+'px'); }
    if (o.glow) { x.shadowColor = 'rgba(7,112,249,.9)'; x.shadowBlur = 12; x.shadowOffsetX= -8; x.shadowOffsetY=6; x.fillText(t,0,0); x.shadowColor='transparent'; }
    if(o.outline){x.lineWidth=3;x.strokeStyle='rgba(0,0,0,.85)';x.lineJoin='round';x.strokeText(t,0,0);}
    x.fillText(t, 0, 0); x.restore();
  }
  function grad(x, y0, y1) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#b1c8e7'); g.addColorStop(1, '#5599f5'); return g; }
  function carte(x, a, b, w, h) { rr(x, a, b, w, h, 22); x.fillStyle = '#0e1628'; x.fill(); x.lineWidth = 3; x.strokeStyle = BLEU; x.stroke(); }
  function fond(x) {
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#082078'); g.addColorStop(0.47, '#000c28'); g.addColorStop(1, '#000c28');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  function photoCadre(x, img, a, b, w, h) {
    x.save(); rr(x, a, b, w, h, 14); x.clip();
    var k = Math.max(w / img.naturalWidth, h / img.naturalHeight)*(etat?.zoomPhoto||1), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    x.imageSmoothingQuality = 'high'; x.drawImage(img, a + (w - dw) * (etat?.panX??.5), b + (h - dh) * (etat?.panY??.3), dw, dh); x.restore();
    rr(x, a + 2, b + 2, w - 4, h - 4, 13); x.lineWidth = 5; x.strokeStyle = BLEU; x.stroke();
  }
  function totaux(o) {
    var r = { ton: 0, ser: 0, rep: 0, exo: 0, prev: 0, avecPrev: 0, lignes: [] };
    o.exos.forEach(function (e) {
      var v = 0, rp = 0, n = 0, det = [];
      var el = window.NK_TRAINING_PROGRESSION?.elastique, bande = el?.est(e.nom); // un réglage d'élastique n'est pas un poids
      e.series.forEach(function (s) { n++; rp += s.reps; v += s.kg != null && !bande ? s.reps * s.kg : 0; det.push(s.kg != null ? s.reps+' × '+((bande && el.nom(s.kg)) || String(s.kg).replace('.', ',')) : s.reps+' × —'); });
      r.ton += v; r.ser += n; r.rep += rp; r.exo++;
      if (e.prev != null) { r.prev += e.prev; r.avecPrev += v; }
      r.lignes.push({ nom: e.nom, v: v, det: det, n:n, rp:rp, manquante:e.series.some(s=>s.kg==null), prev: e.prev });
    });
    return r;
  }
  function duree(o) { if (!o.duree||!Number.isFinite(o.duree)||o.duree<0) return ''; var h = Math.floor(o.duree / 60), m = o.duree % 60; return h ? h + ' H ' + (m < 10 ? '0' : '') + m : m + ' MIN'; }
  function entete(x, o, t, photo, petites) {
    T(x, o.titre.toUpperCase() + (o.num ? '  ' + o.num + '/' + o.total : ''), W / 2, photo ? 330 : 345, ANTON(photo ? 118 : 140), '#fff', 'c', { pench: 0.2, max: 940 });
    T(x, o.dateTxt + (duree(o) ? '  ·  ' + duree(o) : ''), W / 2, 395, MONT(32, 700), GRIS, 'c', { sp: 4 });
    if (photo) {
      var hauteur=etat.cadre||540;
      if (etat.photo) photoCadre(x, etat.photo, 70, 450, 440, hauteur); else { carte(x, 70, 450, 440, 540); T(x, 'PHOTO', 290, 730, MONT(30, 800), '#5b6a88', 'c', { sp: 6 }); }
      T(x, 'KG SOULEVÉS', 780, 530, MONT(26, 700), GRIS, 'c', { sp: 5 });
      T(x, fmt(t.ton), 780, 660, ANTON(120), grad(x, 570, 665), 'c', { pench: 0.2, glow: 14, max: 460 });
      if (petites) [[t.ser, 'SÉRIES'], [t.rep, 'RÉPS']].forEach(function (c, i) { var a = 560 + i * 215; carte(x, a, 720, 195, 130); T(x, String(c[0]), a + 97, 790, ANTON(54), '#fff', 'c', { pench: 0.2 }); T(x, c[1], a + 97, 828, MONT(20, 700), BLEU, 'c', { sp: 3 }); });
      else T(x, t.exo + ' EXERCICES', 780, 760, MONT(26, 700), GRIS, 'c', { sp: 4 });
      return 490+hauteur;
    }
    T(x, 'KG SOULEVÉS', W / 2, 530, MONT(34, 700), GRIS, 'c', { sp: 8 });
    T(x, fmt(t.ton), W / 2, 760, ANTON(230), grad(x, 570, 765), 'c', { pench: 0.2, glow: 18, max: 920 });
    if (petites) [[t.ser, 'SÉRIES'], [t.rep, 'RÉPÉTITIONS'], [t.exo, 'EXERCICES']].forEach(function (c, i) { var a = 70 + i * 313; carte(x, a, 800, 290, 130); T(x, String(c[0]), a + 145, 872, ANTON(60), '#fff', 'c', { pench: 0.2 }); T(x, c[1], a + 145, 912, MONT(22, 700), BLEU, 'c', { sp: 3 }); });
    return 1010;
  }
  function pied(x) {
    var V = window.visuelsPhotos;
    if (V && V.logoCanva) { V.logoCanva(x, W / 2, 1715, 440); V.devise(x, W / 2, 1755, 510); }

  }
  // Taille commune à toutes les lignes ; les noms longs passent à la ligne.
  function lignesTexte(x,t,font,max){
    x.save();x.font=font;var out=[],line='';
    for(var word of String(t).split(/\s+/)){
      if(line&&x.measureText(line+' '+word).width>max){out.push(line);line='';}
      if(x.measureText(word).width>max){if(line){out.push(line);line='';}for(var ch of word){if(line&&x.measureText(line+ch).width>max){out.push(line);line='';}line+=ch;}}
      else line+=(line?' ':'')+word;
    }
    if(line)out.push(line);x.restore();return out;
  }
  function modeleListe(x, o, t, photo) {
    var y=entete(x,o,t,photo,true)+28, taille=40, detail=30, rows, place=1662-y;
    if(photo&&o.semaine){
      const poids=etat.poids>0?'  ·  MOY. '+etat.poids.toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1})+' kg':'';
      T(x,'SEMAINE '+o.semaine+poids,290,450+etat.cadre+42,MONT(32,700),BLEU,'c',{sp:2,max:438});
    }
    function mesurer(){
      rows=t.lignes.map(l=>({l,nom:lignesTexte(x,l.nom,MONT(taille,700),660),det:lignesTexte(x,l.n+' séries · '+l.det.join(' · '),MONT(detail,500),660)}));
      return rows.reduce((a,r)=>a+Math.max(2,r.nom.length+r.det.length)*taille+13,0);
    }
    while(mesurer()>place&&taille>12){taille--;detail=Math.max(11,Math.round(taille*.76));}
    var reste=place-mesurer(), gap=Math.max(0,Math.min(14,reste/Math.max(1,rows.length)));
    rows.forEach(r=>{
      var l=r.l, base=y+taille, lh=taille;
      r.nom.forEach((v,i)=>T(x,v,80,base+i*lh,MONT(taille,700),'#fff','l'));
      T(x,fmt(l.v)+' kg',1000,base,ANTON(taille+6),'#fff','r');
      r.det.forEach((v,i)=>T(x,v,80,base+(r.nom.length+i)*lh,MONT(detail,500),GRIS,'l'));
      T(x,(t.ton?Math.round(100*l.v/t.ton):0)+' %',1000,base+r.nom.length*lh,MONT(detail,700),BLEU,'r');
      y+=Math.max(2,r.nom.length+r.det.length)*lh+13+gap;
      x.fillStyle='#28303f';x.fillRect(80,y-5,920,2);
    });
  }
  function modeleComparaison(x, o, t, photo) {
    var y = entete(x, o, t, photo, true), k = photo ? 1 : 1.2, d = t.prev ? (t.avecPrev - t.prev) / t.prev * 100 : 0, ok = '#3cdc82', ko = '#ff785a';
    carte(x, 70, y + 10, 940, photo ? 100 : 130);
    T(x, 'VS S−1 · SÉRIES COMPARABLES', 110, y + (photo ? 70 : 85), MONT(24 * k, 700), GRIS, 'l', { sp: 1, max:610 });
    T(x, (d >= 0 ? '+' : '') + Math.round(d) + ' %', 970, y + (photo ? 82 : 100), ANTON(64 * k), d >= 0 ? ok : ko, 'r', { pench: 0.2 });
    y += photo ? 175 : 205;
    var h = Math.min(112, (1630 - y) / Math.max(1,t.lignes.length)); k=Math.min(k,h/75);
    t.lignes.forEach(function (l) {
      T(x, l.nom, 80, y, MONT(28 * k, 700), '#fff', 'l', { max: 700 });
      if (l.prev != null && l.prev > 0) {
        var p = (l.v - l.prev) / l.prev * 100, c = p >= 0 ? ok : ko;
        T(x, fmt(l.prev) + ' → ' + fmt(l.v) + ' kg', 80, y + 38 * k, MONT(22 * k, 500), GRIS, 'l');
        rr(x, 830, y - 30 * k, 170, 54 * k, 27 * k); x.fillStyle = '#0e1628'; x.fill(); x.lineWidth = 3; x.strokeStyle = c; x.stroke();
        T(x, (p >= 0 ? '+' : '') + Math.round(p) + ' %', 915, y + 10 * k, ANTON(36 * k), c, 'c', { pench: 0.2 });
      } else T(x, fmt(l.v) + ' kg', 80, y + 38 * k, MONT(22 * k, 500), GRIS, 'l');
      y += h;
    });
  }
  function modeleChiffres(x, o, t, photo) {
    var y = entete(x, o, t, photo, false), k = photo ? 1 : 1.15, ch = photo ? Math.min(215,(1600-y-40)/2) : 270;
    var cs = [[duree(o) || '—', 'DURÉE'], [String(t.ser), 'SÉRIES'], [String(t.rep), 'RÉPÉTITIONS'], [String(t.exo), 'EXERCICES']];
    y += photo ? 20 : 10;
    cs.forEach(function (c, i) {
      var a = 70 + (i % 2) * 480, b = y + Math.floor(i / 2) * (ch + 22);
      carte(x, a, b, 460, ch); T(x, c[0], a + 230, b + ch * 0.55, ANTON(86 * k), '#fff', 'c', { pench: 0.2 }); T(x, c[1], a + 230, b + ch * 0.82, MONT(26, 700), BLEU, 'c', { sp: 4 });
    });
  }
  function modeleMinimal(x, o, t, photo) {
    T(x, o.titre.toUpperCase() + (o.num ? '  ' + o.num + '/' + o.total : ''), W / 2, 330, ANTON(120), '#fff', 'c', { pench: 0.2, max: 940 });
    T(x, o.dateTxt + (duree(o) ? '  ·  ' + duree(o) : ''), W / 2, 395, MONT(32, 700), GRIS, 'c', { sp: 4 });
    var y, it, vs = t.prev ? ((t.avecPrev >= t.prev ? '+' : '') + Math.round((t.avecPrev - t.prev) / t.prev * 100) + ' %') : null;
    if (photo && etat.photo) { var ph=940+(etat.cadre-540); photoCadre(x, etat.photo, 90, 450, 900, ph); y = 545+ph; it = [[fmt(t.ton), 'KG'], [String(t.ser), 'SÉRIES'], [vs || String(t.rep), vs ? 'VS S−1' : 'RÉPS']]; }
    else {
      T(x, fmt(t.ton), W / 2, 880, ANTON(300), grad(x, 640, 885), 'c', { pench: 0.2, glow: 18, max: 920 }); T(x, 'KG SOULEVÉS', W / 2, 970, MONT(36, 700), GRIS, 'c', { sp: 8 });
      y = 1230; it = [[String(t.ser), 'SÉRIES'], [String(t.rep), 'RÉPS'], [vs || String(t.exo), vs ? 'VS S−1' : 'EXERCICES']];
    }
    it.forEach(function (c, i) { var cx = 210 + i * 330; T(x, c[0], cx, y, ANTON(78), c[0].charAt(0) === '+' ? '#3cdc82' : (c[0].charAt(0) === '-' ? '#ff785a' : '#fff'), 'c', { pench: 0.2 }); T(x, c[1], cx, y + 62, MONT(24, 700), BLEU, 'c', { sp: 4 }); });
  }
  // Export PNG : aucun fond coloré ou opaque. Seuls les textes, le logo et les séparateurs sont dessinés.
  function calque(o,t){
    var c=document.createElement('canvas');c.width=W;c.height=340+84*t.lignes.length;
    var x=c.getContext('2d'), V=window.visuelsPhotos, opt={outline:true,max:960};
    if(V?.logoCanva){V.logoCanva(x,270,48,420);V.devise(x,270,87,480);}
    T(x,o.dateTxt,1030,48,MONT(25,700),'#fff','r',{outline:true,max:300});
    T(x,o.titre,48,148,MONT(45,800),'#fff','l',opt);
    T(x,fmt(t.ton)+' kg',48,240,ANTON(80),'#fff','l',{outline:true,max:520});
    T(x,t.ser+' séries · '+t.rep+' répétitions',1030,232,MONT(30,700),'#fff','r',{outline:true,max:470});
    var y=318;
    t.lignes.forEach(l=>{
      T(x,l.nom,48,y,MONT(31,800),'#fff','l',{outline:true,max:710});
      T(x,fmt(l.v)+' kg',1030,y,MONT(31,800),'#fff','r',{outline:true,max:245});
      T(x,l.n+' séries · '+l.rp+' rép.',48,y+35,MONT(25,600),'#d9e8ff','l',{outline:true,max:920});
      y+=84;
    });
    return c;
  }
  var COULEURS={or:'#f2c14e',bleu:'#90aed6',violet:'#c3b0ff',turquoise:'#74d4cf',vert:'#7ddab0',ardoise:'#b1c8e7'};
  function distinctions(o){return window.NK_ANIM_SEANCE?.seance?.(o,o.accomplissements)||[];}
  function modeles(o){return MODELES.slice();}
  function modeleAccomplissements(x,o,t,photo){
    var a=distinctions(o);
    T(x,'ACCOMPLISSEMENTS',540,300,ANTON(110),'#fff','c',{max:930});
    T(x,o.titre,540,374,MONT(38,800),'#fff','c',{max:930});
    T(x,o.dateTxt,540,428,MONT(28,600),GRIS,'c',{max:930});
    var y=510;
    if(photo&&etat.photo){var ph=300+(etat.cadre-540)*.45;photoCadre(x,etat.photo,70,y,290,ph);T(x,fmt(t.ton),680,y+144,ANTON(110),'#fff','c',{max:540});T(x,'KG SOULEVÉS',680,y+205,MONT(25,700),BLEU,'c');y+=ph+42;}
    else{T(x,fmt(t.ton)+' kg',540,y+90,ANTON(92),'#fff','c',{max:850});y+=170;}
    a.slice(0,3).forEach(function(v,i){
      var col=COULEURS[v.style]||COULEURS.ardoise, cx=70+i*320, cy=y, w=300,h=photo?410:500;
      rr(x,cx,cy,w,h,18);x.fillStyle='#111c30';x.fill();x.strokeStyle=col;x.lineWidth=4;x.stroke();
      rr(x,cx+86,cy+35,128,128,20);x.fillStyle=col;x.fill();
      T(x,v.symbole,cx+150,cy+125,ANTON(72),'#101722','c');
      T(x,v.titre.toUpperCase(),cx+150,cy+215,MONT(26,800),col,'c',{max:270});
      T(x,v.valeur,cx+150,cy+290,ANTON(54),'#fff','c',{max:270});
      T(x,v.contexte,cx+150,cy+345,MONT(22,600),GRIS,'c',{max:270});
    });
  }
  var FN={liste:modeleListe,comparaison:modeleComparaison,chiffres:modeleChiffres,minimal:modeleMinimal,accomplissements:modeleAccomplissements};
  function dessiner(s){
    var o=s.o,t=totaux(o),c=document.createElement('canvas');c.width=W;c.height=H;
    var x=c.getContext('2d');
    if(s.m==='transparent')return calque(o,t);
    fond(x);FN[s.m](x,o,t,!!s.photo&&s.avec);pied(x);return c;
  }
  function canvasBlob(c,mime){return new Promise((ok,ko)=>{try{c.toBlob(b=>b?ok(b):ko(new Error('export')),mime,.92);}catch(e){ko(e);}});}
  function notice(s,txt){if(etat===s)s.el.querySelector('#rc-status').textContent=txt;}
  function actif(s){return etat===s&&(!s.valide||s.valide());}
  function revoquer(s){if(s.url){URL.revokeObjectURL(s.url);s.url=null;}}
  function boutons(s,pret){for(var id of ['#rc-dl','#rc-sh'])s.el.querySelector(id).disabled=!pret;}
  async function maj(){
    var s=etat;if(!s||!actif(s))return;var revision=++s.revision;
    s.blob=null;s.sticker=null;boutons(s,false);notice(s,'Préparation du visuel…');
    var transparent=s.m==='transparent', mime=transparent?'image/png':'image/jpeg', idx=s.modeles.findIndex(m=>m[0]===s.m);
    s.el.querySelector('#rc-img').classList.toggle('rc-alpha',mime==='image/png');
    s.el.querySelector('#rc-reglages').hidden=!s.photo||!s.avec;s.el.querySelector('#rc-prev').disabled=idx<=0;s.el.querySelector('#rc-next').disabled=idx>=s.modeles.length-1;
    s.el.querySelector('#rc-position').textContent=(idx+1)+' / '+s.modeles.length;
    s.el.querySelectorAll('[data-m]').forEach(b=>{var sel=b.dataset.m===s.m;b.classList.toggle('on',sel);b.setAttribute('aria-pressed',String(sel));if(sel)b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});});
    s.el.querySelector('#rc-poids').hidden=!(s.m==='liste'&&s.photo&&s.avec&&s.o.semaine&&s.o.lirePoids);
    s.el.querySelector('#rc-ph').textContent=s.photo?'📷 Modifier la photo':'📷 Ajouter une photo';
    try{
      var c=dessiner(s), b=await canvasBlob(c,mime), sticker=transparent?b:null;
      if(!actif(s)||s.revision!==revision)return;
      revoquer(s);s.url=URL.createObjectURL(b);s.el.querySelector('#rc-img').src=s.url;s.blob=b;s.sticker=sticker;s.nom=transparent?'neykra-seance-calque.png':'NEYKRA.jpg';
      boutons(s,true);notice(s,'');
    }catch(_){if(actif(s)&&s.revision===revision)notice(s,'Impossible de préparer le visuel. Choisis un autre modèle.');}
  }
  function telecharger(b,nom){var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nom;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000);}
  function exporter(s,partage,instagram){
    if(!actif(s)||!s.blob)return;
    if(!partage){telecharger(s.blob,s.nom);return;}
    // Aucun téléchargement automatique ni transfert serveur. Le système choisit la destination.
    var status=s.el.querySelector('#rc-share-status');
    try{var f=new File([s.blob],s.nom,{type:s.blob.type});if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[f]}))){
      status.textContent=instagram?'Choisis Instagram dans le menu de partage.':'';
      navigator.share({files:[f]}).catch(e=>{if(e.name!=='AbortError'&&actif(s))status.textContent='Partage indisponible. Reviens en arrière et utilise Télécharger.';});return;
    }}catch(_){}
    status.textContent='Partage direct indisponible. Reviens en arrière, télécharge le visuel puis ouvre Instagram.';
  }
  var st=document.createElement('style');st.textContent=`
    .rc{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;margin:0;border:0;background:#05080f;color:#fff;display:flex;flex-direction:column;gap:8px;padding:calc(env(safe-area-inset-top) + 10px) 12px calc(env(safe-area-inset-bottom) + 10px);overflow:hidden}
    .rc:not([open]){display:none}.rc::backdrop{background:#05080f}
    .rc-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.rc-top h2{margin:0;font-size:18px;color:#fff}
    .rc-v{flex:1;min-height:0;min-width:0;position:relative;display:grid;place-items:center;touch-action:none;overflow:hidden}.rc-v img{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block;transform-origin:center;user-select:none;-webkit-user-drag:none;border-radius:12px;border:1px solid #28303f}
    .rc-r{display:flex;gap:6px;overflow-x:auto;min-width:0;scrollbar-width:thin}.rc-r button,.rc-top button,.rc-nav button{flex:1 0 auto;min-height:44px;padding:5px 12px;border-radius:12px;border:1px solid #28303f;background:#0e1628;color:#fff;font:700 14px Manrope,Arial,sans-serif;white-space:nowrap}
    .rc-r button.on{border-color:#90aed6;background:#243953}.rc-r button.p{background:#1b5da8;border-color:#90aed6}.rc button[disabled]{opacity:.4}.rc button[hidden]{display:none}
    .rc-v .rc-alpha{background:repeating-conic-gradient(#2c364a 0% 25%,#192334 0% 50%) 0 0/24px 24px}.rc-nav{display:flex;align-items:center;gap:10px;justify-content:center}.rc-nav button{flex:0 0 48px}.rc-nav span{min-width:60px;text-align:center;font-size:13px;color:#b1c8e7}
    .rc-status{text-align:center;color:#b8c5d6;font-size:12px;min-height:16px;margin:0}.rc button:focus-visible{outline:2px solid #90aed6;outline-offset:2px}
    .rc-r.rc-actions{overflow:visible}.rc [hidden]{display:none!important}.rc-reglages{font-size:13px;border:1px solid #53657d;border-radius:10px;padding:8px}.rc-reglages summary{color:#b1c8e7;cursor:pointer}.rc-reglages label{display:grid;grid-template-columns:112px 1fr;align-items:center;gap:6px;margin-top:8px}.rc-reglages input{width:100%;min-width:0}.rc-r.rc-actions button{flex:1 1 0;min-width:0;font-size:13px;padding:5px 6px}
    .rc-top{background:transparent!important;border:0!important;position:relative;min-height:44px;justify-content:center}.rc-top h2{color:#b8c5d6;font-size:12px;font-weight:600}.rc-top #rc-x{position:absolute;left:0;flex:none;width:44px;min-height:44px;padding:0;background:transparent;border:0;font-size:23px}
    #rc-m{display:grid;grid-template-columns:1.55fr .72fr .85fr .9fr;gap:4px;overflow:visible}#rc-m button{font-size:clamp(10px,2.8vw,13px);padding:4px 2px;min-width:0;white-space:nowrap;letter-spacing:-.03em}#rc-ph{flex:1 1 auto;min-width:0;white-space:normal}#rc-poids,#rc-ph{font-size:13px;padding:4px 7px}.rc-status:empty{display:none}.rc-nav{gap:7px}.rc-nav button{min-height:36px}
    .rc-share{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;gap:12px;padding:calc(env(safe-area-inset-top) + 10px) 12px calc(env(safe-area-inset-bottom) + 12px);background:#080d18}
    .rc-share-preview{position:relative;flex:1;min-height:0;overflow:hidden}.rc-share-preview img{position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block;border-radius:12px}
    .rc-share .rc-r button{flex:1 1 0;min-width:0;white-space:normal}.rc-share .rc-top{justify-content:flex-start}.rc-share .rc-top button{flex:none;padding:0;width:44px;background:transparent;border:0;font-size:23px}
    @media(max-height:500px){.rc{overflow:auto}.rc-v{min-height:220px}}
  `;document.head.appendChild(st);
  function fermer(s){
    if(etat!==s)return;etat=null;s.revision++;revoquer(s);s.photo=null;s.blob=null;s.sticker=null;
    try{s.el.close();}catch(_){}s.el.remove();if(s.focus?.isConnected)s.focus.focus({preventScroll:true});
  }
  function ouvrir(o,valide){
    if(!o||!Array.isArray(o.exos)||!o.exos.length||valide&&!valide())return;
    if(etat)fermer(etat);
    var modelesDisponibles=modeles(o),el=document.createElement('dialog');el.className='rc';el.setAttribute('aria-label','Partager ma séance');
    el.innerHTML='<header class="rc-top"><button id="rc-x" type="button" aria-label="Retour">←</button><h2>Story · 1080 × 1920</h2></header>'+
      '<div class="rc-v"><img id="rc-img" alt="Aperçu du visuel de séance"></div>'+
      '<div class="rc-nav"><button id="rc-prev" type="button" aria-label="Modèle précédent">←</button><span id="rc-position" aria-live="polite"></span><button id="rc-next" type="button" aria-label="Modèle suivant">→</button></div>'+
      '<div class="rc-r" id="rc-m" aria-label="Modèles">'+modelesDisponibles.map(m=>'<button type="button" data-m="'+m[0]+'">'+m[1]+'</button>').join('')+'</div>'+
      '<div class="rc-r"><button id="rc-ph" type="button">📷 Ajouter une photo</button><button type="button" id="rc-poids" hidden aria-pressed="false">+ Poids moyen</button></div>'+
      '<details class="rc-reglages" id="rc-reglages" hidden><summary>Recadrer la photo</summary><button id="rc-retirer" type="button">Retirer la photo</button><label>Zoom photo<input id="rc-photo-zoom" type="range" min="1" max="3" step=".1" value="1"></label><label>Horizontal<input id="rc-photo-x" type="range" min="0" max="1" step=".05" value=".5"></label><label>Vertical<input id="rc-photo-y" type="range" min="0" max="1" step=".05" value=".3"></label><label>Taille du cadre<input id="rc-photo-cadre" type="range" min="420" max="650" step="10" value="540"></label></details>'+
      '<p class="rc-status" id="rc-status" role="status">Préparation du visuel…</p>'+
      '<div class="rc-r rc-actions"><button id="rc-dl" type="button" disabled>Télécharger</button><button class="p" id="rc-sh" type="button" disabled>Partager</button></div><input type="file" accept="image/*" id="rc-f" hidden>'+
      '<section class="rc-share" id="rc-share" hidden aria-label="Partager le visuel"><header class="rc-top"><button type="button" id="rc-share-back" aria-label="Retour au visuel">←</button></header><div class="rc-share-preview"><img id="rc-share-img" alt="Visuel à partager"></div><p class="rc-status" id="rc-share-status" role="status"></p><div class="rc-r"><button class="p" id="rc-instagram" type="button">Instagram</button><button id="rc-plus" type="button">Plus…</button></div></section>';
    var s=etat={o,el,m:modelesDisponibles[0][0],modeles:modelesDisponibles,photo:null,avec:false,zoomPhoto:1,panX:.5,panY:.3,cadre:540,valide,revision:0,focus:document.activeElement};
    document.body.appendChild(el);try{el.showModal();}catch(_){fermer(s);return;}
    var v=el.querySelector('.rc-v'),img=el.querySelector('#rc-img'),points=new Map(),scale=1,tx=0,ty=0,start=null,pinch=null,usedPinch=false;
    const poids=el.querySelector('#rc-poids');
    function resetPoids(){
      s.poids=null;poids.textContent='+ Poids moyen';poids.setAttribute('aria-pressed','false');
    }
    poids.onclick=async()=>{
      if(!actif(s))return;
      if(s.poids){resetPoids();maj();return;}
      poids.disabled=true;poids.textContent='Lecture…';
      const source=s.photo;
      let valeur=null;
      try{valeur=await o.lirePoids();}catch(_){}
      if(!actif(s))return;
      poids.disabled=false;resetPoids();
      if(source!==s.photo||s.m!=='liste')return;
      if(!(valeur>0)){notice(s,'Poids indisponible pour cette semaine. Vérifie le Tracking et la synchronisation.');return;}
      s.poids=valeur;poids.textContent='Retirer le poids';poids.setAttribute('aria-pressed','true');maj();
    };
    function paint(){var w=img.offsetWidth||v.clientWidth||0,h=img.offsetHeight||v.clientHeight||0;tx=Math.max(-w*(scale-1)/2,Math.min(w*(scale-1)/2,tx));ty=Math.max(-h*(scale-1)/2,Math.min(h*(scale-1)/2,ty));if(img.style)img.style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';}
    function reset(){scale=1;tx=ty=0;paint();}
    function choisir(m){if(actif(s)&&s.m!==m&&s.modeles.some(x=>x[0]===m)){reset();s.m=m;maj();}}
    function pas(n){var i=s.modeles.findIndex(x=>x[0]===s.m)+n;if(s.modeles[i])choisir(s.modeles[i][0]);}
    el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>choisir(b.dataset.m));
    el.querySelector('#rc-prev').onclick=()=>pas(-1);el.querySelector('#rc-next').onclick=()=>pas(1);
    function paire(){var [a,b]=[...points.values()];return {d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
    v.addEventListener('pointerdown',e=>{points.set(e.pointerId,{x:e.clientX,y:e.clientY});try{v.setPointerCapture(e.pointerId);}catch(_){}if(points.size===1){start={x:e.clientX,y:e.clientY};usedPinch=false;}if(points.size===2){usedPinch=true;pinch={...paire(),scale,tx,ty};}});
    v.addEventListener('pointermove',e=>{var old=points.get(e.pointerId);if(!old)return;points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===2&&pinch){var p=paire();scale=Math.max(1,Math.min(3,pinch.scale*p.d/pinch.d));tx=pinch.tx+p.x-pinch.x;ty=pinch.ty+p.y-pinch.y;paint();}else if(scale>1){tx+=e.clientX-old.x;ty+=e.clientY-old.y;paint();}});
    function fin(e,cancel){if(!points.has(e.pointerId))return;points.delete(e.pointerId);if(points.size<2)pinch=null;if(points.size===0){if(!cancel&&!usedPinch&&scale===1&&start){var dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)pas(dx<0?1:-1);}start=null;}}
    v.addEventListener('pointerup',e=>fin(e,false));v.addEventListener('pointercancel',e=>fin(e,true));
    v.addEventListener('wheel',e=>{e.preventDefault();scale=Math.max(1,Math.min(3,scale*Math.exp(-e.deltaY*.005)));paint();},{passive:false});
    v.addEventListener('dblclick',reset);
    el.addEventListener('keydown',e=>{if(!e.target?.matches?.('input')&&el.querySelector('#rc-share').hidden&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();pas(e.key==='ArrowLeft'?-1:1);}});
    el.querySelector('#rc-share').hidden=true;
    function fermerPartage(){el.querySelector('#rc-share').hidden=true;el.querySelector('#rc-share-img').removeAttribute?.('src');el.querySelector('#rc-sh').focus();}
    el.querySelector('#rc-share-back').onclick=fermerPartage;el.querySelector('#rc-instagram').onclick=()=>exporter(s,true,true);el.querySelector('#rc-plus').onclick=()=>exporter(s,true,false);
    for(var [id,prop] of [['rc-photo-zoom','zoomPhoto'],['rc-photo-x','panX'],['rc-photo-y','panY'],['rc-photo-cadre','cadre']]){let champ=el.querySelector('#'+id),cle=prop;champ.onchange=()=>{s[cle]=Number(champ.value);maj();};}
    el.querySelector('#rc-x').onclick=()=>fermer(s);el.addEventListener('cancel',e=>{e.preventDefault();if(!el.querySelector('#rc-share').hidden)fermerPartage();else fermer(s);});el.addEventListener('close',()=>fermer(s));
    el.querySelector('#rc-ph').onclick=()=>el.querySelector('#rc-f').click();
    el.querySelector('#rc-retirer').onclick=()=>{if(s.photo&&actif(s)){resetPoids();s.photo=null;s.avec=false;maj();}};
    el.querySelector('#rc-dl').onclick=()=>exporter(s,false,false);el.querySelector('#rc-sh').onclick=()=>{if(!actif(s)||!s.blob)return;el.querySelector('#rc-share-img').src=s.url;el.querySelector('#rc-share-status').textContent='';el.querySelector('#rc-share').hidden=false;el.querySelector('#rc-share-back').focus();};
    el.querySelector('#rc-f').onchange=function(){var f=this.files?.[0];this.value='';if(!f||!actif(s))return;var u=URL.createObjectURL(f),im=new Image(),req=(s.photoReq||0)+1;s.photoReq=req;
      im.onload=()=>{URL.revokeObjectURL(u);if(actif(s)&&s.photoReq===req){resetPoids();s.photo=im;s.avec=true;s.zoomPhoto=1;s.panX=.5;s.panY=.3;s.cadre=540;for(var [id,val] of [['rc-photo-zoom',1],['rc-photo-x',.5],['rc-photo-y',.3],['rc-photo-cadre',540]])el.querySelector('#'+id).value=val;maj();}};im.onerror=()=>{URL.revokeObjectURL(u);notice(s,'Photo non prise en charge.');};im.src=u;
    };
    var p=window.visuelsPhotos?.logoPret?.()||Promise.resolve();
    var fonte=document.fonts?.load?Promise.race([Promise.allSettled([document.fonts.load('italic 800 100px "Barlow Condensed"'),document.fonts.load('500 30px "Barlow Condensed"'),document.fonts.load('700 36px "Barlow Condensed"')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve();
    Promise.all([p,fonte]).then(()=>{if(actif(s))maj();else fermer(s);}).catch(()=>{if(actif(s))notice(s,'Logo indisponible. Ferme et réessaie.');});
    el.querySelector('#rc-x').focus({preventScroll:true});
  }
  window.addEventListener('pagehide',()=>{if(etat)fermer(etat);});
  window.recapSeance={ouvrir,modeles,totaux,dimensions:{story:[W,H],calque:[W,null]}};
})();
