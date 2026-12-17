import {createCard} from './card.js'

// One outstanding draw, one replaceable pose. Never queue stale scroll frames.
export function renderer(element,refresh){
 let surface=element,draw,worker,connected=false,busy=false,pending,latest,painted=false
 const images=[0,5,4].map(n=>{
  const img=new Image()
  img.src='/metal-'+n+'.webp'
  return img
 })
 function send(pose){
  busy=true
  worker.postMessage(pose)
 }
 function fallback(){
  if(worker){
   worker.terminate()
   worker=null
   const replacement=surface.cloneNode(false)
   surface.replaceWith(replacement)
   surface=replacement
  }
  draw=createCard(surface,images)
  refresh()
 }
 async function init(){
  // Fetch the worker in parallel with texture decoding on a cold visit.
  if(surface.transferControlToOffscreen&&window.createImageBitmap&&window.Worker){
   try{
    worker=new Worker(new URL('./device-worker.js',import.meta.url),{type:'module'})
    worker.onerror=()=>{
     if(connected)fallback()
     else {worker?.terminate();worker=null}
    }
   }catch{worker=null}
  }
  await Promise.all(images.map(img=>img.decode()))
  if(!worker)return fallback()
  try{
   const maps=await Promise.all(images.map(i=>createImageBitmap(i)))
   if(!worker)return fallback()
   worker.onmessage=()=>{
    busy=false
    if(!painted){painted=true;refresh()}
    if(pending){const pose=pending;pending=null;send(pose)}
   }
   const offscreen=surface.transferControlToOffscreen()
   worker.postMessage({surface:offscreen,maps},[offscreen,...maps])
   connected=true
   if(latest)send(latest)
  }catch{fallback()}
 }
 init().catch(()=>{worker?.terminate();worker=null;refresh()})
 return {
  get surface(){return surface},
  render(...pose){
   latest=pose
   if(draw)return draw(...pose)
   if(connected&&worker){
    if(busy)pending=pose
    else send(pose)
   }
   return painted
  }
 }
}
