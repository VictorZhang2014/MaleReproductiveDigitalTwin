import {atlas} from './atlas.ts'
import * as T from 'three'
export const data = [
 ['睾丸','Testis','成对的生殖腺，内部曲细精管产生精子，间质细胞分泌睾酮。'],
 ['附睾','Epididymis','贴近睾丸后缘。精子经过头、体和尾部逐渐成熟，部分储存在尾部。'],
 ['输精管','Vas deferens','从附睾尾延伸至膀胱后方，管壁平滑肌收缩可推动精子。'],
 ['精囊','Seminal vesicle','位于膀胱后方，分泌富含果糖的液体。其排泄管与输精管末端汇合。'],
 ['射精管','Ejaculatory duct','由输精管末端和精囊排泄管汇合形成，穿过前列腺，开口于尿道前列腺部。'],
 ['前列腺','Prostate','位于膀胱下方，围绕尿道起始段，分泌的前列腺液是精液的组成部分。'],
 ['尿道球腺','Bulbourethral gland','位于前列腺下方、尿道两侧，分泌黏液，经细管进入尿道。'],
 ['尿道','Urethra','自膀胱颈向下穿过前列腺，经会阴向前延伸，是尿液和精液排出的通道。'],
 ['膀胱','Urinary bladder','储存尿液的肌性囊状器官。精囊位于其后方，前列腺位于其下方。'],
 ['输尿管','Ureter','成对的泌尿系统管道，将尿液从肾脏输送至膀胱，不参与精子运输。']
]
export const groups=data.map(()=>new T.Group())
export type P=[number,number,number]
const {sin,cos,PI}=Math
let seed=21
const random=()=> (seed=seed*16807%2147483647)/2147483647
const noise=new T.DataTexture(Uint8Array.from({length:256*256},()=>random()*255),256,256,T.RedFormat)
noise.wrapS=noise.wrapT=T.RepeatWrapping
noise.magFilter=T.LinearFilter;noise.needsUpdate=true
export function add(i:number,g:T.BufferGeometry,c:string,bump=0){
 const m=new T.MeshStandardMaterial({color:c,roughness:.43,bumpMap:bump?noise:null,bumpScale:bump})
 const mesh=new T.Mesh(g,m);mesh.userData.i=i;groups[i].add(mesh);return mesh
}
export function tube(i:number,p:P[],r:number,c:string){
 const curve=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)))
 return add(i,new T.TubeGeometry(curve,Math.max(14,p.length*3),r,r<.02?5:14,false),c)
}
// The atlas uses one common frame for every structure, including paired organs.
export function tissue(i:number,id:string,tint:string){
 const [n,packed]=atlas[id]
 const binary=Uint8Array.from(atob(packed),c=>c.charCodeAt(0))
 const coords=new Int16Array(binary.buffer,0,n*3)
 const g=new T.BufferGeometry()
 const positions=Float32Array.from(coords,c=>c/2900)
 g.setAttribute('position',new T.BufferAttribute(positions,3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(binary.buffer,n*6),1))
 g.computeVertexNormals()
 const colors=new Float32Array(positions.length)
 for(let j=0;j<positions.length;j+=3){
  const [x,y,z]=positions.subarray(j,j+3)
  const grain=sin(14*x+sin(y*11))*cos(17*y+z*6)+.42*sin(41*z+24*y+cos(x*7))
  const blush=sin(3*x-5*y+z*4)+.43*grain
  colors.set([.97+.026*grain,.93+.078*blush,.93+.062*blush],j)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 const mesh=add(i,g,tint)
 mesh.material.vertexColors=true
 mesh.material.roughness=.51
 mesh.userData.source='FMA'+id
 return mesh
}
for(const id of ['7211','7212'])tissue(0,id,'#e5bfab')
for(const id of ['18256','18257'])tissue(1,id,'#b77568')
for(const id of ['19235','19236'])tissue(2,id,'#dd9c80')
for(const id of ['19387','19388'])tissue(3,id,'#ba7458')
tissue(5,'9600','#ae6865')
tissue(7,'19667','#db916b')
tissue(8,'15900','#dca093')
for(const id of ['15571','15572'])tissue(9,id,'#c38c78')
// Illustrative ducts and glands absent as individual surfaces in this edition.
for(const s of [-1,1]){
 tube(4,[[s*.21,.48,2.12],[s*.17,.33,1.94],[s*.09,.14,1.66],[s*.05,.04,1.52]],.038,'#ddb083')
 const gland=add(6,new T.SphereGeometry(1,28,20),'#b27556')
 gland.position.set(s*.23,-.52,1.32);gland.scale.set(.108,.129,.107)
 tube(6,[[s*.23,-.55,1.32],[s*.16,-.76,1.21],[s*.035,-.82,1.04]],.025,'#c99476')
}
export const anchors=[
 [-.55,-2.56,-.56,-1,-2.94],[.82,-2.26,-.59,1,-2.3],[-2.33,2.04,-.75,-1,2.68],
 [.8,.84,2.32,1,1.52],[.202,.45,2.145,1,.75],[-.42,-.07,1.92,-1,.18],
 [.23,-.52,1.34,1,-.28],[.017,-1.47,-1.89,-1,-1.29],[-.37,1.73,2.24,-1,1.62],[1.035,2.665,1.76,1,3.06]
]
