/* Coach V5 — peintre : redessine dans un canvas la partie visible d’une page de l’appli (même origine).
   iOS ne laisse pas une page web filmer l’écran. On relit donc le DOM affiché et on le repeint : boîtes, textes, images, SVG, canvas.
   Aucune donnée ne sort du téléphone. Une image d’un autre site est ignorée : elle interdirait l’enregistrement. */
(function () {
  'use strict';
  const px = v => parseFloat(v) || 0;
  const rien = c => !c || c === 'transparent' || /^rgba\([^)]*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
  // Découpe au premier niveau de parenthèses.
  function couper(s, sep) { const l = []; let p = 0, c = ''; for (const x of String(s)) { if (x === '(') p++; if (x === ')') p--; if (!p && (sep === ' ' ? x === ' ' : x === sep)) { if (c.trim()) l.push(c.trim()); c = ''; } else c += x; } if (c.trim()) l.push(c.trim()); return l; }

  function creer(win) {
    const doc = win.document, images = new Map(), textes = new WeakMap(), svgs = new Map(), styles = new WeakMap();
    let nouveau = () => {}, espaceLettres = null, version = 0;

    /* ---------- Images ---------- */
    function image(url) {
      let i = images.get(url); if (i) return i.ok ? i.im : null;
      let sur = /^(data:|blob:)/.test(url); if (!sur) try { sur = new URL(url,doc.baseURI).origin === location.origin; } catch (_) {}
      i = { ok:false, im:null }; images.set(url,i); if (images.size > 160) images.delete(images.keys().next().value);
      if (sur) { const im = new Image(); im.onload = () => { i.ok = true; i.im = im; nouveau(); }; im.src = url.startsWith('data:') || url.startsWith('blob:') ? url : new URL(url,doc.baseURI).href; }
      return null;
    }
    const memeOrigine = im => { const u = im.currentSrc || im.src; if (!u || /^(data:|blob:)/.test(u)) return true; try { return new URL(u,doc.baseURI).origin === location.origin; } catch (_) { return false; } };
    const PROPS = ['fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-dasharray','stroke-dashoffset','opacity','fill-opacity','stroke-opacity','font-family','font-size','font-weight','text-anchor','display','visibility','stop-color','stop-opacity','transform'];
    function svg(el, r) {
      const s = win.getComputedStyle(el), cle = el.outerHTML + '|' + s.color + '|' + (el.getAttribute('class') || '') + '|' + version + '|' + Math.round(r.width) + 'x' + Math.round(r.height);
      let u = svgs.get(cle);
      if (!u) {
        const c = el.cloneNode(true), A = [el,...el.querySelectorAll('*')], B = [c,...c.querySelectorAll('*')];
        if (A.length < 400) A.forEach((a,i) => { const t = win.getComputedStyle(a); let z = ''; PROPS.forEach(p => { const v = t.getPropertyValue(p); if (v && v !== 'none' || p === 'fill' || p === 'stroke') z += p + ':' + (/url\(/.test(v) ? v.replace(/url\(["']?[^#]*#([^"')]*)["']?\)/,'url(#$1)') : v) + ';'; }); if (!i) z = z.replace(/transform:[^;]*;/,''); B[i].setAttribute('style',z); });
        c.setAttribute('xmlns','http://www.w3.org/2000/svg'); c.setAttribute('width',Math.max(1,r.width) * 2); c.setAttribute('height',Math.max(1,r.height) * 2);
        if (!c.getAttribute('viewBox')) c.setAttribute('viewBox','0 0 ' + r.width + ' ' + r.height);
        c.querySelectorAll('image,foreignObject,script').forEach(x => x.remove());
        u = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c)); svgs.set(cle,u); if (svgs.size > 300) svgs.clear();
      }
      return image(u);
    }

    /* ---------- Boîtes ---------- */
    function coins(s, w, h) {
      const v = [s.borderTopLeftRadius,s.borderTopRightRadius,s.borderBottomRightRadius,s.borderBottomLeftRadius].map(x => { const a = String(x).split(' ')[0]; return a.endsWith('%') ? px(a) / 100 * Math.min(w,h) : px(a); });
      const f = Math.min(1,w / Math.max(1,v[0] + v[1]),w / Math.max(1,v[2] + v[3]),h / Math.max(1,v[0] + v[3]),h / Math.max(1,v[1] + v[2])); return v.map(x => Math.max(0,x * f));
    }
    const forme = (g,x,y,w,h,r) => { g.beginPath(); if (r.some(Boolean)) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h); };
    function arrets(l, long) {
      const a = l.map(t => { const p = couper(t,' '), pos = []; while (p.length > 1 && /^-?[\d.]+(px|%)$/.test(p.at(-1))) pos.unshift(p.pop()); return { c:p.join(' '), p:pos.map(z => z.endsWith('%') ? px(z) / 100 : px(z) / Math.max(1,long)) }; });
      const o = []; a.forEach(x => (x.p.length ? x.p : [null]).forEach(p => o.push([p,x.c])));
      if (o[0][0] == null) o[0][0] = 0; if (o.at(-1)[0] == null) o.at(-1)[0] = 1;
      for (let i = 1; i < o.length; i++) if (o[i][0] == null) { let j = i; while (o[j][0] == null) j++; const d = o[i - 1][0], e = (o[j][0] - d) / (j - i + 1); for (let k = i; k < j; k++) o[k][0] = d + e * (k - i + 1); }
      let m = 0; o.forEach(x => { m = x[0] = Math.max(m,x[0]); }); return o;
    }
    const poser = (d,l) => { l.forEach(([p,c]) => { try { d.addColorStop(Math.min(1,Math.max(0,p)),c); } catch (_) {} }); return d; };
    const cote = (v,l) => v === 'left' || v === 'top' ? 0 : v === 'right' || v === 'bottom' ? l : v === 'center' ? l / 2 : String(v).endsWith('%') ? px(v) / 100 * l : px(v);
    // Peint un calque de fond dans le rectangle (0,0,w,h) du contexte courant.
    function calque(g, t, w, h) {
      const m = /^(repeating-)?(linear|radial|conic)-gradient\((.*)\)$/s.exec(t); if (!m) return false;
      const l = couper(m[3],','); let d;
      if (m[2] === 'linear') {
        let a = 180; const x = l[0];
        if (/deg$|turn$|rad$/.test(x)) { a = /turn$/.test(x) ? px(x) * 360 : /rad$/.test(x) ? px(x) * 180 / Math.PI : px(x); l.shift(); }
        else if (/^to /.test(x)) { const T = /top/.test(x), B = /bottom/.test(x), L = /left/.test(x), R = /right/.test(x); a = T && R ? 45 : B && R ? 135 : B && L ? 225 : T && L ? 315 : T ? 0 : R ? 90 : L ? 270 : 180; l.shift(); }
        const r = a * Math.PI / 180, n = Math.abs(w * Math.sin(r)) + Math.abs(h * Math.cos(r)), X = Math.sin(r) * n / 2, Y = -Math.cos(r) * n / 2;
        d = poser(g.createLinearGradient(w / 2 - X,h / 2 - Y,w / 2 + X,h / 2 + Y),arrets(l,n)); g.fillStyle = d; g.fillRect(0,0,w,h); return true;
      }
      if (m[2] === 'radial') {
        let cx = w / 2, cy = h / 2, rx, ry, f = 'farthest-corner', rond = false; const x = l[0];
        if (/circle|ellipse|\bat\b|closest|farthest|^-?[\d.]+(px|%)( |$)/.test(x) && !/^(rgb|#|color|hsl)/.test(x)) {
          l.shift(); const [a,b] = x.split(/\bat\b/); if (b) { const p = couper(b.trim(),' '); cx = cote(p[0],w); cy = cote(p[1] || 'center',h); }
          rond = /circle/.test(a); const k = /(closest|farthest)-(side|corner)/.exec(a); if (k) f = k[0]; const n = a.match(/-?[\d.]+(px|%)/g); if (n) { rx = n[0].endsWith('%') ? px(n[0]) / 100 * w : px(n[0]); ry = n[1] ? n[1].endsWith('%') ? px(n[1]) / 100 * h : px(n[1]) : rx; }
        }
        if (rx == null) {
          const F = f[0] === 'f', M = F ? Math.max : Math.min, dx = M(cx,w - cx), dy = M(cy,h - cy);
          if (rond) rx = ry = /side/.test(f) ? M(dx,dy) : Math.hypot(dx,dy); else { const k = /corner/.test(f) ? Math.SQRT2 : 1; rx = Math.abs(dx) * k; ry = Math.abs(dy) * k; }
        }
        rx = Math.max(.01,rx); ry = Math.max(.01,ry); g.save(); g.translate(cx,cy); g.scale(1,ry / rx); g.fillStyle = poser(g.createRadialGradient(0,0,0,0,0,rx),arrets(l,rx)); g.fillRect(-cx,-cy * rx / ry,w,h * rx / ry); g.restore(); return true;
      }
      if (!g.createConicGradient) return false;
      let a = 0, cx = w / 2, cy = h / 2; if (/^from|^at/.test(l[0])) { const x = l.shift(), n = /from\s+(-?[\d.]+)deg/.exec(x), b = x.split(/\bat\b/)[1]; if (n) a = Number(n[1]); if (b) { const p = couper(b.trim(),' '); cx = cote(p[0],w); cy = cote(p[1],h); } }
      d = g.createConicGradient((a - 90) * Math.PI / 180,cx,cy); poser(d,arrets(l.map(x => x.replace(/(-?[\d.]+)deg/g,(_,n) => Number(n) / 3.6 + '%')),1)); g.fillStyle = d; g.fillRect(0,0,w,h); return true;
    }
    function fonds(g, s, x, y, w, h) {
      if (!s.backgroundImage || s.backgroundImage === 'none') return;
      const I = couper(s.backgroundImage,','), T = couper(s.backgroundSize,','), P = couper(s.backgroundPosition,','), R = couper(s.backgroundRepeat,','), M = couper(s.backgroundBlendMode || 'normal',','), fusion = g.globalCompositeOperation;
      for (let i = I.length - 1; i >= 0; i--) {
        const u = /^url\(["']?(.*?)["']?\)$/s.exec(I[i]), t = T[i % T.length] || 'auto', p = couper(P[i % P.length] || '0% 0%',' '), rep = R[i % R.length] || 'repeat'; let im = null, tw = w, th = h;
        if (u) { im = image(u[1]); if (!im) continue; const iw = im.naturalWidth || w, ih = im.naturalHeight || h; tw = iw; th = ih; if (t === 'cover' || t === 'contain') { const k = (t === 'cover' ? Math.max : Math.min)(w / iw,h / ih); tw = iw * k; th = ih * k; } else if (t !== 'auto') { const z = t.split(' '); tw = z[0] === 'auto' ? null : z[0].endsWith('%') ? px(z[0]) / 100 * w : px(z[0]); th = !z[1] || z[1] === 'auto' ? null : z[1].endsWith('%') ? px(z[1]) / 100 * h : px(z[1]); if (tw == null) tw = th * iw / ih; if (th == null) th = tw * ih / iw; } }
        else if (!/^(auto|cover|contain)/.test(t)) { const z = t.split(' '); tw = z[0].endsWith('%') ? px(z[0]) / 100 * w : px(z[0]); th = !z[1] || z[1] === 'auto' ? h : z[1].endsWith('%') ? px(z[1]) / 100 * h : px(z[1]); }
        if (!(tw > .5) || !(th > .5)) continue; const mel = M[i % M.length]; g.globalCompositeOperation = mel && mel !== 'normal' ? mel : fusion;
        const pos = (v,L,l) => { v = v || '0%'; return v.endsWith('%') ? px(v) / 100 * (L - l) : v === 'center' ? (L - l) / 2 : v === 'right' || v === 'bottom' ? L - l : px(v); };
        const ox = pos(p[0],w,tw), oy = pos(p[1] || '50%',h,th), un = (X,Y) => { g.save(); g.translate(x + X,y + Y); if (im) g.drawImage(im,0,0,tw,th); else { g.beginPath(); g.rect(0,0,tw,th); g.clip(); calque(g,I[i],tw,th); } g.restore(); };
        const rx = !/no-repeat|repeat-y/.test(rep), ry = !/no-repeat|repeat-x/.test(rep); let n = 0;
        for (let Y = ry ? oy - Math.ceil(oy / th) * th : oy; Y < h && n < 400; Y += th) { for (let X = rx ? ox - Math.ceil(ox / tw) * tw : ox; X < w && n < 400; X += tw) { un(X,Y); n++; if (!rx) break; } if (!ry) break; }
      }
      g.globalCompositeOperation = fusion;
    }
    function boite(g, s, x, y, w, h) {
      if (w < .5 || h < .5) return;
      const r = coins(s,w,h), masque = s.webkitMaskImage || s.maskImage; if (masque && masque !== 'none') return;
      const plein = !rien(s.backgroundColor), img = s.backgroundImage !== 'none';
      if (s.webkitBackgroundClip === 'text') return;
      if (s.boxShadow && s.boxShadow !== 'none' && (plein || img)) for (const o of couper(s.boxShadow,',').reverse()) {
        if (/inset/.test(o)) continue; const c = /(rgba?\([^)]*\)|color\([^)]*\)|#[\da-f]+)/i.exec(o)?.[0]; if (rien(c)) continue; const n = o.replace(c,'').trim().split(/\s+/).map(px), e = n[3] || 0;
        g.save(); g.beginPath(); g.rect(x - 80,y - 80,w + 160,h + 160); if (r.some(Boolean)) g.roundRect(x,y,w,h,r); else g.rect(x,y,w,h); g.clip('evenodd');
        if (n[2]) { const k = g.getTransform().a; g.shadowColor = c; g.shadowBlur = n[2] * k; g.shadowOffsetX = (n[0] + 9999) * k; g.shadowOffsetY = n[1] * k; g.fillStyle = '#000'; forme(g,x - e - 9999,y - e,w + 2 * e,h + 2 * e,r.map(v => v && v + e)); g.fill(); }
        else { g.fillStyle = c; forme(g,x - e + n[0],y - e + n[1],w + 2 * e,h + 2 * e,r.map(v => v && v + e)); g.fill(); }
        g.restore();
      }
      if (plein) { g.fillStyle = s.backgroundColor; forme(g,x,y,w,h,r); g.fill(); }
      if (img) { g.save(); forme(g,x,y,w,h,r); g.clip(); fonds(g,s,x,y,w,h); g.restore(); }
      const B = ['Top','Right','Bottom','Left'].map(c => ({ w:s['border' + c + 'Style'] === 'none' || s['border' + c + 'Style'] === 'hidden' ? 0 : px(s['border' + c + 'Width']), c:s['border' + c + 'Color'], t:s['border' + c + 'Style'] }));
      if (!B.some(b => b.w && !rien(b.c))) return;
      if (B.every(b => b.w === B[0].w && b.c === B[0].c)) { const b = B[0].w; g.save(); g.lineWidth = b; g.strokeStyle = B[0].c; if (B[0].t === 'dashed') g.setLineDash([b * 3,b * 2]); if (B[0].t === 'dotted') g.setLineDash([b,b]); forme(g,x + b / 2,y + b / 2,w - b,h - b,r.map(v => Math.max(0,v - b / 2))); g.stroke(); g.restore(); return; }
      g.save(); if (r.some(Boolean)) { forme(g,x,y,w,h,r); g.clip(); }
      [[x,y,w,B[0].w],[x + w - B[1].w,y,B[1].w,h],[x,y + h - B[2].w,w,B[2].w],[x,y,B[3].w,h]].forEach((q,i) => { if (B[i].w && !rien(B[i].c)) { g.fillStyle = B[i].c; g.fillRect(...q); } }); g.restore();
    }

    /* ---------- Textes ---------- */
    const police = s => (s.fontStyle === 'normal' ? '' : s.fontStyle + ' ') + s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
    function morceaux(n, base, s) {
      const cle = n.data + '|' + Math.round(base.width * 2) + '|' + s.fontSize + s.fontWeight + '|' + version; let c = textes.get(n); if (c && c.cle === cle) return c;
      const l = [], R = doc.createRange(), lettres = px(s.letterSpacing) && s.letterSpacing !== 'normal', re = lettres && !espaceLettres ? /\S/gu : /\S+/gu; let m, k = 0;
      while ((m = re.exec(n.data)) && k++ < 1500) { R.setStart(n,m.index); R.setEnd(n,m.index + m[0].length); const q = R.getClientRects(); if (!q.length) continue;
        if (q.length === 1) l.push([m[0],q[0].left - base.left,q[0].top - base.top,q[0].width,q[0].height]);
        else for (let i = m.index, d = null; i < m.index + m[0].length; i++) { R.setStart(n,i); R.setEnd(n,i + 1); const z = R.getClientRects()[0]; if (!z) continue; if (d && Math.abs(d[2] - (z.top - base.top)) < 2) { d[0] += n.data[i]; d[3] += z.width; } else l.push(d = [n.data[i],z.left - base.left,z.top - base.top,z.width,z.height]); } }
      c = { cle, l }; textes.set(n,c); return c;
    }
    function encre(g, s) {
      const c = s.webkitTextFillColor || s.color;
      if (s.webkitBackgroundClip === 'text' || rien(c)) { const m = /(rgba?\([^)]*\)|color\([^)]*\))/.exec(s.backgroundImage || ''); return m ? m[1] : s.color; } return c;
    }
    function poserPolice(g, s) { g.font = police(s); g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if ('fontKerning' in g) g.fontKerning = 'normal'; if (espaceLettres === null) espaceLettres = 'letterSpacing' in g; if (espaceLettres) g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; }
    const majuscules = (t,s) => s.textTransform === 'uppercase' ? t.toLocaleUpperCase('fr') : s.textTransform === 'lowercase' ? t.toLocaleLowerCase('fr') : s.textTransform === 'capitalize' ? t.replace(/^./u,x => x.toLocaleUpperCase('fr')) : t;
    function ecrire(g, n, s, base, H) {
      if (!n.data.trim()) return; const M = morceaux(n,base,s); if (!M.l.length) return;
      const c = encre(g,s); if (rien(c)) return; poserPolice(g,s); g.fillStyle = c; const q = g.measureText('Hg'), a = q.fontBoundingBoxAscent || px(s.fontSize) * .93, d = q.fontBoundingBoxDescent || px(s.fontSize) * .24;
      const ombre = s.textShadow && s.textShadow !== 'none'; if (ombre) { const o = couper(s.textShadow,',')[0], k = /(rgba?\([^)]*\))/.exec(o)?.[0], z = o.replace(k,'').trim().split(/\s+/).map(px), e = g.getTransform().a; g.shadowColor = k; g.shadowOffsetX = z[0] * e; g.shadowOffsetY = z[1] * e; g.shadowBlur = (z[2] || 0) * e; }
      for (const [t,x,y,w,h] of M.l) { const Y = base.top + y; if (Y > H + 40 || Y + h < -40) continue; const b = Y + (h - a - d) / 2 + a; g.fillText(majuscules(t,s),base.left + x,b); if (/underline/.test(s.textDecorationLine)) g.fillRect(base.left + x,b + 2,w,Math.max(1,px(s.fontSize) / 16)); if (/line-through/.test(s.textDecorationLine)) g.fillRect(base.left + x,b - px(s.fontSize) * .3,w,1.2); }
      if (ombre) { g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0; }
    }
    function pseudo(g, el, q, s, r) {
      const p = win.getComputedStyle(el,q); if (!p || p.content === 'none' || p.content === 'normal' || p.display === 'none' || p.visibility === 'hidden') return; const o = px(p.opacity); if (!o) return;
      const t = /^"(.*)"$/s.exec(p.content)?.[1].replace(/\\"/g,'"') || ''; let x, y, w = px(p.width), h = px(p.height);
      if (p.position === 'absolute' || p.position === 'fixed') { if (s.position === 'static' && p.position === 'absolute') return; if (p.boxSizing !== 'border-box') { w += px(p.paddingLeft) + px(p.paddingRight) + px(p.borderLeftWidth) + px(p.borderRightWidth); h += px(p.paddingTop) + px(p.paddingBottom) + px(p.borderTopWidth) + px(p.borderBottomWidth); } const b = p.position === 'fixed' ? { left:0, top:0 } : { left:r.left + px(s.borderLeftWidth), top:r.top + px(s.borderTopWidth) }; x = b.left + px(p.left) + px(p.marginLeft); y = b.top + px(p.top) + px(p.marginTop); }
      else if (q === '::before') { x = r.left + px(s.paddingLeft) + px(s.borderLeftWidth); y = r.top + px(s.paddingTop) + px(s.borderTopWidth); if (/flex/.test(s.display) && s.alignItems === 'center') y = r.top + (r.height - (h || px(p.fontSize) * 1.2)) / 2; }
      else return;
      const m = p.transform && p.transform !== 'none' ? new DOMMatrix(p.transform) : null; g.save(); g.globalAlpha *= o;
      if (m) { const O = p.transformOrigin.split(' ').map(px); g.translate(x + O[0],y + O[1]); g.transform(m.a,m.b,m.c,m.d,m.e,m.f); g.translate(-x - O[0],-y - O[1]); }
      boite(g,p,x,y,w,h); if (t) { poserPolice(g,p); g.fillStyle = encre(g,p); const f = px(p.fontSize), L = p.lineHeight === 'normal' ? f * 1.25 : px(p.lineHeight); const c = /center/.test(p.textAlign + p.placeItems + p.justifyContent) && w ? (w - g.measureText(t).width) / 2 : px(p.paddingLeft); g.fillText(t,x + c,y + Math.max(h,L) / 2 + f * .35); }
      g.restore();
    }

    /* ---------- Parcours ---------- */
    const NOIR = new Set(['SCRIPT','STYLE','TEMPLATE','NOSCRIPT','LINK','META','HEAD','OPTION','DATALIST','IFRAME','OBJECT','TITLE','AUDIO']);
    function contenu(g, el, s, r) {
      const t = el.tagName, bx = r.left + px(s.borderLeftWidth) + px(s.paddingLeft), by = r.top + px(s.borderTopWidth) + px(s.paddingTop), bw = r.width - px(s.borderLeftWidth) - px(s.borderRightWidth) - px(s.paddingLeft) - px(s.paddingRight), bh = r.height - px(s.borderTopWidth) - px(s.borderBottomWidth) - px(s.paddingTop) - px(s.paddingBottom);
      if (t === 'IMG' || t === 'CANVAS' || t === 'VIDEO') {
        const iw = el.naturalWidth || el.videoWidth || el.width, ih = el.naturalHeight || el.videoHeight || el.height; if (!iw || !ih || (t !== 'CANVAS' && !memeOrigine(el)) || (t === 'IMG' && !el.complete)) return;
        g.save(); forme(g,bx,by,bw,bh,coins(s,bw,bh)); g.clip(); let w = bw, h = bh; if (/cover|contain|scale-down|none/.test(s.objectFit)) { const k = s.objectFit === 'none' ? 1 : (s.objectFit === 'cover' ? Math.max : Math.min)(bw / iw,bh / ih); w = iw * k; h = ih * k; }
        const p = (s.objectPosition || '50% 50%').split(' '), f = (v,L,l) => String(v).endsWith('%') ? px(v) / 100 * (L - l) : px(v); try { g.drawImage(el,bx + f(p[0],bw,w),by + f(p[1],bh,h),w,h); } catch (_) {} g.restore();
      } else if (t === 'INPUT' && /checkbox|radio/.test(el.type) && s.appearance !== 'none') {
        const k = Math.min(bw,bh,20), x = bx + (bw - k) / 2, y = by + (bh - k) / 2; g.save(); g.fillStyle = el.checked ? (rien(s.accentColor) || s.accentColor === 'auto' ? '#0770f9' : s.accentColor) : '#fff'; g.beginPath(); g.roundRect(x,y,k,k,el.type === 'radio' ? k / 2 : 4); g.fill(); if (el.checked) { g.strokeStyle = '#fff'; g.lineWidth = k / 8; g.beginPath(); g.moveTo(x + k * .25,y + k * .52); g.lineTo(x + k * .43,y + k * .7); g.lineTo(x + k * .76,y + k * .32); g.stroke(); } g.restore();
      } else if (t === 'INPUT' && el.type === 'range' || t === 'PROGRESS' || t === 'METER') {
        const a = Number(el.min) || 0, b = Number(el.max) || (t === 'INPUT' ? 100 : 1), v = Math.max(0,Math.min(1,((Number(el.value) || 0) - a) / Math.max(1e-6,b - a))), y = by + bh / 2, e = t === 'INPUT' ? 5 : bh; g.save(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.roundRect(bx,y - e / 2,bw,e,e / 2); g.fill(); g.fillStyle = rien(s.accentColor) || s.accentColor === 'auto' ? '#0770f9' : s.accentColor; if (v > 0) { g.beginPath(); g.roundRect(bx,y - e / 2,Math.max(e,bw * v),e,e / 2); g.fill(); } if (t === 'INPUT') { g.fillStyle = '#fff'; g.beginPath(); g.arc(bx + 9 + (bw - 18) * v,y,9,0,7); g.fill(); } g.restore();
      } else if (/^(INPUT|TEXTAREA|SELECT)$/.test(t) && !/^(file|hidden|color|image)$/.test(el.type)) {
        let v = t === 'SELECT' ? el.selectedOptions[0]?.textContent.trim() || '' : el.type === 'password' ? '•'.repeat(el.value.length) : el.type === 'date' && el.value ? el.value.split('-').reverse().join('/') : el.value; const vide = !v; if (vide) v = el.placeholder || ''; if (!v) return;
        g.save(); g.beginPath(); g.rect(bx,by,bw,bh); g.clip(); poserPolice(g,s); g.fillStyle = encre(g,s); if (vide) g.globalAlpha *= .55; const f = px(s.fontSize), L = s.lineHeight === 'normal' ? f * 1.25 : px(s.lineHeight);
        if (t === 'TEXTAREA') { let y = by - el.scrollTop; v.split('\n').forEach(p => { let c = ''; p.split(' ').forEach(m => { const n = c ? c + ' ' + m : m; if (c && g.measureText(n).width > bw) { g.fillText(c,bx,y + L / 2 + f * .35); y += L; c = m; } else c = n; }); g.fillText(c,bx,y + L / 2 + f * .35); y += L; }); }
        else { const w = g.measureText(v).width; g.fillText(v,/center/.test(s.textAlign) ? bx + (bw - w) / 2 : /right|end/.test(s.textAlign) ? bx + bw - w : bx,by + bh / 2 + f * .35); if (t === 'SELECT' && s.appearance !== 'none') { g.beginPath(); g.moveTo(bx + bw - 10,by + bh / 2 - 2); g.lineTo(bx + bw - 6,by + bh / 2 + 3); g.lineTo(bx + bw - 2,by + bh / 2 - 2); g.lineWidth = 1.6; g.strokeStyle = g.fillStyle; g.stroke(); } } g.restore();
      }
    }
    function peindre(g, W, H) {
      const garde = (c,fn) => { if (c.length) { g.save(); for (const k of c) { forme(g,k.x,k.y,k.w,k.h,k.r); g.clip(); } fn(); g.restore(); } else fn(); };
      const etat = el => win.getComputedStyle(el);
      function contexte(el, s, clip, op, fixe) {
        const flot = [], couches = [], o = op * Number(s.opacity); if (o < .01) return; visiter(el,s,clip,true,fixe);
        couches.sort((a,b) => a.z - b.z || a.i - b.i); const neg = couches.filter(c => c.z < 0), pos = couches.filter(c => c.z >= 0);
        const f = x => { g.globalAlpha = o; garde(x.c,x.f); }; if (flot.length) f(flot.shift()); neg.forEach(c => contexte(c.el,c.s,c.c,o,c.fx)); flot.forEach(f); pos.forEach(c => contexte(c.el,c.s,c.c,o,c.fx)); g.globalAlpha = 1;
        function visiter(e, st, c, racine, fx) {
          const r = e.getBoundingClientRect(), svgE = e.namespaceURI === 'http://www.w3.org/2000/svg', vu = st.visibility === 'visible', dehors = (r.bottom < -40 || r.top > H + 40 || r.right < -40 || r.left > W + 40);
          if (dehors && r.height && st.display !== 'contents' && e !== doc.body && e !== doc.documentElement && st.overflow !== 'visible') return;
          if (!dehors && vu) {
            if (svgE) { flot.push({ c, f:() => { if (r.width > 1) { const im = svg(e,r); if (im) g.drawImage(im,r.left,r.top,r.width,r.height); } } }); return; }
            if (st.display !== 'inline' || e.tagName === 'IMG') { const tr = e === doc.documentElement || e === doc.body; flot.push({ c, f:() => { const m = st.mixBlendMode; if (m && m !== 'normal') g.globalCompositeOperation = m; if (!tr) boite(g,st,r.left,r.top,r.width,r.height); contenu(g,e,st,r); g.globalCompositeOperation = 'source-over'; pseudo(g,e,'::before',st,r); if (e.tagName === 'SUMMARY' && st.display === 'list-item' && st.listStyleType !== 'none') { const z = px(st.fontSize) * .5, X = r.left + px(st.paddingLeft), Y = r.top + px(st.paddingTop) + (px(st.lineHeight) || z * 2.6) / 2, o = e.parentElement.open; g.fillStyle = st.color; g.beginPath(); if (o) { g.moveTo(X,Y - z / 2); g.lineTo(X + z,Y - z / 2); g.lineTo(X + z / 2,Y + z / 2); } else { g.moveTo(X,Y - z / 2); g.lineTo(X,Y + z / 2); g.lineTo(X + z,Y); } g.fill(); } } }); }
            else flot.push({ c, f:() => { if (!rien(st.backgroundColor) || st.backgroundImage !== 'none' || px(st.borderTopWidth)) for (const q of e.getClientRects()) boite(g,st,q.left,q.top,q.width,q.height); } });
          } else if (svgE) return;
          if (/^(IMG|CANVAS|VIDEO|INPUT|TEXTAREA|SELECT|PROGRESS|METER)$/.test(e.tagName)) return;
          let k = c; if (/auto|scroll|hidden|clip/.test(st.overflowX + st.overflowY) && e !== doc.body && e !== doc.documentElement) { const a = px(st.borderLeftWidth), b = px(st.borderTopWidth); if (dehors && r.height) return; k = c.concat({ x:r.left + a, y:r.top + b, w:Math.max(0,r.width - a - px(st.borderRightWidth)), h:Math.max(0,r.height - b - px(st.borderBottomWidth)), r:coins(st,r.width,r.height).map(v => Math.max(0,v - a)) }); }
          const ferme = e.tagName === 'DETAILS' && !e.open;
          for (let n = e.firstChild; n; n = n.nextSibling) {
            if (n.nodeType === 3) { if (vu && !dehors && !ferme && n.data.trim()) { const m = n; flot.push({ c:k, f:() => ecrire(g,m,st,r,H) }); } continue; }
            if (n.nodeType !== 1 || NOIR.has(n.tagName) || (ferme && n.tagName !== 'SUMMARY') || (n.tagName === 'DIALOG' && n.open && n.matches(':modal'))) continue;
            const q = etat(n); if (q.display === 'none') continue; const F = q.position === 'fixed', P = q.position !== 'static', z = q.zIndex === 'auto' ? 0 : Number(q.zIndex) || 0;
            if (P || Number(q.opacity) < 1 || q.zIndex !== 'auto' && /flex|grid/.test(st.display) || q.transform !== 'none') couches.push({ el:n, s:q, z, i:couches.length, c:F ? [] : k, fx:F }); else visiter(n,q,k,false,fx);
          }
          if (vu && !dehors) { const t = e; flot.push({ c:k, f:() => pseudo(g,t,'::after',st,r) }); }
        }
      }
      // Fond de page : body, puis html, étendu à tout l’écran.
      g.globalAlpha = 1; g.fillStyle = '#0b111c'; g.fillRect(0,0,W,H);
      const h = etat(doc.documentElement), b = etat(doc.body);
      [h,b].forEach((s,i) => { if (!rien(s.backgroundColor)) { g.fillStyle = s.backgroundColor; g.fillRect(0,0,W,H); } const r = (i ? doc.body : doc.documentElement).getBoundingClientRect(), fx = /fixed/.test(s.backgroundAttachment); fonds(g,s,0,fx ? 0 : Math.min(0,r.top),W,fx ? H : Math.max(H,r.height)); });
      contexte(doc.documentElement,h,[],1,false);
      doc.querySelectorAll('dialog[open]').forEach(d => { if (!d.matches(':modal')) return; const v = win.getComputedStyle(d,'::backdrop'); g.globalAlpha = 1; g.fillStyle = v && !rien(v.backgroundColor) ? v.backgroundColor : 'rgba(0,0,0,.45)'; g.fillRect(0,0,W,H); contexte(d,etat(d),[],1,true); });
      g.globalAlpha = 1;
    }
    return { peindre, pret:fn => { nouveau = fn; }, change:() => { version++; } };
  }
  window.NK_PEINTRE = { creer };
})();
