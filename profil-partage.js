/* Carte Story produite sur l’appareil à partir du profil et du Logbook. */
(function () {
  'use strict';
  function plateforme(lien) {
    const h = new URL(lien).hostname.toLowerCase();
    const est = domaine => h === domaine || h.endsWith('.' + domaine);
    if (est('youtube.com') || est('youtu.be')) return ['YouTube','#ff6569'];
    if (est('spotify.com')) return ['Spotify','#5ce491'];
    if (est('deezer.com') || est('dzr.page.link')) return ['Deezer','#c7a1ff'];
    if (est('music.apple.com')) return ['Apple Music','#ff879c'];
    return ['Playlist','#a8c9ff'];
  }

  function carte(p, photo) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1920;
    const c = canvas.getContext('2d');
    const couleur = p.score?.couleur || '#88baff';
    function cadre(x,y,w,h,r,f,b) {
      c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=f; c.fill();
      if (b) { c.strokeStyle=b; c.lineWidth=2; c.stroke(); }
    }
    function texte(s,x,y,t,h='#f0f4fc',max=900,p=700) {
      c.font=p+' '+t+'px Manrope, system-ui, sans-serif';
      c.fillStyle=h; c.fillText(String(s),x,y,max);
    }
    const fond=c.createLinearGradient(0,0,1080,1920);
    fond.addColorStop(0,'#142944'); fond.addColorStop(.42,'#0e1725'); fond.addColorStop(1,'#080c14');
    c.fillStyle=fond; c.fillRect(0,0,1080,1920);
    c.fillStyle='#86baff'; c.fillRect(72,136,54,5);
    texte('NEYKRA',146,148,34,'#cbe0ff');
    const pseudo=p.pseudo;
    cadre(72,220,936,414,43,'#111d2e','#334c68');
    cadre(112,265,172,172,86,'#263f61');
    if(photo?.naturalWidth) {
      const cote=Math.min(photo.naturalWidth,photo.naturalHeight);
      c.save(); c.beginPath(); c.arc(198,351,86,0,2*Math.PI); c.clip();
      c.drawImage(photo,(photo.naturalWidth-cote)/2,(photo.naturalHeight-cote)/2,cote,cote,112,265,172,172);
      c.restore();
    } else {
      texte(pseudo.slice(0,2).toLocaleUpperCase('fr'),148,373,58,'#b7d7ff',105);
    }
    texte(pseudo,112,531,61,'#f0f4fc',846);
    if(p.score) {
      const grade=p.score.grade ? 'Grade '+p.score.grade : 'Grade à débloquer';
      texte(grade,112,586,32,couleur,430);
      texte(p.score.score.toLocaleString('fr-FR')+' points',588,586,34,couleur,380);
    }
    let y=723;
    if(p.entrainement) {
      texte('CETTE SEMAINE',72,y,29,'#99bfff');
      cadre(72,y+29,936,300,38,'#132137','#334c68');
      const s=p.entrainement;
      texte(s.faites+' / '+s.prevues,112,y+161,112,'#f0f4fc',420);
      texte('Séances réalisées',112,y+222,34,'#b6d2fb',425);
      texte(s.series.toLocaleString('fr-FR'),635,y+161,97,'#f0f4fc',323);
      texte('Séries enregistrées',635,y+222,31,'#b6d2fb',326);
      c.fillStyle='#334c68'; c.fillRect(573,y+80,2,160);
      y+=438;
    }
    if(p.playlist) {
      const [service,teinte]=plateforme(p.playlist.lien);
      texte('MA PLAYLIST D’ENTRAÎNEMENT',72,y,29,'#99bfff');
      cadre(72,y+29,936,258,38,'#132137','#334c68');
      cadre(112,y+66,112,112,23,'#263f61');
      texte('♫',143,y+145,65,teinte,75);
      texte(service,259,y+114,31,teinte,680);
      texte(p.playlist.titre,259,y+176,51,'#f0f4fc',696);
      if(p.playlist.description) texte(p.playlist.description,112,y+245,29,'#b6cbe6',846,400);
    }
    return canvas;
  }

  function chargerImage(src) {
    if (!src) return Promise.resolve(null);
    const im=new Image();
    im.src=src;
    return im.decode().then(()=>im,()=>null);
  }

  async function ouvrir(profil, photo) {
    if(document.querySelector('[data-profil-partage]')) return;
    const d=document.createElement('dialog');
    d.setAttribute('data-profil-partage','');
    d.setAttribute('aria-label','Aperçu du profil à partager');
    d.style.cssText='max-width:min(440px,calc(100vw - 24px));max-height:92dvh;background:#101721;color:#fff;border:1px solid #38506b;border-radius:20px;padding:14px;box-sizing:border-box';
    d.innerHTML='<header style="display:flex;align-items:center;justify-content:space-between;gap:12px"><strong>Partager mon profil</strong><button class="s" type="button" data-fermer>Fermer</button></header>'+
      '<img alt="Aperçu de la carte NEYKRA" hidden style="display:block;max-height:54dvh;max-width:100%;margin:12px auto;border-radius:10px">'+
      '<p class="lib" role="status">Préparation de la carte…</p>'+
      '<div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="p" data-partager disabled>Partager</button><button type="button" class="s" data-image disabled>Télécharger l’image</button>'+
      (profil.playlist?'<button type="button" class="s" data-lien>Copier le lien de la playlist</button>':'')+'</div>';
    document.body.appendChild(d);
    const statut=d.querySelector('[role=status]'), partage=d.querySelector('[data-partager]'), exporter=d.querySelector('[data-image]');
    d.querySelector('[data-fermer]').onclick=()=>d.close();
    d.addEventListener('close',()=>d.remove(),{once:true});
    const copier=d.querySelector('[data-lien]');
    if(copier)copier.onclick=async()=>{
      try { await navigator.clipboard.writeText(profil.playlist.lien); statut.textContent='Lien copié. Colle-le dans le sticker Lien de ta story Instagram.'; }
      catch(e) { statut.textContent='Copie indisponible sur cet appareil.'; }
    };
    d.showModal();
    try {
      const image=await chargerImage(photo);
      if(!d.open)return;
      const canvas=carte(profil,image);
      const blob=await new Promise(ok=>canvas.toBlob(ok,'image/png'));
      if(!d.open)return;
      if(!blob) throw Error('Image vide');
      const fichier=new File([blob],'neykra-profil.png',{type:'image/png'});
      const url=URL.createObjectURL(blob);
      d.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
      const apercu=d.querySelector('img'); apercu.src=url; apercu.hidden=false;
      exporter.onclick=()=>{
        const a=document.createElement('a'); a.href=url; a.download=fichier.name; a.click();
        statut.textContent='Tu peux importer l’image depuis Instagram.';
      };
      partage.onclick=()=>{
        if(navigator.canShare?.({files:[fichier]}) && navigator.share) {
          navigator.share({files:[fichier]}).catch(e=>{if(e.name!=='AbortError')exporter.click();});
        } else exporter.click();
      };
      partage.disabled=exporter.disabled=false;
      statut.textContent='Choisis Instagram dans le menu de partage s’il est disponible.';
    } catch (e) { statut.textContent='La carte n’a pas pu être créée.'; }
  }

  window.NK_PROFIL_PARTAGE={ouvrir:ouvrir};
})();
