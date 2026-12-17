// The pivot is the diagonal of the rectangular *mid-plane*. Roll the
// rounded slab upright, then spin only about world Y. Front moves right.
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
export const spin=angle=>mul(ry(angle),rz(upright))
export function basis([w,x,y,z]){
 return [[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],
         [2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],
         [2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]]
}
// Match the camera at frame 200 / 400 in tools/device.cpp. Only this
// short scroll handoff moves the camera. The original expansion follows.
const rest=mul(rz(-.198+.034*sin(1.48)),mul(rx(.64-PI/2),rz(.74)))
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
const stops=[0,.044,.12,.32,.5,.68,.88,.956,1]

export function createCard(canvas,onReady){
 const ctx=canvas.getContext('2d',{alpha:false})
 const texture=new Image()
 texture.src='/metal-0.webp'
 let cap=null
 texture.decode().then(()=>{
  cap=document.createElement('canvas')
  cap.width=texture.width;cap.height=texture.height
  const paint=cap.getContext('2d')
  paint.drawImage(texture,0,0)
  paint.setTransform(-1,0,0,-1,cap.width,cap.height);paint.globalAlpha=.5
  paint.drawImage(texture,0,0)
  onReady()
 }).catch(()=>onReady())
 return function render(q,width){
  if(!cap)return false
  const resolution=Math.round(Math.min(1280,width))
  if(canvas.width!==resolution||canvas.height!==resolution)canvas.width=canvas.height=resolution
  const zoom=resolution/6.02
  const {az,roll,s,c}=projection(q)
  ctx.resetTransform()
  ctx.fillStyle='#000';ctx.fillRect(0,0,resolution,resolution)
  const viewRoll=s<0?roll+PI:roll
  const faceAngle=s<0?PI-az:az
  ctx.setTransform(zoom,0,0,-zoom,resolution/2,resolution/2)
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
    const steps=Math.max(1,Math.ceil((end-start)*16))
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

   if(face===cap){
    ctx.drawImage(cap,-w,-h,2*w,2*h)
    // Anchor highlights to the studio instead of the spinning metal.
    ctx.resetTransform()
    const sheen=ctx.createLinearGradient(resolution*.12,resolution*.2,resolution*.88,resolution*.8)
    ;['#dfd8d045','#756a5d0a','#0502014f','#12100d0a','#ffefe234','#ffffff00','#ff87402c'].forEach((col,i)=>sheen.addColorStop(i/6,col))
    ctx.fillStyle=sheen;ctx.fillRect(0,0,resolution,resolution)
   }else{ctx.fillStyle=face;ctx.fill(outline)}
   ctx.restore()
  }
  plate(W,H,R,-.257,.45,.049,metal,'#291a15',-1)
  plate(2.27,1.67,.52,0,.096,0,ember,'#ff630b')
  plate(W,H,R,.257,.45,.049,metal,cap,1)
  return true
 }
}
