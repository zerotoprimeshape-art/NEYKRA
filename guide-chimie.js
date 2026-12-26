/* Démonstration isolée. Aucun accès aux valeurs, aux formulaires ou aux comptes. */
(function(){
  'use strict';
  const tabs=['Physio','Protocole','Outils'];
  const colors=['#8de1d6','#c4acff','#f4ce79'];
  const row=(a,b)=>'<div class="gc-row"><span>'+a+'</span><b>'+b+'</b></div>';
  const focus=t=>'<strong class="gc-focus">'+t+'</strong>';
  const days='<div class="gc-days">'+['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'].map((d,i)=>'<span>'+(i===2?focus(d):d)+'</span>') .join('')+'</div>';
  const week='<b>S2　·　En cours</b>'+row('Semaine 2','10 → 16 janv.')+row('Poids moyen','72,4 kg');
  const docs='<b>📚 Fiches de référence</b>';
  const scenes=[
    [0,'Ton suivi au quotidien','Les onglets disponibles dépendent de ton suivi. Dans Physio, touche un jour ou balaie vers la gauche pour avancer.',days+row('Mardi 12 janvier','S2')+'← Jour suivant'],
    [0,'Saisir une mesure','Ouvre la rubrique demandée. Vérifie la date et l’unité, puis saisis la valeur relevée. Laisse vide ce que tu n’as pas mesuré.',days+'▾ Mesures'+row('Fréquence cardiaque',focus('68 bpm'))+row('Température','— °C')],
    [0,'Retrouver les champs vides','Touche « À compléter » pour voir les mesures manquantes. « Tout afficher » rétablit la liste complète.',row('1 / 2 mesures',focus('À compléter'))+row('Température','— °C')+'Tout afficher'],
    [0,'Lire ton historique','Ouvre « Historique des mesures ». Choisis une mesure et une période de 7, 14 ou 30 jours sur cet appareil.','▾ Historique des mesures'+row('Fréquence cardiaque',focus('7 jours ▾'))+'<svg viewBox="0 0 280 60" aria-hidden="true"><path d="M5 31 L50 18 95 36 140 21 185 40 230 22 275 29" fill="none" stroke="currentColor" stroke-width="3"/></svg>'],
    [0,'Terminer ta journée','Relis ta saisie puis coche « J’ai fini ma physio ». Si la synchronisation échoue, vérifie ta connexion et touche « Réessayer ».',focus('☑ J’ai fini ma physio')+row('Synchronisation','Réessayer')+row('Une fois synchronisé','À jour')],
    [1,'Retrouver ta semaine','Dans Protocole, repère la semaine en cours et ses dates. Touche une autre semaine pour consulter son contenu.',focus('▸ S1　·　3 → 9 janv.')+week],
    [1,'Lire le journal','Le journal se consulte ici. Vérifie la dernière actualisation. Si la copie est ancienne, reconnecte-toi avant de t’y fier.',focus('Dernière actualisation · 10 h 15')+week],
    [1,'Comparer deux semaines','Quand des valeurs ont changé, ouvre « Changements depuis » pour comparer la semaine en cours à la précédente.',week+focus('▾ Changements depuis S1 (1)')+row('Poids moyen','72,6 → 72,4 kg')],
    [2,'Agrandir les fiches','Depuis Protocole, balaie vers la gauche pour ouvrir Outils. Répète le geste pour afficher les fiches en plein écran.',focus('← Outils')+docs+row('Rechercher une fiche…','⌕')+'Choisir une catégorie ▾'],
    [2,'Trouver une référence','Recherche un nom ou sélectionne une catégorie, puis touche la fiche souhaitée. Vide la recherche pour retrouver tes consultations récentes.',docs+focus('⌕　Exemple')+row('Résultats','Fiche exemple')+row('Récentes','Fiche précédente')],
    [2,'Garder une fiche sous la main','Touche l’étoile pour ajouter la fiche aux favoris. Utilise A− et A+ pour régler la taille du texte.',docs+focus('☆ Ajouter aux favoris')+row('Taille du texte','A−　 A+')+'Favoris　·　Récentes'],
    [2,'Revenir aux outils','Balaie vers la droite pour revenir aux outils. Les deux calculateurs servent uniquement à convertir des quantités déjà prescrites.',focus('← Outils')+row('Calculateur testo','Conversion')+row('Calculateur GH','Conversion')],
    [2,'En cas de doute','Une conversion ne valide pas un traitement. Vérifie toute incohérence avec ton médecin ou ton pharmacien. Balaie vers la droite pour revenir à Protocole.',row('Vérifier','Date et unités')+focus('← Retour à Protocole')]
  ];
  const step=8,total=scenes.length*step;
  function open(){
    if(window.nkGuideChimieMasque?.())return;
    if(document.querySelector('dialog[open]'))return;
    const origin=document.activeElement,d=document.createElement('dialog');
    d.id='nk-guide-chimie';d.setAttribute('aria-label','Tutoriel Chimie');
    d.innerHTML='<img src="neykra-blanc.png" alt="NEYKRA"><section><div class="gc-row"><b>Chimie</b><span></span></div><progress aria-label="Progression du tutoriel"></progress><h2></h2><p aria-live="polite"></p></section><div class="gc-view"><div class="gc-inner"><div class="gc-tabs"></div><div class="gc-card"></div></div></div><div class="gc-foot"><small>Démonstration fictive</small><div class="nk-guide-playrow"><button class="s" hidden>−10 s</button><button class="p">Pause</button><button class="s" hidden>+10 s</button></div><button class="s">Passer le guide</button></div>';
    const q=s=>d.querySelector(s),[back,play,next,exit]=d.querySelectorAll('button'),progress=q('progress');
    const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
    let t=0,last=performance.now(),index=-1,running=true;
    const voice=new Audio();
    let audible=false;
    function speak(){
      if(window.NK_SON?.estActif?.()===false)return;
      if(!voice.src)voice.src='guide-chimie-v1.mp3';
      voice.currentTime=t;
      voice.play().catch(()=>{audible=false;});
    }
    voice.onplaying=()=>{
      if(!running||!d.open){voice.pause();return;}
      if(Math.abs(voice.currentTime-t)>.45)voice.currentTime=t;
      audible=true;
    };
    voice.onerror=voice.onwaiting=voice.onended=()=>{audible=false;};
    progress.max=total;
    function fit(){
      const el=q('.gc-inner'),host=q('.gc-view');
      el.style.zoom='1';
      el.style.zoom=String(Math.max(.68,Math.min(1,(host.clientHeight-6)/Math.max(1,el.offsetHeight))));
    }
    function draw(){
      if(t>=total){d.close();return;}
      const i=Math.floor(t/step),[k,title,caption,example]=scenes[i];
      progress.value=t;
      q('section span').textContent=(i+1)+' / '+scenes.length+'　'+format(t)+' / '+format(total);
      if(index===i)return;
      index=i;d.style.setProperty('--gc',colors[k]);
      q('section b').textContent=tabs[k];q('h2').textContent=title;q('p').textContent=caption;
      q('.gc-tabs').innerHTML=tabs.map((x,j)=>'<b style="color:'+colors[j]+'" class="'+(k===j?'gc-on':'')+'">'+x+'</b>').join('');
      q('.gc-card').innerHTML=example;
      q('.gc-view').scrollTop=0;fit();
    }
    function pause(){
      running=!running;last=performance.now();play.textContent=running?'Pause':'Reprendre';
      audible=false;if(running)speak();else voice.pause();
      back.hidden=next.hidden=running;
      q('.nk-guide-playrow').classList.toggle('nk-guide-paused',!running);
      d.classList.toggle('gc-paused',!running);
    }
    function seek(delta){t=Math.max(0,Math.min(total-1,t+delta));draw();}
    function hide(){if(document.hidden&&running)pause();}
    back.onclick=()=>seek(-10);next.onclick=()=>seek(10);play.onclick=pause;exit.onclick=()=>d.close();
    document.body.append(d);d.showModal();draw();speak();
    const timer=setInterval(()=>{if(!running||!d.open)return;const now=performance.now();t=audible?voice.currentTime:t+(now-last)/1000;last=now;draw();},100);
    document.addEventListener('visibilitychange',hide);window.addEventListener('resize',fit);
    d.onclose=()=>{
      voice.pause();voice.removeAttribute('src');voice.load();
      clearInterval(timer);window.removeEventListener('resize',fit);document.removeEventListener('visibilitychange',hide);
      d.remove();if(origin?.isConnected)origin.focus({preventScroll:true});
      window.dispatchEvent(new Event('nk-guide-chimie-close'));
    };
  }
  window.NK_GUIDE_CHIMIE={ouvrir:open,duree:Math.floor(total/60)+' min '+String(total%60).padStart(2,'0')};
})();
(function(){
 const css=document.createElement('style');
 css.textContent=`
#vue button.gc-launch{display:flex;align-items:center;justify-content:space-between;width:100%;margin:0 0 12px;padding:12px 14px;min-height:44px;background:#8de1d6;color:#102124;font-weight:800;border:0;border-radius:13px;font-size:15px}
#vue button.gc-launch[data-nk-guide=protocole]{background:#c4acff}
#vue button.gc-launch[data-nk-guide=outils]{background:#f4ce79}
.gc-launch small{font-size:14px}
#nk-guide-chimie[open]{position:fixed;inset:0;margin:0;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;border:0;border-radius:0;background:linear-gradient(#070b15ec,#0b0f1be3),url('images/accueil-cosmos-etoiles.webp?v=1') center/cover,#080b16;color:#f5f7ff;padding:calc(10px + env(safe-area-inset-top)) 14px calc(10px + env(safe-area-inset-bottom));display:grid;grid-template-rows:auto auto minmax(150px,1fr) auto;gap:12px;justify-content:center;grid-template-columns:minmax(0,490px);overscroll-behavior:contain;overflow:auto;text-align:left;font-size:16px;line-height:1.4}
#nk-guide-chimie::backdrop{background:#080b16}
#nk-guide-chimie>img{width:128px;height:30px;object-fit:contain;justify-self:center}
#nk-guide-chimie h2{color:white;font-size:clamp(20px,6vw,27px);line-height:1.15;margin:12px 0 7px;text-align:left}
#nk-guide-chimie p{font-size:clamp(15px,4.4vw,19px);color:#e1e6f4;margin:0;line-height:1.42}
#nk-guide-chimie section .gc-row{font-size:14px;color:var(--gc);padding:0;border:0;font-variant-numeric:tabular-nums}
#nk-guide-chimie progress{width:100%;display:block;height:5px;border:0;border-radius:8px;overflow:hidden;margin-top:8px;accent-color:var(--gc)}
#nk-guide-chimie progress::-webkit-progress-bar{background:#33394a}
#nk-guide-chimie progress::-webkit-progress-value{background:var(--gc)}
.gc-view{overflow:auto;display:flex;flex-direction:column}
.gc-inner{margin:auto 0}
.gc-tabs,.gc-days{display:flex;gap:6px;margin:0 0 12px;text-align:center;align-items:center;font-size:14px}
.gc-tabs b{flex:1;padding:10px 0;border-radius:12px;border:1px solid #444958;background:#1f2330}
.gc-tabs .gc-on{border-color:currentColor;background:color-mix(in srgb,var(--gc) 18%,#151826)}
.gc-card{padding:18px 14px;display:grid;gap:12px;background:#1c202b;border-radius:18px;border:1px solid color-mix(in srgb,var(--gc) 60%,transparent);color:#f5f6fa}
.gc-days{justify-content:space-between;font-size:12px;gap:1px;margin:0}
.gc-row{display:flex;gap:7px;align-items:center;justify-content:space-between;border-top:1px solid #ffffff24;padding-top:10px}
.gc-row b{text-align:right;color:var(--gc)}
.gc-card svg{width:100%;color:var(--gc)}
.gc-focus{display:block;position:relative;background:var(--gc);color:#111521;padding:9px;border-radius:10px;text-align:center}
.gc-focus:after{content:'';position:absolute;bottom:-6px;right:0;width:23px;height:23px;border:2px solid white;box-shadow:0 0 0 5px #ffffff42;border-radius:50%;background:#17233866;animation:gcTap 2.4s ease-out infinite}
@keyframes gcTap{0%,55%,100%{opacity:0;transform:scale(1.35)}20%{opacity:1;transform:scale(.75)}}
.gc-paused .gc-focus:after{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){.gc-focus:after{display:none}}
.gc-foot{display:grid;gap:7px;text-align:center}
.gc-foot small{color:#c3c9d8;font-size:13px}
#nk-guide-chimie .gc-foot button{width:100%;border-radius:13px;border:1px solid #525665;color:white;background:#202736;min-height:44px;margin:0;font-weight:700}
#nk-guide-chimie .gc-foot button.p{background:var(--gc);color:#141826;border:0}
@media(max-height:680px){#nk-guide-chimie[open]{gap:6px}#nk-guide-chimie>img{height:19px}#nk-guide-chimie p{font-size:14px}#nk-guide-chimie h2{margin:6px 0;font-size:19px}}
`;
 document.head.append(css);
})();
