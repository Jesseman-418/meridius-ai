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
 ['northline','Northline Home Co.','Home services','home-services','A repair and renovation site that helps homeowners describe a job and request an estimate.'],
 ['rye','Juniper & Rye','Restaurant','restaurant','Seasonal menus and a clear path from the first look to a table reservation.'],
 ['harbour','Harbour Dental','Dental practice','dental','A calm introduction to treatments, the practice and what to expect at a first appointment.'],
 ['form','Form Athletics','Fitness','fitness','An introduction to the gym, its coaching and the first visit.'],
 ['morrow','Morrow Studio','Salon','salon','A salon menu and booking experience built around the way clients choose a treatment.'],
 ['bright','Brightpath Learning','Education','tutoring','A guide for families comparing tutoring options before speaking to a teacher.'],
 ['olive','Olive & Thread','Retail','retail','A curated introduction to an independent shop and the collections on its shelves.'],
 ['field','Field & Form','Property','real-estate','A property showcase that leads from listing details to a viewing enquiry.']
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
$('#use').innerHTML=services.map(([name,body],i)=>'<div class="service"><button aria-controls="service-'+i+'">'+name+icon('plus')+'</button><p hidden id="service-'+i+'">'+body+'</p></div>').join('')
function choose(i){
 $$('.service').forEach((el,n)=>{
  el.classList.toggle('active',n===i)
  el.querySelector('button').setAttribute('aria-expanded',n===i)
  el.querySelector('button').setAttribute('aria-disabled',n===i)
  el.querySelector('p').hidden=n!==i
 })
 $('#count').textContent='0'+(i+1)+' / 05'
 $('#example-name').textContent=services[i][2]
 $('#event').innerHTML=services[i].slice(3).map(([ic,t])=>'<p>'+icon(ic)+t+'</p>').join('')
}
$$('.service button').forEach((b,i)=>b.onclick=()=>choose(i))
choose(0)
let ix=0
function showSite(step){
 ix=(ix+step+sites.length)%sites.length
 const [key,name,sector,slug,info]=sites[ix]
 $('#title').textContent=name
 $('#sector').textContent=sector
 $('#brief').textContent=info
 $('#screen').src='/work/'+key+'.jpg'
 $('#screen').alt=name+' homepage'
 $('#index').textContent='0'+(ix+1)+' / 08'
 $('#preview').href=$('#visit').href='https://meridius.shop/samples/'+slug+'/'
 $('#preview').setAttribute('aria-label','Open '+name+' in a new tab')
}
showSite(0)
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
