import {tesaLesson} from './tesa'
import {tr,joinText,progress,bindStatic,onLanguageChange} from './i18n'
import {captions} from './narrationText'
import {voice} from './narration'
import {obstruction} from './obstruction'
import {development,locator,mature,membraneMarkers,trackPath} from './development'
import {bodyViews} from './outline'
import './style.css'
import {phases,pose,present} from './cell'
import {micro,single,levelOf,stages,stageInfo} from './tubule'
import {split,route,scrotum,penis,paired,sponge,pickSurface,defaults} from './layers'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {groups,data,anchors} from './model'
const $=(s:string)=>document.querySelector<HTMLElement>(s)!
const paths:Record<string,string>={
 eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
 off:'M3 3L21 21M9 5Q17 3 22 12L19 16M5 8L2 12Q8 21 15 18',
 plus:'M5 12H19M12 5V19',minus:'M5 12H19',reset:'M4 10A8.3 8.3 0 1 1 5 17M4 4V10H10',
 tag:'M3 3H12L22 13L13 22L3 12ZM8 7A1 1 0 1 1 7 8Z',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 rotate:'M4 16Q-2 10 9 8M15 8C27 10 23 18 11 18M14 15L10 18L14 21M12 4V12'
}
const icon=(k:string)=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
$('#full').innerHTML=icon('full')
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
const box=$('#space'),canvas=document.querySelector('canvas')!,scene=new T.Scene()
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
const cam=new T.OrthographicCamera(-4,4,4,-4,.1,100)
cam.position.z=55
const orbit=new OrbitControls(cam,canvas)
orbit.minZoom=.55;orbit.maxZoom=5;orbit.enableDamping=true
const light=(x:number,y:number,z:number,power:number)=>{
 const l=new T.DirectionalLight(0xfff4ea,power);l.position.set(x,y,z);scene.add(l)
}
scene.add(new T.HemisphereLight(0xfff9f8,0xcdc0ce,1.75))
light(-4,6,4,2.32);light(3,3,-4,2.55);light(2,-1,5,.65)
const materials=groups.map(g=>g.children.map(o=>(o as T.Mesh).material as T.MeshStandardMaterial))
const rows:HTMLElement[]=[], eyes:HTMLElement[]=[],labels:HTMLElement[]=[]
let focus=-1,solo=false,showTags=true,dirty=true
const fullbody=$('#fullbody') as HTMLCanvasElement
const renderViews=bodyViews(fullbody)
let drag:{x:number,y:number}|undefined
fullbody.onpointerdown=e=>{
 fullbody.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY}
 orbit.autoRotate=false;spin.classList.remove('active')
}
fullbody.onpointermove=e=>{
 if(!drag||moving)return
 const spherical=new T.Spherical().setFromVector3(cam.position.clone().sub(orbit.target))
 spherical.theta-=(e.clientX-drag.x)*.014
 spherical.phi-=(e.clientY-drag.y)*.014
 spherical.makeSafe()
 cam.position.setFromSpherical(spherical).add(orbit.target)
 orbit.update()
 drag={x:e.clientX,y:e.clientY};dirty=true
}
fullbody.onlostpointercapture=()=>drag=undefined
let outline=true
let level=1,step=-1,sequence=route
let timer:number|undefined
function stop(){
 window.clearInterval(timer)
 timer=undefined
 $('#play').textContent='▶'
 $('#play').title=tr('自动播放')
}
let time=0,playing=false,rate=1,lastTime=0
let demo=false
const surfaceDots=membraneMarkers()
const endTime=()=>demo?development.length-1:phases.length-1
$('#travel').setAttribute('d','M'+trackPath)
function updateJourney(){
 const {x,y,fraction,location}=locator(time)
 $('#pin').setAttribute('cx',String(x))
 $('#pin').setAttribute('cy',String(y))
 $('#travel').style.strokeDasharray=fraction+' 1'
 $('#locationName').textContent=tr(location)
 $('#routeInfo').textContent=tr(time<6?'细胞发生与分化':time<7?'管液运输':time<9?'功能逐渐成熟':'成熟 · 相对静止')
 mature(surfaceDots,time)
}
const inLevel=(i:number)=>levelOf(i)===level&&(level!==4||present(i,time))
function pauseCell(){
 if(demo)voice.pause()
 playing=false;lastTime=0
 $('#run').textContent=tr(time===endTime()?'重播':'播放')
}
function seek(value:number,refresh=false){
 const old=Math.floor(time)
 time=Math.max(0,Math.min(endTime(),Math.round(value*1e8)/1e8))
 pose(Math.min(6,time),demo)
 if(demo)updateJourney()
 const k=Math.floor(time)
 ;($('#time') as HTMLInputElement).value=String(time)
 dirty=true
 if(!refresh&&playing&&old===k&&time!==endTime()&&time>0){
  $('#backStep').toggleAttribute('disabled',false)
  return
 }
 const [name,genetics,info]=(demo?development:phases)[k]
 if(demo){
  voice.caption(0,$('#cellLine'),k,captions[k])
  $('#cellProgress').textContent=progress(k,development.length,name)
 }
 $('#stageName').textContent=tr(name)
 $('#phaseNo').textContent=(k+1)+' / '+(endTime()+1)
 $('#genetics').textContent=tr('每细胞 · 染色体')+' '+genetics.replace(' · ',document.documentElement.lang.startsWith('zh')?' 条　DNA ':document.documentElement.lang==='fr'?' · ADN ':' · DNA ')
 $('#process').textContent=tr(info)
 $('#backStep').toggleAttribute('disabled',time===0)
 $('#forwardStep').toggleAttribute('disabled',time===endTime())
 $('small').textContent=String(groups.filter((_,i)=>inLevel(i)).length)
 if(!playing||time===endTime()&&(!demo||voice.finished()))pauseCell()
 if(focus>=0&&!inLevel(focus))select(-1)
 else update()
}
function togglePlayback(){
 if(playing){pauseCell();return}
 if(time===endTime())seek(0)
 select(-1)
 if(demo)voice.play(0,time,rate)
 playing=true;lastTime=0;$('#run').textContent=tr('暂停')
}
$('#run').onclick=togglePlayback
$('#time').oninput=e=>{pauseCell();seek(+(e.target as HTMLInputElement).value)}
$('#backStep').onclick=()=>{pauseCell();seek(Math.ceil(time)-1)}
$('#forwardStep').onclick=()=>{pauseCell();seek(Math.floor(time)+1)}
$('#speed').onclick=()=>{
 rate=rate===2 ? .5 : rate*2
 if(demo)voice.speed(rate)
 $('#speed').textContent=rate+'×'
}
const alpha=defaults.slice(),visible=data.map(()=>true)
const article=$('article')
function update(){
 groups.forEach((g,i)=>{
  rows[i].hidden=!inLevel(i)
  g.visible=inLevel(i)&&visible[i]&&(!solo||i===focus)
  const opacity=alpha[i]*(focus>=0&&i!==focus ? .26 : 1)
  materials[i].forEach(m=>{
   if(m.transparent!==(opacity<1)){
    m.transparent=opacity<1
    m.depthWrite=!m.transparent
    m.needsUpdate=true
   }
   m.opacity=opacity
   m.emissive.set(i===focus?0x321205:0)
  })
  rows[i].classList.toggle('active',focus===i)
  rows[i].classList.toggle('muted',!g.visible)
  eyes[i].innerHTML=icon(g.visible?'eye':'off')
  eyes[i].title=joinText(g.visible?'隐藏':'显示',data[i][0])
 })
 document.querySelectorAll<HTMLButtonElement>('#shell button').forEach((b,j)=>{
  b.classList.toggle('active',[scrotum,penis].every(k=>j===2?!visible[k]:visible[k]&&alpha[k]===(j===0?defaults[k]:1)))
 })
 const target=entry()
 const zoomTarget=target<0?focus:target
 $('#enter').hidden=zoomTarget<0
 if(zoomTarget>=0)$('#enter').innerHTML=icon('plus')+joinText(target<0?'聚焦':'放大',data[zoomTarget][0])
 $('#prev').hidden=step<1
 $('#end').hidden=step<0
 $('#next').textContent=step<0?tr('开始追踪'):(step+1)+' / '+sequence.length+ '  '+tr(step===sequence.length-1?'完成':'下一步 ›')
 dirty=true
}
let picked:T.Vector3|undefined
function select(i:number,tracking=false){
 if(!tracking){stop();pauseCell();step=-1}
 picked=undefined
 focus=i;solo=false;article.hidden=i<0
 if(i>=0){
  visible[i]=true
  renderArticle(i)
 }
 update()
}
function renderArticle(i:number){
  const [name,en,info]=data[i]
  article.innerHTML=`<button class="close" title="${tr('取消选择')}">×</button><strong>${tr(name)}</strong> <span>${en}</span><p>${tr(info)}</p><div class="bar"><button id="solo">${tr(solo?'退出单独显示':'单独显示')}</button>${tr('不透明度')}<input aria-label="${tr('不透明度')}" type="range" min="10" max="100" value="${alpha[i]*100}"></div>`
  if(level===3&&stages.includes(i)){
   const k=stages.indexOf(i)
   article.insertAdjacentHTML('afterbegin','<div class="phase">'+tr('阶段')+' '+(k+1)+' / 7　'+tr(stageInfo[k])+'</div>')
  }
  $('article .close').onclick=()=>select(-1)
  $('#solo').onclick=()=>{solo=!solo;$('#solo').textContent=tr(solo?'退出单独显示':'单独显示');update()}
  $('article input').oninput=e=>{alpha[i]=+(e.target as HTMLInputElement).value/100;update()}
}
function restore(){
 groups.forEach((_,i)=>{if(levelOf(i)===level){visible[i]=true;alpha[i]=defaults[i]}})
 select(-1)
}
$('#show').onclick=restore
document.querySelectorAll<HTMLButtonElement>('#shell button').forEach((b,j)=>b.onclick=()=>{
 for(const i of [scrotum,penis]){visible[i]=j!==2;alpha[i]=j===1?1:defaults[i]}
 select(-1)
 if(j===1)view(Math.PI)
})
function trace(n:number){
 if(n>=sequence.length){select(-1);return}
 if(n===0&&step<0){restore();view(0)}
 step=n
 select(sequence[n],true)
 rows[sequence[n]].scrollIntoView({block:'nearest'})
}
$('#next').onclick=()=>{stop();trace(step+1)}
$('#prev').onclick=()=>{stop();trace(Math.max(0,step-1))}
$('#end').onclick=()=>select(-1)
$('#play').onclick=()=>{
 if(timer!==undefined){stop();return}
 if(step<0||step===sequence.length-1)trace(0)
 $('#play').textContent='Ⅱ'
 $('#play').title=tr('暂停播放')
 timer=window.setInterval(()=>{
  trace(step+1)
  if(step===sequence.length-1)stop()
 },4000)
}
function switchLevel(next:number,start=0,showDemo=false){
 demo=showDemo
 highlight(demo)
 $('section').classList.toggle('showing-demo',demo)
 $('#cellCaptions').hidden=!demo
 $('#routeMap').hidden=!demo
 $('#time').setAttribute('max',String(endTime()))
 $('aside').classList.toggle('demo-mode',demo)

 level=next
 $('#anatomyOutline').hidden=level!==1
 frameBody()
 sequence=level===3?stages:route
 $('#back').hidden=level===1
 $('#testis').hidden=demo||level<2
 $('#tubule').hidden=demo||level<3
 $('#trail span').hidden=level!==4
 renderHeading()
 select(-1);view(level===1?Math.PI:0);$('#list').scrollTop=0
 if(level===4)seek(start)
}
function renderHeading(){
 $('#trail span').textContent=tr(demo?'精子发育演示':'单细胞')
 ;['#root','#testis','#tubule','#trail span'].forEach((k,i)=>$(k).classList.toggle('active',level===i+1))
 $('#shell').hidden=level!==1
 $('#journey').hidden=level===1||level===4
 $('#timeline').hidden=level!==4
 $('aside').classList.toggle('cell-mode',level===4)
 $('#journey span').textContent=tr(level===3?'生精阶段':'精子通路')
 $('h1').textContent=tr(demo?'从精原干细胞到成熟精子':['男性生殖系统','睾丸纵剖面','曲细精管横剖面','单细胞发育'][level-1])
 $('#note').hidden=level<3
 $('#note').textContent=tr(level===4?'教学示意 · 时间与比例已调整':'发育阶段示意 · 非实时追踪')
 $('small').textContent=String([split,micro-split,single-micro,groups.length-single][level-1])
 document.querySelectorAll('[data-angle]').forEach((b,i)=>b.textContent=tr((level===4?['正面','背面','侧面']:level!==1?['剖面','背面','侧面']:['后面观','前面观','侧面观'])[i]))
}
function entry(){
 if(level===4)return -1
 const choices=level===1?[0]:level===2?[route[0]]:stages
 const i=focus<0?choices[0]:focus
 return choices.includes(i)&&visible[i]?i:-1
}
const historyView=new Map<number,{position:T.Vector3,target:T.Vector3,zoom:number,selection:number}>()
let moving=false
let retrieval:ReturnType<typeof tesaLesson>|undefined
const oa=$('#oa'), choices=$('#choices')
oa.hidden=choices.hidden=true
let lesson: ReturnType<typeof obstruction>|undefined
const about=$('#about')
function highlight(example:boolean){
 about.hidden=true
 $('#aboutLink').classList.remove('active')
 $('#aboutLink').removeAttribute('aria-current')
 $('#home').classList.toggle('active',!example)
 $('#examples').classList.toggle('active',example)
}
function menu(open:boolean){
 choices.hidden=!open
 $('#examples').setAttribute('aria-expanded',String(open))
}
$('#examples').onclick=()=>menu(choices.hidden)
document.addEventListener('click',e=>{if(!(e.target as Element).closest('#primary'))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!choices.hidden){menu(false);$('#examples').focus()}
  else if(!about.hidden||retrieval?.active()||!oa.hidden)home()
  else if(!moving){if(focus>=0)select(-1);else navigate(demo?1:level-1)}
 }
})
function home(){
 menu(false)
 if(moving)return
 voice.pause()
 retrieval?.stop()
 lesson?.stop()
 oa.hidden=true
 $('main').hidden=false
 orbit.autoRotate=false;spin.classList.remove('active')
 switchLevel(1)
 restore()
 resize()
}
$('#home').onclick=home
$('#aboutLink').onclick=()=>{
 if(moving)return
 home()
 $('main').hidden=true
 $('#home').classList.remove('active')
 $('#aboutLink').classList.add('active')
 $('#aboutLink').setAttribute('aria-current','page')
 about.hidden=false
 $('#aboutTitle').focus({preventScroll:true})
 window.scrollTo(0,0)
}

