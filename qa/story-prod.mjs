import {preview} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const server=await preview({base:process.env.SITE_BASE || '/',build:{outDir:'dist-story'},preview:{port:5328,host:'127.0.0.1'}})
const base=server.resolvedUrls.local[0]
try {
for(const webgl of [true,false]){
const b=await chromium.launch({channel:'chrome',args:[webgl?'--enable-unsafe-swiftshader':'--disable-webgl']})
try{
const p=await b.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'})
const errs=[]
p.on('pageerror',e=>errs.push(e.message))
p.on('response',r=>{if(r.status()>=400)errs.push(r.url())})
p.on('requestfailed',r=>errs.push(r.url()))
await p.goto(base+(webgl?'v2/':''))
await p.waitForSelector('#loading[hidden]',{state:'attached',timeout:6000})
assert.equal(await p.evaluate(()=>!!document.querySelector('canvas').getContext('webgl2')),webgl)
assert.equal(await p.locator('canvas').count(),1)
await p.mouse.wheel(0,120)
await p.waitForTimeout(400)
assert(p.url().endsWith('#about'))
await p.keyboard.press('m')
await p.waitForSelector('#ch5',{state:'attached'})
await p.locator('#ch5').evaluate(b=>b.click())
await p.waitForTimeout(300)
assert(p.url().endsWith('#dmc'))
await p.keyboard.press('ArrowRight')
await p.waitForTimeout(100)
await p.locator('#read').evaluate(b=>b.click())
await p.waitForTimeout(500)
await p.keyboard.press('Escape')
for(let i=0;i<3;i++){
 await p.keyboard.press('ArrowDown')
 await p.waitForTimeout(400)
}
assert(p.url().endsWith('#contact'))
console.log(webgl?'WebGL':'2D',await p.title(),errs)
assert.deepEqual(errs,[])
}finally{await b.close()}
}
}finally{server.httpServer.close()}
