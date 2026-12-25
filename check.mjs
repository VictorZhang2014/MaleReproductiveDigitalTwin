import {bodyGeometry} from './src/outline.ts'
import {pose,present} from './src/cell.ts'
import {single,micro,levelOf,stages} from './src/tubule.ts'
import {split,route,penis,paired,pickSurface,isShell,defaults} from './src/layers.ts'
import {groups,anchors,data} from './src/model.ts'
import {Raycaster,Vector3,Box3} from 'three'
import {existsSync,readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
assert.equal(split,14)
assert.equal(micro,23)
assert.equal(single,35)
assert.equal(groups.length,42)
assert.deepEqual(stages.map(i=>data[i][0]),['精原干细胞','精原细胞','初级精母细胞','次级精母细胞','圆形精子细胞','伸长精子细胞','睾丸精子'])
assert.equal(defaults.length,groups.length)
assert.equal(anchors.length,groups.length)
assert.deepEqual(route.map(i=>data[i][0]),['曲细精管','直精小管','睾丸网','输出小管','附睾','输精管'])
for(const group of groups){
 group.updateMatrixWorld()
 assert(!new Box3().setFromObject(group).isEmpty())
 for(const obj of group.children){
  for(const key of ['position','normal']) assert(obj.geometry.attributes[key].array.every(Number.isFinite))
 }
}
function pick(x,y,level,solid=false,front=false){
 const ray=new Raycaster(new Vector3(x,y,front?-16:16),new Vector3(0,0,front?1:-1))
 const hits=ray.intersectObjects(groups.filter((_,k)=>levelOf(k)===level))
 return (solid?hits[0]:pickSurface(hits,defaults))?.object.userData.i
}
anchors.forEach(([x,y],i)=>{
 if(i>=single)return
 const hit=pick(x,y,levelOf(i),isShell(i),i===penis||i===paired)
 if(hit!==i){console.error(data[i][0],data[hit]?.[0]);process.exitCode=1}
})
for(const [t,n] of [1,1,1,2,4,1,1].entries())assert.equal(pose(t),n)
for(let t=0;t<=6;t+=.125){
 pose(t)
 for(let i=single;i<groups.length;i++){
  if(!present(i,t))continue
  const group=groups[i]
  group.updateMatrixWorld()
  assert(anchors[i].every(Number.isFinite))
  const [x,y]=anchors[i]
  const ray=new Raycaster(new Vector3(x,y,15),new Vector3(0,0,-1))
  const hits=ray.intersectObject(group).filter(h=>h.object.visible)
  assert(hits.length,data[i][0]+' @ '+t)
 }
}
const offline=process.argv.includes('--offline')
const html=readFileSync(offline?'dist-offline/index.html':'dist/index.html','utf8')
assert(!/<script[^>]+src=|<link rel="stylesheet"/.test(html))
assert(html.includes('<style>')&&html.includes('<script type="module">'))
if(!process.exitCode)console.log('42 landmarks, 49 developmental samples, 4 levels, both guided sequences and inline bundle verified.')

const skin=bodyGeometry()
assert.equal(skin.index.count/3,107882)
assert(skin.index.array.every(i=>i<skin.attributes.position.count))
assert(skin.attributes.normal.array.every(Number.isFinite))
const box=skin.boundingBox
assert(box.min.y < -27 && box.max.y > 29 && box.min.x < -11 && box.max.x > 11)
for(const group of groups.slice(0,split))assert(box.containsBox(new Box3().setFromObject(group)))
console.log('Full-body surface, reference frame and organ bounds verified.')
const langs=['zh','en','fr','de']
const recordings=['development','bilateral','interruption','unilateral','normal']
const retrieval=['tesa','micro-tese']
if(langs.some(lang=>retrieval.some(name=>existsSync('src/audio/'+lang+'/'+name+'.mp3'))))recordings.push(...retrieval)
for(const language of langs){
 const folder='audio/'+language+'/'
 for(const track of recordings){
  const bytes=readFileSync('src/'+folder+track+'.mp3')
  assert(bytes.length>100000)
  if(offline){
   assert(html.includes(bytes.toString('base64')),language+' '+track+' recording missing from offline bundle')
  }else{
   const matches=readdirSync('dist/'+folder).filter(file=>file.startsWith(track+'-')&&file.endsWith('.mp3'))
   assert.equal(matches.length,1,folder+track)
   const url=folder+matches[0]
   assert(html.includes('"'+url+'"'),url+' is not referenced')
   assert(bytes.equals(readFileSync('dist/'+url)),url+' differs from source')
  }
 }
}
console.log('Verified '+(langs.length*recordings.length)+' narration tracks '+(offline?'in offline HTML':'in dist/audio'))
