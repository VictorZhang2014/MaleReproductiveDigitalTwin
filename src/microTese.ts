import {tr} from './i18n.ts'
import {repeat,ease,tag} from './retrievalArt.ts'

export const microSteps=[
 [
  "暴露睾丸",
  "麻醉后，医生通过阴囊切口露出睾丸。包裹睾丸的白色外层叫白膜，表面可见血管。"
 ],
 [
  "展开睾丸",
  "医生避开主要血管，切开白膜。为观察深部组织，可将睾丸像书页一样展开，两侧仍相连。"
 ],
 [
  "显微观察",
  "手术显微镜下，医生比较曲细精管的粗细和颜色。较粗、较白的管段可能仍在产生精子，仅凭外观无法确认。"
 ],
 [
  "选择取样",
  "医生用显微器械提起选中的管段，取下少量组织送检，尽量保留周围组织和血管。"
 ],
 [
  "实验室处理",
  "胚胎学家在培养液中分开取出的曲细精管，让管内的细胞释放出来，便于逐一检查。"
 ],
 [
  "确认精子",
  "换到实验室显微镜，胚胎学家在细胞中寻找精子。本例圈出了一条精子，实际手术也可能找不到精子。"
 ],
 [
  "缝合",
  "取样结束后，医生检查止血情况，缝合白膜，将睾丸放回阴囊，再关闭阴囊切口。"
 ]
]

const gradients=`<defs>
 <radialGradient id="capsule" cx=".35" cy=".35" r=".7"><stop stop-color="#fffefa"/><stop offset=".68" stop-color="#f6e5d8"/><stop offset="1" stop-color="#c88f83"/></radialGradient>
 <radialGradient id="bed"><stop stop-color="#f1b293"/><stop offset="1" stop-color="#ab554b"/></radialGradient>
 <linearGradient id="tongs"><stop stop-color="#385674"/><stop offset=".4" stop-color="#fcffff"/><stop offset="1" stop-color="#7690a9"/></linearGradient>
 <clipPath id="window"><circle cx="400" cy="210" r="183"/></clipPath>
 <clipPath id="face"><ellipse rx="146" ry="76"/></clipPath>
 </defs>`

// Layered strokes give the tubules a shaded wall and a narrow highlight.
function tube(d:string,width:number,pale=false){
 const colors=pale?['#985f4d','#f3d9aa','#fffbe9']:['#9b5146','#e59b7d','#ffcdab']
 return colors.map((color,i)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width*[1,.78,.26][i]}" stroke-linecap="round"/>`).join('')
}
// The blade tip is the local origin, shared with the end of the incision.
function scalpel(){
 return `<g id="scalpel">
 <defs><linearGradient id="bladeSteel" x2="0" y2="1">
 <stop stop-color="#647f97"/><stop offset=".36" stop-color="#f8ffff"/>
 <stop offset=".65" stop-color="#97b1c8"/><stop offset="1" stop-color="#e6f4ff"/>
 </linearGradient></defs>
 <path d="M0 0Q13 -21 44 -21H85V-7H52Q25 5 0 0Z" fill="url(#bladeSteel)" stroke="#405c76" stroke-width="1.6"/>
 <path d="M4 -1Q20 -5 36 -11L53 -10Q23 3 4 -1" fill="#fff"/>
 <path d="M41 -15H80" stroke="#455d76" stroke-width="4" stroke-linecap="round"/>
 <path d="M71 -22L98 -28H217Q234 -28 234 -14T217 0H98L71 -6Z" fill="url(#bladeSteel)" stroke="#3b556c" stroke-width="2"/>
 <rect x="94" y="-25" width="82" height="22" rx="4" fill="#2a536d"/>
 <path d="${repeat(12,i=>`M${101+i*6} -22l-3 16`)}" stroke="#a3c4d6" stroke-width="2.6"/>
 <rect x="194" y="-17" width="26" height="6" rx="3" fill="#53728b"/>
 </g>`
}

