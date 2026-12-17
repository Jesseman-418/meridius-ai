from pathlib import Path
from html import escape as esc
import json, shutil
from data import sites
root=Path(__file__).parent
media=root/'media' if (root/'media').is_dir() else Path('../dist/assets')
manifest=json.loads((root/'manifest.json').read_text())
photos={'clothes': 'photo-1490481651871-ab68de25d43d', 'class': 'photo-1509062522246-3755977927d7', 'room': 'photo-1517248135467-4c7edcad34c4', 'salon': 'photo-1521590832167-7bcbfaa6381f', 'modern': 'photo-1600607687939-ce8a6c25118c', 'dentist': 'photo-1606811841689-23dfddce3e95', 'pipes': 'photo-1607472586893-edb57bdc0e39'}
alts=dict(zip('clothes class room salon modern dentist pipes beauty books ceramic coffee dental-care dish flowers food hair house interior kitchen living study training weights'.split(),[
'Linen shirts on a wooden rail','Pupils in a classroom','The dining room in the evening','Styling chairs beside the windows','A bright apartment with an open kitchen','A dentist talking with a patient','Copper fittings against a brick wall','A softly layered haircut','Shelves of books','Blue stoneware plates and bowls','Coffee at the table','The light-filled treatment room','Seasonal vegetables and grains','Orange poppies','A plate arriving at a dining table','A stylist at work','A contemporary home among trees','A sunny sitting room','A fitted kitchen','Open living room beside the staircase','A learner working through a question','Barbell training','A strength training session']))
marks={
'northline':'<path d="M2 21 20 5l18 16M8 19v16h8V22l10 10V17m6 4v14"/>',
'field':'<path d="M4 36V5h28M10 36V11h20M16 36V17h10M3 26h24M3 31h19"/>',
'bright':'<g fill="#ffba1d" stroke="none"><path d="M1 30a19 19 0 0 1 38 0Z"/></g><path d="M20 3v4M5 10l3 3m27-3-3 3M14 23v1m12-1v1m-11 5q5 6 10 0"/>',
'form':'<path stroke-width="7" d="M3 34 16 6M15 34 28 6M27 34 39 6"/>',
'olive':'<g transform="translate(20 20)">'+''.join(f'<ellipse cy="-9" rx="4" ry="9" transform="rotate({a})"/>' for a in range(0,360,45))+'</g>',
'harbour':'<path d="M3 21a17 17 0 0 1 34 0M3 23q8-7 17 0t17 0M5 30q6-5 15 0t15 0M12 17a8 8 0 0 1 16 0"/>',
'rye':'<path d="M12 38Q22 19 21 3M20 16Q5 13 8 4Q18 6 20 16ZM18 24Q3 21 5 13Q14 14 18 24ZM21 19Q22 7 34 6Q34 15 21 19ZM18 29Q23 17 33 19Q30 29 18 29Z"/>',
'morrow':'<path d="M2 33 9 6l11 26L32 6l5 27M4 33h-4m32 0h8M10 6h3l10 22"/>'
}
arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
def image(name,cls='',eager=False):
    src=photos.get(name,name)+'.webp'
    assert (media/src).is_file()
    used.add(src)
    load='fetchpriority="high"' if eager else 'loading="lazy"'
    return f'<img class="{cls}" {load} src="/assets/{src}" alt="{alts[name]}">'
def btn(label,path,cls='btn'):
    return f'<a class="{cls}" href="{path}">{esc(label)}{arrow}</a>'
def section(title,kicker,extra=''):
    return f'<div class="sectionTitle"><div><span class="tag">{esc(kicker)}</span><h2>{esc(title)}</h2></div>{extra}</div>'
def nav(active):
    links=''.join(f'<a href="{url}" '+('aria-current="page"' if active==url else '')+'>'+esc(label)+'</a>' for url,label in zip(paths[:2],labels[:2]))
    return f'<header>{brandlink}<nav id="links">{links}</nav>{btn(labels[2],paths[2])}<button class="toggle" aria-expanded="false" aria-label="Menu" aria-controls="links"><i></i><i></i></button></header>'
def page(path,title,content):
    foot=''.join(f'<a href="{url}">{esc(label)}</a>' for url,label in zip(paths,labels))
    page=f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title)} · {esc(brand)}</title><meta name="description" content="{esc(intro)}"><meta name="theme-color" content="#{palette.split()[0]}"><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/design.css"></head>