function startRetrieval(dissection:boolean){
 if(moving)return
 home()
 $('main').hidden=true
 highlight(true)
 retrieval??=tesaLesson($('#tesa'),voice)
 retrieval.start(dissection)
}
$('#tesaLink').onclick=()=>startRetrieval(false)
$('#microTeseLink').onclick=()=>startRetrieval(true)

$('#oaLink').onclick=()=>{
 retrieval?.stop()
 menu(false)
 if(moving)return
 stop();pauseCell();orbit.autoRotate=false
 $('main').hidden=true
 oa.hidden=false
 highlight(true)
 lesson??=obstruction(oa)
 lesson.start()
}

function navigate(to:number){
 if(moving||to===level||to<1||to>4)return
 const inward=to>level,i=entry()
 if(inward&&i<0)return
 stop();pauseCell();orbit.autoRotate=false
 const origin={position:cam.position.clone(),target:orbit.target.clone(),zoom:cam.zoom,selection:focus}
 if(inward)historyView.set(level,origin)
 const target=inward?(picked&&focus===i?picked.clone():new T.Vector3(...anchors[i].slice(0,3))):origin.target
 const previous=historyView.get(to)
 const start=stages.indexOf(i)
 const change=()=>{
  switchLevel(to,Math.max(0,start))
  if(!inward&&previous){
   cam.position.copy(previous.position);orbit.target.copy(previous.target);cam.zoom=previous.zoom
   cam.updateProjectionMatrix();orbit.update();select(previous.selection)
  }
  picked=undefined
 }
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||!window.requestAnimationFrame){change();return}
 moving=true;orbit.enabled=false
 const main=$('main')
 main.classList.add('moving')
 const begin=performance.now()
 let swapped=false,finalZoom=1
 function frame(now:number){
  const u=Math.min(1,(now-begin)/690)
  if(u>=.5&&!swapped){change();swapped=true;finalZoom=cam.zoom}
  const blend=Math.sin(u*Math.PI)**2
  if(!swapped){
   orbit.target.lerpVectors(origin.target,target,blend)
   cam.position.copy(origin.position).sub(origin.target).add(orbit.target)
   cam.zoom=origin.zoom*(inward?1+2.7*blend:1-.51*blend)
  }else cam.zoom=finalZoom*(inward?1-.51*blend:1+1.25*blend)
  cam.updateProjectionMatrix()
  canvas.style.opacity=String(1-blend**3)
  dirty=true
  if(u<1)window.requestAnimationFrame(frame)
  else{moving=false;orbit.enabled=true;main.classList.remove('moving');canvas.style.opacity='1'}
 }
 window.requestAnimationFrame(frame)
}
function magnify(){
 if(entry()>=0){navigate(level+1);return}
 if(focus<0||moving)return
 stop();pauseCell();orbit.autoRotate=false;spin.classList.remove('active')
 const point=picked??new T.Vector3(...anchors[focus].slice(0,3))
 const offset=cam.position.clone().sub(orbit.target)
 const from=orbit.target.clone(),z=cam.zoom,goal=Math.min(5,Math.max(z*1.35,2))
 const started=performance.now()
 moving=true;orbit.enabled=false
 function frame(now:number){
  const u=Math.min(1,(now-started)/390),t=u*u*(3-2*u)
  orbit.target.lerpVectors(from,point,t)
  cam.position.copy(orbit.target).add(offset)
  cam.zoom=z+(goal-z)*t
  cam.updateProjectionMatrix();dirty=true
  if(u<1)window.requestAnimationFrame(frame)
  else{moving=false;orbit.enabled=true}
 }
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||!window.requestAnimationFrame)frame(started+400)
 else window.requestAnimationFrame(frame)
}
function choose(i:number,point?:T.Vector3){
 if(i===focus&&i>=0){magnify();return}
 select(i===focus?-1:i)
 picked=point
}
$('#developmentLink').onclick=()=>{
 if(moving)return
 menu(false)
 if(!about.hidden||retrieval?.active()||!oa.hidden||level!==1)home()
 historyView.set(1,{position:cam.position.clone(),target:orbit.target.clone(),zoom:cam.zoom,selection:focus})
 rate=1;$('#speed').textContent='1×'
 for(let i=single;i<groups.length;i++){visible[i]=true;alpha[i]=defaults[i]}
 switchLevel(4,0,true)
 togglePlayback()
}
$('#enter').onclick=magnify
$('#back').onclick=()=>navigate(demo?1:level-1)
$('#root').onclick=()=>navigate(1)
$('#testis').onclick=()=>navigate(2)
$('#tubule').onclick=()=>navigate(3)

