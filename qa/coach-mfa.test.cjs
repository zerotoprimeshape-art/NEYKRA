'use strict';

const assert = require('node:assert/strict');
const { createHash, createHmac } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../apps-script/CoachMfa.gs'), 'utf8');
const sha = value => createHash('sha256').update(value).digest('hex');
const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

let now = 59000;
let uuids = 0;
const actors = { coach: { coach: true }, autre: { coach: true }, client: { id: 'CLIENT-A' } };
const props = new Map();
const records = new Map();
const runtime = vm.createContext({
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.get(k) || null, setProperty: (k, v) => props.set(k, v) }) },
  CacheService: { getScriptCache: () => ({
    get: k => records.get(k)?.expire > now ? records.get(k).value : null,
    put: (k, value, ttl) => records.set(k, { value, expire: now + ttl * 1000 }),
    remove: k => records.delete(k)
  }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Utilities: {
    MacAlgorithm: { HMAC_SHA_1: 'sha1' },
    getUuid: () => (++uuids).toString(16).padStart(32, '0'),
    computeHmacSignature: (algorithm, bytes, key) => Array.from(createHmac(algorithm, Buffer.from(key)).update(Buffer.from(bytes)).digest())
  },
  Date: { now: () => now },
  hash_: sha,
  client_: key => actors[key] || null
});
vm.runInContext(source, runtime);
const verifier = (k, a, extra = {}) => runtime.coachMfaPost_(actors[k], { k, a, ...extra });
const lire = 'coach_liste';
const authentifier = 'coach_mfa_verifier';
const erreur = (k, a, extra) => verifier(k, a, extra)?.err;
const facteur = 'COACH_MFA_FACTOR_' + sha('coach');
const cle = runtime.coachMfaBase32_(secret);

for (const [seconds, code] of [
  [59, '287082'], [1111111109, '081804'], [1111111111, '050471'],
  [1234567890, '005924'], [2000000000, '279037'], [20000000000, '353130']
]) {
  assert.equal(runtime.coachMfaCode_(cle, Math.floor(seconds / 30)), code);
}

assert.equal(verifier('client', 'etat'), null);
assert.equal(verifier('coach', lire), null);
assert.equal(erreur('coach', authentifier), 'COACH_MFA_NON_CONFIGUREE');

props.set(facteur, secret);
assert.equal(erreur('coach', lire), 'COACH_MFA_REQUISE');
assert.equal(erreur('coach', authentifier, { codeMfa: 'abcdef' }), 'COACH_MFA_CODE');
const login = verifier('coach', authentifier, { codeMfa: '287082' });
assert.equal(login.ok, true);
assert.match(login.sessionCoach, /^[a-f0-9]{64}$/);
assert.equal(verifier('coach', lire, login), null);
assert.equal(erreur('coach', authentifier, { codeMfa: '287082' }), 'COACH_MFA_CODE');

const otherFactor = 'COACH_MFA_FACTOR_' + sha('autre');
props.set(otherFactor, secret);
assert.equal(erreur('autre', lire, login), 'COACH_MFA_REQUISE');
assert.equal(verifier('autre', 'coach_mfa_sortir', login).ok, true);
assert.equal(verifier('coach', lire, login), null);
assert.equal(verifier('coach', 'coach_mfa_sortir', login).ok, true);
assert.equal(erreur('coach', lire, login), 'COACH_MFA_REQUISE');

for (let i=0; i<10; i++) verifier('coach', authentifier, { codeMfa: '000000' });
assert.equal(erreur('coach', authentifier, { codeMfa: '287082' }), 'COACH_MFA_LIMITE');
now += 5 * 60 * 1000;
const suivant = runtime.coachMfaCode_(cle, Math.floor(now / 30000));
const nouvelle = verifier('coach', authentifier, { codeMfa: suivant });
assert.equal(nouvelle.ok, true);
now += 6 * 60 * 60 * 1000;
assert.equal(erreur('coach', lire, nouvelle), 'COACH_MFA_REQUISE');

const apresExpiration = verifier('coach', authentifier, {codeMfa: runtime.coachMfaCode_(cle, Math.floor(now / 30000))});
assert.equal(apresExpiration.ok, true);
props.set(facteur, 'A'.repeat(32));
assert.equal(erreur('coach', lire, apresExpiration), 'COACH_MFA_REQUISE');
props.delete(otherFactor);
props.set('COACH_MFA_OBLIGATOIRE', '1');
assert.equal(erreur('autre', lire), 'COACH_MFA_NON_CONFIGUREE');
assert.equal(verifier('client', 'etat'), null);

console.log('PASS : vecteurs RFC, étape obligatoire, expiration, réutilisation, limitation, révocation, isolation');

