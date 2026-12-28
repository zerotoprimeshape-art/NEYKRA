# Run from repository root with Python, playwright and Chromium.
# Static shell fixture: only the calculator, styles and worker use real assets.
from playwright.sync_api import sync_playwright
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import re,threading,os
from pathlib import Path
src=Path('index.html').read_text()
def asset(name):return re.search(name+r'\?v=[^"]+',src)[0]
page='<meta name="viewport" content="width=device-width, initial-scale=1">'+re.search('<meta name="neykra-build"[^>]+>',src)[0]+'<link rel="stylesheet" href="'+asset('style.css')+'"><body><script src="'+asset('roadmap.js')+'"></script><script>window.showCalc({base:4000,total:9000,kcal:150},75,2,String,null,177)</script>'
class H(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  p=self.path.split('?')[0].lstrip('/')
  data,typ=b'','text/plain'
  if p in ['','index.html']: data,typ=page.encode(),'text/html; charset=utf-8'
  if p in ['sw.js','roadmap.js','style.css','images/activites.webp']:
   data=Path(p).read_bytes().replace(b'function ouvrirActivite(',b'window.showCalc=ouvrirActivite; function ouvrirActivite(')
   typ='text/javascript; charset=utf-8' if p.endswith('js') else 'text/css' if p.endswith('css') else 'image/webp'
  self.send_response(200);self.send_header('Content-type',typ);self.end_headers();self.wfile.write(data)
srv=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 br=pw.chromium.launch(**({'executable_path':os.environ['CHROME_BIN']} if 'CHROME_BIN' in os.environ else {}))
 for width in [390,320]:
  ctx=br.new_context(viewport={'width':width,'height':844 if width==390 else 640},is_mobile=True,has_touch=True)
  p=ctx.new_page();p.set_default_timeout(4500);p.on('pageerror',lambda e: print(e))
  p.goto('http://127.0.0.1:%s/'%srv.server_port)
  p.evaluate("async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready}")
  p.wait_for_function('!!navigator.serviceWorker.controller')
  ctx.set_offline(True);p.reload()
  assert p.evaluate("async()=>{let r=await fetch('images/activites.webp?v=1');return (await r.blob()).size>50000}")
  s=p.locator('[data-act-search]');s.tap()
  assert p.locator('.ac-row:has(.rm-act-group) .rm-act-photo').count()==16
  s.fill('basket');p.tap('[data-act]');assert p.locator('.rm-act-group').count()==16
  s.fill('a');s.fill('zzzz');assert p.locator('.rm-act-option').count()==0
  s.fill('velo elliptique');assert p.locator('.ac-row:has(.rm-act-option) .rm-act-photo').count()==3
  p.locator('.rm-act-option').first.tap();assert 'Durée' in p.inner_text('.rm-act-result')
  p.tap('[data-mode=fait]');p.fill('[data-steps]','2000');p.fill('[data-min]','20')
  s.fill('ping pong');s.press('Enter');p.fill('[data-min]','20');assert 'Tennis de table' in p.inner_text('#rm-act-choice')
  assert 'Dépense' in p.inner_text('.rm-act-result')
  p.tap('[data-act]');count=0
  for i in range(16):
   p.locator('.rm-act-group').nth(i).tap()
   count+=p.locator('.ac-row:has(.rm-act-option) .rm-act-photo').count()
   assert p.locator('.ac-row:has(.rm-act-option):not(:has(.rm-act-photo))').count()==0
   p.locator('.rm-act-back').first.tap()
  assert count==129
  assert p.evaluate('new Set(Array.from(document.querySelectorAll(".rm-act-group"),b=>b.textContent)).size')==16
  s.fill('tapis 4,5');assert p.locator('.rm-act-option').count()>0
  p.locator('.rm-act-back').first.tap();assert p.locator('[data-vitesse]').is_visible()
  assert p.evaluate('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth')
  print(width,'OK',count);ctx.close()
