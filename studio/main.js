import {startSequence} from './sequence.js'
const $=q=>document.querySelector(q)
const $$=q=>Array.from(document.querySelectorAll(q))
const icon=name=>'<i aria-hidden="true" class="ph ph-'+name+'"></i>'
const services=[
 ['AI reception','Give callers a clear answer when you can’t pick up. Your AI receptionist can take messages, answer routine questions and pass urgent requests to the right person.','An after-hours call',['phone-incoming','A homeowner calls about a leaking tap.'],['waveform','The receptionist asks about the leak and checks whether it’s urgent.'],['user-sound','A burst pipe goes straight to the on-call team.']],
 ['Lead qualification','Collect the job type, postcode and preferred visit time. Compare them with your service area and availability before your crew makes a trip.','A quote request',['chat-circle-text','A homeowner asks about a roof repair.'],['map-pin','The address falls inside your service area.'],['clipboard-text','Your estimator gets the job details and a request for a site visit.']],
 ['Follow-ups','Set a follow-up schedule for customers who want updates by text or email. Pause messages when someone replies, opts out or accepts a quote.','An open estimate',['file-text','Your electrician sends an estimate.'],['envelope-simple','The customer receives a reminder with the estimate link.'],['check-circle','A reply stops the reminders and alerts your team.']],
 ['Scheduling','Offer available times that fit travel time and crew capacity. Confirm appointments, send reminders and handle requests to reschedule.','A calendar change',['calendar-blank','A customer needs a later appointment.'],['clock','The system offers two available times.'],['calendar-check','The chosen slot updates on the crew calendar.']],
 ['Websites & CRM','Connect your quote forms to the tools your office already uses. Capture the source of each enquiry and put the job history in one place.','A new website lead',['browser','A visitor requests an HVAC inspection.'],['address-book','The form checks for an existing customer record.'],['bell','The office receives a task with the enquiry attached.']]
]
const sites=[
 ['northline','Northline Home Co.','Home services','https://meridius-northline-home.vercel.app/','A repair and renovation site that helps homeowners describe a job and request an estimate.'],
 ['rye','Juniper & Rye','Restaurant','https://meridius-juniper-rye.vercel.app/','Browse the seasonal menu by course, look inside the dining room and request a table.'],
 ['harbour','Harbour Dental','Dental practice','https://meridius-harbour-dental.vercel.app/','A calm introduction to treatments, the practice and what to expect at a first appointment.'],
 ['form','Form Athletics','Fitness','https://meridius-form-athletics.vercel.app/','Compare training programmes, pick a session on the weekly timetable and try a class.'],
 ['morrow','Morrow Studio','Salon','https://meridius-morrow-studio.vercel.app/','A salon menu and booking experience built around the way clients choose a treatment.'],
 ['bright','Brightpath Learning','Education','https://meridius-brightpath.vercel.app/','A guide for families comparing tutoring options before speaking to a teacher.'],
 ['olive','Olive & Thread','Retail','https://meridius-olive-thread.vercel.app/','A curated introduction to an independent shop and the collections on its shelves.'],
 ['field','Field & Form','Property','https://meridius-field-form.vercel.app/','A property showcase that leads from listing details to a viewing enquiry.']
]
const transcript=[
 'Thanks for calling Northline Plumbing. I’m Maya, the AI receptionist. How can I help?',
 'Hi, the faucet in my kitchen won’t stop dripping. Could someone come by tomorrow?',
 'Of course. Can I get your name and the service address?',
 'Sure. It’s Sam Green, at 24 Maple Street.',
 'Thanks, Sam. We have an opening tomorrow at 10 AM. Does that work for you?',
 'Yeah, ten is perfect.',
 'You’re booked! I’ll text the confirmation to this number now.'
]
$('#transcript').innerHTML=transcript.map((t,i)=>'<p><b>'+(i%2?'Caller':'Receptionist')+'</b>'+t+'</p>').join('')
$$('summary').forEach(el=>el.insertAdjacentHTML('beforeend',icon('plus')))
$$('.plans li').forEach(el=>el.insertAdjacentHTML('afterbegin',icon('check')))
$$('i').forEach(el=>el.setAttribute('aria-hidden',true))
$('#use').innerHTML=services.map(([name,body],i)=>'<div class="service"><button aria-controls="service-'+i+'">'+name+icon('plus')+'</button><div class="answer" id="service-'+i+'"><p>'+body+'</p></div></div>').join('')
function choose(i){
 $$('.service').forEach((el,n)=>{
  el.classList.toggle('active',n===i)
  el.querySelector('button').setAttribute('aria-expanded',n===i)
  el.querySelector('button').setAttribute('aria-disabled',n===i)
  el.querySelector('.answer').inert=n!==i
 })
 if($('#count').textContent)enter([$('#example-name'),$('#event')],8)
 $('#count').textContent='0'+(i+1)+' / 05'
 $('#example-name').textContent=services[i][2]
 $('#event').innerHTML=services[i].slice(3).map(([ic,t])=>'<p>'+icon(ic)+t+'</p>').join('')
}
$$('.service button').forEach((b,i)=>b.onclick=()=>choose(i))
choose(0)
// Keep only the selected homepage and its immediate neighbours in memory.
const preview=$('#preview'),cache=new Map()
const paths=['home-services','restaurant','dental','fitness','salon','tutoring','retail','real-estate']
const wrap=n=>(n+sites.length)%sites.length
let ix=0,request=0,active=-1
new ResizeObserver(([entry])=>{
 preview.style.setProperty('--scale',entry.contentRect.width/1348)
}).observe(preview)
async function homepage(i,local){
 const [key,name,,domain]=sites[i]
 const url=local?location.origin+'/samples/'+paths[i]+'/':domain
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),local?4500:1600)
 let html
 try{
  const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal})
  if(!response.ok)throw Error('Unavailable')
  html=await response.text()
  if(!html.includes('<body class="'+key+' home">')||!html.includes('<h1'))throw Error('Unexpected site')
 }finally{clearTimeout(timer)}
 const frame=document.createElement('iframe')
 frame.title=name+' preview'
 frame.tabIndex=-1
 frame.setAttribute('aria-hidden','true')
 frame.setAttribute('sandbox','')
 frame.referrerPolicy='no-referrer'
 frame.inert=true
 const base='<base href="'+url+'"><meta name="referrer" content="no-referrer">'
 const css='<style>html,body{overflow:hidden!important;scrollbar-width:none}*{animation:none!important}</style>'
 // The gallery needs only the masthead and hero. Skip the lower photos and scripts.
 frame.srcdoc=html.split('</section>')[0].replace('<head>','<head>'+base)
  .replace('</head>',css+'</head>')+'</section></main></body></html>'
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(()=>{frame.remove();reject(Error('Preview timed out'))},5000)
  frame.onload=()=>{clearTimeout(timeout);resolve(frame)}
  preview.append(frame)
 })
}
function prepare(i){
 if(!cache.has(i)){
  const page=homepage(i,false).catch(()=>homepage(i,true)).catch(()=>null)
  cache.set(i,page)
  page.then(frame=>{if(cache.get(i)!==page)frame?.remove()})
 }
 return cache.get(i)
}
async function showSite(step){
 ix=wrap(ix+step)
 const i=ix,ticket=++request
 preview.setAttribute('aria-busy','true')
 const frame=await prepare(i)
 if(ticket!==request)return
 const [,name,sector,url,info]=sites[i]
 const prior=preview.querySelector('.ready')
 if(prior!==frame)prior?.classList.remove('ready')
 $('#screen').textContent=frame?'':'Open '+name+' ↗'
 frame?.classList.add('ready')
 if(!frame)cache.delete(i)
 if(active!==i)enter([$('.project-info [aria-live]')],7)
 active=i
 $('#title').textContent=name
 $('#sector').textContent=sector
 $('#brief').textContent=info
 $('#index').textContent=String(i+1).padStart(2,'0')+' / '+String(sites.length).padStart(2,'0')
 preview.href=$('#visit').href=url
 preview.setAttribute('aria-label','Open '+name+' in a new tab')
 preview.removeAttribute('aria-busy')
 const keep=navigator.connection?.saveData?[i]:[i,wrap(i+1),wrap(i-1)]
 for(const [n,page] of cache)if(!keep.includes(n)){
  cache.delete(n);page.then(old=>old?.remove())
 }
 for(const n of keep)if(n!==i)prepare(n)
}
const warmup=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 warmup.disconnect()
 if(!request)showSite(0)
},{rootMargin:'750px'})
warmup.observe(preview)
$('#next').onclick=()=>showSite(1)
$('#back').onclick=()=>showSite(-1)
$('.collection').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight') showSite(e.key==='ArrowLeft'?-1:1)}
let start
$('#preview').addEventListener('touchstart',e=>start=e.touches[0],{passive:true})
$('#preview').addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-start.clientX
 if(Math.abs(dx)>55&&Math.abs(e.changedTouches[0].clientY-start.clientY)<50){
 e.preventDefault();showSite(dx>0?-1:1)
 }
})
const dialog=$('#audio'), player=$('audio')
$$('.demo').forEach(el=>el.onclick=()=>{dialog.showModal();player.currentTime=0;player.play().catch(()=>{})})
$('.close').onclick=()=>dialog.close()
dialog.onclose=()=>player.pause()
dialog.onclick=e=>{if(e.target===dialog&& !dialog.matches(':hover'))dialog.close()}
const menu=$('.menu')
function menuOpen(open){
 menu.setAttribute('aria-expanded',open)
 menu.setAttribute('aria-label',open?'Close menu':'Open menu')
 $('#nav').classList.toggle('expanded',open)
 menu.innerHTML=icon(open?'x':'list')
}
menu.onclick=()=>menuOpen(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!e.composedPath().includes(menu)&&menu.getAttribute("aria-expanded")==="true")menuOpen(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').matches('.expanded')){menuOpen(false);menu.focus()}})
$$('[data-plan]').forEach(a=>a.onclick=()=>$('#interest').value=a.dataset.plan)
$('textarea').oninput=e=>e.target.setCustomValidity(e.target.value.trim()?'':'Please add a brief description.')
startSequence()
$('.skip').addEventListener('click',()=>{
 const focusNav=()=>{if(!$('#bar').inert){$('#bar .brand').focus({preventScroll:true});return}if(performance.now()-startTime<2200)requestAnimationFrame(focusNav)}
 const startTime=performance.now()
 requestAnimationFrame(focusNav)
})


// Animate only newly visible content. The browser owns wheel, keyboard,
// anchor and touch scrolling, so motion never blocks navigation.
function enter(nodes,distance=18,stagger=0){
 if(document.documentElement.classList.contains('still'))return
 nodes.forEach((node,i)=>{
  node.getAnimations().filter(a=>a.id==='arrival').forEach(a=>a.cancel())
  node.animate([{opacity:.42,translate:'0 '+distance+'px'},{opacity:1,translate:'0 0'}],
   {id:'arrival',duration:distance>10?550:300,delay:i*stagger,easing:'cubic-bezier(.2,.7,.24,1)',fill:'backwards'})
 })
}
const arrivals=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(!isIntersecting)continue
  arrivals.unobserve(target)
  if(target.matches('.steps,.plans'))enter([...target.children],20,65)
  else enter([target])
 }
},{rootMargin:'0px 0px -3% 0px'})
$$('.section-head,.service-body,.process h2,.steps,.collection,#pricing h2,.plans,.questions,.contact-inner').forEach(node=>arrivals.observe(node))
const links=$$('nav a')
const current=new Set()
const sections=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(isIntersecting)current.add('#'+target.id)
  else current.delete('#'+target.id)
 }
 for(const link of links){
  if(current.has(link.hash))link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 }
},{rootMargin:'-20% 0px -63% 0px'})
links.forEach(a=>sections.observe($(a.hash)))
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
 $$('.plans article,.example').forEach(card=>card.addEventListener('pointermove',e=>{
  const rect=card.getBoundingClientRect()
  card.style.setProperty('--mx',(e.clientX-rect.left)+'px')
  card.style.setProperty('--my',(e.clientY-rect.top)+'px')
 },{passive:true}))
}
