// The pivot is the diagonal of the rectangular *mid-plane*. Roll the
// rounded slab upright, spin about Y, then lean the whole assembly to the right.
const {sin,cos,hypot,atan2,PI}=Math
const W=2.32,H=1.72,R=.54
export const upright=atan2(W-R,H-R)
export const tipHeight=hypot(W-R,H-R)+R
export const phaseAt=t=>-.45+t*PI/6
const rx=t=>[cos(t/2),sin(t/2),0,0]
const ry=t=>[cos(t/2),0,sin(t/2),0]
const rz=t=>[cos(t/2),0,0,sin(t/2)]
function mul([w,x,y,z],[a,b,c,d]){
 return [w*a-x*b-y*c-z*d,w*b+x*a+y*d-z*c,w*c-x*d+y*a+z*b,w*d+x*c-y*b+z*a]
}
export const tilt=23.5*PI/180
const lean=rz(-tilt)
export const spin=angle=>mul(lean,mul(ry(angle),rz(upright)))
export function basis([w,x,y,z]){
 return [[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],
         [2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],
         [2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]]
}
// Match the camera at frame 200 / 400 in tools/device.cpp. Only this
// short scroll handoff moves the camera. The original expansion follows.
// Same camera and separation curves as Cam in tools/device.cpp. Evaluate
// them continuously, including on the way back, without quantising to frames.
export function camera(p){
 const az=.74+.018*p
 const el=.64-.212*p+.034*sin(2*(az-.74))
 return mul(rz(-.198+.128*p+.034*sin(2*az)),mul(rx(el-PI/2),rz(az)))
}
const rest=camera(0)
export const separation=(open,phone)=>(phone?6.55:2.5)*open
const dot=(a,b)=>a.reduce((total,v,i)=>total+v*b[i],0)
export function handoff(q,t){
 if(t<=0)return q
 if(t>=1)return rest
 // Identical engraved covers on both sides allow the nearer face to open.
 const a=mul(q,basis(q)[2][2]<0?ry(PI):[1,0,0,0])
 const b=mul(a,rz(PI))
 let from=Math.abs(dot(a,rest))>=Math.abs(dot(b,rest))?a:b
 if(dot(from,rest)<0)from=from.map(v=>-v)
 const arc=Math.acos(Math.min(1,dot(from,rest)))
 if(arc<1e-7)return rest
 return from.map((v,i)=>(v*sin((1-t)*arc)+rest[i]*sin(t*arc))/sin(arc))
}
export function projection(q){
 const [u,v,n]=basis(q)
 const c=hypot(n[0],n[1])
 if(c<1e-7)return {az:atan2(u[1],u[0]),roll:0,s:1,c:0}
 return {az:atan2(-u[2],-v[2]),roll:atan2(-n[0],n[1]),s:n[2],c}
}
const silver=['#443d3b','#eee3da','#756863','#322824','#827570','#332e2e','#b5a6a2','#ffe0d6','#675552']
const metal=['#292324','#655756','#2b2220','#171313','#423734','#211c1c','#473a36','#a8572e','#482013']
const ember=['#6a2107','#ff4e00','#ffb460','#ff5706','#ff8432','#ff4900','#ff7122','#ffda94','#ff5c02']
const copper=['#522412','#ffa558','#7e3e26','#441c11','#cf7136','#67230b','#af4b19','#ff9a56','#7b2812']
const stops=[0,.044,.12,.32,.5,.68,.88,.956,1]

