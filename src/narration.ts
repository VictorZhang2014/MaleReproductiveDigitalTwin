/// <reference types="vite/client" />
// Vite emits relative MP3 URLs for deployment and data URLs for single-file builds.
const files=import.meta.glob<string>('./audio/*/*.mp3',{eager:true,query:'?url',import:'default'})
const tracks=['development','bilateral','interruption','unilateral','normal','tesa','micro-tese']
import {audioLanguage,onLanguageChange,tr} from './i18n'
// Keep English playback available while an optional language is being prepared.
function resolveAudio(index=-1){
 const lang=audioLanguage()
 if(index<0)return lang
 return [lang,'en','zh'].find(l=>files['./audio/'+l+'/'+tracks[index]+'.mp3'])??lang
}
let audioLocale=resolveAudio()
const player=new Audio()
const seconds=()=>track>=5?7:6
let track=-1,active=false,failed=false,revision=0
let caption:{target:HTMLElement,step:number,zh:string}|undefined
function updateCaption(){
 if(!caption)return
 const {target,zh}=caption
 target.lang=document.documentElement.lang
 target.textContent=tr(zh)
}
function pause(){
 failed=false
 revision++
 active=false
 player.pause()
}
let position=0,rate=1
function play(index:number,step:number,speed:number){
 pause()
 track=index
 audioLocale=resolveAudio(index)
 position=step
 rate=speed
 const url=files['./audio/'+audioLocale+'/'+tracks[index]+'.mp3']
 const id=revision
 active=true
 const onFailure=()=>{
  if(id!==revision)return
  failed=true
 }
 if(!url){onFailure();return}
 player.onerror=onFailure
 if(player.getAttribute('src')!==url)player.src=url
 player.currentTime=step*seconds()
 player.playbackRate=speed
 player.play().catch(onFailure)
}
onLanguageChange(()=>{
 const previous=audioLocale
 audioLocale=resolveAudio(track)
 const changed=previous!==audioLocale
 updateCaption()
 if(active&&changed)play(track,Math.floor(position),rate)
})
export const voice={
 pause,play,
 retrievalClock(fallback:number,total:number){
  const time=Math.min(total,failed?fallback:player.ended?total:player.currentTime)
  position=time/7
  return time
 },
 caption(index:number,target:HTMLElement,step:number,zh:string){
  caption={target,step,zh}
  updateCaption()
 },
 speed(value:number){rate=player.playbackRate=value},
 // Hold the final scene until the last line finishes. A failed audio load
 // leaves the original silent animation and controls available.
 clock(fallback:number){
  position=failed?fallback:Math.min(player.currentTime/seconds(),track===0?10:4)
  return position
 },
 finished(){return failed||player.ended}
}