// Point d’entrée coach réel avec un navigateur et un serveur simulés.
const coach = fs.readFileSync(path.join(__dirname, '../coach.js'), 'utf8');
const segment = (debut, fin) => coach.slice(coach.indexOf(debut), coach.indexOf(fin));
const ui = vm.createContext({ Promise, setTimeout, clearTimeout });
let interfaceActive;
const stockage = new Map(), persistant = new Map([['coach-test', 'fictif']]), requetes = [];
const interfaceStockage = carte => ({ getItem: k => carte.get(k) ?? null, setItem: (k,v) => carte.set(k,v), removeItem: k => carte.delete(k) });
const creerElement = () => ({ value: '', hidden: false, disabled: false, textContent: '', focus() {} });
const champ = creerElement(), bouton = creerElement();
const elements = {
  '#tabs': { replaceChildren() {} }, '#nk-coach-compte': creerElement(),
  '#coach-mfa': { elements: { namedItem: () => champ }, querySelector: () => bouton },
  '#coach-mfa-etat': creerElement(), '#coach-mfa-retour': creerElement()
};
let response = { ok: false, err: 'COACH_MFA_REQUISE' }, charge = 0;
Object.assign(ui, {
  T:{}, CLE: 'coach-test', TOKEN: 'fictif', accesVerifie: true, verificationCoachAffichee: false,
  vue: { innerHTML: '' }, $: id => elements[id], charger: () => charge++,
  acces() {}, window: { NEKRA_API: 'sandbox' },
  sessionStorage: interfaceStockage(stockage), localStorage: interfaceStockage(persistant),
  fetch: async (url, opts) => { requetes.push(JSON.parse(opts.body)); return { json: async () => response }; }
});
vm.runInContext(
  segment("  var CLE_SESSION_COACH", "  var codeDuLien") +
  segment("  function requeteCoach(body)", "  function taille(") +
  segment("  function fermerCorrectionsPubliees()", "  function visibleSource") +
  segment("  function viderPhotosSession()", "  function acces()") +
  segment("  function demanderSecondFacteur()", "  async function deconnecter(") +
  '\ninterfaceActive = { api, lireJetonCoach };',
  Object.assign(ui,{interfaceActive})
);
interfaceActive = ui.interfaceActive;
(async () => {
  await assert.rejects(interfaceActive.api({a:'coach_liste'}));
  assert.equal(ui.accesVerifie, false);
  assert.match(ui.vue.innerHTML, /autocomplete="one-time-code"/);
  assert.equal(elements['#nk-coach-compte'].hidden, true);

  const attendre = () => new Promise(resolve => setImmediate(resolve));
  champ.value = '000000';
  response = {ok:false, err:'COACH_MFA_CODE'};
  elements['#coach-mfa'].onsubmit({preventDefault() {}});
  await attendre();
  assert.match(elements['#coach-mfa-etat'].textContent, /incorrect/);
  assert.equal(stockage.size, 0);

  // Une lecture commencée avant la validation peut se terminer après.
  const fetchNormal = ui.fetch;
  let terminerLecture;
  ui.fetch = () => new Promise(resolve => { terminerLecture = resolve; });
  const lectureRetardee = assert.rejects(interfaceActive.api({a:'coach_liste'}));
  ui.fetch = fetchNormal;

  champ.value = '287082';
  response = {ok:true, sessionCoach:'a'.repeat(64)};
  elements['#coach-mfa'].onsubmit({preventDefault() {}});
  await attendre();
  assert.equal(charge, 1);
  assert.equal(stockage.get('nk_coach_mfa_token'), 'fictif');
  assert.equal(persistant.has('coach-test'), false);
  assert.equal(interfaceActive.lireJetonCoach(), 'fictif');
  const stockageOnglet = ui.sessionStorage;
  ui.sessionStorage = interfaceStockage(new Map());
  assert.equal(interfaceActive.lireJetonCoach(), '');
  ui.sessionStorage = stockageOnglet;
  assert.equal(stockage.get('nk_coach_mfa_session'), 'a'.repeat(64));
  terminerLecture({json:async()=>({ok:false, err:'COACH_MFA_REQUISE'})});
  await lectureRetardee;
  assert.equal(stockage.get('nk_coach_mfa_session'), 'a'.repeat(64), 'une réponse ancienne ne doit pas effacer la nouvelle session');
  response = {ok:true};
  await interfaceActive.api({a:'coach_liste'});
  assert.equal(requetes.at(-1).sessionCoach, 'a'.repeat(64));
  assert.equal(requetes.at(-1).codeMfa, undefined);

  response = {ok:false, err:'COACH_MFA_REQUISE'};
  await assert.rejects(interfaceActive.api({a:'coach_liste'}));
  assert.equal(stockage.has('nk_coach_mfa_session'), false);
  assert.equal(interfaceActive.lireJetonCoach(), 'fictif');
  assert.match(ui.vue.innerHTML, /Code de ton application/);
  elements['#coach-mfa-retour'].onclick();
  assert.equal(interfaceActive.lireJetonCoach(), '');
  console.log('PASS : le formulaire coach traite l’échec, la validation et la nouvelle vérification');
})().catch(err => { console.error(err); process.exitCode = 1; });
