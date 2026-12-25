// Run from npm. Only the narration lines and delivery instructions go to OpenAI.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync,mkdtempSync} from 'node:fs'
import {parseEnv} from 'node:util'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

// Read only the API key. Keep it out of the web bundle and ffmpeg's environment.
const apiKey=process.env.OPENAI_API_KEY?.trim() ||
 (existsSync('.env') ? parseEnv(readFileSync('.env','utf8')).OPENAI_API_KEY?.trim() : undefined)

import {messages} from '../src/messages.ts'
import {retrievalTracks,retrievalLines} from './retrieval-lines.mjs'
const retrieval=process.argv[4]==='retrieval'
const seconds=retrieval?7:6
const tracks=retrieval?retrievalTracks:originalTracks
import {captions,tracks as originalTracks} from '../src/narrationText.ts'
const language=process.argv[3]??'zh'
const languages=['en','fr','de']
if(language!=='zh'&&!languages.includes(language))throw Error('Unsupported language')
const chinese=[
 '精原干细胞分裂了。我们跟随其中开始分化的细胞。',
 '精原细胞通过有丝分裂增殖，随后复制 DNA。',
 '第一次减数分裂时，同源染色体分离。',
 '两个次级精母细胞再次分裂，形成四个圆形精子细胞。',
 '放大一个圆形精子细胞，观察它的形态变化。',
 '细胞核逐渐压缩，鞭毛伸长，线粒体向中段聚集。',
 '精子离开曲细精管，经过睾丸网，前往附睾。',
 '精子进入附睾头。蓝点表示细胞膜成分的变化。',
 '经过附睾体，精子逐渐获得向前运动的能力。',
 '精子到达附睾尾，在这里保持相对静止。',
 '成熟精子储存在附睾尾，射精时可经输精管排出。',
 '睾丸产生精子，精子进入附睾后逐渐成熟。',
 '两侧管腔完全堵塞，精子被挡在瘢痕前。',
 '两侧输精管都已中断，精子无法越过封闭的断端。',
 '图中左侧的精子受阻，右侧的精子继续前进。',
 '两侧输精管收缩，将精子送向射精管。',
 '精囊液和前列腺液汇入尿道，但没有精子进入。',
 '精子与精囊液、前列腺液在尿道中混合。',
 '精液仍可经尿道排出，但其中没有精子。',
 '含有精子的精液经尿道排出。',
 '检查离心后的精液沉渣，未见精子。',
 '沉渣中可见精子，它们来自通畅的一侧。',
 '精液沉渣中可见精子。'
]
const model='gpt-4o-mini-tts', voice='coral'
const lines=retrieval?retrievalLines[language]:language==='zh'?chinese:captions.map(key=>messages[key]?.[languages.indexOf(language)])
if(lines.length!==(retrieval?12:23)||lines.some(line=>!line?.trim()))throw Error('Missing narration text for '+language)
const direction={
 en:'Read the exact sentence once in natural American English. Sound like a calm medical educator. Articulate anatomy terms clearly. Aim for five seconds, with brief pauses and no introduction.',
 fr:'Lis uniquement le texte fourni, une seule fois, en français de France. Adopte le ton calme et naturel d’une présentation médicale. Articule les termes anatomiques. Vise cinq secondes, avec de courtes pauses.',
 de:'Lies nur den angegebenen Text einmal auf Hochdeutsch vor. Sprich ruhig und natürlich wie in einem medizinischen Lehrfilm. Artikuliere anatomische Begriffe deutlich. Kurze Pausen, etwa fünf Sekunden.'
}
const baseInstructions=direction[language]??'请用标准普通话朗读医学科普旁白。自然清晰、平稳亲切，每秒约四个半汉字，句内按意群短暂停顿。只读正文一次，不读注音。注意精原干细胞的干读 gàn，曲细精管读 qū xì jīng guǎn，睾丸读 gāo wán，附睾读 fù gāo，鞭毛读 biān máo，瘢痕读 bān hén，沉渣读 chén zhā。DNA 按英文逐个字母读。'
const instructions=retrieval?baseInstructions.replace('five seconds','six seconds').replace('cinq secondes','six secondes').replace('fünf Sekunden','sechs Sekunden'):baseInstructions
const mode=process.argv[2]??'preview'
if(!['preview','generate','install','test'].includes(mode))throw Error('Use preview, generate, install or test')
const hash=createHash('sha256').update(JSON.stringify({lines,model,voice,instructions,tracks})).digest('hex').slice(0,12)
const dir=mode==='test'?mkdtempSync(join(tmpdir(),'tts-test-')):'.tts-'+language+'/'+hash
mkdirSync(dir,{recursive:true})
const ff=(args,input)=>execFileSync('ffmpeg',['-v','error','-y',...args],{input,maxBuffer:16000000})
const pcm=['-ar','24000','-ac','1','-f','s16le','pipe:1']
const bytes=48000*seconds
// 24 kHz mono PCM16. Shorten quiet gaps before changing the speaking rate.
// Keep margins around words and never cut a slot at the scene boundary.
function fitSlot(path){
 const raw=ff(['-i',path,...pcm])
 const target=bytes-4800
 const block=480 // 10 ms
 const gaps=[]
 let start=-1
 for(let pos=0;pos<raw.length;pos+=block){
  let quiet=true
  for(let j=pos;j<Math.min(pos+block,raw.length);j+=2){
   if(Math.abs(raw.readInt16LE(j))>100){quiet=false;break}
  }
  if(quiet&&start<0)start=pos
  if(!quiet&&start>=0){gaps.push([start,pos]);start=-1}
 }
 if(start>=0)gaps.push([start,raw.length])
 if(raw.length<48000||gaps.some(([a,b])=>a===0&&b===raw.length)){
  throw Error('Empty or unusually short recording: '+path)
 }
 let input=raw
 if(raw.length>target){
  const parts=[]
  let cursor=0
  for(const [a,b] of gaps){
   // Retain 100 ms of leading/trailing room and 400 ms for long pauses.
   const left=a===0?0:b===raw.length?10*block:20*block
   const right=b===raw.length?0:a===0?10*block:20*block
   if(b-a<=left+right)continue
   parts.push(raw.subarray(cursor,a+left))
   cursor=b-right
  }
  input=Buffer.concat([...parts,raw.subarray(cursor)])
 }
 const tempo=Math.max(1,input.length/target)
 const filters=tempo>1?['atempo='+tempo]:[]
 filters.push('loudnorm=I=-18:TP=-2:LRA=7')
 const fit=ff(['-f','s16le','-ar','24000','-ac','1','-i','pipe:0','-af',filters.join(','),...pcm],input)
 if(fit.length>bytes)throw Error('Line still exceeds its scene after tempo adjustment: '+path)
 console.log(path+' '+(raw.length/48000).toFixed(2)+'s → '+(fit.length/48000).toFixed(2)+'s, '+tempo.toFixed(2)+'×')
 return Buffer.concat([fit],bytes)
}
async function slot(i){
 const path=join(dir,i+'.wav')
 if(!existsSync(path)){
  if(mode==='test'){
   const [name,ids]=Object.entries(tracks).find(([,ids])=>ids.includes(i))
   ff(['-ss',String(retrieval?0:6*ids.indexOf(i)),'-i','src/audio/zh/'+(retrieval?'development':name)+'.mp3','-t',String(seconds-.1),path])
  }else{
   if(!apiKey)throw Error('Set OPENAI_API_KEY in .env or in the local shell.')
   console.log(language+' · '+(i+1)+' / '+lines.length)
   const res=await fetch('https://api.openai.com/v1/audio/speech',{
    method:'POST',signal:AbortSignal.timeout(90000),
    headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
    body:JSON.stringify({input:lines[i],voice,model,instructions,response_format:'wav'})
   })
   if(!res.ok)throw Error('OpenAI Speech HTTP '+res.status+' at line '+i)
   const wav=Buffer.from(await res.arrayBuffer())
   if(wav.toString('ascii',0,4)!=='RIFF')throw Error('Invalid WAV at line '+i)
   writeFileSync(path,wav)
  }
 }
 return fitSlot(path)
}
function encode(name,frames){
 const path=join(dir,name+'.mp3')
 ff(['-f','s16le','-ar','24000','-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','112k',path],Buffer.concat(frames))
 verify(path,frames.length)
 console.log(path)
}
function verify(path,count){
 if(Math.abs(ff(['-i',path,...pcm]).length-count*bytes)>2400)throw Error('Timing mismatch: '+path)
}
if(mode==='install'){
 for(const [name,ids] of Object.entries(tracks))verify(join(dir,name+'.mp3'),ids.length)
 const backup=join(dir,'backup')
 mkdirSync(join('src/audio',language),{recursive:true})
 mkdirSync(backup,{recursive:true})
 for(const name of Object.keys(tracks)){
  const file=name+'.mp3',dest=join('src/audio',language,file)
  if(existsSync(dest)&&!existsSync(join(backup,file)))copyFileSync(dest,join(backup,file))
  copyFileSync(join(dir,file),dest)
 }
}else if(mode==='preview'){
 encode('preview',[await slot(0),await slot(6),await slot(11)])
}else{
 const frames=[]
 for(let i=0;i<lines.length;i++)frames.push(await slot(i))
 for(const [name,ids] of Object.entries(tracks))encode(name,ids.map(i=>frames[i]))
}
