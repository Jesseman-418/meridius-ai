from pathlib import Path
import json,hashlib,re,shutil
r=Path(__file__).parent
media=r/'media' if (r/'media').is_dir() else Path('../dist/assets')
def meta(p):
 b=p.read_bytes()
 return dict(sha=hashlib.sha1(b).hexdigest(),size=len(b))
def text(p,base):
 return dict(file='dist/'+str(p.relative_to(base)),data=p.read_text(),encoding='utf-8')
manifest=json.loads((r/'manifest.json').read_text())
font=next(Path('dist/assets').glob('dm-*.woff2'))
shutil.copy(font,r/'dm.woff2')
for key,site in manifest.items():
 src=r/'out'/key
 files=[text(p,src) for p in src.rglob('*') if p.is_file()]
 files.extend([dict(file='dist/assets/'+name,**meta(media/name)) for name in (r/(key+'.assets')).read_text().split()])
 files.extend([dict(file='dist/assets/dm.woff2',**meta(font)),dict(file='dist/assets/dm-license.txt',**meta(Path('public/licenses/dm-sans.txt')))])
 files.append(dict(file='vercel.json',data=json.dumps(dict(framework=None,outputDirectory='dist',cleanUrls=True,trailingSlash=True)),encoding='utf-8'))
 files.append(dict(file='dist/404.html',data='<!doctype html><meta name="viewport" content="width=device-width"><title>Page unavailable</title><link rel="stylesheet" href="/design.css"><main class="wrap"><h1>Page unavailable</h1><br><a class="btn" href="/">Back to home</a></main>',encoding='utf-8'))
 (r/(key+'.json')).write_text(json.dumps(files))
 # Keep the site's earlier /samples/ paths available at the agency URL.
 prefix='/samples/'+site['slug']+'/'
 dst=Path('dist'+prefix)
 for f in src.rglob('*'):
  if not f.is_file():continue
  rel=f.relative_to(src)
  to=dst/rel
  to.parent.mkdir(parents=True,exist_ok=True)
  s=f.read_text().replace('/assets/dm.woff2','/'+str(font.relative_to('dist')))
  s=re.sub('((?:href|src)=")/(?!assets/)',lambda m:m[1]+prefix,s)
  to.write_text(s)
