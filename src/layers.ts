import * as T from 'three'
import {add,tissue,tube,groups,data,anchors,type P} from './model.ts'

export function part(name:string,en:string,info:string,anchor:[...P,number,number]){
 data.push([name,en,info])
 anchors.push(anchor)
 return groups.push(new T.Group())-1
}
const {sin,cos,PI}=Math
const sample=(n:number,f:(t:number)=>P)=>Array.from({length:n+1},(_,j)=>f(j/n))
export const scrotum=part('阴囊','Scrotum','容纳睾丸和附睾的外层囊袋。轮廓根据图谱中的睾丸位置绘制，为透明示意。',[-1.07,-2.9,-.63,-1,-3.49])
export const penis=part('阴茎','Penis','外轮廓为示意，内部海绵体和阴茎头来自人体图谱。前面观和侧面观可观察管道走向。',[.33,-2.13,-2.31,1,-3.1])
const outer=new T.SphereGeometry(1,100,72)
const pos=outer.attributes.position
for(let j=0;j<pos.count;j++){
 const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
 const fold=.011*sin(25*x+6*z+4*sin(4*y))*cos(y*8)
 pos.setXYZ(j,1.29*x*(1-.18*y+fold),-2.51+1.013*y+.18*Math.exp(-14*x*x)+.062*x+fold,-.89+(.64+fold)*z)
}
outer.computeVertexNormals()
add(scrotum,outer,'#bd8074')
function patch(i:number,n:number,m:number,f:(u:number,v:number)=>P,c:string){
 const positions:number[]=[],triangles:number[]=[]
 for(let a=0;a<=n;a++)for(let b=0;b<=m;b++){
  positions.push(...f(a/n,b/m))
  const k=a*(m+1)+b
  if(a<n&&b<m)triangles.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(triangles);g.computeVertexNormals()
 const mesh=add(i,g,c)
 mesh.material.side=T.DoubleSide
 return mesh
}
// Schematic sheath over the atlas erectile bodies; no skin texture.
patch(penis,72,48,(u,v)=>{
 const a=v*2*PI,r=.479-.086*u+.01*sin(u*6)
 return [.027+r*cos(a),-.19-1.65*u,-1.3-.834*(1-(1-u)**2.32)+r*sin(a)]
},'#bc8277')
tissue(penis,'18247','#bf7f7c')
export const paired=part('阴茎海绵体','Corpora cavernosa','成对的柱状组织，在根部分开并向两侧延伸。',[.23,-1.32,-2.36,1,-1.24])
export const sponge=part('尿道海绵体','Corpus spongiosum','位于腹侧，包绕海绵体部尿道，远端膨大形成阴茎头。',[-.19,-.84,.84,-1,-.88])
tissue(paired,'19618','#9a646a')
tissue(sponge,'19617nsn','#b67970')
export const split=groups.length
export const isShell=(i:number)=>i===penis||i===scrotum


// Longitudinal section. Lobules fan out from the posterior mediastinum.
const capsule=part('白膜','Tunica albuginea','包裹睾丸的纤维膜，内侧延伸形成分隔小叶的睾丸隔。',[-2.35,.04,0,-1,.12])
const lobules=part('睾丸小叶','Testicular lobules','由睾丸隔分隔的区域，内部包含曲细精管。图中只画出部分代表性小叶。',[-1.438,1.559,0,-1,1.79])
const septa=part('睾丸隔','Testicular septa','由白膜向睾丸纵隔延伸的纤维性分隔。',[-1.87,-1.39,.06,-1,-1.65])
const coils=part('曲细精管','Seminiferous tubules','精子在管壁的生精上皮内形成，释放到管腔后随液体向直精小管移动。',[-.8,-1.85,.16,-1,-2.44])
const straight=part('直精小管','Straight tubules','连接曲细精管与睾丸网的短管道。',[.59548,-.03235,.17,1,-.28])
const rete=part('睾丸网','Rete testis','位于睾丸纵隔中的管道网络，汇集来自直精小管的液体和精子。',[.99,.79,.21,1,.75])
const efferent=part('输出小管','Efferent ductules','连接睾丸网与附睾头，参与液体重吸收和精子运输。',[1.04,1.99,.24,1,2.09])
const epid=part('附睾','Epididymis','从上端的附睾头经附睾体至下端的附睾尾，精子在此逐渐成熟。',[1.84,-1.12,.04,1,-1.42])
const duct=part('输精管','Vas deferens','与附睾尾相续，向上走行，射精时通过平滑肌收缩运输精子。',[2.49,2.55,-.4,1,2.97])
export const route=[coils,straight,rete,efferent,epid,duct]
const rim=(a:number):P=>[-.39+1.97*cos(a),2.79*sin(a),0]
const shell=new T.SphereGeometry(1,80,54,PI,PI)
shell.scale(1.97,2.79,1.64);shell.translate(-.39,0,0)
add(capsule,shell,'#ebc6b3').material.side=T.DoubleSide
tube(capsule,sample(120,t=>rim(t*2*PI)),.087,'#f0d7c2')
const number=13
function fan(k:number,t:number):P{
 const a=.79+k*(2*PI-1.58)/number
 const [x,y]=rim(a),base=.96-.014*(k-6)**2
 return [base+(x-base)*t,(6.5-k)*.205*(1-t)+y*t,.025]
}
for(let j=0;j<=number;j++){
 tube(septa,sample(12,t=>fan(j,t)),.036,'#ffe8c8')
 if(j===number)break
 patch(lobules,12,10,(u,v)=>fan(j+v,u),j%2?'#c88878':'#c58372')
 const k=j+.5
 const loop=sample(170,t=>{
  const a=2*PI*t,r=.52-.39*cos(a)+.025*sin(16*a+j)*sin(a)
  const [x,y]=fan(k+.22*sin(a)+.144*sin(19*a+.83*sin(5*a+j))+.051*sin(37*a+j)*sin(a),r)
  return [x,y,.119+.046*cos(19*a+j)]
 })
 tube(coils,loop,.029,'#e9b898')
 const [x,y]=fan(k,0)
 tube(straight,[loop[0],[x,y,.17],[.994,y,.2]],.043,'#ffedb5')
}
patch(lobules,24,10,(u,v)=>{
 const [x,y]=fan(number*u,0),[a,b]=rim(.79-1.58*u)
 return [x+(a-x)*v,y+(b-y)*v,0]
},'#ca7261')
for(let j=0;j<3;j++){
 tube(rete,sample(90,t=>[.83+j*.139+.047*sin(31*t+j),-1.39+2.92*t,.212]),.053,'#ae655f')
}
for(let j=0;j<14;j++){
 const y=-1.34+.204*j
 tube(rete,[[.83,y,.2],[.98,y+.11,.21],[1.13,y+.035,.21]],.033,'#995350')
}
for(let j=0;j<6;j++){
 tube(efferent,sample(40,t=>[.83+.06*j+(.192*j-.59)*t+.038*sin(17*t),1.45+t*(1.16-.165*j),.18+.08*sin(PI*t)]),.045,'#ba8060')
}
const track=new T.CatmullRomCurve3([[.12,2.79,0],[.98,2.56,0],[1.64,1.69,0],[1.87,.47,0],[1.81,-1.05,0],[1.33,-2.2,0],[.68,-2.57,0]].map(v=>new T.Vector3(...v)))
tube(epid,sample(70,t=>track.getPointAt(t).toArray()),.196,'#c96948')
tube(epid,sample(540,t=>{
 const p=track.getPointAt(t),n=track.getTangentAt(t),a=t*PI*104+.43*sin(t*173),r=.167+.145*Math.exp(-60*(t-.1)**2)+.065*t**8+.024*sin(t*198)+.018*cos(t*265)
 return [p.x+n.y*r*cos(a),p.y-n.x*r*cos(a),r*sin(a)]
}),.091,'#bf8568')
tube(duct,[[.68,-2.57,0],[1.16,-2.82,-.24],[2.26,-1.94,-.4],[2.48,-.17,-.4],[2.49,3.17,-.4]],.119,'#cf7966')
export const defaults:number[]=data.map((_,i)=>isShell(i) ? .23 : i===sponge ? .54 : 1)

export function pickSurface(hits:T.Intersection[],opacity:number[]){
 const through=hits.filter(h=>!isShell(h.object.userData.i)||opacity[h.object.userData.i]>=.95)
 const first=through[0]
 if(first?.object.userData.i===sponge&&opacity[sponge]<.95){
  return through.find(h=>h.object.userData.i===7)??first
 }
 return through.find(h=>opacity[h.object.userData.i]>=.95)??first??hits[0]
}