export function createCard(canvas,[texture,circuit,core]){
 const ctx=canvas.getContext('2d')
 const buffer=()=>typeof OffscreenCanvas==='function'?new OffscreenCanvas(1,1):document.createElement('canvas')
 const cap=buffer(),smallCap=buffer()
 {
  cap.width=texture.width;cap.height=texture.height
  const paint=cap.getContext('2d')
  paint.drawImage(texture,0,0)
  paint.setTransform(-1,0,0,-1,cap.width,cap.height);paint.globalAlpha=.5
  paint.drawImage(texture,0,0)
  // Pre-filter the engraved grooves once for small drawing buffers.

  smallCap.width=cap.width/2;smallCap.height=cap.height/2
  const miniature=smallCap.getContext('2d')
  miniature.imageSmoothingQuality='high'
  miniature.drawImage(cap,0,0,smallCap.width,smallCap.height)
 }
 const finDirections=Array.from({length:40},()=>[0,0])
 return function render(q,width,p=0,phone=false){

  const resolution=Math.round(Math.min(phone?1120:1820,width))
  // Reserve space once, so starting and reversing the opening never reallocates.
  const height=Math.round(resolution*(phone?2.6:1.55))
  if(canvas.width!==resolution)canvas.width=resolution
  if(canvas.height!==height)canvas.height=height
  const zoom=resolution/6.02
  const {az,roll,s,c}=projection(q)
  ctx.resetTransform()
  ctx.clearRect(0,0,resolution,height)
  const viewRoll=s<0?roll+PI:roll
  const faceAngle=s<0?PI-az:az
  ctx.setTransform(zoom,0,0,-zoom,resolution/2,height/2)
  ctx.rotate(viewRoll)
  const slope=Math.max(.00005,Math.abs(s))
  // At the edge-on crossing the two caps exchange depth order. Blend
  // into a symmetric reflection here so the lights do not switch ends.
  const edgeBlend=Math.max(0,1-Math.min(slope,c)/.22)*.5
  function ramp(extent,colors){
   const grad=ctx.createLinearGradient(-extent,0,extent,0)
   colors.forEach((color,i)=>{
    const opposite=colors[colors.length-1-i]
    if(edgeBlend){
     const rgb=[1,3,5].map(k=>Math.round(parseInt(color.slice(k,k+2),16)*(1-edgeBlend)+parseInt(opposite.slice(k,k+2),16)*edgeBlend))
     color='rgb('+rgb.join(',')+')'
    }
    grad.addColorStop(stops[i],color)
   })
   return grad
  }
  function plate(w,h,r,mid,depth,b,side,face,lit=false){
   const outline=new Path2D()
   const co=cos(faceAngle),si=sin(faceAngle)
   const half=(w-r)*Math.abs(co)+(h-r)*Math.abs(si)+r
   const low=c*(mid-depth/2),high=c*(mid+depth/2)
   // Follow the visible half of the housing from tangent to tangent.
   const a=Math.floor((PI-faceAngle)/(PI/2))
   const left=PI-faceAngle
   function corner(k,angle){
    const x=(w-r)*Math.sign(cos((k+.5)*PI/2))+r*cos(angle)
    const y=(h-r)*Math.sign(sin((k+.5)*PI/2))+r*sin(angle)
    return [x*co-y*si,(x*si+y*co)*slope]
   }
   const path=[]
   for(let k=a;k<=a+2;k++){
    const start=Math.max(k*PI/2,left),end=Math.min((k+1)*PI/2,left+PI)
    const steps=Math.max(1,Math.ceil((end-start)*22))
    for(let i=0;i<=steps;i++)path.push(corner(k,start+(end-start)*i/steps))
   }
   const wall=(y1,y2,style)=>{
    ctx.beginPath()
    for(let i=0;i<path.length;i++)ctx.lineTo(path[i][0],path[i][1]+y1)
    for(let i=path.length-1;i>=0;i--)ctx.lineTo(path[i][0],path[i][1]+y2)
    ctx.closePath();ctx.fillStyle=style;ctx.fill()
   }
   const edge=ramp(half,silver)
   wall(low,high+.006,ramp(half,side))
   if(b){
    const lip=Math.min(b*c,(high-low)*.45)
    wall(high-lip,high+.002,edge)
    wall(high-lip,high-lip*.79,'#100a0a85')
    wall(high-lip*.4,high,'#fff5e642')
    wall(low,low+lip*.45,'#94766d')
    if(lit){
     const seam=lit===1?low:high
     for(const [width,color] of [[.17,'#fe5b0914'],[.087,'#ff630024'],[.035,'#ff5b0338'],[.012,'#ff951cc0']]){
      wall(seam,seam+width*c*lit,color)
     }
    }
   }
   ctx.save()
   ctx.translate(0,high);ctx.scale(1,slope);ctx.rotate(faceAngle)
   outline.roundRect(-w,-h,2*w,2*h,r)
   ctx.clip(outline)

   if(face===cap||face===circuit||face===core){
    // The core texture includes the fin tips outside its circular centre.
    const extent=face===core?1.43:w
    const material=face===cap&&resolution<885?smallCap:face
    ctx.drawImage(material,-extent,face===core?-extent:-h,2*extent,face===core?2*extent:2*h)
    if(face!==cap){
     // Occlusion beneath the raised hub and a warm reflection on the board.
     if(face===core){
      const hub=ctx.createRadialGradient(0,0,.01,0,0,.985)
      ;['#29130fed','#f4a554ee','#411b0ced','#622509c5','#e48337aa','#57250bbb','#ff8f28db','#5b250deb'].forEach((col,i)=>hub.addColorStop([0,.19,.22,.26,.54,.91,.96,1][i],col))
      ctx.fillStyle=hub;ctx.fill(outline)
      ctx.lineWidth=.013;ctx.strokeStyle='#ffcb826b'
      for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(0,0,.48+.061*i,0,2*PI);ctx.stroke()}
     }
     if(face===circuit){
      const shadow=ctx.createRadialGradient(0,0,.17,0,0,1.72)
      shadow.addColorStop(0,'#f84f0c80');shadow.addColorStop(.63,'#180803a0');shadow.addColorStop(1,'#0b040100')
      ctx.fillStyle=shadow;ctx.fill(outline)
     }
     ctx.restore();return
    }
    if(lit===-1){
     ctx.fillStyle='#3d1a0a88';ctx.fill(outline)
     const heat=ctx.createRadialGradient(0,0,.06,0,0,1.72)
     heat.addColorStop(0,'#ff5800ee');heat.addColorStop(.45,'#ff500062');heat.addColorStop(1,'#fd450000')
     ctx.fillStyle=heat;ctx.fill(outline)
     ctx.restore();return
    }

    // Anchor highlights to the studio instead of the spinning metal.
    // A recessed edge inside the machined rim.
    ctx.lineWidth=.024;ctx.strokeStyle='#160d0bdb';ctx.stroke(outline)
    ctx.lineWidth=.008;ctx.strokeStyle='#fff1dccc';ctx.stroke(outline)
    ctx.resetTransform()
    const cx=resolution/2-sin(viewRoll)*high*zoom,cy=height/2-cos(viewRoll)*high*zoom
    const travel=(sin(viewRoll)*c*.23+cos(viewRoll)*c*.13)*resolution
    const sheen=ctx.createLinearGradient(cx-resolution*.42+travel,cy-resolution*.28,cx+resolution*.42+travel,cy+resolution*.28)
    ;['#eee6db51','#756a5d0a','#08070b63','#15141a17','#fff4ec47','#ffffff00','#ff904632'].forEach((col,i)=>sheen.addColorStop(i/6,col))
    ctx.fillStyle=sheen;ctx.fillRect(0,0,resolution,height)
    // Narrow studio strip reflected as the housing skims the camera.
    if(slope<.48){
     ctx.globalAlpha=.37*(1-slope/.48)
     ctx.fillStyle='#b5beca';ctx.fillRect(0,0,resolution,height)
    }
   }else{ctx.fillStyle=face;ctx.fill(outline)}
   ctx.restore()
  }
  const gap=separation(p,phone)
  plate(W,H,R,-.257-gap,.45,.049,metal,p?cap:'#291a15',-1)
  if(p>0){
   const dz=.26+gap
   plate(1.99,1.46,.42,-.53*dz-.066,.16,.025,metal,circuit)
   // Project the forty radial fins in depth order around the copper core.
   const fins=finDirections
   const turn=PI/2+faceAngle-Math.round(faceAngle*20/PI)*PI/20
   for(let i=0;i<40;i++){
    const a=turn+(i%2?1:-1)*Math.ceil(i/2)*PI/20
    fins[i][0]=cos(a);fins[i][1]=sin(a)
   }
   const half=.354*p
   const finLight=ctx.createLinearGradient(-1.43,0,1.43,0)
   ;['#53281c','#ea7731','#7e2c09','#ffad56','#551b0d','#d25d1e','#53291a'].forEach((color,i)=>finLight.addColorStop(i/6,color))
   function fin([x,y]){
    const a=y*slope,b=half*c
    ctx.beginPath()
    ctx.moveTo(x*.96,a*.96-b);ctx.lineTo(x*1.43,a*1.43-b)
    ctx.lineTo(x*1.43,a*1.43+b);ctx.lineTo(x*.96,a*.96+b);ctx.closePath()
    ctx.fillStyle=finLight;ctx.fill();ctx.strokeStyle=x<0?'#ffb573':'#df6631';ctx.lineWidth=.016;ctx.stroke()
    ctx.beginPath();ctx.moveTo(x*.96,a*.96+b);ctx.lineTo(x*1.43,a*1.43+b)
    ctx.strokeStyle='#ffc882';ctx.lineWidth=.022;ctx.stroke()
   }

   for(let i=0;i<20;i++)fin(fins[i])
   plate(.985,.985,.985,0,half*2,0,ember,core)
   for(let i=20;i<40;i++)fin(fins[i])
   const glass=ctx.createLinearGradient(-2,0,2,.5)
   ;['#cb876a42','#8b524022','#dd582e24','#ffad6b44','#79463922'].forEach((color,i)=>glass.addColorStop(i/4,color))
   ctx.globalAlpha=.43
   plate(2.17,1.58,.48,dz*.53-.155,.16,.024,metal,glass)
   ctx.globalAlpha=1
   const disk=ctx.createRadialGradient(0,0,.05,0,0,1.08)
   ;['#fff5cf','#ffbf65','#ea6023','#ba4713','#9c3915','#fcc67e','#67210a','#ff9e56'].forEach((color,i)=>disk.addColorStop([0,.24,.58,.82,.88,.897,.925,1][i],color))
   plate(1.08,1.08,1.08,dz*.53+.0055,.125,.018,copper,disk)
  }
  if(gap<.24){
   ctx.globalAlpha=1-Math.min(1,gap/.24)
   plate(2.27,1.67,.52,0,.096,0,ember,'#ff630b')
   ctx.globalAlpha=1
  }
  plate(W,H,R,.257+gap,.45,.049,metal,cap,1)
  return true
 }
}
