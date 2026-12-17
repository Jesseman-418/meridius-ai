import assert from 'node:assert/strict'
import {spin,phaseAt,projection,basis,upright,tipHeight,handoff} from '../card.js'
const {abs,cos,sin,PI,hypot}=Math
const near=(a,b)=>assert(abs(a-b)<1e-8,`${a} != ${b}`)
const project=(q,x,y,z)=>basis(q)[0].map((_,i)=>[x,y,z].reduce((sum,v,k)=>sum+v*basis(q)[k][i],0))
const tip=[tipHeight*sin(upright),tipHeight*cos(upright),0]
const free=[2.32,-1.72,0]
const span=project(spin(0),...free)
for(let i=0;i<=1440;i++){
 const t=i/60,angle=phaseAt(t),q=spin(angle)
 for(const side of [-1,1]){
  const point=project(q,...tip.map(v=>v*side))
  near(point[0],0);near(point[1],side*tipHeight);near(point[2],0)
  const [x,y,z]=project(q,...free.map(v=>v*side))
  near(x,side*span[0]*cos(angle));near(y,side*span[1]);near(z,-side*span[0]*sin(angle))
 }
 const {az,s,c,roll}=projection(q)
 const X=free[0]*cos(az)-free[1]*sin(az)
 const Y=(free[0]*sin(az)+free[1]*cos(az))*s
 near(X*cos(roll)-Y*sin(roll),span[0]*cos(angle))
 near(X*sin(roll)+Y*cos(roll),span[1])
 const entry=projection(handoff(q,1))
 near(entry.az,.74);near(entry.s,sin(.64));near(entry.roll,-.198+.034*sin(1.48))
 for(let j=1;j<10;j++)near(hypot(...handoff(q,j/10)),1)
}
near(phaseAt(12)-phaseAt(0),2*PI)
assert(project(spin(.01),0,0,1)[0]>0)
console.log('Passed 1441 poses: fixed tips, free corners move on horizontal circles, front moves right, original expansion entry.')
