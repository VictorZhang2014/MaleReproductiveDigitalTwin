import * as T from 'three'
import {add,tube,groups,anchors,type P} from './model.ts'
import {part,defaults,split} from './layers.ts'

export const micro=groups.length
export function levelOf(i:number){return i<micro?(i<split?1:2):(i<single?3:4)}
const {sin,cos,PI}=Math
function polar(r:number,a:number,z:number):P{return [r*cos(a),r*sin(a),z]}
function item(name:string,en:string,desc:string,r:number,a:number,y:number){
 const i=part(name,en,desc,[...polar(r,a,.24),cos(a)>0?1:-1,y])
 defaults.push(1)
 return i
}
const stem=item('精原干细胞','Spermatogonial stem cell','位于基底膜附近。部分后代维持干细胞群，另一些进入分化途径。',2.28,2.2,2.58)
const gonium=item('精原细胞','Spermatogonium','分化中的精原细胞在基底区有丝分裂，随后部分细胞进入减数分裂。',2.28,2.8,1.08)
const primary=item('初级精母细胞','Primary spermatocyte','复制 DNA 后进入减数第一次分裂。同源染色体配对、重组，随后分离。',1.81,3.35,-.67)
const secondary=item('次级精母细胞','Secondary spermatocyte','第一次减数分裂的产物。此阶段短暂，不再复制 DNA，随即进入第二次减数分裂。',1.46,4.04,-1.92)
const round=item('圆形精子细胞','Round spermatid','减数分裂结束，形成单倍体细胞。此时细胞呈圆形，开始形成顶体和鞭毛。',1.23,5.25,-1.77)
const elong=item('伸长精子细胞','Elongating spermatid','细胞核逐渐伸长并压缩，鞭毛向管腔延伸。支持细胞帮助清除多余胞质。',1.02,5.91,-.77)
const sperm=item('睾丸精子','Testicular spermatozoon','精子从支持细胞释放至管腔，随管液进入直精小管。后续的功能成熟发生在附睾。',.53,.61,.41)
export const stages=[stem,gonium,primary,secondary,round,elong,sperm]
export const stageInfo=['自我更新与分化','有丝分裂','减数分裂 I','减数分裂 II','精子形成早期','形态重塑','释放至管腔']
const base=item('基底膜','Basement membrane','围绕曲细精管的薄层结构，支持生精上皮。',2.52,1.87,3.16)
const sertoli=item('支持细胞','Sertoli cell','从基底膜延伸至管腔，为发育中的生殖细胞提供支持和营养。',2.24,1.14,2.6)
const barrier=item('血睾屏障','Blood–testis barrier','相邻支持细胞间的连接将上皮分成基底区和近腔区。紫色环标示连接位置，并非独立的管壁。',2.065,.68,1.61)
const leydig=item('间质细胞','Leydig cell','位于曲细精管外的间质中，分泌睾酮，参与维持生精环境。',2.94,5.22,-2.86)
const lumen=item('管腔','Lumen','曲细精管中央的液体空间。精子释放后经此输送，管腔在三维模型中以浅色标出。',.37,3.53,-.09)
const sphere=new T.SphereGeometry(1,20,14)
function oval(i:number,p:P,r:P,c:string,a=0){
 const o=add(i,sphere,c)
 const wobble=sin(p[0]*73+p[1]*36)
 o.scale.set(r[0]*(1+.075*wobble),r[1]*(1-.085*wobble),r[2]);o.position.set(...p);o.rotation.z=a
}
function band(i:number,r:number,depth:number,z:number,c:string){
 const g=new T.CylinderGeometry(r,r,depth,96,1,true)
 g.rotateX(PI/2);g.translate(0,0,z)
 add(i,g,c).material.side=T.DoubleSide
}
band(base,2.52,1.15,-.48,'#df9389')
const wall=new T.RingGeometry(.94,2.5,96)
wall.translate(0,0,-.08)
add(base,wall,'#eab3bc').material.side=T.DoubleSide
for(const z of [.085,-1.05])add(base,new T.TorusGeometry(2.52,.066,10,110),'#c38393').position.z=z
add(lumen,new T.CylinderGeometry(.94,.94,1.0,80).rotateX(PI/2).translate(0,0,-.56),'#f7e1d6')
add(barrier,new T.TorusGeometry(2.065,.037,10,100),'#836190').position.z=.295
for(let j=0;j<10;j++){
 const a=1.14+2*PI*j/10+.025*sin(39*j)
 const p=Array.from({length:24},(_,k)=>polar(2.34-k*.061,a+.045*sin(k*.4+j*7),.065))
 tube(sertoli,p,.119,'#ce9eb2')
 oval(sertoli,polar(2.24,a,.16),[.209,.151,.137],'#bc839d',a)
 oval(sertoli,polar(2.24,a,.267),[.12,.093,.069],'#593b62',a)
 for(const d of [-1,1])tube(sertoli,[p[11],polar(1.45,a+d*.095,.03),polar(1.27,a+d*.16,.015)],.064,'#c794aa')
}
function cell(i:number,r:number,a:number,w:number,c:string,n:string){
 r+=.024*sin(a*79+i)
 a+=.013*cos(42*r+a)
 w*=1+.09*sin(32*a)
 oval(i,polar(r,a,.109),[w,w*.98,w],c,a)
 oval(i,polar(r,a,.109+w*.68),[w*.61,w*.58,w*.45],n,a)
 oval(i,polar(r+.025,a+.013,.109+w*1.1),[.022,.021,.015],c)
}
for(let j=0;j<40;j++){
 const a=1.14+(j+.5)*PI/20
 if(j%4===0)continue
 cell(j%8===1?stem:gonium,2.28,a,.166,j%8===1?'#bc9abd':'#c499bb','#51305a')
}
for(let j=0;j<10;j++){
 const a=1.14+j*PI/5+.022*cos(29*j)
 for(const d of [.184,.446])cell(primary,1.81,a+d,.207,'#d99fb9','#75426e')
 if(j%2===0)cell(secondary,1.46,a+.31,.127,'#e3b1bc','#75466b')
 for(const d of [.167,.317,.467])cell(round,1.23,a+d,.093,'#f2c0c9','#78496c')
}
function flagellum(i:number,r:number,a:number,l:number){
 oval(i,polar(r,a,.235),[.108,.053,.056],'#4b447f',a)
 oval(i,polar(r+.063,a,.24),[.058,.048,.052],'#9971a5',a)
 const path=Array.from({length:28},(_,j):P=>{
  const t=j/27,d=r-.085-l*t,w=.031*sin(t*9+a)+sin(7*a)*.12*t*t
  return [d*cos(a)-w*sin(a),d*sin(a)+w*cos(a),.234+.035*sin(t*7)]
 })
 tube(i,path,.013,'#615099')
}
for(let j=0;j<20;j++)flagellum(elong,1.02,5.91+j*PI/10+.065*sin(j*12),.34+.084*cos(23*j))
for(const a of [.61,2.4,4.97])flagellum(sperm,.53,a,.368)
for(const k of [5.22,3.94,.97]){
 for(const [r,a] of [[2.94,k],[2.75,k+.095],[3.08,k+.12],[2.78,k-.097]])cell(leydig,r,a,.174,'#d69293','#773953')
}
// Choose a real visible cell for each callout, apart from the structural rings.
for(const i of [stem,gonium,primary,secondary,round]){
 const [x,y]=anchors[i]
 const cells=groups[i].children.filter((_,k)=>k%3===0)
 cells.sort((a,b)=>Math.hypot(a.position.x-x,a.position.y-y)-Math.hypot(b.position.x-x,b.position.y-y))
 anchors[i].splice(0,3,...cells[0].position.toArray())
}
export const single=groups.length
