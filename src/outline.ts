import * as T from 'three'
import {packed,vertices} from './skin.ts'

// The surface and organs share the atlas frame. One scene unit is 29 mm.
export function bodyGeometry(){
 const bytes=Uint8Array.from(atob(packed),c=>c.charCodeAt(0))
 const coords=new Int16Array(bytes.buffer,0,vertices*3)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(coords,c=>c/(32*29)),3))
 g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,vertices*6),1))
 g.computeVertexNormals()
 g.computeBoundingBox()
 return g
}

// Draw only the nearest skin surface. Dashed isocontours wrap around the
// model in anatomical space, with a denser blue rim at grazing angles.
function surface(geometry:T.BufferGeometry,overview:boolean){
 const scene=new T.Scene()
 const depth=new T.Mesh(geometry,new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:5}))
 depth.renderOrder=-2
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{overview:{value:overview}},
  vertexShader:`
   varying vec3 normalView;
   varying vec3 body;
   void main(){
    normalView=normalMatrix*normal;
    body=position;
    vec4 mvPosition=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*mvPosition;
   }`,
  fragmentShader:`
   varying vec3 normalView;
   varying vec3 body;
   uniform bool overview;
   float isoline(float x){
    float w=max(.001,fwidth(x));
    float d=abs(fract(x+.5)-.5);
    return (1.-smoothstep(.12*w,.95*w,d))*(1.-smoothstep(.35,.8,w));
   }
   void main(){
    vec3 n=normalize(normalView);
    if(n.z<0.)n=-n;
    float rim=pow(1.-n.z,1.5);
    float light=dot(n,normalize(vec3(-.6,.75,.48)));
    vec3 q=body*(overview?.80:1.55);
    float sweep=q.y*1.6+.22*sin(q.x*.68)+.17*q.z;
    float dash=smoothstep(.22,.4,fract(q.x*1.36+q.z*.56+floor(sweep+.5)*.24));
    float contour=isoline(sweep)*(.10+.90*dash);
    float dots=isoline(q.x*1.62+q.z*.51)*isoline(q.y*3.2);
    float edgeDash=smoothstep(.16,.47,fract((gl_FragCoord.x+.72*gl_FragCoord.y)/10.));
    float ink=.32-.255*light+.42*rim+.47*contour+.24*dots+.44*edgeDash*rim;
    vec3 rgb=mix(vec3(.71,.875,1.),vec3(.035,.31,.72),clamp(ink,0.,1.));
    float alpha=overview?.49+.52*ink:.095+.21*ink+.27*rim+.41*contour;
    if(!overview){
     alpha*=smoothstep(.8,3.8,length(vec2(body.x,body.y*.88)))*.8+.2;
     alpha*=1.-smoothstep(5.3,7.8,abs(body.x));
     alpha*=1.-smoothstep(3.9,5.45,abs(body.y));
    }
    gl_FragColor=vec4(rgb,clamp(alpha,0.,1.));
   }`
 })
 const body=new T.Mesh(geometry,material)
 scene.add(depth,body)
 return scene
}

export function bodyViews(canvas:HTMLCanvasElement){
 const geometry=bodyGeometry()
 const full=surface(geometry,true),detail=surface(geometry,false)
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const camera=new T.OrthographicCamera(-15,15,30,-30,.1,180)
 const center=geometry.boundingBox!.getCenter(new T.Vector3())
 const axis=new T.Vector3()
 const marker=new T.Vector3()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio))
 renderer.autoClear=false
 let w=0,h=0
 function render(scene:T.Scene,cam:T.OrthographicCamera,main:T.WebGLRenderer,show:boolean){
  main.autoClear=false
  main.clear()
  if(show){main.render(detail,cam);main.clearDepth()}
  main.render(scene,cam)
  main.autoClear=true
  if(!show||!canvas.clientWidth||!canvas.clientHeight)return
  if(w!==canvas.clientWidth||h!==canvas.clientHeight){
   w=canvas.clientWidth;h=canvas.clientHeight
   renderer.setSize(w,h,false)
   const scale=Math.min(w/24.8,h/60)
   camera.left=-w/(2*scale);camera.right=-camera.left
   camera.top=h/(2*scale);camera.bottom=-camera.top
   camera.updateProjectionMatrix()
  }
  axis.set(0,0,1).applyQuaternion(cam.quaternion)
  camera.position.copy(center).addScaledVector(axis,82)
  camera.quaternion.copy(cam.quaternion)
  renderer.clear()
  renderer.render(full,camera)
  renderer.clearDepth()
  renderer.render(scene,camera)
  marker.set(0,0,0).project(camera)
  const style=canvas.parentElement!.style
  style.setProperty('--pelvis-x',((marker.x+1)*w/2)+'px')
  style.setProperty('--pelvis-y',((1-marker.y)*h/2)+'px')
  style.setProperty('--radius',(4.7*h/camera.top)+'px')
 }
 return render
}
