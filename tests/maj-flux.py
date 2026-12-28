# Chromium, deux fenêtres locales, aucun compte ni réseau externe.
import os,re,threading
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
worker=Path('sw.js').read_text()
build=re.search("var BUILD = '([^']+)'",worker)[1]
version='un'
checks=[]
class Handler(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  p=self.path.split('?')[0]
  if 'nk_verification=' in self.path:checks.append(p)
  typ='text/javascript'
  body=''
  if p in ['/','/index.html']:
   typ='text/html'
   body=f'''<meta name="neykra-build" content="{version}"><body><footer class="signature-client"></footer>
   <script>window.NK_RELEASE_SAFE=()=>window.safe===true;</script><script src="release-v3.js"></script>'''
  if p=='/version.json':
   typ='application/json';body='{"build":"'+version+'"}'
  if p=='/sw.js':
   body=worker.replace(build,version).replace("var V = '","var V = '"+version)
  if p=='/release-v3.js':
   body=Path('release-v3.js').read_text().replace('},12000);','},300);')
  self.send_response(200);self.send_header('Content-type',typ+';charset=utf-8');self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(body.encode())
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%srv.server_port
with sync_playwright() as pw:
 b=pw.chromium.launch(**({'executable_path':os.getenv('CHROME_BIN')} if os.getenv('CHROME_BIN') else {}))
 c=b.new_context()
 a=c.new_page();a.set_default_timeout(12000);a.goto(url)
 a.wait_for_function('!!navigator.serviceWorker.controller')
 other=c.new_page();other.goto(url)
 a.bring_to_front();version='deux'
 a.locator('#nk-release button').click()
 a.wait_for_function('async()=>!!(await navigator.serviceWorker.getRegistration()).waiting')
 a.locator('#nk-release button').click()
 a.locator('text=Reviens à l’accueil').wait_for()
 a.evaluate('window.safe=true')
 a.locator('#nk-release button').click()
 a.locator('text=Mise à jour prête').wait_for()
 assert a.locator('meta').get_attribute('content')=='un'
 other.close();a.bring_to_front()
 a.evaluate("document.dispatchEvent(new Event('input'))")
 a.locator('meta[content=deux]').wait_for(state='attached')
 assert a.evaluate('!!navigator.serviceWorker.controller')
 assert checks and set(checks)=={'/version.json'},checks
 print('OK transition différée, deux fenêtres, puis accueil libre')
 b.close()
srv.shutdown()
