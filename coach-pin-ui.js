/* Candidate UI. Wire into coach.js using integration notes; not standalone authentication. */
(function(){
'use strict';
const key='nk_coach_pin_device_v1', re=/^pin1_[a-f0-9]{64}$/;
function random(){return Array.from(crypto.getRandomValues(new Uint8Array(32)), b=>b.toString(16).padStart(2,'0')).join('')}
function read(){try{const d=localStorage.getItem(key);return re.test(d||'')?d:''}catch(e){return ''}}
function store(d){if(!re.test(d))throw Error('Appareil invalide');localStorage.setItem(key,d);if(read()!==d)throw Error('Stockage indisponible')}
function forget(){try{localStorage.removeItem(key)}catch(e){}}
const messages={COACH_PIN_APPAREIL:'Appareil non autorisé. Reconnecte-toi avec ton jeton et Google Authenticator.',COACH_PIN_CODE:'Code incorrect.',COACH_PIN_LIMITE:'Trop de tentatives. Réessaie dans quelques minutes.',COACH_PIN_MFA_FRAICHE:'Reconnecte-toi avec Google Authenticator avant de réessayer.',COACH_PIN_AUTH_FORTE:'Cette action demande une connexion complète.',COACH_PIN_FORMAT:'Vérifie les champs.',COACH_PIN_LIMITE_APPAREILS:'Nombre maximal d’appareils atteint.'};
function message(e){return messages[e?.err]||'Opération indisponible. Réessaie.'}
async function request(send,body){const r=await send(body);if(!r?.ok)throw r;return r}
function unlock(root,{send,open,full}){
  let device=read();if(!device)return full();
  root.innerHTML='<h1>Espace coach</h1><form class="card nk-sec" data-pin-login><h2>Appareil reconnu</h2><label>Code PIN à 6 chiffres<input class="md-champ" name="pin" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" required></label><button class="p" type="submit">Déverrouiller</button><button class="s" type="button" data-pin-full>Connexion complète</button><p class="lib" role="status"></p></form>';
  const form=root.querySelector('form'),status=form.querySelector('[role=status]'),input=form.elements.pin,button=form.querySelector('[type=submit]');
  let cancelled=false;
  form.querySelector('[data-pin-full]').onclick=()=>{cancelled=true;full()};
  form.onsubmit=async ev=>{ev.preventDefault();if(button.disabled)return;button.disabled=true;const pin=input.value;input.value='';const session=random();
    try{const r=await request(send,{a:'coach_pin_unlock',k:device,pin,newSession:session});if(!cancelled&&root.contains(form))await open(device,session,r.vaultKey);}
    catch(e){if(!cancelled){status.textContent=message(e);if(e?.err==='COACH_PIN_APPAREIL'){forget();button.disabled=true;return}}}
    finally{if(read()&&root.contains(form))button.disabled=false}
  };input.focus();
}
function manage(root,{api,full,locked,activate=async()=>{}}){
  root.replaceChildren();
  const section=document.createElement('section');section.className='card nk-sec';
  section.innerHTML='<h2>Code PIN et appareils</h2><p class="lib">Autorisation de 365 jours. Cinq erreurs révoquent l’appareil.</p><div data-pin-list></div><form data-pin-enrol><label>Nom de l’appareil<input class="md-champ" name="name" maxlength="60" required placeholder="Ex. iPhone"></label><label>Nouveau PIN<input class="md-champ" name="pin" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" required></label><label>Confirmer le PIN<input class="md-champ" name="confirmation" type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off" required></label><button class="p" type="submit">Autoriser cet appareil</button></form><button class="s" type="button" data-pin-reauth>Connexion complète</button><button class="s" type="button" data-pin-revoke>Révoquer tous les appareils</button><p role="status" class="lib"></p>';
  root.append(section);
  const form=section.querySelector('form'),status=section.querySelector('[role=status]'),list=section.querySelector('[data-pin-list]');
  section.querySelector('[data-pin-reauth]').onclick=full;
  if(locked){form.hidden=true;section.querySelector('[data-pin-revoke]').hidden=true;status.textContent='Reconnecte-toi complètement pour gérer tes appareils.';return}
  async function refresh(){try{const r=await request(api,{a:'coach_pin_list'});list.replaceChildren();for(const d of r.devices||[]){const row=document.createElement('div'),label=document.createElement('span'),btn=document.createElement('button');label.textContent=d.name+(Number.isFinite(d.expires)?' · Autorisé jusqu’au '+new Date(d.expires).toLocaleDateString('fr-FR'):'');btn.type='button';btn.className='s';btn.textContent='Révoquer';btn.onclick=async()=>{try{await request(api,{a:'coach_pin_revoke',id:d.id});await refresh()}catch(e){status.textContent=message(e)}};row.append(label,btn);list.append(row)}}catch(e){status.textContent=message(e)}}
  form.onsubmit=async ev=>{ev.preventDefault();const button=form.querySelector('button');if(button.disabled)return;button.disabled=true;const pin=form.elements.pin.value,confirmation=form.elements.confirmation.value,device='pin1_'+random();form.elements.pin.value=form.elements.confirmation.value='';
    try{if(pin!==confirmation){status.textContent='Les codes ne correspondent pas.';return} // Check storage before enrolling, never store the PIN.
      const probe='nk_pin_storage_probe';localStorage.setItem(probe,'1');localStorage.removeItem(probe);
      const r=await request(api,{a:'coach_pin_enrol',device,pin,confirmation,name:form.elements.name.value,vaultKey:random()});
      await activate(r.vaultKey);store(device);status.textContent='Appareil autorisé. Le PIN sera demandé à la prochaine connexion.';await refresh();
    }catch(e){status.textContent=message(e)}finally{button.disabled=false}
  };
  section.querySelector('[data-pin-revoke]').onclick=async()=>{try{await request(api,{a:'coach_pin_revoke_all'});forget();status.textContent='Appareils révoqués.';await refresh()}catch(e){status.textContent=message(e)}};
  refresh();
}
window.NK_COACH_PIN={read,forget,unlock,manage};
})();
