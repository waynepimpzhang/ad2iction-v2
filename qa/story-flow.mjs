import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
await Promise.all([[1440,900,''],[390,844,''],[320,568,'?lang=en'],[667,375,'?lang=en']].map(async ([width,height,lang])=>{
const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'})
p.setDefaultTimeout(5000)
p.on('pageerror',e=>console.log(e.stack))
p.on('response',r=>{if(r.status()>=400)console.log(r.url())})
await p.goto('http://127.0.0.1:5292/v2/'+lang+'#brands')
await p.waitForSelector('#loading[hidden]',{state:'attached'})
const save=async key=>{await p.waitForTimeout(510);await p.screenshot({path:'qa/r'+width+key+'.jpg',quality:95})}
await save('brands')
await p.keyboard.press('ArrowRight')
await save('dmcbrand')
const activate=async id=>{await p.locator('#'+id).evaluate(el=>el.click());await p.waitForTimeout(110)}
await activate('open-brand')
assert(p.url().endsWith('#dmc'))
await save('dmc')
await activate('pick3');await activate('read');await save('more')
await p.keyboard.press('Escape');await save('last')
await activate('menu');await save('menu')
await activate('ch1');await activate('read');await activate('detail-back')
await save('years')
await p.keyboard.press('Escape')
await p.keyboard.press('End')
await activate('contact-info');await save('contact')
console.log(width,'OK')
}))
}finally{await b.close()}
