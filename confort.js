/* Confort de saisie et filtre visuel local. Aucun appel réseau. */
(function(){
  'use strict';
  function intensite(v) { return Number.isFinite(+v)&&v!==null&&v!==''?Math.min(100,Math.max(50,Math.round(+v))):90; }
  function matrice(v) {
    var a=intensite(v)/100, b=1-a;
    return [b+.2126*a,.7152*a,.0722*a,0,0, 0,b,0,0,0, 0,0,b,0,0, 0,0,0,1,0].join(' ');
  }
  function heureNuit(h){return h>=19||h<7;}
  function disponible(){return heureNuit(new Date().getHours());}
  function fondNuit(v) {
    var a=intensite(v)/100,b=1-a;
    return 'rgb('+Math.round(20*b+a*(20*.2126+21*.7152+22*.0722))+','+Math.round(21*b)+','+Math.round(22*b)+')';
  }
  function positionSaisie(el) {
    if(!el||!el.isConnected||!el.getClientRects().length)return;
    var vv=window.visualViewport, haut=vv?vv.offsetTop:0, bas=haut+(vv?vv.height:innerHeight);
    var top=document.querySelector('#top'), nav=document.querySelector('#tabs'), chrono=document.querySelector('#chrono:not([hidden])');
    if(top)haut=Math.max(haut,top.getBoundingClientRect().bottom+8);
    [nav,chrono].forEach(function(n){if(n){var r=n.getBoundingClientRect();if(r.top>haut&&r.top<bas)bas=r.top-8;}});
    var r=el.getBoundingClientRect(), cible=haut+Math.max(60,(bas-haut)*.58);
    // Respecte le clavier et le chronomètre; seule la position du champ change.
    window.scrollBy({top:r.top+r.height/2-cible,behavior:'instant'});
  }
  var cibleId=0;
  window.NK_CIBLER_SAISIE=function(el){
    var id=++cibleId;
    requestAnimationFrame(function(){requestAnimationFrame(function(){if(id===cibleId)positionSaisie(el);});});
  };
  window.NK_CONFORT={intensite:intensite,matrice:matrice,fondNuit:fondNuit,heureNuit:heureNuit};
  function init(){
    var actif=false,niveau=90;
    try{var p=JSON.parse(localStorage.getItem('nk_confort_nuit')||'null');if(p){actif=p.actif===true;niveau=intensite(p.niveau);}}catch(e){}
    if(!disponible()&&actif){actif=false;try{localStorage.setItem('nk_confort_nuit',JSON.stringify({actif:false,niveau:niveau}));}catch(e){}}
    var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.cssText='position:absolute;pointer-events:none;overflow:hidden';
    svg.innerHTML='<defs><filter id="nk-nuit-filtre" color-interpolation-filters="sRGB"><feColorMatrix type="matrix"/></filter></defs>';document.body.appendChild(svg);
    var matrix=svg.querySelector('feColorMatrix');
    var b=document.createElement('button');b.id='nk-nuit';b.type='button';b.textContent='👓';b.setAttribute('aria-label','Mode nocturne');b.setAttribute('aria-expanded','false');document.body.appendChild(b);
    var p=document.createElement('div');p.id='nk-nuit-reglages';p.hidden=true;p.innerHTML='<div class="nk-nuit-titre"><strong>Mode nocturne</strong><button type="button" data-nuit-fermer aria-label="Fermer les réglages">×</button></div><label for="nk-nuit-force">Intensité du filtre <output>90 %</output></label><input id="nk-nuit-force" type="range" min="50" max="100" step="1" value="90"><div class="nk-nuit-bornes"><span>50 %</span><span>100 %</span></div><button type="button" data-nuit-toggle>Désactiver le filtre</button><small>Filtre visuel de l’application uniquement.</small>';document.body.appendChild(p);
    var curseur=p.querySelector('input'),sortie=p.querySelector('output'),toggle=p.querySelector('[data-nuit-toggle]');
    var theme=document.querySelector('meta[name="theme-color"]'),themeNormal=theme?.content||'#141516';
    var animation=null,tAnimation=0,tTeinte=0,enApproche=false;
    function nettoyerAnimation(){
      clearTimeout(tAnimation);clearTimeout(tTeinte);tAnimation=0;tTeinte=0;enApproche=false;
      if(animation){animation.remove();animation=null;}
      appliquer();
    }
    function activerAnime(){
      if(actif||!disponible())return;
      nettoyerAnimation();
      actif=true;sauver();
      if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){appliquer();return;}
      // L'écran prend sa teinte quand les lunettes arrivent, sans flash.
      enApproche=true;appliquer();
      var o=document.createElement('div');o.id='nk-nuit-animation';o.setAttribute('aria-hidden','true');
      o.innerHTML='<div class="nk-nuit-lunettes"><i></i><b></b><i></i></div>';
      animation=o;document.body.appendChild(o);
      tTeinte=setTimeout(function(){enApproche=false;appliquer();},450);
      o.addEventListener('animationend',function(e){if(e.target===o)nettoyerAnimation();});
      tAnimation=setTimeout(nettoyerAnimation,1050);
    }
    function sauver(){try{localStorage.setItem('nk_confort_nuit',JSON.stringify({actif:actif,niveau:niveau}));}catch(e){}}
    function appliquer(){
      matrix.setAttribute('values',matrice(niveau));document.documentElement.style.setProperty('--nk-nuit-fond',fondNuit(niveau));
      document.documentElement.classList.toggle('nk-nuit-actif',actif&&!enApproche);
      if(theme)theme.content=actif&&!enApproche?fondNuit(niveau):themeNormal;
      b.setAttribute('aria-pressed',String(actif));curseur.value=niveau;sortie.textContent=niveau+' %';toggle.textContent=actif?'Désactiver le filtre':'Activer le filtre';
    }
    function placer(){
      if(!disponible()&&actif){actif=false;nettoyerAnimation();sauver();}
      var guide=document.getElementById('nk-gb'),son=document.getElementById('nk-snd'),g=guide?.getBoundingClientRect(),s=son?.getBoundingClientRect();
      b.hidden=!disponible()||!!document.querySelector('#nk-splash,#nk-tuto')||!s?.width;
      var r=g?.width?g:s;
      if(r?.width){b.style.right=Math.max(8,innerWidth-r.right)+'px';b.style.bottom=Math.max(8,innerHeight-r.top+8)+'px';}
      if(b.hidden)fermer();
      if(!p.hidden){var q=b.getBoundingClientRect();p.style.bottom=Math.max(8,innerHeight-q.bottom)+'px';p.style.right=Math.max(8,innerWidth-q.left+8)+'px';}
    }
    function fermer(){p.hidden=true;b.setAttribute('aria-expanded','false');}
    b.onclick=function(){if(!disponible())return;if(!p.hidden){fermer();return;}if(!actif)activerAnime();p.hidden=false;b.setAttribute('aria-expanded','true');placer();};
    curseur.oninput=function(){niveau=intensite(curseur.value);appliquer();sauver();};
    toggle.onclick=function(){if(!actif){activerAnime();return;}actif=false;nettoyerAnimation();sauver();fermer();b.focus();};
    p.querySelector('[data-nuit-fermer]').onclick=fermer;
    document.addEventListener('click',function(e){if(!p.hidden&&!p.contains(e.target)&&!b.contains(e.target))fermer();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!p.hidden){fermer();b.focus();}});
    window.addEventListener('resize',placer);window.addEventListener('pageshow',placer);document.addEventListener('visibilitychange',placer);setInterval(placer,400);appliquer();placer();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
