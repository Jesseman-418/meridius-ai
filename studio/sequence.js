import {createCard,spin,phaseAt,handoff,camera,tilt,tipHeight} from './card.js'
export function startSequence(){
 const el=s=>document.querySelector(s)
 const story=el('.story'),stage=el('.stage'),unit=el('.unit'),hero=el('.hero'),bar=el('#bar')
 const ambient=el('#orbits'),guides=el('#guides'),image=el('.device'),back=el('.backdrop')
 const labels=[...document.querySelectorAll('.notes>div')]
 const surface=el('#device')
 let drawn=false,refresh=true,lastOpening=-1
 const renderCard=createCard(surface,()=>{refresh=true;invalidate()})
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pause=reduced.matches||!!navigator.connection?.saveData
 const motion=el('#motion')
 const limit=v=>Math.max(0,Math.min(1,v))
 const ease=(a,b,n)=>{const k=limit((n-a)/(b-a));return k*k*(3-2*k)}
 const lerp=(a,b,x)=>a+(b-a)*x
 let visible=true
 function staticView(open){
  image.hidden=false;surface.hidden=true
  const src=open>.5?(phone?'/device-484.webp':'/device-284.webp'):'/device-0.webp'
  if(image.getAttribute('src')!==src)image.src=src
  image.style.aspectRatio=open>.5?(phone?'608/1580':'800/1240'):'4/3'
 }
 let w,h,d,base,phone,spacer,pixels,metrics
 function resize(){
  w=stage.offsetWidth;h=stage.offsetHeight
  d=Math.min(devicePixelRatio,1.4)
  base=unit.offsetWidth
  phone=w<=740&&h>w*.84
  pixels=Math.ceil(Math.max(base,Math.min(w*.985,h*.93))*Math.min(2.5,Math.max(devicePixelRatio,phone?2:1.23)))
  metrics=labels.map(label=>[label.offsetWidth,label.offsetHeight,label.firstChild.offsetHeight])
  spacer=story.offsetHeight-h
  for(const layer of [ambient,guides]){
   layer.width=w*d;layer.height=h*d;layer.getContext('2d').scale(d,d)
  }
  refresh=true;invalidate()
 }
 let px=0,py=0,mx=0,my=0
 window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return
  mx=e.clientX/w-.5;my=e.clientY/h-.5
 },{passive:true})
 // Reuse one softly filtered light sprite for every bloom. Recomputing
 // overlapping, full-viewport radial fills is expensive on phones.
 const bloom=document.createElement('canvas')
 bloom.width=bloom.height=256
 const brush=bloom.getContext('2d')
 const fill=brush.createRadialGradient(128,128,0,128,128,128)
 fill.addColorStop(0,'#ff5008')
 fill.addColorStop(.44,'rgba(250,68,6,.34)')
 fill.addColorStop(1,'rgba(220,53,5,0)')
 brush.fillStyle=fill;brush.fillRect(0,0,256,256)
 function glow(c,x,y,rx,ry,alpha){
  const current=c.globalAlpha
  c.globalAlpha=current*alpha
  c.drawImage(bloom,x-rx,y-ry,2*rx,2*ry)
  c.globalAlpha=current
 }
 function light(x,y,size,open,move,t,floor){
  const c=ambient.getContext('2d')
  c.clearRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  glow(c,x,y+size*.05,size*.69,size*.45,.087+open*.06)
  let ground=y+size*floor
  glow(c,x,ground,size*.48,size*.067,.24)
  glow(c,x,ground+1,size*.33,size*.014,.33)
  glow(c,x-size*.258,y+size*.075,size*.2,size*.085,.17)
  if(open){
   glow(c,x,y,size*.4,size*.42,open*.34)
   if(phone)for(let n=-1;n<=1;n+=.5)glow(c,x,y+size*n,size*.45,size*.3,.18*open)
  }
  if(move>.01){
   c.save();c.translate(x,y);c.globalAlpha=move
   c.strokeStyle='rgba(239,83,11,.23)';c.lineWidth=.8
   for(let k=0;k<3;k++){c.beginPath();c.arc(0,0,size*(.45+.062*k),0,Math.PI*2);c.stroke()}
   c.setLineDash([2,6])
   for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(-size*.7,size*.3*k);c.lineTo(size*.7,size*.3*k);c.moveTo(size*.35*k,-size*.63);c.lineTo(size*.35*k,size*.63);c.stroke()}
   c.restore()
  }
  // Orbital trails projected behind the metal housing.
  for(let j=0;j<2;j++){
   c.save();c.translate(x+px*25,y+py*24);c.rotate(-.37+j*.62)
   const a=size*(.735+.11*j),b=size*(.314+.156*j)
   c.beginPath();c.ellipse(0,0,a,b,0,0,6.29);c.lineWidth=.65
   c.strokeStyle='rgba(249,89,8,'+(.19+.085*j)+')';c.stroke()
   for(let n=0;n<3;n++){
    const u=t*(.17+j*.07)+n*2.09+j*2.4
    const xx=a*Math.cos(u),yy=b*Math.sin(u)
    glow(c,xx,yy,10,10,.62);c.fillStyle='#ff8831'
    c.beginPath();c.arc(xx,yy,1.35,0,6.29);c.fill()
   }
   c.restore()
  }
 }
 function annotate(p,x,y,size,open){
  const c=guides.getContext('2d')
  c.clearRect(0,0,w,h)
  const pins=phone?[[-.34,-1.025],[-.32,-.535],[-.19,0],[-.31,.55],[-.32,1.04]]:[[-.16,-.466],[.285,-.258],[-.194,.021],[.279,.23],[-.216,.421]]
  const offsets=[-.323,-.163,.004,.177,.327]
  labels.forEach((label,i)=>{
   const alpha=(phone?ease(.39+i*.012,.445+i*.012,p)*(1-ease(.616,.68,p)):ease(.32+i*.024,.38+i*.024,p)*(1-ease(.62+i*.008,.68+i*.008,p)))
   label.style.opacity=alpha
   if(!alpha)return
   const s=i%2===0?-1:1
   const [labelWidth,labelHeight,firstHeight]=metrics[i]
   const gap=phone?w*.041:Math.max(.04*w,Math.min(.07*w,(w-size-2*labelWidth)*.34),(w-size*1.89)*.5)
   const left=phone?gap:s<0?gap:w-gap-labelWidth
   const cy=y+(phone?size*pins[i][1]:Math.min(h,size*1.72)*offsets[i])
   const top=cy-labelHeight/2+9*(1-alpha)
   label.style.transform='translate3d('+left+'px,'+top+'px,0)'
   const tx=x+size*pins[i][0],ty=y+size*pins[i][1]*open
   let ax=s<0?left+labelWidth+6:left-9,ay=top+firstHeight/2
   if(phone){ax=left+labelWidth+2;ay=cy}
   c.globalAlpha=alpha;c.lineWidth=1;c.strokeStyle='#ff6a1fc9'
   c.beginPath();c.moveTo(ax,ay)
   c.lineTo(ax+(tx-ax)*.48,ay)
   c.lineTo(tx,ty);c.stroke()
   glow(c,tx,ty,10,10,.7);c.fillStyle='#ff701a';c.beginPath();c.arc(tx,ty,3,0,2*Math.PI);c.fill()
  })
 }
 let spinTime=0,time=0,prev=null,dirty=true,lastP=-1,approach=null
 let pending=false
 function schedule(){
  if(pending||document.hidden)return
  pending=true
  requestAnimationFrame(tick)
 }
 function invalidate(){
  dirty=true
  schedule()
 }
 function tick(now){
  pending=false
  const dt=prev===null?0:now-prev
  prev=now
  if(!visible&&!dirty)return
  // No canvas work while browsing the rest of the site.
  if(scrollY>spacer+h && lastP===1){
   bar.classList.add('solid')
   dirty=false
   return
  }
  if(visible&&!pause)schedule()
  const goal=limit(scrollY/spacer)
  // Native wheel/touch scrolling drives the entire sequence. Smooth small
  // changes consistently across refresh rates and bound lag on large jumps.
  if(approach===null||pause||!visible||dt>150)approach=goal
  else if(approach!==goal){
   const lag=(goal-approach)*Math.exp(-dt/62)
   approach=goal-Math.max(-.058,Math.min(.058,lag))
   if(Math.abs(approach-goal)<.00003)approach=goal
  }
  const p=approach
  if(!dirty&&pause&&p===lastP)return
  if(!pause)time+=dt*.001
  const follow=1-Math.exp(-dt/240)
  px+=((pause?0:mx)-px)*follow;py+=((pause?0:my)-py)*follow
  const align=pause?1:ease(0,.12,p)
  if(!pause&&p===0&&drawn)spinTime+=dt*.001
  let open=ease(.12,.456,p)*(1-ease(.637,.842,p))
  const move=ease(.824,.997,p),text=ease(.866,.984,p)
  if(pause)open=(p>=.248&&p<.742)?1:0
  const fitted=phone?Math.min(.625*w,.362*h):Math.min(w*.502,h*.70)
  const small=phone?Math.min(.82*w,h*.545):Math.min(w*.45,h*.74)
  const initial=phone?Math.min(.988*w,1.05*h):Math.min(.795*w,1.075*h)
  const originalSize=lerp(lerp(initial,fitted,ease(.002,phone?.23:.408,p)),small,ease(.735,.987,p))
  const size=lerp(Math.min(w*.985,h*.93),originalSize,align)
  const x=w*(.5+(phone?.169*open:.246*move))+px*13*align
  const y=h*(.47+.03*open+(phone?-.11:.063)*move)+(py*9+(pause?0:Math.sin(time*1.28)*3))*align
  const floor=lerp(tipHeight*Math.cos(tilt)/6.02+.043,.335+open*(phone?.815:.305),align)
  unit.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0) scale('+size/base+')'
  back.style.transform='translate3d('+((x-w/2)*.86)+'px,'+(y+size*floor-h*.814)+'px,0) scale('+(1.015+.045*move)+')'
  // Keep both covers on the same texture and canvas throughout the reveal.
  // At rest, compositing the existing canvas is cheaper than repainting it.
  const turning=!pause&&p<.12
  if(!drawn||refresh||turning||lastP<.12||open!==lastOpening){
   const pose=turning?handoff(spin(phaseAt(spinTime)),align):camera(open)
   drawn=renderCard(pose,pixels,open,phone)
   if(drawn){image.hidden=true;surface.hidden=false}
   else staticView(open)
   lastOpening=open;refresh=false
  }
  light(x,y,size,open,move,time,floor)
  if((p>.31&&p<.72)||(lastP>.31&&lastP<.72))annotate(p,x,y,size,open)
  if(dirty||p!==lastP){
   hero.style.opacity=text;hero.style.transform='translateY('+(1-text)*22+'px)'
   hero.inert=text<.4
   bar.inert=p<.915
   bar.classList.toggle('visible',p>=.915)
  }
  bar.classList.toggle('solid',scrollY>spacer+20)
  if(p<.91&&lastP>=.91&&el('.menu').getAttribute('aria-expanded')==='true')el('.menu').click()
  lastP=p;dirty=false
 }
 function setMotion(off){
  pause=off;motion.textContent=off?'Enable motion':'Pause motion'
  document.documentElement.classList.toggle('still',off)
  refresh=true
  invalidate()
 }
 setMotion(pause)
 reduced.addEventListener('change',e=>setMotion(e.matches))
 motion.onclick=()=>setMotion(!pause)
 resize()
 document.fonts.ready.then(resize)
 document.addEventListener('visibilitychange',()=>{prev=null;invalidate()})
 window.addEventListener('resize',resize)
 window.addEventListener('scroll',()=>{if(visible||scrollY<=spacer+h||lastP!==1)invalidate()},{passive:true})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;prev=null;invalidate()}).observe(story)
}
