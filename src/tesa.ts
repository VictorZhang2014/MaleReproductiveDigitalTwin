import {tr,progress,onLanguageChange} from './i18n.ts'
import {repeat,ease,tag} from './retrievalArt.ts'
import {microSteps,surgery,animateSurgery} from './microTese.ts'
const aspirationSteps=[
 [
  "睾丸剖面",
  "精子在睾丸内的曲细精管中形成。即使输精通道堵塞，睾丸也可能仍在产生精子。"
 ],
 [
  "穿刺",
  "麻醉后，医生用穿刺针穿过阴囊壁，进入睾丸组织。图中针具和组织均为示意，未按比例绘制。"
 ],
 [
  "抽吸取样",
  "医生抽吸少量含曲细精管的组织，随后退针。样本中可能有精子，还需要在显微镜下查找。"
 ],
 [
  "分离组织",
  "胚胎实验室人员将样本放入培养液，轻轻分开曲细精管，使其中的细胞释放到液体中。"
 ],
 [
  "镜下找精",
  "本例中，胚胎学家在显微镜下找到了精子。可用的精子可用于卵胞质内单精子注射（ICSI）或冷冻保存。穿刺也可能找不到精子。"
 ]
]
function section(){
 const coils=repeat(17,i=>{
  const d=repeat(7,j=>`q-15 -13 0 -21t0 -21`)
  return `<path transform="translate(${180+i*18} ${371+10*Math.sin(i)})" d="M0 0${d}"/>`
 })
 return `<defs>
 <clipPath id="parenchyma"><ellipse cx="327" cy="215" rx="120" ry="152"/></clipPath>
 <radialGradient id="tissue" cx=".35" cy=".35" r=".7"><stop stop-color="#ffe4c5"/><stop offset="1" stop-color="#d48677"/></radialGradient>
 <linearGradient id="steel" x2="0" y2="1"><stop stop-color="#527594"/><stop offset=".45" stop-color="white"/><stop offset="1" stop-color="#496886"/></linearGradient></defs>
 <path d="M239 13C134 93 111 366 266 399C483 447 544 219 447 54L421 13" fill="#f3c9b762" stroke="#ce9083" stroke-width="13"/>
 <path d="M233 15C151 88 122 364 270 394C474 438 534 223 442 56L415 13" fill="none" stroke="#fff1df" stroke-width="6"/>
 <path d="M218 350C136 304 235 123 295 9" stroke="#b17461" stroke-width="16" fill="none"/>
 <path d="M345 56C194 4 136 302 226 353" stroke="#ae6954" stroke-width="35" stroke-linecap="round" fill="none"/>
 <path d="M345 56C194 4 136 302 226 353" stroke="#efae85" stroke-width="32" stroke-dasharray="4 2" fill="none"/>
 <ellipse cx="327" cy="215" rx="128" ry="160" fill="#fff2de" stroke="#ae6c64" stroke-width="4"/>
 <g clip-path="url(#parenchyma)" fill="none"><ellipse cx="327" cy="215" rx="120" ry="152" fill="url(#tissue)"/>
 <g stroke="#ad5851" stroke-width="9">${coils}</g><g stroke="#ffd2a7" stroke-width="6">${coils}</g>
 <path d="${repeat(10,i=>`M220 213L${327+130*Math.sin(i*.35)} ${215-165*Math.cos(i*.35)}`)}" stroke="#fff4dd" stroke-width="4"/>
 <path d="M236 115Q176 220 246 314" stroke="#b86c62" stroke-width="23"/></g>
 ${tag(181,191,-32,-86,'附睾')}${tag(355,124,111,-54,'曲细精管')}${tag(472,310,48,42,'阴囊壁')}
 <g id="aspirator">
 <path d="M0 6L18 -6H193V6Z" fill="url(#steel)" stroke="#486585"/>
 <path d="M178 -10H211V10H178Z" fill="#629fe0"/>
 <rect x="208" y="-25" width="157" height="50" rx="5" fill="#d9effc" stroke="#517fa1" stroke-width="3"/>
 <path d="${repeat(14,i=>`M${216+i*10} -24v${i%5?7:13}`)}" stroke="#345675" stroke-width="2"/>
 <g id="piston"><path d="M0 0H147M147 -26V26" stroke="#90b1c8" stroke-width="13"/><rect x="0" y="-23" width="15" height="46" fill="#244469"/></g>
 <path d="M365 -42V42" stroke="#6b95b6" stroke-width="8"/>
 <g id="sample"><path d="M0 0q8 -5 16 0t16 0t16 0" fill="none" stroke="#b44e36" stroke-linecap="round" stroke-width="6"/></g></g>`
}
function lab(micro:boolean){
 return `<defs><radialGradient id="fluid"><stop stop-color="#fff"/><stop offset=".9" stop-color="#c5e9f4"/><stop offset="1" stop-color="#89bdd8"/></radialGradient></defs>
 <circle cx="400" cy="210" r="196" fill="white" stroke="#577fa3" stroke-width="${micro?10:3}"/>
 <circle cx="400" cy="210" r="186" fill="url(#fluid)" stroke="#97c6d6" stroke-width="3"/>
 <g id="cells">${repeat(micro?46:32,i=>{
 const r=Math.sqrt((i*37%53)/53)*149+18
 return `<g transform="translate(${400+r*Math.cos(i*2.4)} ${210+r*Math.sin(i*2.4)}) scale(${micro?1+i%4*.34:.65})">
 <circle r="7" stroke="#789eb3" fill="#abcddd" opacity=".65"/><circle cx="-1" cy="1" r="4" fill="#6486a9" opacity=".52"/></g>`
 })}</g>
 ${micro?`<g id="sperm"><path d="M10 0C48 0 52 38 92 19S135 11 151 21" fill="none" stroke="#235183" stroke-width="3"/><ellipse rx="14" ry="8" fill="#23467b"/><ellipse cx="-5" rx="7" ry="6" fill="#6ba6c8"/></g>
 <g id="found"><circle cx="350" cy="210" r="33" fill="none" stroke="#037d83" stroke-width="3"/>${tag(327,186,-85,-75,'精子')}</g>`:
 `<g id="pieces">${repeat(8,i=>`<g transform="rotate(${45*i} 400 210)"><path d="M418 210q12 -23 23 0t24 0t24 0" fill="none" stroke="#bc715a" stroke-width="14" stroke-linecap="round"/><path d="M418 210q12 -23 23 0t24 0t24 0" fill="none" stroke="#ffd0ac" stroke-width="9" stroke-linecap="round"/></g>`)}</g>
 ${tag(480,210,119,-85,'组织样本')}${tag(289,302,-87,38,'培养液')}`}
 `
}
type Narrator=Pick<typeof import('./narration').voice,'play'|'pause'|'retrievalClock'>
export function tesaLesson(root:HTMLElement,voice:Narrator){
 let steps=aspirationSteps, micro=false
 const duration=()=>steps.length*7
 const clock=(seconds:number)=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
 root.innerHTML=`<strong></strong><div class="tesaSteps"></div><svg viewBox="0 0 800 420" aria-hidden="true"></svg>
 <div class="tesaCaption" aria-live="polite"><div></div><small></small></div>
 <div class="tesaControls"><button>‹</button><button></button><button>›</button><input type="range" min="0" step=".01"><output></output></div>`
 const get=(s:string)=>root.querySelector<HTMLElement>(s)!
 const [prev,play,next]=root.querySelectorAll('button')
 const bar=root.querySelector('input')!
 const panel=get('.tesaSteps')
 const svg=root.querySelector('svg')!
 let frame=0,last=0,time=0,index=-1,running=false
 function render(){
  const k=Math.min(steps.length-1,Math.floor(time/7)),p=time/7-k
  const scene=micro?k-1:k
  const surgical=micro&&(k<4||k===6)
  if(k!==index){
   index=k
   get('strong').textContent=micro?tr('显微睾丸取精')+' · Micro-TESE':tr('睾丸穿刺取精')+' · TESA'
   panel.innerHTML=steps.map(([title],i)=>`<button aria-current="${i===k?'step':'false'}">${i+1}　${tr(title)}</button>`).join('')
   panel.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>seek(i*7))
   get('.tesaCaption div').textContent=tr(steps[k][1])
   get('small').textContent=progress(k,steps.length,steps[k][0])
   prev.title=tr('上一步');next.title=tr('下一步 ›')
   bar.setAttribute('aria-label',get('strong').textContent!)
   svg.innerHTML=surgical?surgery(k):scene<3?section():lab(scene===4)
   if(micro&&scene===4)svg.innerHTML+='<text x="12" y="32" fill="#204979" font-size="16">'+tr('实验室显微镜')+'</text>'
  }
  prev.disabled=k===0;next.disabled=k===steps.length-1
  play.textContent=tr(running?'暂停':time===duration()?'重播':'播放')
  bar.value=String(time)
  get('output').textContent=clock(time)+' / '+clock(duration())
  const move=(id:string,t:string)=>get('#'+id).setAttribute('transform',t)
  if(surgical)return animateSurgery(svg,k,p)
  if(scene<3){
   const depth=k===1?ease(p*1.35):k===2?1-ease((p-.64)/.36):0
   const pull=k===2?ease(p/.62):0
   move('aspirator',`translate(${830-depth*453} 216)`)
   move('piston',`translate(${218+pull*105} 0)`)
   get('#sample').style.opacity=String(ease(pull*6))
   move('sample',`translate(${pull*240} 0) scale(1 ${1+ease((pull-.88)*9)*2})`)
  }else if(scene===3){
   const spread=ease(p*1.35)
   move('pieces',`translate(400 ${210-196*(1-ease(p*5))}) scale(${.28+.72*spread}) translate(-400 -210)`)
   move('cells',`translate(400 210) scale(${spread}) translate(-400 -210)`)
   get('#cells').style.opacity=String(spread)
  }else{
   const offset=80*(1-ease(p*2))
   move('cells',`translate(${offset*.2} 0)`)
   move('sperm',`translate(${350+offset} 210) rotate(-17)`)
   get('#found').style.opacity=String(ease((p-.45)*5))
  }
 }
 function tick(now:number){
  if(last)time=voice.retrievalClock(time+Math.min(now-last,150)/1000,duration())
  last=now
  if(time===duration()){running=false;voice.pause()}
  render()
  if(running)frame=requestAnimationFrame(tick)
 }
 function seek(t:number){
  time=t;last=0
  if(t===duration()){running=false;cancelAnimationFrame(frame)}
  if(running)voice.play(micro?6:5,t/7,1)
  else voice.pause()
  render()
 }
 function toggle(){
  cancelAnimationFrame(frame)
  running=!running
  seek(time===duration()?0:time)
  if(running)frame=requestAnimationFrame(tick)
 }
 play.onclick=toggle
 prev.onclick=()=>seek(Math.max(0,index-1)*7)
 next.onclick=()=>seek(Math.min(steps.length-1,index+1)*7)
 bar.oninput=()=>seek(Number(bar.value))
 onLanguageChange(()=>{index=-1;if(!root.hidden)render()})
 return {
  active:()=>!root.hidden,
  stop(){if(!root.hidden)voice.pause();cancelAnimationFrame(frame);running=false;root.hidden=true},
  start(dissection=false){
   micro=dissection
   steps=micro?microSteps:aspirationSteps
   index=-1;bar.max=String(duration())
   root.hidden=false;time=0;running=false;toggle()
  }
 }
}
