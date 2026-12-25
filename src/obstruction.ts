import {tr,joinText,progress,bindStatic,onLanguageChange} from './i18n'
import {captions,scenarios} from './narrationText'
import {voice} from './narration'
const cases=[
 ['双侧堵塞','两侧管腔因瘢痕完全闭塞。腹股沟疝修补或阴囊手术后，输精管有可能受损并形成瘢痕。'],
 ['双侧中断','以双侧输精管切断并封闭后为例。两端不再相通。本例为远端残留精子已清除后的状态，术后并非立即无精。'],
 ['单侧堵塞','仅图左侧的输精管闭塞。假设对侧生精和输送正常，精子仍能从图右侧进入射精管。'],
 ['正常通畅','两侧输精管均通畅。射精时，输精管的肌肉收缩，把附睾尾储存的精子向前输送。']
]
const stages=['生成与成熟','输精管运输','腺液汇入','经尿道排出','精液检查']
const upper='M154 253 C154 168 160 55 245 51 C306 49 316 115 340 162'
const lower='M193 433 C153 439 154 363 154 277'
const exit='M340 162 Q352 196 380 216'
const urethra='M380 216 L380 450'
const rete='M222 399 Q183 352 241 333'
const epid='M241 333 C183 302 143 396 193 433'
const gland='M288 115 Q287 167 340 162'
const prostate='M337 230 L380 237'
function tube(d:string,width=13){
 return [width,width-3,width-8].map((w,i)=>`<path d="${d}" fill="none" stroke="${['#a65952','#f0b5a2','#fff2dd'][i]}" stroke-width="${w}" stroke-linecap="round"/>`).join('')
}
function side(right:boolean,blocked:boolean,cut:boolean){
 const scar=blocked&&!cut
 return `<g transform="${right?'translate(760 0) scale(-1 1)':'translate(0 0)'}">
 <g transform="rotate(18 227 385)">
 <ellipse cx="227" cy="385" rx="46" ry="62" fill="url(#testicle)" stroke="#bb7563" stroke-width="3"/>
 ${Array.from({length:10},(_,i)=>`<path d="M197 373 Q${211+i*5} ${333+i*10} ${226+40*Math.sin(i*.35)} ${329+i*12}" stroke="#fff0d9" stroke-width="2" fill="none" opacity=".8"/>`).join('')}
 <path d="M208 339Q179 379 209 421" fill="none" stroke="#b86954" stroke-width="7"/></g>
 <path d="${rete}" fill="none" stroke="#b86954" stroke-width="5"/>
 <path d="${epid}" fill="none" stroke="#aa6240" stroke-width="22" stroke-linecap="round"/>
 <path d="${epid}" fill="none" stroke="#f2bc87" stroke-width="19" stroke-dasharray="3 1"/>
 <g fill="url(#gland)" stroke="#ae7050">${Array.from({length:12},(_,i)=>`<ellipse cx="${283+i*2.7+Math.sin(i*3)*9}" cy="${104+i*4.6}" rx="14" ry="11"/>`).join('')}</g>
 ${tube(gland,11)}${tube(lower)}${tube(upper)}${tube(exit,11)}${tube(prostate,10)}
 ${cut?'':tube('M154 277V253')}
 ${blocked?`<circle cx="154" cy="265" r="26" fill="#ff56301a" stroke="#d83629" stroke-dasharray="4 3" stroke-width="2"/>
 ${scar?'<path d="M144 253Q153 249 164 253L166 271Q155 281 143 274Z" fill="#bc392b"/><path d="M148 259l12 12m0-12l-12 12" stroke="white" stroke-width="3"/>':'<path d="M145 254h18m-18 22h18" stroke="#b52921" stroke-width="7" stroke-linecap="round"/>'}` : ''}
 <g data-flow="${right?1:0}"></g></g>`
}
function diagram(mode:number){
 const mark=mode===1?'断端封闭':'完全闭塞'
 const labels=[
 [82,85,177,95,'输精管'],[81,267,125,265,mode===3?'通畅':mark],
 [88,354,174,355,'附睾'],[88,429,216,405,'睾丸'],
 [680,42,428,65,'膀胱'],[680,110,463,130,'精囊'],[680,166,407,183,'射精管'],
 [680,217,433,220,'前列腺'],[680,267,635,265,mode<2?mark:'通畅'],[680,468,381,449,'尿道']
 ]
 return `<svg viewBox="0 0 760 495" role="img" aria-label="${tr(cases[mode][0])} · ${tr('双侧输精管与腺液通路展开示意')}">
 <defs>${[['testicle','#ffe5bf','#cf836d'],['gland','#ffdfa0','#c6814b'],['bladder','#fff1d9','#d7907f'],['prostate','#ffccb8','#b86a60']].map(([id,a,b])=>`<radialGradient id="${id}" cx="37%" cy="32%" r="74%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')}</defs>
 <path d="M369 187C370 147 287 142 300 67C311 4 448 4 460 67C475 143 390 147 391 187Z" fill="url(#bladder)" stroke="#be7a69" stroke-width="3" opacity=".67"/>
 <path d="M318 77Q324 33 393 39" stroke="white" opacity=".65" stroke-width="7" fill="none" stroke-linecap="round"/>
 <path d="M380 177C282 152 307 263 380 257C453 263 478 152 380 177Z" fill="url(#prostate)" stroke="#ac655d" stroke-width="3"/>
 ${tube('M380 157V449',20)}
 ${side(false,mode!==3,mode===1)}${side(true,mode<2,mode===1)}
 ${labels.map(([x,y,a,b,title])=>`<g fill="${title===mark?'#c32920':'#274469'}"><path d="M${Number(x)+(Number(x)<380?46:-46)} ${y} L${a} ${b}" stroke="#829abb" fill="none"/><circle cx="${a}" cy="${b}" r="3"/><text text-anchor="middle" x="${x}" y="${Number(y)+6}" font-size="${tr(String(title)).length>12?14:17}" font-weight="600">${tr(String(title))}</text></g>`).join('')}
 </svg>`
}
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
function flows(root:HTMLElement,mode:number){
 const move:((t:number)=>void)[]=[]
 root.querySelectorAll<SVGGElement>('[data-flow]').forEach((group,i)=>{
  const blocked=mode<2||(!i&&mode===2)
  function stream(path:string,start:number,end:number,sperm:boolean,count:number,hold=false){
   const line=document.createElementNS('http://www.w3.org/2000/svg','path')
   line.setAttribute('d',path)
   const len=line.getTotalLength()
   for(let j=0;j<count;j++){
    const dot=document.createElementNS(line.namespaceURI,'g') as SVGGElement
    dot.innerHTML=sperm?'<path d="M-3 0 Q-7 4 -11 0T-19 0" fill="none" stroke="#0046c9" stroke-width="2"/><ellipse rx="6" ry="4" fill="#0658e3" stroke="white"/>':'<circle r="5.5" fill="#008978" stroke="white"/>'
    group.append(dot)
    move.push(t=>{
     const progress=(t-start-j*.066)/(end-start)
     dot.style.display=progress<0||(!hold&&progress>1)||t>=4?'none':''
     if(dot.style.display)return
     const d=clamp(progress)*(len-(hold?10+j*17:0)),p=line.getPointAtLength(d),q=line.getPointAtLength(Math.max(0,d-1))
     dot.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${Math.atan2(p.y-q.y,p.x-q.x)*180/Math.PI})`)
     dot.style.opacity=String(hold?clamp(3.9-t):1)
    })
   }
  }
  stream(rete+' '+epid.slice(8),0,1,true,5)
  if(blocked)stream(lower,1,1.81,true,5,true)
  else{
   stream(lower+' L154 253 '+upper.slice(8),1,2.2,true,5)
   stream(exit,2.2,2.65,true,5)
   stream('M380 216 L'+(i?385:375)+' 450',2.65+i*.04,3.63+i*.04,true,5)
  }
  stream(gland+' '+exit.slice(8),2,2.65,false,5)
  stream(prostate,2.3,2.65,false,5)
  if(!i)stream(urethra,2.69,3.64,false,6)
 })
 return (t:number)=>move.forEach(fn=>fn(t))
}
function detail(mode:number,sample:boolean){
 const clear=mode>=2
 const sperm='<g fill="#0052cc"><ellipse rx="6" ry="3.6"/><path d="M-5 0Q-11 5 -19 0T-34 0" fill="none" stroke="#0052cc" stroke-width="1.7"/></g>'
 const image=sample?`<rect width="300" height="80" rx="12" fill="#dbf6f3"/>
 ${Array.from({length:42},(_,i)=>`<circle cx="${(17+i*67)%298}" cy="${(i*53)%78}" r="${i%3+1}" fill="#56bcb6" opacity=".4"/>`).join('')}
 ${clear?[65,118,177,240].map((x,i)=>`<g transform="translate(${x} ${i%2?54:25}) rotate(${i*39-48})">${sperm}</g>`).join(''):''}`:
 `<path d="M5 40H${mode===1?123:295} M177 40H295" stroke="#cc806f" stroke-width="63"/>
 <path d="M5 40H${mode===1?123:295} M177 40H295" stroke="#efaf9a" stroke-width="53"/>
 <path d="M5 40H${mode===1?116:295} M185 40H295" stroke="#fff6e6" stroke-width="28"/>
 ${mode===1?'<path d="M121 10v60m58-60v60" stroke="#bc352a" stroke-width="9"/>':mode===3?'':'<path d="M120 12Q151 34 174 11L165 40L178 68Q145 55 121 69L132 38Z" fill="#b53930"/><path d="M139 26l17 29m-19-9 23-19" stroke="#ffafa3" stroke-width="3"/>'}
 ${(mode===3?[48,112,185,248]:[40,76,110]).map(x=>`<g transform="translate(${x} 40)">${sperm}</g>`).join('')}`
 return `<strong>${sample?tr('精液沉渣示意')+' · '+tr(clear?'可见精子':'未见精子'):tr('图左侧输精管 · 纵剖放大')}</strong><svg viewBox="0 0 300 80" aria-hidden="true">${image}</svg>`
}
export function obstruction(root:HTMLElement){
 root.innerHTML=`<div class="oaView">
 <div class="oaHeading"><h1>梗阻性无精症</h1><div>输精管梗阻机制 · 双侧通路展开示意</div></div>
 <div id="oaDiagram"></div>
 <div class="oaKey"><i></i>精子<i></i>腺液<i></i>梗阻或中断</div>
 <div class="captions" aria-live="polite" aria-atomic="true"><div id="oaLine"></div><div id="oaProgress"></div></div>
 </div><div class="oaPanel">
 <div class="oaCard"><strong>输精管状态</strong><div id="oaCases">${cases.map(([name])=>`<button>${name}</button>`).join('')}</div>
 <div id="oaCause"></div></div>
 <div class="oaCard"><div id="oaSteps">${stages.map((s,i)=>`<button title="${s}" aria-label="${s}">${i+1}</button>`).join('')}</div>
  <div class="oaControls"><button id="oaPlay"></button><input id="oaSeek" type="range" min="0" max="4" step=".001" value="0" aria-label="梗阻演示进度"><button id="oaSpeed">1×</button></div>
 <div><h3 id="oaStage"></h3><div id="oaText"></div></div>
 <div id="oaDetail"></div></div>
 <details class="oaCard"><summary>临床判断与处理</summary>
 <p>本例假设睾丸生精正常，精囊、前列腺及射精管通畅。双侧完全梗阻时，未排出的精子会逐渐退化并被吸收。附睾或射精管梗阻也可导致无精症。</p>
 <p>不能凭精液外观判断。医生通常复查精液并检查离心沉渣，结合病史、查体、激素和必要的影像检查，区分梗阻与生精障碍。</p>
 <p>根据梗阻部位及双方生育情况，可评估显微重建或取精结合卵胞浆内单精子注射（ICSI）。教学示意，非个人诊断。</p>
 <a href="https://uroweb.org/guidelines/sexual-and-reproductive-health/chapter/male-infertility" target="_blank" rel="noopener">欧洲泌尿外科学会指南 ↗</a> · <a href="https://my.clevelandclinic.org/health/procedures/4423-vasectomy" target="_blank" rel="noopener">输精管阻断 ↗</a></details>
 </div>`
 bindStatic(root)
 const get=(id:string)=>root.querySelector<HTMLElement>('#oa'+id)!
 const play=get('Play'),seek=get('Seek') as HTMLInputElement
 const modes=get('Cases').querySelectorAll('button'),steps=get('Steps').querySelectorAll('button')
 let mode=0,t=0,last=-1,rate=1,frame=0,previous=0,move:(time:number)=>void
 function draw(value:number){
  t=Math.min(4,value)
  seek.value=String(t)
  move(t)
  const k=Math.floor(t)
  if(k===last)return
  last=k
  steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)))
  get('Stage').textContent=tr(stages[k])
  get('Progress').textContent=progress(k,stages.length,stages[k])
  voice.caption(1+mode,get('Line'),k,captions[scenarios[mode][k]])
  get('Text').textContent=tr([
   '睾丸持续产生精子。精子进入附睾，逐渐成熟并储存在附睾尾。此处压缩了发育时间。',
   mode<2?joinText('输精管收缩，但两侧精子都无法越过',mode===1?'封闭的断端。':'闭塞的管腔。'):mode===2?'图左侧精子受阻，图右侧精子仍能沿输精管前进。':'两侧精子都能随输精管收缩向射精管移动。',
   joinText('精囊液经射精管进入尿道，前列腺液也汇入尿道。',mode<2?'此时没有精子汇入。':'精子与这些分泌物混合。'),
   mode<2?'仍可射出精液，精液量也可能正常，但其中没有精子。':joinText('精液经尿道排出，其中含有来自',mode===2?'通畅一侧':'两侧')+tr('的精子。'),
   mode<2?'两侧完全阻断且远端残留精子已清除。离心后检查精液沉渣未见精子，符合本例的梗阻性无精症。':mode===2?'另一侧仍可输送精子。单侧堵塞本身通常不会导致无精症。':'本例可见精子。能观察到精子并不能单独确定生育能力。'
  ][k])
  get('Detail').innerHTML=detail(mode,k===4)
 }
 function stop(){
  voice.pause()
  cancelAnimationFrame(frame);frame=0
  play.textContent=tr(t===4?'重播':'播放')
 }
 function tick(now:number){
  draw(voice.clock(t+Math.min(now-previous,100)*rate/5000))
  previous=now
  if(t===4&&voice.finished())stop()
  else frame=requestAnimationFrame(tick)
 }
 function run(){
  if(t===4)draw(0)
  voice.play(mode+1,t,rate)
  previous=performance.now()
  play.textContent=tr('暂停')
  frame=requestAnimationFrame(tick)
 }
 function start(index=0){
  stop();mode=index;last=-1
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)))
  renderDiagram()
  draw(0);run()
 }
 function renderDiagram(){
  get('Cause').textContent=tr(cases[mode][1])
  get('Diagram').innerHTML=diagram(mode)
  move=flows(root,mode)
 }
 onLanguageChange(()=>{
  if(root.hidden)return
  renderDiagram()
  last=-1
  draw(t)
  play.textContent=tr(frame?'暂停':t===4?'重播':'播放')
 })
 modes.forEach((b,i)=>b.onclick=()=>start(i))
 steps.forEach((b,i)=>b.onclick=()=>{draw([.6,1.94,2.52,3.54,4][i]);stop()})
 play.onclick=()=>frame?stop():run()
 seek.oninput=()=>{draw(+seek.value);stop()}
 get('Speed').onclick=()=>{rate=rate===2?.5:rate*2;voice.speed(rate);get('Speed').textContent=rate+'×'}
 return {start,stop}
}
