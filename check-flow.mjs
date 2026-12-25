import * as development from './src/development.ts'
import * as outline from './src/outline.ts'
// Exercise application event handlers without a GPU. Visual layout is not covered.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import * as three from 'three'
import * as layers from './src/layers.ts'
import * as cell from './src/cell.ts'
import * as tubule from './src/tubule.ts'
import * as model from './src/model.ts'
class Element {
 style={}
 getAttribute(k){return this[k]}
 querySelector(k){return find(k)}
 querySelectorAll(k){
  if(k!=='button')return []
  const count=this===dom['.tesaSteps']?this.innerHTML.match(/<button/g).length:5
  if(this.buttons?.length!==count)this.buttons=Array.from({length:count},()=>new Element())
  return this.buttons
 }
 children=[]
 classList={toggle(){},add(){},remove(){}}
 append(child){this.children.push(child)}
 insertAdjacentHTML(_,html){this.innerHTML+=html}
 scrollIntoView(){}
 focus(){}
 removeAttribute(k){delete this[k]}
 setAttribute(k,v){this[k]=v}
 toggleAttribute(k,v){this[k]=v}
 get firstElementChild(){return this.first??=new Element()}
 get lastElementChild(){return this.last??=new Element()}
 toDataURL(){return ''}
}
const many=Object.fromEntries(['#shell button','[data-angle]'].map(k=>[k,Array.from({length:3},()=>new Element())]))
const dom={}
const find=k=>dom[k]??=new Element()
const document={documentElement:{lang:"zh"},querySelector:find,querySelectorAll:k=>many[k],createElement:()=>new Element(),addEventListener(){}}
let tick
const window={scrollTo(){},clearInterval(){tick=undefined},setInterval(fn){tick=fn;return 1}}
let frame
const T={...three,WebGLRenderer:class{setSize(){} render(){} setPixelRatio(){} setAnimationLoop(fn){frame=fn}}}
class OrbitControls{target=new three.Vector3();reset(){} update(){} addEventListener(){}}
const homeText={data:'首页'}
document.body=new Element()
document.createTreeWalker=root=>{
 const nodes=root===document.body?[homeText]:root.children.map(el=>({
  get data(){return el.textContent??''},set data(v){el.textContent=v}
 }))
 return {nextNode(){return this.currentNode=nodes.shift()}}
}
Object.assign(globalThis,{document,NodeFilter:{SHOW_TEXT:4},localStorage:new Map(),
 requestAnimationFrame:()=>1,cancelAnimationFrame(){}})
localStorage.getItem=localStorage.get
localStorage.setItem=localStorage.set
const i18n=await import('./src/i18n.ts')
let playingTrack
const voice={pause(){playingTrack=null},play(...params){playingTrack=params},retrievalClock(t,total){return Math.min(t,total)},speed(){},clock(t){return t},finished(){return true},caption(_,el,k,line){el.textContent=i18n.tr(line)}}
const oaSource=readFileSync('src/obstruction.ts','utf8').replace(/^import .*$/gm,'').replace('export function','function')
const narrationText=await import('./src/narrationText.ts')
const bindings={voice,...i18n,...narrationText}
const obstruction=Function(...Object.keys(bindings),stripTypeScriptTypes(oaSource)+'\nreturn obstruction')(...Object.values(bindings))
const {tesaLesson}=await import('./src/tesa.ts')
const env={tesaLesson,obstruction,...narrationText,...i18n,voice,...development,...outline,bodyViews:()=>()=>{},...cell,...model,...layers,...tubule,T,OrbitControls,document,window,devicePixelRatio:1,ResizeObserver:class{observe(){}}}
const src=readFileSync('src/main.ts','utf8').replace(/^import .*$/gm,'')
Function(...Object.keys(env),stripTypeScriptTypes(src))(...Object.values(env))
const count=()=>model.groups.filter(g=>g.visible).length
const click=k=>find(k).onclick()
assert.equal(count(),14)
assert.equal(find('#locator').hidden,false)
click('#anatomyOutline')
assert.equal(find('#locator').hidden,true)
click('#anatomyOutline')
assert.equal(find('#locator').hidden,false)
find('#labels').children[0].onclick()
click('#enter')
assert.equal(count(),9)
assert.equal(find("#locator").hidden,true)
click('#next')
click('#enter')
assert.equal(count(),12)
click('#play')
assert.match(find('article').innerHTML,/精原干细胞/)
tick()
assert.match(find('article').innerHTML,/精原细胞/)
click('#play')
assert.equal(tick,undefined)
click('#prev')
click('#play')
for(let j=1;j<7;j++)tick()
assert.equal(tick,undefined)
assert.match(find('article').innerHTML,/睾丸精子/)
click('#play')
assert.equal(typeof tick,'function')
click('#root')
assert.equal(tick,undefined)
assert.equal(count(),14)
assert.match(find('article').innerHTML,/睾丸/)
console.log('Level transitions, pause, replay, completion and exit passed with simulated controls.')

