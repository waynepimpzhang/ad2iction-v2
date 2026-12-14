import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
await Promise.all([[1440,900],[390,844]].map(async ([width,height])=>{
const p=await b.newPage({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'})
p.setDefaultTimeout(4000)
let n=0
p.on('pageerror',e=>{if(n++<2)console.log(e.stack)})
p.on('console',m=>{if(['warning','error'].includes(m.type())&&n++<6)console.log(m.text().slice(0,120))})
await p.goto('http://127.0.0.1:5292/v2/'+(process.argv[2]||''))
await p.waitForSelector('#loading[hidden]',{state:'attached'})
for(let i=0;i<9;i++){
await p.waitForTimeout(540)
await p.screenshot({path:'qa/t'+width+i+'.jpg',quality:91})
console.log(width,i,await p.title())
await p.keyboard.press('ArrowDown')
}
}))
}finally{await b.close()}
