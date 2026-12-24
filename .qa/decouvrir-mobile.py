import json, pathlib, os, re, threading, functools, time, sys
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import tempfile, shutil
work=pathlib.Path(tempfile.mkdtemp(prefix='neykra-decouvrir-'))
root=work/'candidate';root.mkdir()
for name in ('decouvrir.json','decouvrir.js','visuels-savoir.js','style.css'):
 shutil.copy2(name,root/name)
if pathlib.Path('images/accueil-cosmos-etoiles.webp').exists():
 (root/'images').mkdir();shutil.copy2('images/accueil-cosmos-etoiles.webp',root/'images')
(root/'recette.html').write_text('<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><link rel="stylesheet" href="style.css"></head><body><main><button type="button" data-decouvrir="">Ouvrir Connaissances</button><button type="button" id="focus-anchor">Ancre</button></main>\n<script>window.SANDBOX={etat:{},calls:[],lus:[],success:0};window.nkApi=async function(q){SANDBOX.calls.push(q);if(q.a===\'kn_public\')return {d:SANDBOX.etat};throw Error(\'action inattendue\')};window.NK_ACCESS_READY=()=>true;window.NK_KN={charger:()=>Promise.resolve([]),lu:()=>false,marquer:x=>SANDBOX.lus.push(x),quiz:()=>\'<div>Quiz fictif</div>\',brancher:()=>{},image:()=>\'\',achat:()=>\'\'};window.NK_SUCCES={savoirLu:()=>SANDBOX.success++};</script>\n<script src="visuels-savoir.js?v=decscience1"></script><script src="decouvrir.js?v=decscience1"></script></body></html>\n',encoding='utf-8')
engine=sys.argv[1]
assert engine in ('chromium','webkit')
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
http=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root))); threading.Thread(target=http.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{http.server_port}/recette.html'
a=json.loads((root/'decouvrir.json').read_text());assert len(a)==22 and len(set(x['id'] for x in a))==22
for y in a:
 assert len(y['p'])==7 and all(re.match(r'[^\n]+\n.+',p) for p in y['p']);assert all(re.search(r'https://\S+$',s) for s in y['s']);assert all('à vérifier' not in s for s in y['s'])
assert sum(x.get('v')==1 for x in a)==12 and sum(x.get('nv')==1 for x in a)==10
report={'cases':[], 'errors':[], 'overheight':[],'unsafe_links':[],'reference_total':sum(len(x['s']) for x in a),'mobile_viewports':[]}
with sync_playwright() as pw:
 browser=getattr(pw,engine).launch(headless=True)
 for w,h in [(390,664),(320,568)]:
  ctx=browser.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=True,has_touch=True,reduced_motion='reduce',service_workers='block');page=ctx.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(url.split('/recette.html')[0]) else route.abort());page.goto(url,wait_until='load');page.wait_for_function('!!window.NK_DECOUVRIR && typeof window.NK_VISUELS === "function"',timeout=10000); assert not errs,errs;
  for x in a:
   # Use the actual renderer for every card, including those pending coach review; preview must not mark them read.
   page.evaluate('(x)=>{document.querySelector("#focus-anchor").focus(); NK_DECOUVRIR.montrer([x],{apercu:true})}',x)
   sections=page.locator('dialog.dc[open] .dc-p[data-s="0"]');assert sections.count()==8,(w,h,x['id'],sections.count())
   assert page.locator('.dc-avec svg').count()==1,(x['id'],'no illustration')
   for i in range(8):
    s=sections.nth(i);s.evaluate('el=>el.scrollIntoView({block:"start",behavior:"instant"})');
    if i: assert s.locator('h3').inner_text().strip()==x['p'][i-1].split('\n',1)[0].strip().replace(' :','\u00a0:') or s.locator('h3').inner_text().replace('\u00a0',' ').strip()==x['p'][i-1].split('\n',1)[0].strip()
    m=s.evaluate('''el=>{const r=el.getBoundingClientRect(), c=el.querySelector('.dc-in'), cr=c.getBoundingClientRect(), fil=el.closest('.dc-fil'), f=fil.getBoundingClientRect(), b=el.querySelector('.dc-src-btn');return {h:r.height,v:f.height,contentHeight:cr.height,contentTop:cr.top-r.top,contentBottom:r.bottom-cr.bottom,over:Math.max(c.scrollWidth-c.clientWidth,fil.scrollWidth-fil.clientWidth),button:b&&b.getBoundingClientRect().height,svg:!!el.querySelector('svg')}}''')
    if m['over']>2:report['errors'].append([w,h,x['id'],i,'horizontal overflow',m])
    if m['h']>m['v']+5:report['overheight'].append([w,h,x['id'],i,round(m['h']),round(m['v']),round(m['contentHeight'])])
    if m['button'] and m['button']<43:report['errors'].append([w,h,x['id'],i,'tap area',m])
   # Last and cover sources controls. Verify all refs, secure links, title, scrollability and return focus.
   for i in (0,7):
    b=sections.nth(i).locator('[data-dc-sources]');assert b.count()==1;(b.evaluate('el=>el.scrollIntoView({block:"center",behavior:"instant"})'));b.click(timeout=5000)
    dialog=page.locator('dialog.dc-sources[open]');assert dialog.count()==1,(x['id'],w,h,'source modal')
    assert dialog.locator('li').count()==len(x['s']); links=dialog.locator('li a');assert links.count()==len(x['s']);
    expected=[s.rsplit(' ',1)[1] for s in x['s']]; got=links.evaluate_all('(ls)=>ls.map(a=>[a.getAttribute("href"),a.target,a.rel])')
    for link,expected_url in zip(got,expected):
     assert link[0]==expected_url or link[0]==page.evaluate('(u)=>new URL(u).href',expected_url),(link,expected_url)
     assert link[1]=='_blank' and 'noopener' in link[2] and 'noreferrer' in link[2]
    for j,item in enumerate(x['s']): assert dialog.locator('li p').nth(j).inner_text()==item.rsplit(' ',1)[0]
    m=dialog.evaluate('''el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,vw:innerWidth,vh:innerHeight,horizontal:el.scrollWidth-el.clientWidth,vertical:el.scrollHeight-el.clientHeight,linkmin:Math.min(...Array.from(el.querySelectorAll('a')).map(a=>a.getBoundingClientRect().height))}}''')
    if m['horizontal']>2 or m['x']<0 or m['y']<-1 or m['x']+m['w']>m['vw']+1 or m['y']+m['h']>m['vh']+1:report['errors'].append([w,h,x['id'],i,'modal bounds',m])
    assert m['linkmin']>=43,(x['id'],m)
    # scroll down to last source and verify it becomes visible without closing or scrolling parent.
    links.last.evaluate('el=>el.scrollIntoView({block:"center",behavior:"instant"})');assert links.last.is_visible(); assert links.last.evaluate('el=>{const r=el.getBoundingClientRect(),d=el.closest(\"dialog\").getBoundingClientRect();return r.top>=d.top && r.bottom<=d.bottom+1}'),(x['id'],w,h,'source not fully visible');
    if w==390 and x['id'] in ('K503','K528','K530') and i==0: page.screenshot(path=str(root.parent/f'{x["id"]}-sources.png'))
    if i==0: dialog.locator('button').click()
    else: page.keyboard.press('Escape')
    page.wait_for_function('!document.querySelector("dialog.dc-sources")')
    assert page.locator('dialog.dc[open]').count()==1
    page.wait_for_function('(el)=>document.activeElement===el',arg=b.element_handle(),timeout=3000)
   if w==390 and x['id']=='K508': sections.nth(1).evaluate('el=>el.scrollIntoView({block:"start",behavior:"instant"})');page.screenshot(path=str(root.parent/'K508-fiche.png'))
   page.locator('[data-dc-fermer]').click();page.wait_for_function('!document.querySelector("dialog.dc")');assert page.evaluate('SANDBOX.lus.length')==0
  assert not errs,errs
  print(f'{engine} {w}x{h}: 22 fiches, 44 panneaux sources, {2*report["reference_total"]} liens contrôlés',flush=True)
  report['mobile_viewports'].append(f'{w}x{h}')
  report['cases'].append({'viewport':f'{w}x{h}','cards':22,'pages':176,'source_panels':44,'references_checked':2*report['reference_total']})
  # actual loader, only allowed synthetic API state and real JSON; exercise visibility, override, network cache and quiz no-source handling.
  page.evaluate('SANDBOX.etat={}');page.locator('[data-decouvrir]').click();page.wait_for_selector('dialog.dc[open] .dc-p[data-s]'); assert page.evaluate('JSON.parse(localStorage.getItem("nk_dc_cache")).length')==12; page.locator('[data-dc-fermer]').click();page.wait_for_function('!document.querySelector("dialog.dc")');
  page.evaluate('(ids)=>SANDBOX.etat=Object.fromEntries(ids.map(id=>[id,{st:"g"}]))', [x['id'] for x in a if x.get('nv')]);page.locator('[data-decouvrir]').click();page.wait_for_selector('dialog.dc[open] .dc-p[data-s]');assert page.evaluate('JSON.parse(localStorage.getItem("nk_dc_cache")).length')==22;page.locator('[data-dc-fermer]').click();page.wait_for_function('!document.querySelector("dialog.dc")');
  page.evaluate('SANDBOX.etat={K501:{st:"s"},K521:{st:"g"}}');page.locator('[data-decouvrir]').click();page.wait_for_selector('dialog.dc[open] .dc-p[data-s]');assert page.evaluate('JSON.parse(localStorage.getItem("nk_dc_cache")).map(x=>x.id).includes("K521") && !JSON.parse(localStorage.getItem("nk_dc_cache")).map(x=>x.id).includes("K501")');page.locator('[data-dc-fermer]').click();
  page.wait_for_function('!document.querySelector("dialog.dc")');assert all(q['a']=='kn_public' for q in page.evaluate('SANDBOX.calls'))
  # malicious/syntactically invalid references remain inert, valid HTTPS links have no markup injection
  x=dict(a[0],s=['<img src=x onerror=alert(1)> javascript:alert(1)','Texte https://example.com/a?x=1&y=2','Texte https://user:pass@example.com/']);page.evaluate('(x)=>NK_DECOUVRIR.montrer([x],{apercu:true})',x);page.locator('dialog.dc[open] .dc-une [data-dc-sources]').click();d=page.locator('dialog.dc-sources[open]');assert d.locator('a').count()==1 and d.locator('img').count()==0;page.locator('.dc-src-close').click();page.wait_for_function('!document.querySelector("dialog.dc-sources")');page.locator('dialog.dc[open] [data-dc-fermer]').click();page.wait_for_function('!document.querySelector("dialog.dc")');ctx.close()
 browser.close()
http.shutdown();(root.parent/'test-results.json').write_text(json.dumps(report,indent=2,ensure_ascii=False));print(json.dumps(report,indent=2,ensure_ascii=False));assert not report['errors']