click('#enter');click('#enter')
for(const [i,index] of tubule.stages.entries()){
 find('#labels').children[index].onclick()
 click('#enter')
 assert.equal(find('#stageName').textContent,cell.phases[i][0])
 assert.equal(count(),i<4?4:7)
 click('#back')
}
find('#labels').children[tubule.stages[0]].onclick()
click('#enter')
click('#run')
for(let j=1;j<=101;j++)frame(j*100)
assert.ok(Math.abs(+find('#time').value-2.5)<.00001)
click('#run')
frame(10200)
assert.ok(Math.abs(+find('#time').value-2.5)<.00001)
click('#forwardStep')
assert.equal(find('#stageName').textContent,'次级精母细胞')
click('#backStep')
assert.equal(find('#stageName').textContent,'初级精母细胞')
find('#time').oninput({target:{value:'5.9'}})
click('#speed')
click('#run')
for(let j=1;j<=6;j++)frame(j*100)
assert.equal(find('#run').textContent,'重播')
assert.equal(find('#stageName').textContent,'睾丸精子')
click('#run')
assert.equal(find('#time').value,'0')
click('#root')
assert.equal(count(),14)
assert.equal(find('#timeline').hidden,true)
console.log('Level 4 entry, timeline, transport controls and exit passed.')

click('#examples')
click('#developmentLink')
assert.equal(find('#choices').hidden,true)
assert.equal(find('#cellCaptions').hidden,false)
assert.match(find('#cellProgress').textContent,/共 11 步 · 第 1 步/)
assert.equal(find('#stageName').textContent,'精原干细胞')
assert.equal(find('#run').textContent,'暂停')
assert.equal(find('#time').max,'10')
for(let j=1;j<=401;j++){
 frame(100*j)
 if(j===21)assert.equal(model.groups[tubule.single].children.filter(m=>m.visible).length,2)
 if(j===121)assert.equal(find('#stageName').textContent,'次级精母细胞')
 if(j===161)assert.equal(find('#stageName').textContent,'圆形精子细胞')
 if(j===281)assert.equal(find('#locationName').textContent,'附睾头')
 if(j===321)assert.equal(find('#locationName').textContent,'附睾体')
}
assert.equal(find('#stageName').textContent,'成熟精子 · 储存待排')
assert.equal(find('#locationName').textContent,'附睾尾')
assert.match(find('#cellProgress').textContent,/第 11 步/)
assert.match(find('#cellLine').textContent,/成熟精子/)
assert.equal(find('#run').textContent,'重播')
click('#run')
assert.equal(find('#time').value,'0')
click('#back')
assert.equal(count(),14)
assert.equal(find('#routeMap').hidden,true)
assert.equal(find('#cellCaptions').hidden,true)
assert.equal(find('#time').max,'6')
console.log('Full development demonstration, endpoints, replay and return verified.')

