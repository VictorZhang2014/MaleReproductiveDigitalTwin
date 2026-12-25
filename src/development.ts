import * as T from 'three'
import {phases} from './cell.ts'

export const development=[
 ['精原干细胞','46 · 2C','近圆形的干细胞分裂后，一支保留自我更新能力。镜头跟随进入分化的一支。'],
 ...phases.slice(1,6),
 ['睾丸精子','23 · 1C','精子释放到管腔，随管液经过直精小管、睾丸网和输出小管。此时尚未完成功能成熟。'],
 ['附睾头 · 成熟开始','23 · 1C','精子进入附睾，细胞膜表面的蛋白组成开始改变。蓝点示意膜成分的更新。'],
 ['附睾体 · 功能成熟','23 · 1C','精子逐渐获得向前运动的能力。管内运输主要依靠管壁收缩和液体流动。'],
 ['附睾尾 · 进入储存','23 · 1C','精子已具备前向运动潜能，在附睾尾的环境中保持相对静止。'],
 ['成熟精子 · 储存待排','23 · 1C','射精反射启动后，成熟精子可经输精管排出。进入女性生殖道后还需经历获能。']
]
// Coordinates in the locator's longitudinal section. Splitting at anatomical
// landmarks keeps the pin and captions aligned in both playback directions.
const knots=[
 [[32,66],[26,61],[33,56],[39,67],[46,63],[49,69],[56,65],[65,72],[84,74],[84,57],[78,40],[70,28],[64,16]],
 [[64,16],[78,16],[92,23],[102,35]],
 [[102,35],[110,54],[113,79],[110,103]],
 [[110,103],[102,118],[86,134]]
].map(a=>new T.CatmullRomCurve3(a.map(([x,y])=>new T.Vector3(x,y,0))))
const segments=knots.map(c=>c.getPoints(50))
export const trackPath=segments.map((a,j)=>a.slice(j?1:0).map(v=>v.x.toFixed(2)+' '+v.y.toFixed(2)).join(' L')).join(' L')
const lengths=segments.map(a=>a.reduce((s,p,j)=>s+(j?p.distanceTo(a[j-1]):0),0))
export function locator(t:number){
 const pos=T.MathUtils.clamp(t-6,0,4)
 const k=Math.min(3,Math.floor(pos)),u=pos-k
 const point=knots[k].getPointAt(u)
 const distance=lengths.reduce((d,l,j)=>d+l*T.MathUtils.clamp(pos-j,0,1),0)
 const location=t<6?'曲细精管':t<6.52?'直精小管':t<6.72?'睾丸网':t<7?'输出小管':t<8?'附睾头':t<9?'附睾体':'附睾尾'
 return {x:point.x,y:point.y,fraction:distance/lengths.reduce((a,b)=>a+b),location}
}

// Representative surface markers, not molecular counts or measurements.
export function membraneMarkers(){
 const dots=new T.Group()
 const bead=new T.SphereGeometry(.041,12,8)
 const material=new T.MeshStandardMaterial({color:'#197ade',roughness:.48})
 for(let i=0;i<34;i++){
  const y=1-2*(i+.5)/34,r=Math.sqrt(1-y*y),a=i*2.39996
  const p=new T.Mesh(bead,material)
  p.userData.direction=new T.Vector3(.746*r*Math.cos(a),1.26*y,.43*r*Math.sin(a))
  dots.add(p)
 }
 return dots
}
export function mature(dots:T.Group,t:number){
 dots.children.forEach((dot,j)=>{
  const progress=T.MathUtils.smoothstep(t,7+j/21,7.44+j/21)
  dot.visible=progress>0
  dot.scale.setScalar(progress)
  dot.position.copy(dot.userData.direction).multiplyScalar(1+1.15*(1-progress))
  dot.position.y+=2.17
 })
}
