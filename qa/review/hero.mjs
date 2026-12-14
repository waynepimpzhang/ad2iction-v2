import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto('http://127.0.0.1:5292/v2/')
 await p.waitForSelector('#loading[hidden]',{state:'attached'})
 await p.waitForTimeout(1300)
 for(const [name,y] of [['data',273],['tools',401]]){
   await p.mouse.move(297,y)
   await p.waitForTimeout(900)
   await p.screenshot({path:'qa/review/hover-'+name+'.jpg',quality:94})
   await p.mouse.click(297,y)
   await p.waitForURL('**/#'+name,{timeout:2000})
   await p.keyboard.press('Home')
   await p.waitForTimeout(260)
 }
 assert.deepEqual(errors,[])
 console.log('Both headline links work')
}finally{await b.close()}
