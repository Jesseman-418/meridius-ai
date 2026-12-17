// Column vectors are the three local axes as seen from the camera.
// Dimensions include both 0.45 shells and the 0.064 illuminated gasket.
const {sin,cos,hypot,atan2,PI}=Math
const W=2.32,H=1.72,D=.482, tilt=23.44*PI/180
const diagonal=[W,H,D].map(x=>x/hypot(W,H,D))
const axis=(i,t)=>[cos(t/2),...diagonal.map((v,k)=>sin(t/2)*(i===-1?v:+(k===i)))]
function mul([w,x,y,z],[a,b,c,d]){
 return [w*a-x*b-y*c-z*d,w*b+x*a+y*d-z*c,w*c-x*d+y*a+z*b,w*d+x*c-y*b+z*a]
}
const camera=(yaw,elevation,roll)=>mul(axis(2,roll),mul(axis(0,elevation-PI/2),axis(2,yaw)))
const globe=camera(atan2(W,H),.93,-tilt)
const rest=camera(.74,.64,-.164)
export const spin=phase=>mul(globe,axis(-1,phase))
function matrix([w,x,y,z]){
 return [[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],
         [2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],
         [2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]]
}
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
// Each face has the same engraving. Choose the closest equivalent pose once,
// so an interruption on the far side never makes the unit rewind half a turn.
export function dock(q){
 const poses=[q,...[0,1,2].map(i=>mul(q,axis(i,PI)))]
 const a=poses.sort((x,y)=>Math.abs(dot(y,rest))-Math.abs(dot(x,rest)))[0]
 return dot(a,rest)<0?a.map(v=>-v):a
}
export function orientation(q,t,open){
 if(t>=1)return camera(.74+.018*open,.64-.212*open,-.164+.128*open)
 const angle=Math.acos(Math.min(1,dot(q,rest)))
 if(angle<1e-6)return rest
 return q.map((v,i)=>(v*sin((1-t)*angle)+rest[i]*sin(t*angle))/sin(angle))
}
export function projection(q){
 const [u,v,n]=matrix(q)
 const az=atan2(-u[2],-v[2])
 return {az,roll:atan2(-n[0],n[1]),s:n[2],c:hypot(n[0],n[1])}
}
const silver=['#443d3b','#eee3da','#756863','#322824','#827570','#332e2e','#b5a6a2','#ffe0d6','#675552']
const metal=['#292324','#655756','#2b2220','#171313','#423734','#211c1c','#473a36','#a8572e','#482013']
const ember=['#6a2107','#ff4e00','#ffb460','#ff5706','#ff8432','#ff4900','#ff7122','#ffda94','#ff5c02']
const copper=['#522412','#ffa558','#7e3e26','#441c11','#cf7136','#67230b','#af4b19','#ff9a56','#7b2812']
const stops=[0,.044,.12,.32,.5,.68,.88,.956,1]
export function createSolid(canvas,onReady){
 const ctx=canvas.getContext('2d',{alpha:false})
 let ready=false,previous=null
 const maps={}
 Promise.all([0,4,5].map(i=>{
  const img=maps[i]=new Image()
  img.src='/metal-'+i+'.webp'
  return img.decode()
 })).then(()=>{
  // Both ends of the housing have the same finish. Average opposite
  // softboxes once, so the half-turn symmetry also holds for lighting.
  const cap=document.createElement('canvas')
  cap.width=maps[0].width;cap.height=maps[0].height
  const paint=cap.getContext('2d')
  paint.drawImage(maps[0],0,0);paint.globalAlpha=.5
  paint.setTransform(-1,0,0,-1,cap.width,cap.height)
  paint.drawImage(maps[0],0,0)
  maps[0]=cap
  ready=true;onReady()
 }).catch(()=>onReady())
 function resize(width,portrait){
  previous=null
  const ratio=portrait?2.62:1.55
  canvas.width=Math.round(Math.min(width,portrait?850:1280))
  canvas.height=Math.round(canvas.width*ratio)
 }
 function render(q,p,portrait){
  if(!ready)return false
  if(previous&&previous.p===p&&q.every((v,i)=>v===previous.q[i]))return true
  previous={p,q}
  const {az,roll,s,c}=projection(q)
  const zoom=canvas.width/6.02
  ctx.resetTransform()
  ctx.fillStyle='#000';ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(zoom,-zoom);ctx.rotate(roll)
  // Work in an unrolled camera plane. The transform of the face is a
  // rotation followed by the orthographic foreshortening of its Y axis.
  const faceAngle=s<0?PI-az:az
  if(s<0)ctx.rotate(PI)
  const slope=Math.max(.00005,Math.abs(s))
  // At the edge-on crossing the two caps exchange depth order. Blend
  // into a symmetric reflection here so the lights do not switch ends.
  const edgeBlend=Math.max(0,1-slope/.22)*.5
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
   if(typeof face==='number'){
    ctx.drawImage(maps[face],-w,-h,2*w,2*h)
    if(face===0){
     // A screen-space softbox sweeps over the engraving as the slab turns.
     ctx.save();ctx.rotate(-faceAngle)
     const sheen=ctx.createLinearGradient(-half,-.35,half,.35)
     ;['#dfd8d042','#756a5d0a','#0502014f','#12100d0a','#ffefe234','#ffffff00','#ff87402c'].forEach((col,i)=>sheen.addColorStop(i/6,col))
     ctx.fillStyle=sheen;ctx.fillRect(-4,-4,8,8)
     ctx.restore()
    }
   }else{ctx.fillStyle=face;ctx.fill(outline)}
   if(b){
    ctx.strokeStyle=edge;ctx.lineWidth=b*.78;ctx.stroke(outline)
   }
   ctx.restore()
  }
  const z=D-.225+(portrait?6.55:2.5)*p
  const shell=sign=>plate(W,H,.54,sign*z,.45,.049,metal,sign<0&&!p?"#221512":0,sign)
  shell(-1)
  if(p>.0001){
   const spread=z-(D-.225)
   ctx.globalAlpha=Math.min(1,spread*5)
   plate(1.99,1.46,.42,-.53*spread,.16*Math.min(1,spread*2),.022,metal,5)
   // Finned copper heat sink, sorted by distance to the viewer.
   const fins=[]
   for(let i=0;i<40;i++){
    const angle=i*PI/20+az
    fins.push([cos(angle),sin(angle)])
   }
   const half=.406*p
   function fin([x,y]){
    const a=y*s,b=half*c
    ctx.beginPath();ctx.moveTo(x*.92,a*.92-b);ctx.lineTo(x*1.43,a*1.43-b);ctx.lineTo(x*1.43,a*1.43+b);ctx.lineTo(x*.92,a*.92+b);ctx.closePath()
    const grad=ctx.createLinearGradient(x*.94,a*.94,x*1.43,a*1.43)
    grad.addColorStop(0,'#ffad2a');grad.addColorStop(.4,'#bd521b');grad.addColorStop(1,'#6e3322')
    ctx.fillStyle=grad;ctx.fill();ctx.strokeStyle='#f89052';ctx.lineWidth=.018;ctx.stroke()
   }
   fins.sort((a,b)=>b[1]-a[1])
   fins.slice(0,20).forEach(fin)
   plate(.98,.98,.98,0,half*2,0,ember,4)
   fins.slice(20).forEach(fin)
   plate(2.17,1.58,.48,.53*spread-.11,.16,.028,metal,'#99431e42')
   const disk=ctx.createRadialGradient(0,0,.1,0,0,1.08)
   disk.addColorStop(0,'#ffa24c');disk.addColorStop(1,'#bb4a1a')
   plate(1.08,1.08,1.08,.53*spread+.04,.125,.025,copper,disk)
   ctx.globalAlpha=Math.max(0,1-spread*2)
  }
  plate(2.28,1.68,.52,0,.096,0,ember,'#ff630b')
  ctx.globalAlpha=1
  shell(1)
  return true
 }
 return {render,resize}
}
