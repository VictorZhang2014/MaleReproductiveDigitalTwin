import {tr} from './i18n.ts'
export const repeat=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export const ease=(t:number)=>{
 const f=Math.max(0,Math.min(1,t))
 return f*f*(3-2*f)
}
export function tag(x:number,y:number,dx:number,dy:number,key:string){
 return `<path d="M${x} ${y}l${dx} ${dy}h${Math.sign(dx)*24}" stroke="#36689d" stroke-width="2" fill="none"/>
 <circle cx="${x}" cy="${y}" r="5" fill="#146aea" stroke="white" stroke-width="2"/>
 <text x="${x+dx+Math.sign(dx)*31}" y="${y+dy+6}" text-anchor="${dx<0?'end':'start'}" fill="#163863" font-size="18" font-weight="600">${tr(key)}</text>`
}
