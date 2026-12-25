import {execFileSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import {retrievalLines,retrievalTracks} from './retrieval-lines.mjs'
const action=process.argv[2]??'run'
if(!['test','run'].includes(action))throw Error('Use run or test')
try{
 execFileSync('ffmpeg',['-version'],{stdio:'ignore'})
 // Complete every recording before changing any installed audio.
 for(const mode of action==='test'?['test']:['generate','install']){
  for(const lang of Object.keys(retrievalLines)){
   execFileSync(process.execPath,['scripts/narrate.mjs',mode,lang,'retrieval'],{stdio:'inherit'})
  }
 }
 if(action==='run'){
  for(const lang of Object.keys(retrievalLines)){
   for(const name of Object.keys(retrievalTracks)){
    const path='src/audio/'+lang+'/'+name+'.mp3'
    if(!existsSync(path))throw Error('Missing '+path)
   }
  }
  for(const args of [['test'],['run','build:offline']]){
   execFileSync(process.execPath,[process.env.npm_execpath,...args],{stdio:'inherit'})
  }
 }
}catch(error){
 console.error('Stopped. Completed WAV clips remain cached. Run npm run tts:retrieval to resume.')
 process.exitCode=error.status||1
}
