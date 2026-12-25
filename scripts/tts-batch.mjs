import {execFileSync} from 'node:child_process'
const action=process.argv[2]??'run'
if(!['run','preview','test'].includes(action))throw Error('Use run, preview or test')
try{
 // Finish all synthesis before replacing any installed track.
 for(const mode of action==='run'?['generate','install']:[action]){
  for(const lang of ['en','fr','de']){
   execFileSync(process.execPath,['scripts/narrate.mjs',mode,lang],{stdio:'inherit'})
  }
 }
 if(action==='run')execFileSync(process.execPath,[process.env.npm_execpath,'test'],{stdio:'inherit'})
}catch(error){
 console.error('Stopped. Completed WAV clips are cached. Run the same command to resume.')
 process.exitCode=error.status||1
}
