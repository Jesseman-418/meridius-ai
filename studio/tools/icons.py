from pathlib import Path
from fontTools import subset
import re
out=[]
for kind,filename,icons in [
 ('regular','Phosphor','list x arrow-left arrow-right arrow-up arrow-up-right check plus phone-incoming waveform user-sound chat-circle-text map-pin clipboard-text file-text envelope-simple check-circle calendar-blank clock calendar-check browser address-book bell'),
 ('fill','Phosphor-Fill','play')]:
 base=Path('node_modules/@phosphor-icons/web/src')/kind
 css=(base/'style.css').read_text()
 pref='ph-fill' if kind=='fill' else 'ph'
 glyphs=[]
 out.append('@font-face{font-family:"'+filename+'";src:url("/'+filename+'.woff") format("woff");font-display:block}')
 out.append(re.search(r'\.'+pref+r'\s*\{[^}]*\}',css).group())
 for icon in icons.split():
  found=re.search(r'\.'+pref+r'\.ph-'+icon+r':before\s*\{[^}]*\}',css)
  assert found,icon
  out.append(found.group());glyphs.append(re.search(r'\\([a-fA-F0-9]+)',found.group())[1])
 subset.main([str(base/(filename+'.ttf')),'--unicodes='+','.join(glyphs),'--flavor=woff','--output-file=public/'+filename+'.woff'])
Path('icons.css').write_text('/* Phosphor icons, MIT license in public/licenses */\n'+'\n'.join(out)+'\n')
