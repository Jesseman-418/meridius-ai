import {createCard,spin,phaseAt,handoff,tipHeight} from './card.js'
// Orthographic views of the five solids in tools/device.cpp. Only a small
// working set is decoded, so a phone never needs 265 full-size canvases.
export function startSequence(){
 const el=s=>document.querySelector(s)
 const story=el('.story'),stage=el('.stage'),unit=el('.unit'),hero=el('.hero'),bar=el('#bar')
 const ambient=el('#orbits'),guides=el('#guides'),image=el('.device'),back=el('.backdrop')
 const labels=[...document.querySelectorAll('.notes>div')]
 const surface=el('#device'),ctx=surface.getContext('2d',{alpha:false})
 const renderCard=createCard(surface,()=>{dirty=true})
 const bridge=new Image()
 bridge.src='/device-0.webp'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let pause=reduced.matches||!!navigator.connection?.saveData
 const motion=el('#motion')
 const limit=v=>Math.max(0,Math.min(1,v))
 const ease=(a,b,n)=>{const k=limit((n-a)/(b-a));return k*k*(3-2*k)}
 const lerp=(a,b,x)=>a+(b-a)*x
 const chunks=new Map(),decoded=new Map(),waiting=new Set()
 let wanted=-1,shown=-1,broken=false,visible=true
 const group=i=>Math.floor(i/20)*20
 function load(start){
  if(chunks.has(start))return chunks.get(start)
  const request=fetch('/unit-'+start+'.bin').then(res=>{
   if(!res.ok)throw Error('Frame unavailable')
   return res.arrayBuffer()
  }).then(ab=>{
   let pieces=[],pos=0
   const view=new DataView(ab)
   while(pos<ab.byteLength){
    const len=view.getUint32(pos,true);pos+=4
    pieces.push(new Blob([new Uint8Array(ab,pos,len)],{type:'image/webp'}))
    pos+=len
   }
   return pieces
  })
  chunks.set(start,request)
  return request
 }
 function paint(i){
  const frame=decoded.get(i)
  if(!frame||i===shown)return
  if(surface.width!==frame.width||surface.height!==frame.height){surface.width=frame.width;surface.height=frame.height}
  ctx.drawImage(frame,0,0);shown=i
  image.hidden=true
  surface.hidden=false
 }
 async function decode(i){
  if(waiting.has(i)||decoded.has(i)||broken)return
  waiting.add(i)
  try{
   const pieces=await load(group(i)),b=pieces[i%20]
   let frame
   if('createImageBitmap' in window)frame=await createImageBitmap(b)
   else {frame=new Image();frame.src=URL.createObjectURL(b);await frame.decode();URL.revokeObjectURL(frame.src)}
   decoded.set(i,frame)
   if(wanted>=0&&(i===wanted||(!decoded.has(wanted)&&Math.abs(wanted-i)<Math.abs(wanted-shown))))paint(i)
   if(decoded.size>12){
    for(const [id,old] of decoded){
     if(id!==wanted&&id!==shown){old.close?.();decoded.delete(id);break}
    }
   }
  }catch{broken=true;staticView()}
  finally{waiting.delete(i)}
 }
 function staticView(){
  image.hidden=false;surface.hidden=true
  const src=wanted>=435?'/device-484.webp':wanted>=235&&wanted<400?'/device-284.webp':'/device-0.webp'
  if(image.getAttribute('src')!==src)image.src=src
  image.style.aspectRatio=wanted>=435?'608/1580':wanted>=235&&wanted<400?'800/1240':'4/3'
 }
 function draw(i){
  if(broken||pause){wanted=i;staticView();return}
  if(i===wanted&&!surface.hidden&&shown===i)return
  const step=i>wanted?1:-1
  wanted=i
  if(decoded.has(i))paint(i);else decode(i)
  if(i>=200&&i%200+step<=84&&i%200+step>=0)decode(i+step)
 }
 let w,h,d,base,phone,tiny,spacer
 function resize(){
  w=stage.offsetWidth;h=stage.offsetHeight
  d=Math.min(devicePixelRatio,1.65)
  base=unit.offsetWidth
  phone=w<=740&&h>w*.84
  tiny=h<530&&!phone
  spacer=story.offsetHeight-h
  for(const layer of [ambient,guides]){
   layer.width=w*d;layer.height=h*d;layer.getContext('2d').scale(d,d)
  }
  shown=-1;dirty=true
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
   const gap=phone?w*.041:Math.max(.04*w,Math.min(.07*w,(w-size-2*label.offsetWidth)*.34),(w-size*1.89)*.5)
   const left=phone?gap:s<0?gap:w-gap-label.offsetWidth
   const cy=y+(phone?size*pins[i][1]:Math.min(h,size*1.72)*offsets[i])
   const top=cy-label.offsetHeight/2+9*(1-alpha)
   label.style.left=left+'px';label.style.top=top+'px'
   const tx=x+size*pins[i][0],ty=y+size*pins[i][1]*open
   let ax=s<0?left+label.offsetWidth+6:left-9,ay=top+label.firstChild.offsetHeight/2
   if(phone){ax=left+label.offsetWidth+2;ay=cy}
   c.globalAlpha=alpha;c.lineWidth=1;c.strokeStyle='#ff6a1fc9'
   c.beginPath();c.moveTo(ax,ay)
   c.lineTo(ax+(tx-ax)*.48,ay)
   c.lineTo(tx,ty);c.stroke()
   glow(c,tx,ty,10,10,.7);c.fillStyle='#ff701a';c.beginPath();c.arc(tx,ty,3,0,2*Math.PI);c.fill()
  })
 }
 let spinTime=0,time=0,prev=null,dirty=true,lastP=-1,approach=null
 function tick(now){
  const dt=prev===null?0:now-prev
  requestAnimationFrame(tick)
  prev=now
  if(!visible&&!dirty)return
  const goal=limit(scrollY/spacer)
  // Only ease the opening handoff. At the service reveal the original
  // scroll mapping, frames, size and labels take over unmodified.
  if(approach===null||pause||goal>.20||!visible)approach=goal
  else if(approach!==goal){
   const step=Math.min(dt,50)*.00046
   const change=(goal-approach)*(1-Math.exp(-dt/53))
   approach+=Math.max(-step,Math.min(step,change))
   if(Math.abs(approach-goal)<.00005)approach=goal
  }
  const p=approach
  if(!dirty&&(pause||p===1&&scrollY>spacer+h)&&p===lastP)return
  if(!pause)time+=dt*.001
  const follow=1-Math.exp(-dt/240)
  px+=((pause?0:mx)-px)*follow;py+=((pause?0:my)-py)*follow
  const align=pause?1:ease(0,.119,p)
  if(!pause&&p===0)spinTime+=dt*.001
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
  const floor=lerp(tipHeight/6.02+.016,.335+open*(phone?.815:.305),align)
  unit.style.transform='translate3d('+(x-w/2)+'px,'+(y-h/2)+'px,0) scale('+size/base+')'
  back.style.transform='translate3d('+((x-w/2)*.86)+'px,'+(y+size*floor-h*.814)+'px,0) scale('+(1.015+.045*move)+')'
  if(!pause&&p<.12){
   wanted=shown=-1
   const ready=renderCard(handoff(spin(phaseAt(spinTime)),align),base*d)
   if(ready){
    image.hidden=true;surface.hidden=false
    if(p>.099&&bridge.naturalWidth){
     const n=surface.width
     ctx.resetTransform();ctx.globalAlpha=ease(.099,.119,p)
     ctx.drawImage(bridge,0,n/8,n,n*.75);ctx.globalAlpha=1
    }
   }else staticView()
   if(p>0&&!broken)decode(phone?400:200)
  }else{
   const frame=open>0?(phone?400:200)+Math.round(open*84):0
   draw(frame)
  }
  light(x,y,size,open,move,time,floor)
  if(dirty||p!==lastP||open>0)annotate(p,x,y,size,open)
  if(dirty||p!==lastP){
   hero.style.opacity=text;hero.style.transform='translateY('+(1-text)*22+'px)'
   hero.inert=text<.4
   bar.inert=p<.915
   bar.classList.toggle('visible',p>=.915)
  }
  bar.classList.toggle('solid',scrollY>spacer+20)
  if(p>.007&&p<.86&&!pause&&!broken){
   const low=phone?400:200
   const advance=lastP>p?-20:20
   const next=group(low+Math.round(open*84))+advance
   if(next>=low&&next<=low+80)load(next).catch(()=>{})
   if(p<.15)load(low).catch(()=>{})
  }
  if(p<.91&&lastP>=.91&&el('.menu').getAttribute('aria-expanded')==='true')el('.menu').click()
  lastP=p;dirty=false
 }
 function setMotion(off){
  pause=off;motion.textContent=off?'Enable motion':'Pause motion'
  if(!off){wanted=-1;shown=-1}
  dirty=true
 }
 setMotion(pause)
 reduced.addEventListener('change',e=>setMotion(e.matches))
 motion.onclick=()=>setMotion(!pause)
 resize()
 document.addEventListener('visibilitychange',()=>{prev=null})
 window.addEventListener('resize',resize)
 window.addEventListener('scroll',()=>dirty=true,{passive:true})
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true}).observe(story)
 requestAnimationFrame(tick)
}
