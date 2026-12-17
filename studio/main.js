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
 ['rye','Juniper & Rye','Restaurant','https://meridius-juniper-rye.vercel.app/','Seasonal menus and a clear path from the first look to a table reservation.'],
 ['harbour','Harbour Dental','Dental practice','https://meridius-harbour-dental.vercel.app/','A calm introduction to treatments, the practice and what to expect at a first appointment.'],
 ['form','Form Athletics','Fitness','https://meridius-form-athletics.vercel.app/','An introduction to the gym, its coaching and the first visit.'],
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
// Keep the current slide intact until its replacement is ready. Each
// project owns its image, so even a slow decode cannot repaint a later slide.
const preview=$('#preview')
const shots=sites.map(([key,name],i)=>{
 const img=i?new Image(1348,926):$('#screen')
 img.id='screen'
 img.alt=name+' homepage'
 return img
})
function prepare(i){
 const img=shots[i]
 if(!img.getAttribute('src'))img.src='/work/'+sites[i][0]+'.jpg'
 return img
}
const warmup=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 warmup.disconnect()
 if(!navigator.connection?.saveData)shots.forEach((_,i)=>prepare(i))
},{rootMargin:'950px'})
warmup.observe(preview)

// Render the selected production homepage as an inert, scaled preview.
// No scripts, cookies or form submissions are needed to show the page.
let visible=false,active=0,timer,controller
function loadHomepage(){
 clearTimeout(timer)
 controller?.abort()
 if(!visible||navigator.connection?.saveData||preview.querySelector('iframe'))return
 const [,name,,url]=sites[active]
 controller=new AbortController()
 const {signal}=controller
 timer=setTimeout(async()=>{
  try{
   const response=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal})
   if(!response.ok)return
   const html=await response.text()
   if(signal.aborted||!html.includes('<h1')||!html.includes('<head>'))return
   const frame=document.createElement('iframe')
   frame.title=name+' preview'
   frame.tabIndex=-1
   frame.setAttribute('aria-hidden','true')
   frame.setAttribute('sandbox','')
   frame.referrerPolicy='no-referrer'
   frame.inert=true
   const base='<base href="'+url+'"><meta name="referrer" content="no-referrer">'
   const css='<style>html,body{overflow:hidden!important;scrollbar-width:none}</style>'
   frame.srcdoc=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')
    .replace('<head>','<head>'+base).replace('</head>',css+'</head>')
   frame.onload=()=>frame.classList.add('ready')
   preview.append(frame)
  }catch{ /* Leave the matching local screenshot visible if the site is offline. */ }
 },180)
}
new ResizeObserver(([entry])=>{
 preview.style.setProperty('--scale',entry.contentRect.width/1348)
}).observe(preview)
new IntersectionObserver(([entry])=>{
 visible=entry.isIntersecting
 loadHomepage()
},{rootMargin:'240px'}).observe(preview)

let ix=0,request=0
function showSlide(i,img){
 const [,name,sector,url,info]=sites[i]
 const changed=active!==i
 active=i
 preview.replaceChildren(img)
 if(changed)enter([img,$('.project-info [aria-live]')],7)
 loadHomepage()
 $('#title').textContent=name
 $('#sector').textContent=sector
 $('#brief').textContent=info
 $('#index').textContent=String(i+1).padStart(2,'0')+' / '+String(sites.length).padStart(2,'0')
 preview.href=$('#visit').href=url
 preview.setAttribute('aria-label','Open '+name+' in a new tab')
 preview.removeAttribute('aria-busy')
}
async function showSite(step){
 ix=(ix+step+sites.length)%sites.length
 const i=ix,ticket=++request
 const img=prepare(i)
 img.loading='eager'
 preview.setAttribute('aria-busy','true')
 try{
  await img.decode()
 }catch{
  if(ticket!==request)return
  if(!img.naturalWidth){
   // Never leave an unrelated screenshot beside a project if a file fails.
   img.removeAttribute('src')
   const message=document.createElement('span')
   message.id='screen'
   message.textContent='Preview unavailable. Open '+sites[i][1]+' ↗'
   showSlide(i,message)
   return
  }
 }
 if(ticket===request)showSlide(i,img)
}
showSlide(0,shots[0])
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
