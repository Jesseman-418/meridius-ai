import assert from 'node:assert/strict'
import {spin,dock,orientation,projection} from '../solid.js'
const {sin,cos,hypot,PI}=Math
function project(q,x,y,z){
 const {az,roll,s,c}=projection(q)
 const a=x*cos(az)-y*sin(az), b=x*sin(az)+y*cos(az)
 return [a*cos(roll)-(b*s+c*z)*sin(roll),a*sin(roll)+(b*s+c*z)*cos(roll),s*z-b*c]
}
const delta=(a,b)=>hypot(...a.map((v,i)=>v-b[i]))
const corner=q=>project(q,2.32,1.72,.482)
const fixed=corner(spin(0))
assert(Math.abs(Math.atan2(fixed[0],fixed[1])*180/PI-23.44)<1e-8)
let min=1,max=-1
for(let i=0;i<=720;i++){
 const q=spin(i*PI/360)
 assert(delta(corner(q),fixed)<1e-10)
 const {s}=projection(q)
 min=Math.min(min,s);max=Math.max(max,s)
 const entry=dock(q)
 let prev=corner(entry)
 for(let j=1;j<=100;j++){
  const current=corner(orientation(entry,j/100,0))
  assert(delta(current,prev)<.07)
  prev=current
 }
}
assert(min<-.75&&max>.75)
console.log('Axis locked at 23.44°, both sides visible, 721 scroll entry poses verified.',min,max)
