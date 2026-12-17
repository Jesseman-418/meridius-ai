import {createCard} from './card.js'

let draw
self.onmessage=({data})=>{
 if(data.surface){
  draw=createCard(data.surface,data.maps)
  return
 }
 draw(...data)
 self.postMessage('painted')
}
