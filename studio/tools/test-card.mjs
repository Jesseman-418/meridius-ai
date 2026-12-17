import assert from 'node:assert/strict'
import {spin,phaseAt,projection,basis,upright,tipHeight,handoff,tilt,camera,separation} from '../card.js'
const {abs,cos,sin,PI,hypot}=Math
const near=(a,b)=>assert(abs(a-b)<1e-8,`${a} != ${b}`)
const project=(q,x,y,z)=>basis(q)[0].map((_,i)=>[x,y,z].reduce((sum,v,k)=>sum+v*basis(q)[k][i],0))
const tip=[tipHeight*sin(upright),tipHeight*cos(upright),0]
const free=[2.32,-1.72,0]
const span=[free[0]*cos(upright)-free[1]*sin(upright),free[0]*sin(upright)+free[1]*cos(upright)]
for(let i=0;i<=1440;i++){
 const t=i/60,angle=phaseAt(t),q=spin(angle)
 for(const side of [-1,1]){
  const point=project(q,...tip.map(v=>v*side))
  near(point[0],side*tipHeight*sin(tilt));near(point[1],side*tipHeight*cos(tilt));near(point[2],0)
  const [X,Y,z]=project(q,...free.map(v=>v*side))
  const x=X*cos(tilt)-Y*sin(tilt),y=X*sin(tilt)+Y*cos(tilt)
  near(x,side*span[0]*cos(angle));near(y,side*span[1]);near(z,-side*span[0]*sin(angle))
 }
 const {az,s,c,roll}=projection(q)
 const X=free[0]*cos(az)-free[1]*sin(az)
 const Y=(free[0]*sin(az)+free[1]*cos(az))*s
 near(X*cos(roll+tilt)-Y*sin(roll+tilt),span[0]*cos(angle))
 near(X*sin(roll+tilt)+Y*cos(roll+tilt),span[1])
 const entry=projection(handoff(q,1))
 near(entry.az,.74);near(entry.s,sin(.64));near(entry.roll,-.198+.034*sin(1.48))
 for(let j=1;j<10;j++)near(hypot(...handoff(q,j/10)),1)
}
near(phaseAt(12)-phaseAt(0),2*PI)
assert(project(spin(.01),0,0,1)[0]>0)
near(tilt*180/PI,23.5)
for(let i=0;i<=840;i++){
 const p=i/840
 const {az,roll,s,c}=projection(camera(p))
 near(az,.74+.018*p);near(roll,-.198+.128*p+.034*sin(2*az))
 near(s,sin(.64-.212*p+.034*sin(2*(az-.74))))
 for(const phone of [true,false]){
  near(separation(p,phone),p*(phone?6.55:2.5))
  const y=(.482+separation(p,phone))*c
  const h=tipHeight*Math.hypot(s*cos(roll),sin(roll))+y*cos(roll)
  assert(h<(phone?2.6:1.55)*3.01)
  // Orthographic support of a rounded rectangular housing along screen X.
  const u=cos(az)*cos(roll)-sin(az)*s*sin(roll)
  const v=-sin(az)*cos(roll)-cos(az)*s*sin(roll)
  const x=1.78*abs(u)+1.18*abs(v)+.54*hypot(u,v)+abs(y*sin(roll))
  assert(x<3.01)
 }
}
console.log('Passed 1441 spin poses, 23.5° right tilt, both fixed tips, direction and 841 opening poses on desktop and phone.')
