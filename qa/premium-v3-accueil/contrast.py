"""Measure minimum WCAG relative luminance ratio over full text bounding boxes against sampled backdrop."""
from PIL import Image
from pathlib import Path
import json,re,math,os
root=Path(os.environ.get('QA_OUT','lot07-evidence'))
regions=json.loads((root/'contrast-regions.json').read_text())
def L(rgb):
    s=[v/255 for v in rgb[:3]]
    return sum(c*k for c,k in zip([v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in s],[.2126,.7152,.0722]))
results=[]
for item in regions:
    im=Image.open(root/item['file']).convert('RGB')
    for b in item['bounds']:
        rgb=list(map(int,re.findall(r'\d+', b['color'])))
        samples=im.crop(tuple(b['rect'])).getdata()
        fg=L(rgb)
        ratio=min((max(fg,L(p))+.05)/(min(fg,L(p))+.05) for p in samples)
        results.append(dict(width=item['width'],variant=item['variant'],selector=b['sel'],minimum=round(ratio,2),pass_=ratio>=4.5))
        print(f"{'PASS' if ratio>=4.5 else 'FAIL'} {item['variant']} {item['width']} {b['sel']} {ratio:.2f}:1")
(root/'contrast-results.json').write_text(json.dumps(results,indent=2))
assert all(x['pass_'] for x in results)
print(f"{len(results)}/{len(results)} régions >= 4.5:1; minimum {min(x['minimum'] for x in results):.2f}:1")
