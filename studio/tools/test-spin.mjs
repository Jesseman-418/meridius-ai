import assert from 'node:assert/strict'
import {phaseAt,spin,projection,period,offsets} from '../solid.js'
const {sin,cos,hypot,PI}=Math
const delta=(a,b)=>hypot(...a.map((v,i)=>v-b[i]))
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0)
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const project=(q,[x,y,z])=>{
 const {az,roll,s,c}=projection(q)
 const a=x*cos(az)-y*sin(az),b=x*sin(az)+y*cos(az)
 return [a*cos(roll)-(b*s+c*z)*sin(roll),a*sin(roll)+(b*s+c*z)*cos(roll),s*z-b*c]
}
const corner=[2.32,1.72,.482]
const fixed=project(spin(0),corner)
const axis=fixed.map(v=>v/hypot(...fixed))
assert(Math.abs(Math.atan2(axis[0],axis[1])*180/PI-23.44)<1e-8)
assert.equal(period,12)
// Track an off-axis landmark in 3D so a reversed turn cannot pass a test
// that checks only the two endpoints of the axle.
const marker=[1.72,-2.32,0]
for(const hz of [24,60,120,144]){
 let prev=project(spin(phaseAt(0)),marker)
 for(let i=1;i<=period*hz*2;i++){
  const q=spin(phaseAt(i/hz))
  assert(delta(project(q,corner),fixed)<1e-10)
  const current=project(q,marker)
  const signed=Math.atan2(dot(axis,cross(prev,current)),dot(prev,current))
  assert(Math.abs(signed-2*PI/(period*hz))<1e-10)
  if(i%(hz*period)===0)assert(delta(current,project(spin(phaseAt(0)),marker))<1e-10)
  prev=current
 }
}
for(const phone of [false,true]){
 const layers=offsets(phone)
 assert.equal(layers.length,5)
 for(let i=1;i<5;i++)assert(layers[i][1]>layers[i-1][1])
}
console.log('Passed: fixed 23.44° axis, uninterrupted +30°/s over two turns at 24, 60, 120 and 144 Hz.')