function anatomy(){
 const loops=repeat(17,i=>tube(`M${i*18-144} -95`+'q-15 6 0 14t0 14'.repeat(7),8))
 return `<g id="organ">
 <g id="outer"><ellipse cx="400" cy="210" rx="152" ry="172" fill="url(#capsule)" stroke="#ae7467" stroke-width="3"/>
 <g fill="none" stroke-linecap="round">
 <path d="M383 39Q295 56 293 132T253 185M293 137Q323 95 352 139T418 166M306 110L328 73M353 139L396 122M535 276Q476 249 454 316T370 377M457 308Q420 278 389 305" stroke="#cd7973" stroke-width="4"/>
 <path d="M452 52Q503 105 477 145L460 164M477 145L522 159M266 269Q322 249 339 310T393 360M327 281L368 258" stroke="#9e8fab" stroke-width="3"/></g></g>
 <path id="incision" stroke-linecap="round" stroke="#984a42" stroke-width="5" fill="none"/>
 <g id="inside">
 ${[-1,1].map(side=>`<g transform="translate(400 ${210+side*79}) scale(1 ${side})">
 <ellipse rx="152" ry="81" fill="url(#bed)" stroke="#fff3db" stroke-width="10"/>
 <g clip-path="url(#face)">${loops}
 <path d="${repeat(10,i=>`M0 -75L${(i-4.5)*53} 90`)}" stroke="#ffe8cf" stroke-width="3" opacity=".8"/>
 <path d="M-70 -60Q-10 -81 20 -38T120 6M22 -36L-16 10" stroke="#b75c55" stroke-width="5" fill="none"/>
 ${tube('M31 9q20 -28 30 0t27 -2',10,true)}</g></g>`).join('')}
 <path d="M333 204Q400 187 467 204L467 216Q400 234 333 216Z" fill="#e1a184"/>
 <path d="M353 207Q380 196 408 214T451 209" fill="none" stroke="#b36156" stroke-width="4"/></g>
 <g id="stitches">${repeat(11,i=>`<path d="M${263+i*26} ${202+8*Math.sin(i*Math.PI/10)}l10 17m-12 -2l13 -14" stroke="#36577b" stroke-width="2.7"/>`)}</g></g>
 <g id="wall">
 <path id="skinOpening" fill="#eaba9f" fill-rule="evenodd" stroke="#ad7167" stroke-width="4"/>
 <path id="skinStitches" d="M383 159l34 12m-34 16l34 12m-34 16l34 12m-34 16l34 12m-34 16l34 12" stroke="#36577b" stroke-width="3"/>
 </g>
 <g id="outsideLabels">${tag(337,119,-83,-48,'表面血管')}${tag(513,258,55,61,'白膜')}</g>
 <g id="innerLabels">${tag(462,122,90,-50,'曲细精管')}<circle cx="462" cy="122" r="32" fill="none" stroke="#007d89" stroke-width="3" stroke-dasharray="5 4"/></g>
 ${scalpel()}`
}

