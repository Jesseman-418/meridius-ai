import {spin,dock,orientation,createSolid} from './solid.js'
export function startSequence(){
 const el=s=>document.querySelector(s)
 const story=el('.story'),stage=el('.stage'),unit=el('.unit'),hero=el('.hero'),bar=el('#bar')
 const ambient=el('#orbits'),guides=el('#guides'),image=el('.device'),back=el('.backdrop')
 const labels=[...document.querySelectorAll('.notes>div')]
 const surface=el('#device')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pause=reduced.matches||!!navigator.connection?.saveData
 const motion=el('#motion')
 const limit=v=>Math.max(0,Math.min(1,v))
 const ease=(a,b,n)=>{const k=limit((n-a)/(b-a));return k*k*(3-2*k)}
 const lerp=(a,b,x)=>a+(b-a)*x
 const solid=createSolid(surface,()=>{dirty=true})
 function draw(q,open){
  const active=!pause&&solid.render(q,open,phone)
  image.hidden=active;surface.hidden=!active
  if(active)return
  const exploded=open>.5
  const src=exploded?(phone?'/device-484.webp':'/device-284.webp'):'/device-0.webp'
  if(image.getAttribute('src')!==src)image.src=src
  image.style.aspectRatio=exploded?(phone?'608/1580':'800/1240'):'4/3'
 }
 let w,h,d,base,phone,spacer
 function resize(){
  w=stage.offsetWidth;h=stage.offsetHeight
  d=Math.min(devicePixelRatio,1.65,1650/w)
  base=unit.offsetWidth
  phone=w<=740&&h>w*.84
  spacer=story.offsetHeight-h
  for(const layer of [ambient,guides]){
   const density=layer===ambient?Math.min(1,d):d
   layer.width=w*density;layer.height=h*density;layer.getContext('2d').scale(density,density)
  }
  solid.resize(base*d,phone);dirty=true
 }
 let px=0,py=0,mx=0,my=0
 window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return
  mx=e.clientX/w-.5;my=e.clientY/h-.5
 },{passive:true})
 function glow(c,x,y,rx,ry,alpha){
  c.save();c.translate(x,y);c.scale(rx,ry)
  const fill=c.createRadialGradient(0,0,0,0,0,1)
  fill.addColorStop(0,'rgba(255,80,8,'+alpha+')')
  fill.addColorStop(.44,'rgba(250,68,6,'+alpha*.34+')')
  fill.addColorStop(1,'rgba(220,53,5,0)')
  c.fillStyle=fill;c.fillRect(-1,-1,2,2);c.restore()
 }
 function light(x,y,size,open,move,t,lift){
  const c=ambient.getContext('2d')
  c.clearRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  glow(c,x,y+size*.05,size*.69,size*.45,.087+open*.06)
  let ground=y+size*(.335+lift+open*(phone?.815:.305))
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
  if(p<.31||p>.72){
   if(lastP>=.31&&lastP<=.72)labels.forEach(label=>label.style.opacity=0)
   return
  }
  const pins=phone?[[-.34,-1.025],[-.32,-.535],[-.19,0],[-.31,.55],[-.32,1.04]]:[[-.16,-.466],[.285,-.258],[-.194,.021],[.279,.23],[-.216,.421]]
  const offsets=[-.323,-.163,.004,.177,.327]
  const dims=labels.map(l=>[l.offsetWidth,l.offsetHeight,l.firstChild.offsetHeight])
  labels.forEach((label,i)=>{
   const [lw,lh,titleH]=dims[i]
   const alpha=(phone?ease(.39+i*.012,.445+i*.012,p)*(1-ease(.616,.68,p)):ease(.32+i*.024,.38+i*.024,p)*(1-ease(.62+i*.008,.68+i*.008,p)))
   label.style.opacity=alpha
   if(!alpha)return
   const s=i%2===0?-1:1
   const gap=phone?w*.041:Math.max(.04*w,Math.min(.07*w,(w-size-2*lw)*.34),(w-size*1.89)*.5)
   const left=phone?gap:s<0?gap:w-gap-lw
   const cy=y+(phone?size*pins[i][1]:Math.min(h,size*1.72)*offsets[i])
   const top=cy-lh/2+9*(1-alpha)
   label.style.left=label.style.top="0";label.style.transform="translate3d("+left+"px,"+top+"px,0)"
   const tx=x+size*pins[i][0],ty=y+size*pins[i][1]*open
   let ax=s<0?left+lw+6:left-9,ay=top+titleH/2
   if(phone){ax=left+lw+2;ay=cy}
   c.globalAlpha=alpha;c.lineWidth=1;c.strokeStyle='#ff6a1fc9'
   c.beginPath();c.moveTo(ax,ay)
   c.lineTo(ax+(tx-ax)*.48,ay)
   c.lineTo(tx,ty);c.stroke()
   glow(c,tx,ty,10,10,.7);c.fillStyle='#ff701a';c.beginPath();c.arc(tx,ty,3,0,2*Math.PI);c.fill()
  })
 }
 // The scroll position is native. Only the 3D scene has inertia. Integrate a
 // critically damped spring exactly so refresh rate does not affect the timing.
 let phase=-.58,entry=null,time=0,prev=0,dirty=true,lastP=-1
 let visible=true,progress=null,velocity=0,coast=0
 function tick(now){
  const dt=prev?Math.min(.085,(now-prev)*.001):0
  requestAnimationFrame(tick)
  prev=now
  if(!visible&&!dirty)return
  const goal=limit(scrollY/spacer)
  if(progress===null||pause||!visible||scrollY>spacer+.2*h){
   progress=goal;velocity=0
  }else if(progress!==goal||velocity){
   const k=21,f=Math.exp(-k*dt),error=progress-goal,j=velocity+k*error
   const next=goal+(error+j*dt)*f
   // Bound a single wheel flick so the model can settle before it opens.
   const speed=progress<.22?.58:1.18
   const delta=Math.max(-speed*dt,Math.min(speed*dt,next-progress))
   velocity=Math.abs(next-progress)>speed*dt?Math.sign(delta)*speed:(velocity-j*k*dt)*f
   progress=limit(progress+delta)
   if(Math.abs(goal-progress)<.00005&&Math.abs(velocity)<.002){progress=goal;velocity=0}
  }
  const p=progress
  if(!dirty&&(pause||p===1&&scrollY>spacer+h)&&p===lastP)return
  if(!pause)time+=dt
  const follow=1-Math.exp(-8*dt)
  px+=((pause?0:mx)-px)*follow;py+=((pause?0:my)-py)*follow
  // Carry the flick into the first part of the scroll, then slow to rest.
  if(!p){entry=null;coast=0}
  if(!pause){
   const speed=p?Math.exp(-coast*13):1
   phase=(phase+dt*Math.PI/6*speed)%(2*Math.PI)
   if(p)coast+=dt
  }
  if(p&&(!entry||coast<.55)){
   const next=dock(spin(phase))
   // Keep the same pair of equivalent corners near a symmetry boundary.
   if(!entry||next.reduce((v,n,i)=>v+n*entry[i],0)>.99)entry=next
  }
  const settle=ease(0,.218,p),lift=(1-settle)*.118
  let open=ease(.22,.463,p)*(1-ease(.637,.842,p))
  const move=ease(.824,.997,p),text=ease(.866,.984,p)
  if(pause)open=(p>=.248&&p<.742)?1:0
  const pose=entry?orientation(entry,settle,open):spin(phase)
  const fitted=phone?Math.min(.625*w,.362*h):Math.min(w*.502,h*.70)
  const small=phone?Math.min(.82*w,h*.545):Math.min(w*.45,h*.74)
  const initial=phone?Math.min(.988*w,.927*h):Math.min(.795*w,.925*h)
  const size=lerp(lerp(initial,fitted,ease(.002,phone?.23:.408,p)),small,ease(.735,.987,p))
  const x=w*(.5+(phone?.169*open:.246*move))+px*13
  const y=h*(.47+.03*open+(phone?-.11:.063)*move)+py*9+(pause?0:Math.sin(time*1.28)*3)
  unit.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0) scale('+size/base+')'
  back.style.transform='translate3d('+((x-w/2)*.86)+'px,'+(y+size*(.335+lift+open*(phone?.815:.305))-h*.814)+'px,0) scale('+(1.015+.045*move)+')'
  draw(pose,open)
  light(x,y,size,open,move,time,lift)
  if(dirty||p!==lastP||open>0)annotate(p,x,y,size,open)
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
  dirty=true
 }
 setMotion(pause)
 reduced.addEventListener('change',e=>setMotion(e.matches))
 motion.onclick=()=>setMotion(!pause)
 resize()
 window.addEventListener('resize',resize)
 window.addEventListener('scroll',()=>dirty=true,{passive:true})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(story)
 requestAnimationFrame(tick)
}