// Render each organ into its own thumbnail using the same geometry as the viewport.
renderer.setSize(100,100,false)
groups.forEach((g,i)=>{
 scene.add(g)
 const bounds=new T.Box3().setFromObject(g),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 const half=Math.max(size.x,size.y)*.57
 const c=new T.OrthographicCamera(-half,half,half,-half,.1,60)
 c.position.copy(center);c.position.z+=10
 renderer.render(scene,c)
 const row=document.createElement('div')
 row.innerHTML=`<button class="name"><img alt="" src="${canvas.toDataURL()}"><div>${data[i][0]}<span>${data[i][1]}</span></div></button><button class="eye"></button>`
 $('#list').append(row);rows.push(row)
 const eye=row.lastElementChild as HTMLElement;eyes.push(eye)
 eye.onclick=()=>{visible[i]=!g.visible;solo=false;if(i===focus)select(-1);else update()}
 const label=document.createElement('button')
 label.textContent=data[i][0];$('#labels').append(label);labels.push(label)
 label.onclick=(row.firstElementChild as HTMLElement).onclick=()=>choose(i)
 g.visible=false
})
surfaceDots.visible=false
scene.add(surfaceDots)
update()
let w=0,h=0,scale=0
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
function frameBody(){
 const showing=level===1&&outline
 box.classList.toggle('context',showing)
 $('section').classList.toggle('with-body',showing)
 $('#locator').hidden=!showing
 $('#anatomyOutline').ariaPressed=String(outline)
 resize()
}
$('#anatomyOutline').onclick=()=>{outline=!outline;frameBody()}
function resize(){
 w=box.clientWidth;h=box.clientHeight;scale=level===1&&outline?Math.min(w/10.7,h/10.9):Math.min(w/9.45,h/7.56)
 if(!scale)return
 renderer.setSize(w,h,false)
 Object.assign(cam,{left:-w/2/scale,right:w/2/scale,top:h/2/scale,bottom:-h/2/scale})
 cam.updateProjectionMatrix();dirty=true
}
new ResizeObserver(resize).observe(box)
new ResizeObserver(()=>dirty=true).observe(fullbody)
function annotate(){
 const context=level===1&&outline&&!solo
 let svg=''
 const last=[-50,-50]
 labels.forEach(l=>l.hidden=true)
 anchors.map(([x,y,z,s,v],i)=>{
  const p=new T.Vector3(x,y,z).project(cam)
  return {i,x:w*(1+p.x)/2,y:h*(1-p.y)/2,s:Math.abs(p.x)<.036?s:Math.sign(p.x),v}
 }).sort((a,b)=>a.y-b.y).forEach(({i,x,y,s,v})=>{
  if((focus<0&&(i===paired||i===sponge||i===4||i===6))||!showTags||!groups[i].visible||(focus>=0&&focus!==i)||x<0||x>w||y<0||y>h)return
  const label=labels[i],index=s>0?1:0
  const width=Math.min(w*.31,Math.max(58,(label.textContent?.length??0)*(w<570?6:8)+16))
  const tx=w/2+s*Math.min(scale*(context?4.25:3.5),w/2-width)
  const ty=Math.max(last[index]+(w<570?24:33),16,Math.min(h-15,cam.zoom===1&&orbit.getAzimuthalAngle()===0&&orbit.target.length()<.001?h/2-scale*v*(context?1.32:1):y))
  if(ty>h-9||s*(tx-x)<10)return
  last[index]=ty;label.hidden=false
  label.style.cssText=`top:${ty}px;left:${tx}px;transform:translate(${s>0?'5px':'calc(-100% - 5px)'},-50%)`
  svg+=`<path d="M${x},${y} L${x+(tx-x)*.46},${ty} H${tx}"/><circle cx="${x}" cy="${y}" r="3.7"/>`
 })
 $('#lines').innerHTML=svg
}
function view(angle:number){
 orbit.autoRotate=false;spin.classList.remove("active");orbit.enableDamping=false;orbit.reset();orbit.enableDamping=true;cam.position.set(55*Math.sin(angle),0,55*Math.cos(angle));orbit.update();dirty=true
}
document.querySelectorAll<HTMLButtonElement>('[data-angle]').forEach(b=>b.onclick=()=>view(+b.dataset.angle!*Math.PI/180))
function tool(k:string,title:string,action:()=>void){
 const b=document.createElement('button');b.title=title;b.innerHTML=icon(k);b.onclick=action;$('#tools').append(b);return b
}
function zoom(n:number){cam.zoom=T.MathUtils.clamp(cam.zoom*n,.55,5);cam.updateProjectionMatrix();dirty=true}
tool('minus','缩小',()=>zoom(.8));tool('plus','放大',()=>zoom(1.25));tool('reset','复位视角',()=>view(level===1?Math.PI:0))
const tag=tool('tag','切换标注',()=>{showTags=!showTags;tag.classList.toggle('active',showTags);dirty=true})
tag.classList.add('active')
const spin=tool('rotate','自动旋转',()=>{orbit.autoRotate=!orbit.autoRotate;spin.classList.toggle('active',orbit.autoRotate)})
bindStatic($('#list'))
bindStatic($('#labels'))
bindStatic($('#tools'))
onLanguageChange(()=>{
 renderHeading()
 $('#play').title=tr(timer===undefined?'自动播放':'暂停播放')
 if(level===4){
  seek(time,true)
  if(playing)$('#run').textContent=tr('暂停')
 }
 if(focus>=0)renderArticle(focus)
 update()
})
switchLevel(1)
const ray=new T.Raycaster()
let down=[0,0]
canvas.onpointerdown=e=>{down=[e.clientX,e.clientY];orbit.autoRotate=false;spin.classList.remove('active')}
canvas.onclick=e=>{
 if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return
 ray.setFromCamera(new T.Vector2(2*e.offsetX/w-1,1-2*e.offsetY/h),cam)
 const hits=ray.intersectObjects(groups.filter(g=>g.visible)).filter(h=>h.object.visible)
 // Let a pointer pass through translucent envelopes to the internal anatomy.
 const hit=pickSurface(hits,alpha)
 choose(hit?.object.userData.i??-1,hit?.point)
}
orbit.addEventListener('change',()=>dirty=true)
renderer.setAnimationLoop(now=>{
 if(playing){
  if(lastTime){
   const next=time+Math.min(100,now-lastTime)*rate/4000
   if(!demo)seek(next)
   else if(time<endTime())seek(voice.clock(next))
   else if(voice.finished())pauseCell()
  }
  lastTime=playing?now:0
 }
 orbit.update()
 if(!dirty||!w)return
 surfaceDots.visible=demo&&time>7&&groups[single].visible
 const withBody=level===1&&outline&&!solo
 $('#locator').style.visibility=withBody?'visible':'hidden'
 renderViews(scene,cam,renderer,withBody)
 annotate();dirty=false
 document.querySelectorAll<HTMLButtonElement>('[data-angle]').forEach(b=>b.classList.toggle('active',Math.cos(orbit.getAzimuthalAngle()-Number(b.dataset.angle)*Math.PI/180)>.999))
})
