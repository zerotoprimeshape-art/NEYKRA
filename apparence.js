// Préférence locale indépendante du profil, du fond et du filtre rouge.
(() => {
  const root = document.documentElement;
  const key = 'nk_apparence_v1';
  let light = false;
  try { light = localStorage.getItem(key) === 'clair'; } catch {}
  const theme = document.querySelector('meta[name=theme-color]');
  const scheme = document.querySelector('meta[name=color-scheme]');
  // Le flux astral est plein écran. La préférence enregistrée reste intacte.
  const dayActive = () => light && !root.classList.contains('nk-nuit-actif') &&
    !document.querySelector('dialog.dc[open]');
  function apply() {
    const day = dayActive();
    root.toggleAttribute('data-jour', day);
    if (!day) { for (const copy of copies.values()) copy.remove(); copies.clear(); }
    theme.content = day ? '#ffffff' : '#141516';
    scheme.content = day ? 'light' : 'dark';
    const b = document.getElementById('nk-jour');
    if (!b) return;
    b.disabled = root.classList.contains('nk-nuit-actif');
    b.title = b.disabled ? 'Filtre nuit actif' : day ? 'Passer en mode sombre' : 'Passer en mode clair';
    b.setAttribute('aria-label', b.title);
    if (day) refresh();
  }
  // Palette des composants historiques à couleurs fixes. Ne jamais modifier
  // les feuilles originales, les URL, les photos ou les pixels des graphiques.
  function tint(token) {
    let v;
    if (token.startsWith('#')) {
      let hex = token.slice(1);
      if (hex.length < 5) hex = [...hex].map(c=>c+c).join('');
      v = hex.match(/../g).map(c=>parseInt(c,16));
      if (v.length === 4) v[3] /= 255;
    } else v = token.match(/[\d.]+/g).map(Number);
    const [r,g,b,a=1] = v;
    const y = .2126*r + .7152*g + .0722*b;
    const chroma = Math.max(r,g,b)-Math.min(r,g,b);
    const level = y < 34 ? 244+y*.28 : y < 112 ? 254-(y-34)*.84 : 188-(y-112)*1.12;
    const gain = Math.min(1.2, (255-level)/Math.max(1,Math.max(r,g,b)-y),
      level/Math.max(1,y-Math.min(r,g,b)));
    const rgb = [r,g,b].map((c,i)=>Math.round(level+(c-y)*gain+(chroma<14 && level<185 ? [-6,3,18][i] : 0)));
    return 'rgba('+rgb.join(',')+','+a+')';
  }
  const copies = new Map();
  function mirror(node) {
    if (!node.sheet || node.hasAttribute('data-palette') || node.disabled) return;
    let rules;
    try { rules = node.sheet.cssRules; } catch { return; }
    const source = Array.from(rules,r=>r.cssText).join('\n');
    // Match only declaration values. Ignore selectors, quoted strings and URLs.
    const css = source.replace(/([\w-]+):\s*([^{};]+)(?=;|})/g,(all,prop,value)=>{
      if (!/color|background|border|outline|fill|stroke|^--/i.test(prop)) return all;
      if (/backdrop|shadow/i.test(prop)) return all;
      // CSSOM conserve aussi les couleurs nommées (notamment sur Safari).
      if (/^(?:color|-webkit-text-fill-color|--[\w-]+)$/.test(prop) && /^white\s*(?:!important)?$/i.test(value))
        return prop+': '+value.replace(/^white/i,'#192b42');
      return prop+': '+value.replace(/url\([^)]*\)|"[^"]*"|'[^']*'|#[a-f\d]{3,8}\b|rgba?\([\d.,\s]+\)/gi,
        t=>/^(#|rgb)/i.test(t) && (!t.startsWith('#') || [4,5,7,9].includes(t.length)) ? tint(t) : t);
    });
    if (source===css) { copies.get(node)?.remove(); copies.delete(node); return; }
    const copy = copies.get(node) || document.createElement('style');
    copy.dataset.palette = '';
    copy.media = node.media || 'all';
    copy.textContent = css;
    copies.set(node,copy);
    node.after(copy);
  }
  function refresh() {
    document.querySelectorAll('style:not([data-palette]),link[rel=stylesheet]').forEach(n=>{
      if (!copies.has(n)) mirror(n);
    });
  }
  apply();
  new MutationObserver(()=>{
    if (root.hasAttribute('data-jour') !== dayActive() ||
        document.getElementById('nk-jour')?.disabled !== root.classList.contains('nk-nuit-actif')) apply();
  }).observe(root,{attributes:true,attributeFilter:['class']});
  document.addEventListener('DOMContentLoaded',()=>{
    // Observer aussi la fermeture native et le retrait du lecteur sans événement close.
    new MutationObserver(records=>{
      if (!light) return;
      if (records.some(r=>r.target.matches?.('dialog.dc') ||
          [...r.addedNodes,...r.removedNodes].some(n=>n.matches?.('dialog.dc')))) {
        if (root.hasAttribute('data-jour') !== dayActive()) apply();
      }
    }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    document.getElementById('nk-jour').onclick = ()=>{
      light = !light;
      try { localStorage.setItem(key,light?'clair':'sombre'); } catch {}
      apply();
    };
    apply();
    new MutationObserver(records=>{
      if (!root.hasAttribute('data-jour')) return;
      // Une feuille peut arriver avec son panneau déjà construit (cuisine, bilan, physio).
      const changed = new Set();
      let removed = false;
      for (const r of records) {
        if (r.target.nodeName==='STYLE') changed.add(r.target);
        for (const n of r.addedNodes) {
          if (n.nodeType!==1 || n.hasAttribute('data-palette')) continue;
          if (n.nodeName==='STYLE') changed.add(n);
          else if (n.firstElementChild) n.querySelectorAll('style:not([data-palette])').forEach(el=>changed.add(el));
        }
        if (r.removedNodes.length) removed=true;
      }
      if (removed) for (const [source,copy] of copies) {
        if (!source.isConnected) { copy.remove(); copies.delete(source); }
      }
      for (const el of changed) if (el.isConnected) mirror(el);
    }).observe(document.documentElement,{childList:true,subtree:true});
    document.addEventListener('load',e=>{
      if (e.target.rel==='stylesheet' && root.hasAttribute('data-jour')) mirror(e.target);
    },true);
  });
})();
