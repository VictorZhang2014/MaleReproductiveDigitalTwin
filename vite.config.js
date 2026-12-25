import {defineConfig} from 'vite'

export default defineConfig(({mode})=>{
 const offline=mode==='offline'
 return {
  base:'./',
  server:{fs:{strict:true,allow:[process.cwd()]}},
  build:{
   outDir:offline?'dist-offline':'dist',
   assetsInlineLimit:path=>path.endsWith('.mp3')?offline:undefined,
   rollupOptions:{output:{
    // The script is inlined into index.html, so relative URLs start at the site root.
    entryFileNames:'app.js',
    assetFileNames(asset){
     const path=asset.originalFileNames[0]?.replaceAll('\\','/')
     const audio=path?.match(/(?:^|\/)src\/audio\/(zh|en|de|fr)\/[^/]+\.mp3$/)
     return audio?'audio/'+audio[1]+'/[name]-[hash][extname]':'assets/[name]-[hash][extname]'
    }
   }}
  },
  plugins:[{name:'inline-app',enforce:'post',generateBundle(_,bundle){
   const files=Object.values(bundle)
   const html=bundle['index.html']
   const script=files.find(f=>f.type==='chunk'&&f.isEntry)
   const css=files.find(f=>f.fileName.endsWith('.css'))
   html.source=html.source.replace(/<script[^>]+><\/script>/,'')
    .replace(/<link[^>]+>/,()=>'<style>'+css.source+'</style>')
    .replace('</body>',()=>'<script type="module">'+script.code.replaceAll('</script','<\\/script')+'</script></body>')
   delete bundle[script.fileName]
   delete bundle[css.fileName]
  }}]
 }
})
