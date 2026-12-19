// Exécuter après client_ et le contrôle de rôle, avant toutes les fonctions métier.
function coachMfaPost_(client, req) {
  if (client.coach !== true) return null;
  const props = PropertiesService.getScriptProperties();
  const empreinte = hash_(req.k);
  const cleFacteur = 'COACH_MFA_FACTOR_' + empreinte;
  const facteur = props.getProperty(cleFacteur);
  const obligatoire = props.getProperty('COACH_MFA_OBLIGATOIRE') === '1';
  const actionMfa = req.a === 'coach_mfa_verifier' || req.a === 'coach_mfa_sortir';
  if (!facteur) return obligatoire || actionMfa ? {ok:false, err:'COACH_MFA_NON_CONFIGUREE'} : null;

  const cache = CacheService.getScriptCache();
  const cleSession = typeof req.sessionCoach === 'string' && /^[a-f0-9]{64}$/.test(req.sessionCoach)
    ? 'COACH_MFA_SESSION_' + hash_(req.sessionCoach) : '';
  const sessionValide = cleSession && cache.get(cleSession) === empreinte + ':' + hash_(facteur);

  if (req.a === 'coach_mfa_sortir') {
    if (sessionValide) cache.remove(cleSession);
    return {ok:true};
  }
  if (req.a !== 'coach_mfa_verifier') {
    return sessionValide ? null : {ok:false, err:'COACH_MFA_REQUISE'};
  }

  if (typeof req.codeMfa !== 'string' || !/^\d{6}$/.test(req.codeMfa)) {
    return {ok:false, err:'COACH_MFA_CODE'};
  }

  const verrou = LockService.getScriptLock();
  verrou.waitLock(5000);
  try {
    const courant = props.getProperty(cleFacteur);
    if (courant !== facteur || client_(req.k)?.coach !== true) {
      return {ok:false, err:'ACCES'};
    }
    const instant = Date.now();
    const version = hash_(facteur);
    const cleEtat = 'COACH_MFA_ETAT_' + empreinte;
    const ancien = JSON.parse(props.getProperty(cleEtat) || '{}');
    const etat = ancien.version === version ? ancien : {version, dernier:-1, essais:0, reessai:0};
    if (instant >= etat.reessai) {
      etat.essais = 0;
      etat.reessai = instant + 5 * 60 * 1000;
    }
    if (etat.essais >= 5) return {ok:false, err:'COACH_MFA_LIMITE'};
    const compteur = Math.floor(instant / 30000);
    const octets = coachMfaBase32_(courant);
    if (!octets) return {ok:false, err:'COACH_MFA_NON_CONFIGUREE'};
    let accepte = -1;
    for (const pas of [compteur - 1, compteur, compteur + 1]) {
      if (pas > etat.dernier && pas >= 0 && coachMfaCode_(octets, pas) === req.codeMfa) accepte = pas;
    }
    if (accepte < 0) {
      etat.essais++;
      props.setProperty(cleEtat, JSON.stringify(etat));
      return {ok:false, err:'COACH_MFA_CODE'};
    }
    etat.dernier = accepte;
    etat.essais = 0;
    props.setProperty(cleEtat, JSON.stringify(etat));

    const session = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').toLowerCase();
    // CacheService autorise au maximum six heures. Une éviction impose une nouvelle vérification.
    cache.put('COACH_MFA_SESSION_' + hash_(session), empreinte + ':' + version, 6 * 60 * 60);
    return {ok:true, sessionCoach:session};
  } finally {
    verrou.releaseLock();
  }
}

function coachMfaBase32_(secret) {
  if (!/^[A-Z2-7]{32}$/.test(secret)) return null;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const octets = [];
  let tampon = 0, bits = 0;
  for (const symbole of secret) {
    tampon = (tampon << 5) | alphabet.indexOf(symbole);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      const octet = (tampon >>> bits) & 255;
      octets.push(octet > 127 ? octet - 256 : octet);
    }
  }
  return octets;
}

// HOTP avec un compteur de temps de trente secondes, RFC 6238.
function coachMfaCode_(cle, compteur) {
  const message = new Array(8);
  for (let i = 7; i >= 0; i--) {
    const octet = compteur % 256;
    message[i] = octet > 127 ? octet - 256 : octet;
    compteur = Math.floor(compteur / 256);
  }
  const hmac = Utilities.computeHmacSignature(Utilities.MacAlgorithm.HMAC_SHA_1, message, cle);
  const i = hmac[hmac.length - 1] & 15;
  const nombre = ((hmac[i] & 127) * 16777216) + ((hmac[i + 1] & 255) * 65536) +
    ((hmac[i + 2] & 255) * 256) + (hmac[i + 3] & 255);
  return String(nombre % 1000000).padStart(6, '0');
}
