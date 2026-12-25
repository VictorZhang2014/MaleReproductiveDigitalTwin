import {messages} from './messages.ts'

const locales=['en','fr','de','zh-Hant','zh']
const selector=document.querySelector<HTMLSelectElement>('#language')!
let locale='zh'
try{
 const saved=localStorage.getItem('siteLanguage')??localStorage.getItem('narrationLanguage')
 if(saved&&locales.includes(saved))locale=saved
}catch{/* Storage may be disabled for offline documents. */}
selector.value=locale

const listeners=new Set<()=>void>()
export function onLanguageChange(render:()=>void){listeners.add(render)}
export function audioLanguage(){return locale.startsWith('zh')?'zh':locale}
export function tr(key:string):string{
 return messages[key]?.[locales.indexOf(locale)]??key
}
export function joinText(...parts:string[]){
 return parts.map(tr).join(audioLanguage()==='zh'?'':' ')
}
export function progress(k:number,total:number,name:string){
 const step=k+1
 if(audioLanguage()==='zh')return `共 ${total} 步 · 第 ${step} 步　${tr(name)}`
 const prefix=locale==='en'?'Step':locale==='fr'?'Étape':'Schritt'
 return `${prefix} ${step} / ${total} · ${tr(name)}`
}
// Capture static source strings once so switching never rebuilds interactive elements.
export function bindStatic(root:Element){
 const bindings:Array<()=>void>=[]
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
  const node=walker.currentNode as Text
  if(node.parentElement?.matches("script,style,option"))continue
  const key=node.data.trim()
  if(messages[key])bindings.push(()=>node.data=tr(key))
 }
 for(const element of [root,...Array.from(root.querySelectorAll('[title],[aria-label]'))]){
  for(const attr of ['title','aria-label']){
   const key=element.getAttribute(attr)
   if(key&&messages[key])bindings.push(()=>element.setAttribute(attr,tr(key)))
  }
 }
 const render=()=>bindings.forEach(fn=>fn())
 onLanguageChange(render)
 render()
}
function renderDocument(){
 document.documentElement.lang=locale==='zh'?'zh-CN':locale
 document.title='MaleReproductiveDigitalTwin · '+tr('男性生殖系统')
}
bindStatic(document.body)
renderDocument()
selector.onchange=()=>{
 locale=selector.value
 try{localStorage.setItem('siteLanguage',locale)}catch{}
 renderDocument()
 listeners.forEach(render=>render())
}