function language(value){
 const select=find('#language')
 select.value=value
 select.onchange()
 assert.equal(localStorage.getItem('siteLanguage'),value)
 assert.equal(i18n.audioLanguage(),value.startsWith('zh')?'zh':value)
}
click('#home');find('#labels').children[0].onclick()
for(const [lang,home,name] of [['fr','Accueil','Testicule'],['de','Start','Hoden'],['en','Home','Testis'],['zh-Hant','首頁','睪丸'],['zh','首页','睾丸']]){
 language(lang)
 assert.equal(homeText.data,home)
 assert.equal(find('#labels').children[0].textContent,name)
 assert.ok(find('article').innerHTML.includes('<strong>'+name+'</strong>'))
}
click('#developmentLink')
language('fr')
assert.equal(find('#run').textContent,'Pause')
assert.match(find('#cellLine').textContent,/Une cellule souche/)
click('#forwardStep')
language('de')
assert.equal(find('#stageName').textContent,'Spermatogonie')
assert.match(find('#cellProgress').textContent,/Schritt 2/)
assert.equal(find('#run').textContent,'Start')
click('#oaLink')
for(const mode of find('#oaCases').buttons.slice(0,4)){
 mode.onclick()
 for(const step of find('#oaSteps').buttons){
  step.onclick()
  for(const lang of ['en','zh-Hant','zh','de','fr']){
   language(lang)
   if(lang.startsWith('zh'))continue
   for(const id of ['Cause','Stage','Line','Text','Progress','Detail','Diagram']){
    const el=find('#oa'+id)
    assert.doesNotMatch(el.textContent??el.innerHTML,/[一-龥]/u)
   }
  }
 }
}
console.log('Five languages verified across selection, development and all obstruction scenarios.')
click('#tesaLink')
assert.deepEqual(playingTrack,[5,0,1])
assert.equal(find('#oa').hidden,true)
const retrievalPanel=find('#tesa')
assert.equal(retrievalPanel.hidden,false)
const [,toggleRetrieval]=retrievalPanel.buttons
toggleRetrieval.onclick()
for(const lang of ['en','de','fr','zh-Hant','zh']){
 language(lang)
 for(const [i,b] of find('.tesaSteps').buttons.entries()){
  b.onclick()
  assert.equal(find('input').value,String(i*7))
  assert.match(find('svg').innerHTML,/circle/)
  if(!lang.startsWith('zh')) assert.doesNotMatch(find('.tesaCaption div').textContent+find('svg').innerHTML,/[一-龥]/u)
 }
}
find('input').value='35'
find('input').oninput()
assert.equal(toggleRetrieval.textContent,'重播')
toggleRetrieval.onclick()
assert.equal(find('input').value,'0')
click('#home')
assert.equal(retrievalPanel.hidden,true)
console.log('TESA stages, languages, seeking, replay and exit passed.')
click('#microTeseLink')
assert.deepEqual(playingTrack,[6,0,1])
find('input').value='17.5'
find('input').oninput()
assert.deepEqual(playingTrack,[6,2.5,1])
toggleRetrieval.onclick()
assert.equal(playingTrack,null)
assert.equal(find('input').max,'49')
for(const lang of ['en','de','fr','zh-Hant','zh']){
 language(lang)
 assert.equal(find('.tesaSteps').buttons.length,7)
 for(const [i,id] of ['wall','inside','scan','forceps','pieces','found','stitches'].entries()){
  find('.tesaSteps').buttons[i].onclick()
  assert.equal(find('input').value,String(i*7))
  assert.ok(find('svg').innerHTML.includes('id="'+id+'"'))
  if(!lang.startsWith('zh'))assert.doesNotMatch(find('.tesaCaption div').textContent+find('svg').innerHTML,/[一-龥]/u)
 }
}
// Seek backwards as well as forwards to verify that the incision follows the tip.
for(const stage of [0,1]){
 for(const fraction of [.36,.19,.28]){
  find('input').value=String(7*(stage+fraction))
  find('input').oninput()
  const [x,y]=find('#scalpel').transform.match(/[0-9.]+/g).map(Number)
  assert.equal(find('#scalpel').style.opacity,'1')
  if(stage===0){
   assert.equal(x,400)
   assert.ok(find('#skinOpening').d.includes(' 400 '+y+'S'))
  }else assert.ok(find('#incision').d.endsWith(' '+x+' '+y))
 }
 find('input').value=String(7*(stage+.62))
 find('input').oninput()
 assert.equal(find('#scalpel').style.opacity,'0')
}
find('input').value='49'
find('input').oninput()
assert.equal(toggleRetrieval.textContent,'重播')
toggleRetrieval.onclick()
assert.equal(find('input').value,'0')
click('#tesaLink')
assert.equal(find('input').max,'35')
assert.equal(find('.tesaSteps').buttons.length,5)
click('#microTeseLink')
click('#home')
assert.ok(retrievalPanel.hidden)
console.log('Micro-TESE scenes, translations, replay, switching and exit passed.')

for(const destination of ['#home','#oaLink','#developmentLink','#tesaLink','#microTeseLink']){
 click('#aboutLink')
 assert.equal(find('#about').hidden,false)
 assert.equal(find('#aboutLink').getAttribute('aria-current'),'page')
 assert.ok(find('main').hidden && retrievalPanel.hidden && find('#oa').hidden)
 assert.equal(playingTrack,null)
 click(destination)
 assert.ok(find('#about').hidden)
 assert.equal(find('main').hidden,!['#home','#developmentLink'].includes(destination))
}
click('#home')
console.log('About page, narration stop and all menu transitions passed.')
