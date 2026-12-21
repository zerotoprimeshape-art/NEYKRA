const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../recettes.js'),'utf8');
const make=(n,qty)=>({n,titreCatalogue:n,t:'dj',po:1,edit:true,k:420,p:30,g:45,l:12,f:6,tt:18,tp:10,tc:8,ing:[{al:'Riz cuit (test)',q:qty},{al:'Poulet (test)',q:100}],et:['Préparer.','Servir.']});
const copy=x=>JSON.parse(JSON.stringify(x));
class Element{
 constructor(){this.nodes=new Map;this.dataset={};this.value='';this.textContent='';this.scrollTop=0;this.isConnected=true;this.classList={add(){},remove(){}}}
 set innerHTML(h){this.html=h;this.nodes.clear();for(const tag of h.match(/<[^/!][^>]*>/g)||[]){const id=tag.match(/\bid="([^"]+)"/);const d=tag.match(/\bdata-q="([^"]+)"/);if(id||d){let e=new Element;e.value=tag.match(/\bvalue="([^"]*)"/)?.[1]||'';e.disabled=/\bdisabled\b/.test(tag);if(d)e.dataset.q=d[1];this.nodes.set(id?'#'+id[1]:'[data-q='+d[1]+']',e)}}}
 get innerHTML(){return this.html||''}
 querySelector(s){if(this.nodes.has(s))return this.nodes.get(s);if(['img','p','[data-balance-valider]','[data-balance-effacer]'].includes(s)){const e=new Element;this.nodes.set(s,e);return e}return null}
 querySelectorAll(s){return s==='[data-q]'?[...this.nodes].filter(([k])=>k.startsWith('[data-q=')).map(([,v])=>v):[]}
 addEventListener(){} checkValidity(){return true} removeAttribute(){} setAttribute(){}
}
let e=new Element,ready=true,reads=0,writes=0,fail=false,resolveWrite,delay=1500,now=0;
let state=[make('Gratin fictif A',150),make('Crêpe fictive A',50)];
const api=async b=>{if(b.a==='recettes_liste')return {fiches:copy(state),libres:[1]};if(b.a==='recette_fiche'){reads++;now+=delay;if(fail)throw {err:'TEST'};return copy(state.find(f=>f.n===b.n))}if(b.a==='recette_qte'){writes++;await new Promise(r=>resolveWrite=r);let f=state.find(f=>f.n===b.n);f.ing.forEach((v,i)=>v.q=b.q[i]);return copy(f)}throw Error('API inattendue '+b.a)};
const context={window:{NK_ACCESS_READY:()=>ready,NK_RECETTES_VISUELS:{resolve:()=>'/fictif.webp'}},document:{getElementById:()=>e,createElement:()=>new Element,head:{appendChild(){}}},navigator:{onLine:true},localStorage:{getItem:()=>null,setItem(){}},setTimeout,clearTimeout,Date:{now:()=>now},Map,Promise};
vm.createContext(context);
// Export interne uniquement dans le banc de test : aucune modification du fichier de production.
vm.runInContext(source.replace(/\}\)\(\);\s*$/,'window.qa={S,ouvrirFiche,videFiches,accesFiche};})();'),context);
const Q=context.window.qa,o={scope:'A',actif:()=>true,api,toast:()=>{}};
const tick=()=>new Promise(r=>setImmediate(r));
const open=n=>{Q.ouvrirFiche(n);};
(async()=>{
Q.S.o=o;Q.S.liste={fiches:copy(state)};
open(state[0].n);assert.match(e.innerHTML,/Gratin fictif A/);assert.match(e.innerHTML,/fictif.webp/);assert.match(e.innerHTML,/18 min/);assert.match(e.innerHTML,/aria-busy="true"/);assert(!e.querySelector('#rc-cuisine'));await tick();assert(e.querySelector('#rc-cuisine'));assert.equal(reads,1);
open(state[0].n);await tick();assert(e.querySelector('#rc-cuisine'));assert.equal(reads,1);console.log('PASS aperçu non éditable, fiche complète, réouverture sans API');
let first=e.querySelectorAll('[data-q]')[0];first.value='175';first.oninput();e.querySelector('#rc-qs').onclick();assert.equal(writes,1);assert(e.querySelector('#rc-ret').disabled);e.querySelector('#rc-ret').onclick();assert(e.querySelector('#rc-cuisine'));resolveWrite();await tick();assert.equal(e.querySelectorAll('[data-q]')[0].value,'175');assert(!e.querySelector('#rc-ret').disabled);open(state[0].n);await tick();assert.equal(e.querySelectorAll('[data-q]')[0].value,'175');assert.equal(reads,1);console.log('PASS enregistrement, retour bloqué durant écriture, réouverture avec quantité confirmée');
fail=true;open(state[1].n);await tick();assert(e.querySelector('#rc-reessai'));assert(!e.querySelector('#rc-cuisine'));fail=false;e.querySelector('#rc-reessai').onclick();await tick();assert.equal(e.querySelectorAll('[data-q]')[0].value,'50');console.log('PASS erreur et nouvel essai');
ready=false;open(state[0].n);await tick();assert(e.querySelector('#rc-reessai'));assert(!e.querySelector('#rc-cuisine'));ready=true;Q.videFiches();state=[make('Gratin fictif B',240)];Q.S.o={...o,scope:'B'};Q.S.liste={fiches:copy(state)};open(state[0].n);await tick();assert.equal(e.querySelectorAll('[data-q]')[0].value,'240');console.log('PASS refus d’accès et isolation compte');
assert(source.includes('.rc-fiche-hero>.rc-ph{width:clamp(88px,27vw,140px)'));console.log('PASS contrainte de largeur de la vignette (contrôle CSS statique)');
})().catch(err=>{console.error(err);process.exitCode=1});
