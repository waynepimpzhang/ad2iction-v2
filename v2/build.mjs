import {build} from 'vite'
import {resolve} from 'node:path'
import {copyFile} from 'node:fs/promises'

await build({
  base:process.env.SITE_BASE || '/',
  build:{
    outDir:'dist-story',
    rollupOptions:{
      input:resolve('v2/index.html'),
      output:{manualChunks(id){
        if(id.includes('/node_modules/three/'))return 'three'
        if(id.includes('/node_modules/gsap/'))return 'gsap'
      }}
    }
  }
})
await copyFile('dist-story/v2/index.html','dist-story/index.html')
for(const family of ['noto-sans-tc','manrope']){
  await copyFile('node_modules/@fontsource-variable/'+family+'/LICENSE','dist-story/'+family+'-LICENSE.txt')
}
