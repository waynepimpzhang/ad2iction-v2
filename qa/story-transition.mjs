import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
await Promise.all([1280,390].map(async w=>{
 const p=await b.newPage({viewport:{width:w,height:w===390?844:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:5292/v2/')
 await p.waitForSelector('#loading[hidden]',{state:'attached'})
 const wait=t=>p.waitForTimeout(t)
 await wait(1000)
 await p.mouse.wheel(0,100);await wait(50);await p.mouse.wheel(0,-90)
 await wait(780)
 console.log(w,'cancel',p.url())
 assert(!p.url().includes('about'))
 if(w===390){
 await p.mouse.move(250,600);await p.mouse.down();await p.mouse.move(250,360,{steps:6});await p.mouse.up()
 }else await p.mouse.wheel(0,100)
 await wait(1000)
 console.log(w,'next',p.url())
 assert(p.url().endsWith('#about'))
 for(let i=1;i<8;i++){await p.keyboard.press('ArrowDown');await wait(930)}
 console.log(w,'arrived',p.url(),errors)
 for(let i=8;i>0;i--){await p.keyboard.press('ArrowUp');await wait(930)}
 console.log(w,'back',p.url(),errors)
 assert.deepEqual(errors,[])
}))
}finally{await b.close()}
