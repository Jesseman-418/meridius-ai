const one=q=>document.querySelector(q)
const toggle=one('.toggle')
function menu(open){
 toggle.setAttribute('aria-expanded',open)
 one('header').classList.toggle('open',open)
}
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);toggle.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('header'))menu(false)})
const hero=one('.hero')
if(hero){
 let n=0,version=0
 const slides=JSON.parse(hero.dataset.scenes)
 const photo=one('.lead')
 async function show(dir){
  n=(n+dir+slides.length)%slides.length
  const current=++version,[src,alt,text]=slides[n]
  const image=new Image()
  image.src=photo.src.replace(/[^/]+$/,src)
  try{await image.decode()}catch{return}
  if(version!==current)return
  photo.src=image.src;photo.alt=alt
  const count='0'+(n+1)
  if(one('.estate')){
   one('.estate small').textContent=count+' / 03'
   one('.estate strong').textContent=text.split('|')[0]
   one('.estate span').textContent=text.split('|')[1]
  }else one('.edition,.project').textContent=count+'  /  '+(one('.project')?'03     ':'')+text
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)photo.animate([{opacity:.5,scale:1.025},{opacity:1,scale:1}],{duration:460,easing:'ease-out'})
 }
 document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>show(+b.dataset.dir))
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.tabs button').forEach(t=>t.setAttribute('aria-pressed',b===t))
 document.querySelectorAll('[data-filter]').forEach(card=>card.hidden=b.textContent!=='All'&&b.textContent!==card.dataset.filter)
})
const form=one('form')
if(form){
 const preset=new URLSearchParams(location.search).get('choice')
 const choice=form.elements.choice
 if(preset!==null&&/^\d+$/.test(preset)&&+preset<choice.length)choice.selectedIndex=+preset
 const date=form.elements.day
 if(date){
  const now=new Date()
  date.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
  if(form.elements.time)date.oninput=()=>date.setCustomValidity([1,2].includes(new Date(date.value+'T12:00:00').getDay())?'Please choose Wednesday through Sunday.':'')
 }
 const review=one('.review'),submit=one('[type=submit]')
 submit.disabled=false
 const edit=()=>{review.hidden=true;form.classList.remove('reviewing');choice.focus()}
 one('.edit').onclick=edit
 form.onsubmit=e=>{
  e.preventDefault()
  one('.details').textContent=Array.from(new FormData(form).values()).filter(Boolean).join('\n')
  form.classList.add('reviewing');review.hidden=false;one('.confirm').focus()
 }
 one('.confirm').onclick=()=>{
  form.reset();review.hidden=true;one('.details').textContent=''
  one('.done').hidden=false;one('.done a').focus()
 }
}
