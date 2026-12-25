import * as T from 'three'
import {add,tube,anchors,type P} from './model.ts'
import {part,defaults} from './layers.ts'
import {single} from './tubule.ts'

// All diagrams use relative dimensions. A single branch is enlarged after meiosis II.
export const phases=[
 ['精原干细胞','46 · 2C','示意一条进入分化的谱系，其他干细胞仍可自我更新。'],
 ['精原细胞','46 · 2C','取 DNA 复制前的状态。多轮有丝分裂在这里简化为一个阶段。'],
 ['初级精母细胞','46 · 4C','DNA 已复制。减数第一次分裂使同源染色体分离。'],
 ['次级精母细胞','23 · 2C','两个子细胞各有 23 条染色体。接下来姐妹染色单体分离。'],
 ['圆形精子细胞','23 · 1C','形成四个单倍体细胞。接下来放大左上方的一个，展示精子形成过程。'],
 ['伸长精子细胞','23 · 1C','细胞核压缩，顶体延展，鞭毛伸长。线粒体向中段聚集。'],
 ['睾丸精子','23 · 1C','多余胞质脱落，精子释放到管腔。功能成熟仍需经过附睾。']
]
function component(name:string,en:string,desc:string,alpha:number){
 const i=part(name,en,desc,[0,0,0,1,0])
 defaults.push(alpha)
 return i
}
const membrane=component('细胞膜','Plasma membrane','细胞外层的选择性屏障。这里透视显示胞体轮廓，尾部外膜并入鞭毛示意。',.24)
const nucleus=component('细胞核','Nucleus','容纳遗传物质。精子形成时，核逐渐伸长、扁平并高度凝缩。',.55)
const dna=component('染色质','Chromatin','DNA 与蛋白质构成染色质。彩色丝束仅示意压缩程度，不表示实际染色体数目。',1)
const mito=component('线粒体','Mitochondria','参与能量代谢。精子形成后期，线粒体沿中段螺旋排列，形成线粒体鞘。',1)
const cap=component('顶体','Acrosome','来自高尔基体的囊泡在细胞核前端汇合，逐渐覆盖头部前端。',.88)
const tail=component('鞭毛','Flagellum','从发育中的精子细胞后端伸出。图中缩短了尾部，以便同时观察头部和中段。',.47)
const axis=component('轴丝','Axoneme','鞭毛内部的微管骨架。此处用中心线示意其位置，不显示单根微管。',1)
export function present(i:number,t:number){return i>=single&&(i<cap||t>=4)}
const {sin,cos,PI}=Math
function ease(t:number){const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const sphere=new T.SphereGeometry(1,36,24)
const bead=new T.SphereGeometry(1,12,8)
const flagPath=Array.from({length:64},(_,k):P=>{
 const u=k/63
 return [.37*sin(7*u)*u*u,-u*4.68,.22*sin(8*u)*u*u]
})
function lineage(){
 const shell=add(membrane,sphere,'#c688a9')
 shell.renderOrder=5
 const core=add(nucleus,sphere,'#9e7bad')
 core.renderOrder=3
 const strands=Array.from({length:9},(_,j)=>{
  const a=j*2*PI/9
  return tube(dna,Array.from({length:33},(_,k):P=>{
   const y=k/16-1,r=.68*Math.sqrt(1-y*y),b=a+1.6*y+.32*sin(8*y+j)
   return [r*cos(b),.82*y,r*sin(b)]
  }),.052,j%2?'#50345e':'#865883')
 })
 const mitochondria=Array.from({length:24},()=>add(mito,bead,'#b36d60'))
 const hood=add(cap,new T.SphereGeometry(1,40,24,0,2*PI,0,1.28),'#b77185')
 hood.material.side=T.DoubleSide;hood.renderOrder=4
 const flag=tube(tail,flagPath,.078,'#a47c91')
 const center=tube(axis,flagPath,.028,'#514265')
 return {shell,core,strands,mitochondria,hood,flag,center}
}
const cells=Array.from({length:4},lineage)
export function pose(t:number,demo=false){
 const first=ease(t-2),second=ease(t-3),zoom=ease((t-4)/.55)
 const elong=ease((t-4.32)/1.68),grow=ease((t-4.28)/1.72)
 const r=1.69+.38*ease(t/2)-.87*first-.22*second+.56*zoom-.87*elong
 const w=r*(1-.15*elong),h=r*(1+.44*elong)
 const nw=mix(.66*w,.507,elong),nh=mix(.66*h,.85,elong)
 const length=.05+.95*grow
 let count=0
 cells.forEach(({shell,core,strands,mitochondria,hood,flag,center},j)=>{
  const branching=demo&&t>0&&t<1
  const spread=ease(t/.74)
  const sibling=branching&&j===1
  const on=sibling||(j===0||((j%2===0||first>0)&&(j<2||second>0))&&zoom<1)
  const scale=branching?1-.27*Math.sin(t*PI):j===0?1:Math.max(.0001,1-zoom)
  const x=branching?(sibling?-1.5*spread-7*ease((t-.58)/.42):1.47*spread*(1-ease((t-.6)/.4))):(j%2===0?-1:1)*first*(1.39-.22*second)*(1-zoom)
  const y=(j<2?1:-1)*1.18*second*(1-zoom)+2.17*grow
  if(on)count++
  const place=(obj:T.Mesh,dx:number,dy:number,dz:number,sx:number,sy:number,sz:number)=>{
   obj.visible=on
   obj.position.set(x+dx*scale,y+dy*scale,dz*scale)
   obj.scale.set(sx*scale,sy*scale,sz*scale)
  }
  place(shell,0,-.17*sin(PI*elong),0,w,h,w*(1-.42*elong))
  place(core,0,0,0,nw,nh,nw*(1-.48*elong))
  for(const thread of strands)place(thread,0,0,0,nw,nh,nw*(1-.48*elong))
  const capScale=.24+.84*ease((t-4)/1.18)
  place(hood,0,nh*(1-capScale)*.99,0,nw*capScale,nh*capScale,nw*capScale*(1-.48*elong))
  place(flag,0,-nh,0,.4+.6*grow,length,.4+.6*grow)
  place(center,0,-nh,0,.4+.6*grow,length,.4+.6*grow)
  const gather=ease((t-4.55)/1.24)
  mitochondria.forEach((m,k)=>{
   const a=k*2.4,b=1-2*(k+.5)/24,d=Math.sqrt(1-b*b)
   const theta=k*PI/3
   const radius=mix(w*.84*d,.119,gather),angle=mix(a,theta,gather)
   const size=mix(.051*r,.06,gather)
   place(m,radius*cos(angle),mix(h*.84*b,-nh-.12-.046*k,gather),radius*sin(angle),size*1.35,size,size)
   m.rotation.z=a*(1-gather)
  })
  if(j===0){
   function mark(i:number,dx:number,dy:number,z:number,side:number,labelY:number){
    anchors[i]=[x+dx*scale,y+dy*scale,z*scale,side,labelY]
   }
   mark(membrane,-.95*w,-.17*sin(PI*elong),.2*w,-1,y+.15)
   mark(nucleus,.86*nw,.17*nh,nw*.3,1,y+.18)
   const strandAngle=3*2*PI/9+.32*sin(3)
   mark(dna,.68*nw*cos(strandAngle),0,.68*core.scale.z*sin(strandAngle),-1,y+.99)
   const m=mitochondria[9].position
   mark(mito,m.x-x,m.y-y,m.z,1,m.y-.15)
   mark(cap,0,hood.position.y-y+.8*hood.scale.y,.6*hood.scale.z,1,y+nh+.22)
   mark(tail,flagPath[35][0]*(.4+.6*grow),-nh+flagPath[35][1]*length,0,-1,y-nh-1.6*length)
   mark(axis,flagPath[52][0]*(.4+.6*grow),-nh+flagPath[52][1]*length,0,1,y-nh-3.68*length)
  }
 })
 return count
}
pose(6)
