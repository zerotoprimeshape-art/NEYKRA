# Mobile activity lab. Local fixtures only, no remote server calls.
import os, threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
html="""<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="style.css"><body><div id="vue" data-tab="tracking"><select data-c="AA"></select></div>
<script>const token=location.search.slice(1);localStorage.setItem('nk_token',JSON.stringify(token))</script>
<script src="compte-prive.js"></script><script src="synchronisation.js"></script>
<script src="tracking-activite-v3.js"></script><script src="selecteur.js"></script><script src="roadmap.js"></script>
<script>
const journal=[],sport=NK_TRACKING_ESTIMATION;
const champs=[{c:'P',y:'num'},{c:'I',y:'num'},...sport.fields.flatMap(([k,c,m])=>[{c,y:'list',o:sport.catalog[k].map(a=>a[0])},{c:m,y:'num'}])];
const suivi={ok:true,sem:2,direct:1,jours:[{nom:new Date().toLocaleDateString('fr-FR',{weekday:'long',timeZone:'Europe/Paris'})}],champs,validations:[false],v:[[2100,75,'','','','','','','','']]};
const sel=document.querySelector('select');sel.add(new Option('—',''));champs.find(c=>c.c==='AA').o.forEach(n=>sel.add(new Option(n,n)));
async function api(q){
 if(q.a==='tracking')return structuredClone(suivi);
 if(q.a!=='tracking_ecrire'||q.c!=='SPORTS_LOT'||q.sem!==2||q.j!==0)throw Error('unexpected');
 const next=suivi.v[0].slice();
 for(const x of q.items){
  const i=champs.findIndex(f=>f.o?.includes(x.nom));
  if(i<0||next[i]||next[i+1])throw Error('overwrite');
  next[i]=x.nom;next[i+1]=x.min;
 }
 if(!localStorage.getItem('nk_sport_lot:'+token+':2:'+q.date))throw Error('not persisted');
 journal.push(q.items.length);suivi.v[0]=next;
 if(window.perdre){window.perdre=false;throw Error('network')}
 return {ok:true,lot:1};
}
async function cloud(data){
 window.NK_RGPD={suiviAutorise:()=>true};
 const key=btoa('0'.repeat(32));
 await NK_PRIVATE.start(token,async q=>{
  if(q.op==='read')return {ok:true,rev:'1',key,data};
  if(q.op==='save'){window.saved=(window.saved||0)+1;data=q.data;return {ok:true}}
 },()=>true,()=>{},()=>2);
 return data;
}
const ouvrir=()=>window.lab({total:9000,base:4000,kcal:150},75,2,String,null,177,token,api);
ouvrir();
</script>"""
class H(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  p=self.path.split('?')[0][1:]
  if p not in ['','style.css','compte-prive.js','synchronisation.js','selecteur.js','tracking-activite-v3.js','roadmap.js','images/activites.webp']:self.send_error(404);return
  data=Path(p).read_bytes() if p else html.encode()
  if p=='roadmap.js':data=data.replace(b'function ouvrirActivite(',b'window.lab=(...args)=>{R.scope=args[6];ouvrirActivite(...args)};function ouvrirActivite(')
  self.send_response(200);self.send_header('Content-type','text/css' if p.endswith('css') else 'text/javascript' if p.endswith('js') else 'image/webp' if p.endswith('webp') else 'text/html');self.end_headers();self.wfile.write(data)
srv=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 br=pw.chromium.launch(**({'executable_path':os.environ['CHROME_BIN']} if 'CHROME_BIN' in os.environ else {}))
 for w in [390,320]:
  ctx=br.new_context(viewport={'width':w,'height':844 if w==390 else 640},is_mobile=True,has_touch=True)
  p=ctx.new_page();p.set_default_timeout(3000);errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  url='http://127.0.0.1:%s/?'%srv.server_port
  p.goto(url+'fiction-alpha')
  def tap(s):p.locator(s).first.tap()
  def search(q):p.fill('[data-act-search]',q)
  def choose(q):search(q);tap('.rm-act-option')
  assert '23 %' in p.inner_text('.ac-card')
  if os.getenv('SHOTS'):p.screenshot(path='/tmp/act'+str(w)+'.png')
  tap('.ac-top > button:last-of-type')
  p.fill('.ac-sub input','natation');tap('[aria-label="Natation · J’adore"]')
  p.fill('.ac-sub input','rameur');tap('[aria-label="Rameur · Je n’aime pas"]')
  tap('.ac-sub > button')
  tap('.ac-top .ac-main')
  assert 'Natation' in p.inner_text('.ac-alt:first-of-type') and 'Rameur' not in p.inner_text('.ac-suggest')
  assert p.locator('.ac-alt').count()==4
  for m in [10,15,20,30,45]:
   tap(f'.ac-time button:text-is("{m} min")')
   assert p.locator('.ac-alt').count()==4
   if m==10:assert 'reste ' in p.inner_text('.ac-suggest')
   if m==45:assert 'Objectif atteignable' in p.inner_text('.ac-suggest')
   assert all(int(x.split()[0])<=m for x in p.locator('.ac-alt b').all_text_contents())
   assert p.locator('.ac-suggest').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
  tap('.ac-time button:text-is("Libre")')
  tap('.ac-alt');assert p.input_value('[data-min]')
  assert not p.evaluate('journal.length')
  search('velo');tap('.ac-star');tap('.ac-zoom')
  assert p.locator('.ac-sub > .rm-act-photo').is_visible()
  tap('.ac-sub .rm-act-close')
  search('');assert p.locator('[data-star][aria-pressed=true]').count()>0
  tap('button:text-is("Sans matériel")');search('velo');assert not p.locator('.rm-act-option').count()
  tap('button:text-is("Sans matériel")');choose('rameur');p.fill('[data-min]','10');tap('button:has-text("Cumuler")')
  choose('course 8');p.fill('[data-min]','15');assert p.locator('.ac-cart button').count()==1
  assert p.evaluate('journal.length')==0
  tap('[data-mode=fait]');assert not p.locator('.ac-cart button').count()
  choose('escaliers');p.fill('[data-min]','10');tap('button:has-text("Cumuler")')
  choose('rameur');p.fill('[data-min]','15')
  tap('button:has-text("Enregistrer dans")');assert not p.evaluate('journal.length')
  tap('button:has-text("Confirmer les activités")');p.locator('.ac-sub').wait_for(state='detached')
  p.wait_for_function('journal.length===1')
  assert p.evaluate('journal.join()')=='2'
  assert p.evaluate('suivi.v[0][0]')==2100
  choose('yoga');p.fill('[data-min]','30')
  assert p.locator('button:has-text("Enregistrer dans")').is_disabled()
  assert 'déjà saisie' in p.inner_text('dialog')
  assert p.evaluate('journal.length')==1
  tap('dialog > header .rm-act-close')
  p.evaluate("NK_SELECTEUR_OUVRIR(sel)")
  p.fill('.ac-sub input','padel');tap('.ac-sub .rm-act-option')
  assert 'Padel' in p.input_value('select')
  assert p.evaluate("JSON.parse(localStorage.getItem('nk_sports_v1:'+token)).recent.length")<=5
  p.evaluate("suivi.validations[0]=true;ouvrir()")
  tap('[data-mode=fait]');choose('velo appartement');p.fill('[data-min]','20')
  assert p.locator('button:has-text("Enregistrer dans")').is_disabled()
  assert 'déjà validé' in p.inner_text('dialog') and p.evaluate('journal.length')==1
  p.evaluate("suivi.validations[0]=false;suivi.v[0][8]=suivi.v[0][9]='';ouvrir()")
  tap('[data-mode=fait]');choose('yoga');p.fill('[data-min]','20');tap('button:has-text("Cumuler")')
  choose('tennis')
  assert 'même emplacement' in p.inner_text('dialog') and p.locator('button:has-text("Si tu l’as pratiquée")').count()==1
  assert p.locator('button:has-text("Cumuler")').is_disabled()
  p.fill('[data-min]','10')
  assert p.locator('button:has-text("Enregistrer dans")').is_disabled()
  assert p.evaluate('journal.length')==1
  # A committed batch with no network reply must not be sent twice.
  p.evaluate("window.perdre=true;ouvrir()")
  tap('[data-mode=fait]');choose('velo appartement');p.fill('[data-min]','20')
  def confirm():
   tap('button:has-text("Enregistrer dans")');tap('button:has-text("Confirmer les activités")');p.locator('.ac-sub').wait_for(state='detached')
  confirm()
  assert 'non confirmé' in p.inner_text('dialog') and p.evaluate('journal.length')==2
  tap('dialog > header .rm-act-close');p.evaluate('ouvrir()');tap('button:has-text("Reprendre")')
  confirm()
  assert 'vérifiées' in p.inner_text('dialog') and p.evaluate('journal.length')==2
  assert p.evaluate("Object.keys(localStorage).find(k=>k.startsWith('nk_sport_lot:'+token+':2:'))") is None
  assert p.evaluate("""()=>{const r=NK_REPERE_ACTIVITE_JOUR({ok:true,semaines:[{s:2,st:'EN COURS',mesures:{pas:[0,70000],energie:[0,2100]}}]},2);
  return r.parPas===0.03&&sport.estimate(suivi,0,r).pas===63&&NK_ROADMAP_ACTIVITE.calcul({total:10000,base:0,...r},75,0,1,0,177).kcal===300}""")
  p.evaluate('''()=>{for(const n of [1,7,8]){
   let date=new Date(Date.now()-86400000*n).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'});
   localStorage.setItem('nk_sport_lot:'+token+':'+(n===1?'2':'1:'+date),JSON.stringify({date,items:[{nom:sport.catalog.escaliers[0][0],min:10}]}))
  }ouvrir()}''')
  assert p.locator('button:has-text("Copier le détail")').count()==2
  assert not p.locator('button:text-is("Reprendre")').count()
  assert p.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('nk_sport_lot:'+token+':')).length")==2
  assert p.evaluate('journal.length')==2
  # Un autre compte sur le même navigateur ne doit pas voir les transferts.
  assert not p.locator('button:text-is("Reprendre")').count()
  blob=p.evaluate("cloud('')")
  assert blob and 'rameur' not in blob.lower()
  p.evaluate("""()=>{for(const t of ['a','b','c']){localStorage.setItem('nk_theme_v3:'+token,t);window.dispatchEvent(new Event('change'))}}""")
  p.wait_for_function('window.saved===2',timeout=5500)
  assert p.evaluate("localStorage.getItem('nk_theme_v3:'+token)")=='c'
  other=br.new_context(viewport={'width':360,'height':750},is_mobile=True,has_touch=True)
  second=other.new_page();second.goto(url+'fiction-alpha')
  second.evaluate("data=>cloud(data)",blob)
  assert second.evaluate("JSON.parse(localStorage.getItem('nk_sports_v1:'+token)).avis[7]") == 2
  other.close()
  p.reload();tap('[data-act]');assert 'Favoris' in p.inner_text('[data-act-list]')
  p.goto(url+'fiction-beta');tap('[data-act]');assert 'Favoris' not in p.inner_text('[data-act-list]')
  assert not p.locator('.ac-draft:not([hidden])').count()
  p.clock.set_fixed_time("2026-12-28T22:59:50Z")
  p.goto(url+'fiction-minuit')
  tap('[data-mode=fait]');choose('escaliers');p.fill('[data-min]','10')
  ctx.set_offline(True)
  confirm()
  assert p.evaluate("localStorage.getItem('nk_sport_lot:'+token+':2:28/12/2026')") and not p.evaluate('journal.length')
  p.clock.set_fixed_time("2026-12-28T23:00:10Z")
  p.evaluate("ouvrir()")
  assert p.locator('button:has-text("Copier le détail")').count()==1
  assert '28/12/2026' in p.inner_text('.ac-draft:not([hidden])')
  assert not p.locator('button:text-is("Reprendre")').count()
  assert not p.evaluate('journal.length')
  ctx.set_offline(False)
  assert not errors,errors
  print('OK',w);ctx.close()
