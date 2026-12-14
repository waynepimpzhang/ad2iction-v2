import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const base='http://127.0.0.1:5292/v2/'
try{
 await Promise.all([[1440,900],[390,844]].map(async([width,height])=>{
  const touch=width<500
  const p=await b.newPage({viewport:{width,height},hasTouch:touch,reducedMotion:'reduce',deviceScaleFactor:touch?2:1})
  p.setDefaultTimeout(4500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  // Stub the system clipboard to leave the user's current contents untouched.
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{async writeText(t){window.copiedText=t}}}))
  const ready=()=>p.waitForSelector('#loading[hidden]',{state:'attached'})
  const active=id=>p.waitForSelector('#'+id,{state:'attached'})
  const key=k=>p.keyboard.press(k)
  const check=async(id)=>{await p.waitForFunction(id=>document.activeElement.id===id,id)}
  const click=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y)
  const shot=async n=>{await p.waitForTimeout(260);await p.screenshot({path:'qa/review/'+n+width+'.jpg',quality:92,scale:'css'})}
  await p.goto(base)
  await ready()
  await key('m');await check('ch0')
  await key('ArrowDown');await check('ch1')
  await key('Escape');await check('menu')
  await key('m');await check('ch0')
  await key('ArrowDown');await key('ArrowDown');await check('ch2')
  await key('Enter');await active('pick1')
  // The real heart icon, followed by the arrow key used to change data sources.
  await click(touch?195:1040,touch?218:320)
  await p.waitForSelector('#pick1[aria-pressed=true]',{state:'attached'})
  await key('ArrowRight')
  await p.waitForSelector('#pick2[aria-pressed=true]',{state:'attached'})
  await key('ArrowDown');await active('art')
  await key('ArrowDown');await active('route-0')
  const startX=width*(.052+.896/12),endX=width-startX
  const y=touch?395:440
  await p.mouse.move(startX,y);await p.mouse.down()
  await p.mouse.move(endX,y,{steps:12});await p.mouse.up()
  await p.waitForSelector('#route-5[aria-pressed=true]',{state:'attached'})
  await shot('route')
  await key('End');await active('copy')
  await click(touch?345:1059,touch?402:516)
  await p.waitForFunction(()=>window.copiedText==='contact@ad2iction.com')
  await shot('copied')
  await click(touch?324:1310,touch?718:754)
  await active('detail-tel');await key('Escape');await active('copy')
  await p.goto(base+'?read=6#about');await ready()
  assert.match(await p.title(),/2022.*得獎/)
  await click(touch?296:1284,touch?48:51)
  await p.waitForURL('**/?lang=en#about')
  await ready();assert.match(await p.title(),/2022.*Recognition/)
  await key('Escape');await key('Home');await active('explore')
  await shot('english')
  assert.deepEqual(errors,[])
  console.log(width,'menu, focus, icon, drag, clipboard, contact, archive translation OK')
 }))
}finally{await b.close()}
