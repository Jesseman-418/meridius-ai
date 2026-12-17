import {spin,phaseAt,offsets,createSolid} from './solid.js'
export function startSequence(){
 const el=s=>document.querySelector(s)
 const story=el('.story'),stage=el('.stage'),unit=el('.unit'),hero=el('.hero'),bar=el('#bar')
 const ambient=el('#ambient'),guides=el('#guides'),image=el('.device'),back=el('.backdrop')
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
  const active=solid.render(q,open,phone)
  image.hidden=active;surface.hidden=!active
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
 function glow(c,x,y,rx,ry,alpha){
  c.save();c.translate(x,y);c.scale(rx,ry)
  const fill=c.createRadialGradient(0,0,0,0,0,1)
  fill.addColorStop(0,'rgba(255,80,8,'+alpha+')')
  fill.addColorStop(.44,'rgba(250,68,6,'+alpha*.34+')')
  fill.addColorStop(1,'rgba(220,53,5,0)')
  c.fillStyle=fill;c.fillRect(-1,-1,2,2);c.restore()
 }
 function light(x,y,size,open,ground){
  const c=ambient.getContext('2d')
  c.clearRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  glow(c,x,y+size*.05,size*.69,size*.45,.087+open*.06)

  glow(c,x,ground,size*.48,size*.067,.24)
  glow(c,x,ground+1,size*.33,size*.014,.33)
  glow(c,x-size*.258,y+size*.075,size*.2,size*.085,.17)
  if(open){
   glow(c,x,y,size*.4,size*.42,open*.34)
   for(const [dx,dy] of offsets(phone))glow(c,x+size*dx*open,y+size*dy*open,size*.5,size*.42,.2*open)
  }
 }
 function annotate(p,x,y,size,open){
  const c=guides.getContext('2d')
  c.clearRect(0,0,w,h)
  if(p<.31||p>.72){
   if(lastP>=.31&&lastP<=.72)labels.forEach(label=>label.style.opacity=0)
   return
  }
  const pins=offsets(phone)
  const dims=labels.map(l=>[l.offsetWidth,l.offsetHeight,l.firstChild.offsetHeight])
  labels.forEach((label,i)=>{
   const [lw,lh,titleH]=dims[i]
   const alpha=(phone?ease(.39+i*.012,.445+i*.012,p)*(1-ease(.616,.68,p)):ease(.32+i*.024,.38+i*.024,p)*(1-ease(.62+i*.008,.68+i*.008,p)))
   label.style.opacity=alpha
   if(!alpha)return
   const s=i%2===0?-1:1
   const gap=phone?w*.041:Math.max(.046*w,(w-size*2.1-2*lw)*.37)
   const left=phone?gap:s<0?gap:w-gap-lw
   const cy=y+size*pins[i][1]*open
   const top=cy-lh/2+9*(1-alpha)
   label.style.left=label.style.top="0";label.style.transform="translate3d("+left+"px,"+top+"px,0)"
   const tx=x+size*(pins[i][0]*open+(phone?-1:s)*.105),ty=cy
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
 let time=0,prev=null,dirty=true,lastP=-1
 let visible=true,progress=null,velocity=0
 function tick(now){
  const elapsed=prev===null?0:(now-prev)*.001
  const dt=Math.min(.085,elapsed)
  requestAnimationFrame(tick)
  prev=now
  if(!visible&&!dirty)return
  const goal=limit(scrollY/spacer)
  if(progress===null||pause||!visible||scrollY>spacer+.2*h){
   progress=goal;velocity=0
  }else if(progress!==goal||velocity){
   const k=21,f=Math.exp(-k*dt),error=progress-goal,j=velocity+k*error
   const next=goal+(error+j*dt)*f
   const speed=1.18
   const delta=Math.max(-speed*dt,Math.min(speed*dt,next-progress))
   velocity=Math.abs(next-progress)>speed*dt?Math.sign(delta)*speed:(velocity-j*k*dt)*f
   progress=limit(progress+delta)
   if(Math.abs(goal-progress)<.00005&&Math.abs(velocity)<.002){progress=goal;velocity=0}
  }
  const p=progress
  if(!dirty&&(pause||p===1&&scrollY>spacer+h)&&p===lastP)return
  // One clock drives every frame, including scroll reversals. Only translation,
  // spacing and scale depend on scroll. Cap spring steps, never angular speed.
  if(!pause)time+=elapsed
  const phase=phaseAt(time)
  let open=ease(.12,.453,p)*(1-ease(.637,.866,p))
  const move=ease(.845,.997,p),text=ease(.866,.984,p)
  if(pause)open=(p>=.248&&p<.742)?1:0
  const pose=spin(phase)
  const small=phone?Math.min(.8*w,h*.40):Math.min(w*.45,h*.70)
  const initial=phone?Math.min(.988*w,.927*h):Math.min(.795*w,.925*h)
  const closed=lerp(initial,small,ease(.637,.864,p))
  const heightLimit=.94*h/(1+open*(phone?3.28:2.04))
  const widthLimit=phone?w/(1+.89*open):w/(1.2+1.65*open)
  const size=Math.min(closed,heightLimit,widthLimit)
  const x=w*(.5+(phone?.175*open:.246*move))
  const y=h*(.49+.01*open+(phone?-.145:.04)*move)
  const ground=y+size*(.465+open*(phone?1.64:1.02))
  unit.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0) scale('+size/base+')'
  back.style.transform='translate3d('+((x-w/2)*.86)+'px,'+(ground-h*.814)+'px,0) scale('+(1.015+.045*move)+')'
  draw(pose,open)
  if(dirty||p!==lastP)light(x,y,size,open,ground)
  if(dirty||p!==lastP)annotate(p,x,y,size,open)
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
 document.addEventListener('visibilitychange',()=>{prev=null})
 document.fonts.ready.then(()=>{dirty=true})
 window.addEventListener('resize',resize)
 window.addEventListener('scroll',()=>dirty=true,{passive:true})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(story)
 requestAnimationFrame(tick)
}