<body class="{key} {'home' if path=='/' else 'inner'}"><a class="skip" href="#main">Skip to content</a>{nav(path)}
<main id="main">{content}</main><footer><div>{brandlink}{foot}</div><div><span>Fictional business concept. No enquiries are sent.</span><a href="https://meridius.shop/#work">Design by Meridius AI ↗</a></div></footer><script src="/site.js" defer></script></body></html>"""
    file=out/path.strip('/')/'index.html'
    file.parent.mkdir(parents=True,exist_ok=True)
    file.write_text(page)
def hero():
    primary=key in ('field','rye','olive')
    action=btn({'rye':'Explore the menu','field':'Explore homes','olive':'Shop the edit'}.get(key,labels[2]),paths[0 if primary else 2])
    sub=btn(labels[2] if primary else labels[0],paths[2 if primary else 0],'sub')
    decor=''
    if key=='bright':
        decor='<b class="spark">✳</b><b class="squiggle">✎</b><div class="math">x + y = ?</div>'
    if key=='northline':decor='<div class="project">01 &nbsp; / &nbsp; 03 &nbsp; &nbsp; Kitchen joinery</div>'
    if key=='morrow':decor='<span class="edition">01 &nbsp; / &nbsp; Cut & shape</span>'
    if key=='harbour':decor=f'<a class="first" href="{paths[1]}">{mark} New here?<br>Plan a first visit {arrow}</a>'
    if key=='olive':decor='<span class="edition">01 &nbsp; / &nbsp; Glazed stoneware</span>'
    if key in ('field','morrow','northline','olive'):
        decor+=f'<div class="switch"><button aria-label="Previous image" data-dir="-1">{arrow}</button><button aria-label="Next image" data-dir="1">{arrow}</button></div>'
    if key=='field':decor+='<div class="estate"><small>01 / 03</small><strong>The Garden House</strong><span>4 beds · Detached</span></div>'
    if key=='form':decor+=f'<a href="{paths[1]}" class="nextclass"><small>Next up on the timetable</small>Mon &nbsp; 07:00 &nbsp; / &nbsp; Strength {arrow}</a>'
    if key=='rye':decor+='<div class="dine">Lunch &nbsp; 12–3 &nbsp; · &nbsp; Supper &nbsp; 6–10</div>'
    slides={'field':[i[0]+'|'+i[2] for i in items],'morrow':['Cut & shape','The studio','Styling'],'northline':['Kitchen joinery','Living room','Hall & staircase'],'olive':['Glazed stoneware','Light linen','Fresh flowers']}
    gallery=[]
    for i,name in enumerate(images[:3] if key in slides else images[:1]):
        gallery.append([photos.get(name,name)+'.webp',alts[name],slides.get(key,[''])[i]])
    data=esc(json.dumps(gallery),quote=True)
    pic=image(images[0],'lead',True)
    if key=='bright':pic+=image('study','inset',True)
    return f'''<section class="hero" data-scenes="{data}"><div class="intro"><span class="tag">{esc(category)}</span><h1>{heading}</h1><p>{esc(intro)}</p><div class="actions">{action}{sub}</div></div><div class="visual">{pic}{decor}</div></section>'''
def form_page():
    opts=''.join(f'<option>{esc(x)}</option>' for x in options)
    extra=''
    if key in ('field','rye','form','morrow','northline'):
        extra='<label>Preferred date<input type="date" name="day" required></label>'
    if key=='rye':extra+='<label>Arrival time<select name="time"><option>12:00</option><option>13:30</option><option>18:00</option><option>19:30</option><option>20:30</option></select></label>'
    criterion={'rye':'Party size','field':'Home','form':'Programme','olive':'Item','bright':'Subject','northline':'Job type','morrow':'Service','harbour':'Reason for your call'}[key]
    note='Parent or guardian name' if key=='bright' else 'Your name'
    return f'''<section class="request wrap"><div>{image(images[0])}<div><span class="tag">{esc(category)}</span><h1>{esc(form)}</h1></div></div>
<form><h2>{esc(labels[2])}</h2><p>This is a demo. Use sample details only. Nothing is sent or stored.</p>
<label>{criterion}<select name="choice">{opts}</select></label>{extra}
<label>{note}<input autocomplete="off" name="name" required maxlength="65" pattern=".*\\S.*" placeholder="Alex Morgan"></label>
<label>Email<input autocomplete="off" name="email" type="email" required placeholder="alex@example.com"></label>
<label>Anything to add? (optional)<textarea name="comments" maxlength="700" rows="2"></textarea></label>
<button type="submit" class="btn" disabled>Review request{arrow}</button><noscript>Enable JavaScript to review this example.</noscript>
<div class="review" hidden><h2>Review your request</h2><p class="details"></p><button type="button" class="btn confirm">Finish demo {arrow}</button> <button type="button" class="edit">Edit</button></div>
<div class="done" hidden role="status"><h2>Demo complete.</h2><p>No information was sent and no booking was made.</p><a href="/" class="btn">Return home {arrow}</a></div></form></section>'''
def catalog(full=False):
    cards=''
    if key=='rye':
        filters=['All','To start','Mains','Dessert']
    elif key=='field':filters=['All','2 beds','3 beds','4 beds']
    elif key=='olive':filters=['All','Tableware','Clothing','Gifts']
    else:filters=[]
    tabs='<div class="tabs">'+''.join(f'<button type="button" aria-pressed="{str(i==0).lower()}">{name}</button>' for i,name in enumerate(filters))+'</div>' if filters else ''
    for i,(name,desc,kind) in enumerate(items if full else items[:3]):
        pic=''
        if key in ('field','olive','bright','morrow') or key=='rye' and not full:
            imgset=images if key!='rye' else ['dish','food','coffee']
            pic=image(imgset[i%len(imgset)])
        code=esc(kind.split(' · ')[0])
        action=btn(labels[2],paths[2]+'?choice='+str(1 if key=='rye' else i),'sub')
        cards+=f'<article data-filter="{code}">{pic}<div><small>{esc(kind)}</small><h3>{esc(name)}</h3><p>{esc(desc)}</p>{action}</div></article>'
    cta='' if full else btn(labels[0],paths[0],'sub')
    hdr=section(feature,brand,cta) if not full else f'<span class="tag">{esc(labels[0])}</span><h1>{esc(feature)}</h1>'
    return f'<section class="wrap catalog{" full" if full else ""}">{hdr}{tabs if full else ""}<div class="cards">{cards}</div></section>'
def journal():
    rows=''
    for i,(title,desc) in enumerate(notes):
        action=btn('Try this class',paths[2]+'?choice='+str(i),'sub') if key=='form' else ''
        rows+=f'<article><small>0{i+1}</small><div><h3>{esc(title)}</h3><p>{esc(desc)}</p>{action}</div></article>'
    return f'<section class="wrap journal"><div><span class="tag">{esc(labels[1])}</span><h1>{esc(story)}</h1>{image(images[1])}</div><div>{rows}</div></section>'
for key,entry in sites.items():
    globals().update(entry)
    paths=['/'+s+'/' for s in paths.split()]
    labels=labels.split('|');options=options.split('|');images=images.split()
    used=set()
    out=root/'out'/key
    out.mkdir(parents=True,exist_ok=True)
    mark=f'<svg class="mark" aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="{1.3 if key in ("morrow","rye","olive") else 2.7}">{marks[key]}</svg>'
    brandlink=f'<a class="brand" href="/">{mark}{esc(brand)}</a>'
    (out/'favicon.svg').write_text(mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#'+palette.split()[2]))
    base=(root/'base.css').read_text()
    add=(root/'themes.css').read_text().split('/* '+key+' */')[1].split('/* ')[0]
    colors=':root{'+''.join('--'+k+':#'+v+';' for k,v in zip(['bg','ink','accent','on','tint'],palette.split()))+'}'
    (out/'design.css').write_text(colors+base+add)
    shutil.copy(root/'site.js',out/'site.js')
    end=f'<section class="last wrap"><div><span class="tag">{esc(category)}</span><h2>{esc(form)}</h2></div>{btn(labels[2],paths[2])}</section>'
    storypic=images[1 if key not in ("northline","rye","morrow") else dict(northline=3,rye=1,morrow=1)[key]]
    more=f'<section class="story">{image(storypic)}<div><span class="tag">{esc(labels[1])}</span><h2>{esc(story)}</h2><p>{esc(notes[0][1])}</p>{btn(labels[1],paths[1],"sub")}</div></section>'
    page('/',category,hero()+catalog()+more+end)
    page(paths[0],labels[0],catalog(True)+end)
    page(paths[1],labels[1],journal()+end)
    page(paths[2],labels[2],form_page())
    assert sorted(str(x.relative_to(out)) for x in out.rglob('index.html'))==manifest[key]['pages']
    for name in used:assert (media/name).is_file()
    (root/(key+'.assets')).write_text('\n'.join(sorted(used)))