function microscope(pick:boolean){
 const field=repeat(14,i=>{
  const y=18+i*30+6*Math.cos(i*2.7)
  const path=repeat(6,j=>`q${14+Math.round(9*Math.sin(i+j*3))} ${-34+Math.round(12*Math.cos(i*5+j*3))} 32 0t32 0`)
  return tube(`M${201-i*17%27} ${y}`+path,11+i%3)
 })
 return `<text x="12" y="32" font-size="16" fill="#204979">${tr('手术显微镜')}</text>
 <circle cx="400" cy="210" r="194" fill="#253f60" stroke="#6688a6" stroke-width="6"/>
 <g clip-path="url(#window)">
 <rect width="800" height="420" fill="url(#bed)"/>${field}
 <path d="M225 335C273 257 325 359 415 318S500 349 567 283M416 318Q464 301 492 257" fill="none" stroke="#ae4946" stroke-width="9"/>
 ${tube('M196 239C234 234 257 158 297 220Q316 249 345 206M455 206C490 263 535 128 599 233',30,true)}
 <g id="fragment">${tube('M345 206C369 163 385 206 400 206S434 169 455 206',30,true)}</g>
 ${pick?`<g id="forceps">${[-1,1].map(v=>`<g transform="scale(${v} 1)"><path id="jaw${v}" d="M8 0L13 -92L0 -224H19L27 -94L12 0Z" fill="url(#tongs)" stroke="#405c76" stroke-width="2"/></g>`).join('')}</g>`:''}</g>
 ${pick?`<g id="taken">${tag(448,112,92,-47,'组织样本')}</g>`:`<g id="scan"><ellipse cx="400" cy="203" rx="79" ry="43" fill="#ffffff15" stroke="#04777a" stroke-width="4" stroke-dasharray="7 4"/></g>
 ${tag(315,108,-94,-28,'较细管段')}${tag(457,207,128,46,'较粗管段')}`}
 `
}
export function surgery(k:number){
 return gradients+(k===2||k===3?microscope(k===3):anatomy())
}
export function animateSurgery(svg:SVGSVGElement,k:number,p:number){
 const item=(id:string)=>svg.querySelector<SVGElement>('#'+id)!
 const move=(id:string,t:string)=>item(id).setAttribute('transform',t)
 const fade=(id:string,a:number)=>item(id).style.opacity=String(a)
 if(k===2){
  const search=ease(p*1.7)
  move('scan',`translate(${-35*(1-search)} ${-96*(1-search)})`)
  return
 }
 if(k===3){
  const reach=ease(p*3),grip=ease((p-.34)*6),lift=ease((p-.54)*3)
  move('forceps',`translate(400 ${211-181*(1-reach)-94*lift})`)
  for(const side of [-1,1])move('jaw'+side,`rotate(${-6*(1-grip)} 0 -190)`)
  move('fragment',`translate(0 ${-94*lift})`)
  fade('taken',lift)
  return
 }
 const cut=ease((p-.12)/.32)
 const approach=ease(p/.12),withdraw=ease((p-.44)/.11)
 const lift=1-approach+withdraw
 const open=k===0?0:k===1?ease((p-.55)/.34):1-ease(p*2.5)
 const exposure=k===0?ease((p-.55)/.34):k===6?1-ease((p-.78)*5):1
 // Truncate the quadratic at the same parameter used for the moving tip.
 const t=k===0?0:k===1?cut:1
 const x=248+304*t,y=210+34*t*(1-t)
 item('incision').setAttribute('d',t?`M248 210Q${248+152*t} ${210+17*t} ${x} ${y}`:'')
 const skinEnd=k===0?140+144*cut:284
 const tipX=k===0?400:x,tipY=k===0?skinEnd:y
 move('scalpel',`translate(${tipX+18*lift} ${tipY-38*lift}) rotate(${(k===0?-21:-40)+lift*10})`)
 fade('scalpel',k<2?ease(approach*2)*(1-withdraw):0)
 const scale=.75+.25*exposure
 move('organ',`translate(400 ${210+60*(1-exposure)}) scale(${scale}) translate(-400 -210)`)
 const gap=exposure*223+(k===0?cut:1)*3
 const top=140-98*exposure,bottom=skinEnd+98*exposure
 const slit=gap?`M400 ${top}C${400-gap} ${top} ${400-gap} ${bottom} 400 ${bottom}S${400+gap} ${top} 400 ${top}Z`:''
 item('skinOpening').setAttribute('d','M400 14C130 14 134 408 400 408S670 14 400 14Z '+slit)
 fade('stitches',k===6?1:0)
 fade('wall',1-ease((exposure-.66)*3))
 fade('skinStitches',k===6?ease((p-.96)*25):0)
 fade('organ',.65+.35*exposure)
 fade('outsideLabels',k===0?ease((exposure-.8)*5):k===6?0:1-ease(p*4))
 move('inside',`translate(0 ${210*(1-open)}) scale(1 ${open})`)
 fade('inside',ease(open*8))
 fade('innerLabels',k===1?ease((open-.85)*7):0)
 item('stitches').querySelectorAll('path').forEach((el,i)=>el.style.opacity=String(k===6?ease((p-.4)*32-i):0))
}
