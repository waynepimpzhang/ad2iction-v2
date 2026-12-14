import './fonts.css'
import {gsap} from 'gsap'
import {createEngine} from './engine.js'
import {chapters} from './content.js'
import {draw} from './stage.js'

const canvas=document.querySelector('#screen')
let repaint=true
const invalidate=()=>{repaint=true}
const g=createEngine(canvas,invalidate)
canvas.addEventListener('webglcontextrestored',invalidate)
document.addEventListener('visibilitychange',invalidate)
const lang=new URLSearchParams(location.search).get('lang')==='en'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const reader=document.querySelector('#reader')
const state={en:lang,chapters:chapters(lang),index:0,page:null,menu:false,choice:Array(9).fill(0),
  hover:'',focus:'',enter:0,px:-999,py:-999,time:0,paused:false,change:1,dataPose:0,techPose:0}
const fromHash=()=>Math.max(0,state.chapters.findIndex(c=>c.id===location.hash.slice(1)))
state.index=fromHash()
const en=lang
document.documentElement.lang=en?'en':'zh-Hant'
const targets=new Map()
let dirty=true,transition=null,lock=0,lastWheel=0,wheelTotal=0,lastFocus=''
let settleTimer,gesture,optIn=false,copyTimer,returnFocus=''
const motion=()=>!state.paused&&(!reduced.matches||optIn)
function resize(){
  state.w=innerWidth;state.h=innerHeight;g.resize(innerWidth,innerHeight);dirty=true
}
function reset(restore=''){
  if(reader.contains(document.activeElement))document.activeElement.blur()
  dirty=true;state.focus='';state.hover='';lastFocus=restore
  state.dataPose=state.techPose=0
  canvas.style.cursor='default'
}
function swap(index,historyMode=true){
  const before=state.index
  if(index<0||index>8)return
  clearTimeout(settleTimer);gesture=null
  const animate=motion()&&Math.abs(before-index)===1&&!state.menu&&state.page===null
  transition?.kill()
  state.menu=false;state.page=null;state.index=index;state.change=1
  reset()
  if(historyMode&&location.hash!=='#'+state.chapters[index].id)history.pushState(null,'','#'+state.chapters[index].id)
  if(!animate){state.enter=1;state.old=null;return}
  state.old=before
  state.dir=index>before?1:-1
  state.enter=0
  transition=gsap.to(state,{enter:1,duration:.86,ease:'power1.inOut',onComplete(){state.old=null;dirty=true}})
}
function detail(page){
  if(page!==null&&!state.chapters[state.index].details[page])return
  transition?.progress(1)
  if(page!==null&&[4,5].includes(state.index))state.choice[state.index]=page
  if(state.page===null)returnFocus=state.focus
  const restore=page===null?returnFocus:state.focus?'detail-back':''
  state.page=page;state.menu=false;reset(restore)
}
function select(i){
  if(state.choice[state.index]===i)return
  state.choice[state.index]=i
  if(state.focus&&/^(pick|route-|brand)\d+$/.test(state.focus))lastFocus=state.focus.replace(/\d+$/,String(i))
  state.change=motion()?0:1
  gsap.to(state,{change:1,duration:.48,ease:'power2.out',overwrite:'auto'})
  dirty=true
}
function menu(keyboard=false){
  settle();transition?.progress(1)
  if(!state.menu)returnFocus=state.focus||'menu'
  const restore=state.menu?returnFocus:'ch'+state.index
  state.menuPreview=state.index
  state.menu=!state.menu;state.page=null;reset(keyboard||state.focus?restore:'')
}
async function copyMail(address){
  clearTimeout(copyTimer)
  const status=reader.querySelector('[role="status"]')
  try{
    await navigator.clipboard.writeText(address)
    state.copied=true
    status.textContent=en?'Email copied':'已複製信箱'
  }catch{
    state.copied=false
    status.textContent=en?'Could not copy email':'無法複製信箱'
  }
  dirty=true
  copyTimer=setTimeout(()=>{state.copied=null;dirty=true;status.textContent=''},1900)
}
function pause(){
  state.paused=motion()
  optIn=!state.paused
  if(state.paused){settle();transition?.progress(1)}
  dirty=true
}
function step(dir){
  if(state.menu){
    const i=(state.menuPreview+dir+9)%9
    state.hover=''
    document.getElementById('ch'+i)?.focus({preventScroll:true})
    return
  }
  if(state.page!==null)return detail(state.page+dir)
  swap(state.index+dir)
}
function horizontal(dir){
  if(state.page!==null||state.menu)return step(dir)
  const n=state.chapters[state.index].items.length
  if(!n||state.index===7)return step(dir)
  select((state.choice[state.index]+dir+n)%n)
}
function hit(id,x,y,w,h,label,fn){targets.set(id,{x,y,w,h,label,fn})}
// English and Chinese milestones can span different numbers of pages.
function translatedPage(){
  const {page,index}=state
  if(index!==1||page<4)return page
  const current=state.chapters[1].details,other=chapters(!en)[1].details
  if(page===current.length-1)return other.length-1
  const row=current[page].title
  const sameSection=d=>d.title.slice(0,4)===row.slice(0,4)&&/Recognition|得獎/.test(row)===/Recognition|得獎/.test(d.title)
  const matches=other.map((d,i)=>sameSection(d)?i:-1).filter(i=>i!==-1)
  return matches[Math.min(page-current.findIndex(sameSection),matches.length-1)]??0
}
Object.assign(state,{go:swap,select,detail,close:()=>detail(null),menuToggle:menu,pause,hit,copyMail,
  language(){
    const params=new URLSearchParams()
    if(!en)params.set('lang','en')
    if(state.choice[state.index])params.set('item',state.choice[state.index]+1)
    if(state.page!==null)params.set('read',translatedPage()+1)
    location.href=location.pathname+(params.size?'?'+params:'')+'#'+state.chapters[state.index].id
  }})
const query=new URLSearchParams(location.search)
const item=Number(query.get('item'))-1, read=Number(query.get('read'))-1
if(state.chapters[state.index].items[item])state.choice[state.index]=item
if(state.chapters[state.index].details[read])state.page=read
if(query.has('item')||query.has('read'))history.replaceState(null,'',location.pathname+(en?'?lang=en':'')+location.hash)
function find(x,y){
  for(const [key,r] of [...targets].reverse())if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return key
  return ''
}
function accessible(){
  const c=state.chapters[state.index]
  const item=state.page===null?c.items[state.choice[state.index]]:c.details[state.page]
  const title=state.menu?(en?'Chapters':'章節目錄'):state.page!==null?item.title:c.title
  const copy=state.menu?title:state.page!==null?[title,item.body].join(' '):state.index===7?
    [title,c.body,...c.items.map(i=>i.title)].join(', '):[title,c.body,item?.title,item?.body].filter(Boolean).join(' ')
  document.title=title+' — Ad2iction'
  reader.querySelector('h1').textContent=title
  const live=reader.querySelector('div')
  if(live.textContent!==copy)live.textContent=copy
  const nav=reader.querySelector('nav')
  nav.setAttribute('aria-label',title)
  // Retain focus across redraws; the visual controls are painted with the WebGL scene.
  if([...nav.children].map(b=>b.id).join()!==[...targets.keys()].join()){
    nav.replaceChildren()
    for(const [id] of targets){
      const button=document.createElement('button')
      button.id=id
      button.onfocus=()=>{
        state.focus=id;lastFocus=id;state.hover=''
        if(/^ch\d$/.test(id))state.menuPreview=Number(id.slice(-1))
      }
      button.onblur=()=>{state.focus='';lastFocus=''}
      button.onclick=()=>targets.get(id)?.fn()
      nav.append(button)
    }
  }
  for(const b of nav.children){
    b.textContent=targets.get(b.id).label
    if(/^(pick|route-|brand)\d+$/.test(b.id))b.setAttribute('aria-pressed',String(Number(b.id.slice(-1))===state.choice[state.index]))
    if(/^(ch|step)\d$/.test(b.id))b.setAttribute('aria-current',Number(b.id.slice(-1))===state.index?'step':'false')
    if(b.id==='menu'&&state.page===null)b.setAttribute('aria-expanded',String(state.menu))
  }
  if(lastFocus&&targets.has(lastFocus))document.getElementById(lastFocus)?.focus({preventScroll:true})
}
let start=null
canvas.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch'){
    state.px=e.clientX;state.py=e.clientY;state.hover=find(state.px,state.py)
    if(state.index===6&&!state.still)invalidate()
    if(/^ch\d$/.test(state.hover))state.menuPreview=Number(state.hover.slice(-1))
  }
  canvas.style.cursor=state.hover?'pointer':'default'
})
canvas.addEventListener('pointerleave',()=>{state.hover='';state.px=state.py=-999;invalidate()})
// Progress is measured in chapter units. The same two poses serve both directions.
function scrub(delta,touch=false){
  if(!gesture){
    const dir=Math.sign(delta)
    if(!dir||state.index+dir<0||state.index+dir>8)return
    transition?.progress(1)
    gesture={base:state.index,dir,value:0}
    state.old=state.index
    state.index+=dir
    state.dir=dir
    state.enter=0
    reset()
  }
  const q=gesture
  q.value=Math.max(0,Math.min(1,q.value+q.dir*delta))
  clearTimeout(settleTimer)
  transition?.kill()
  transition=gsap.to(state,{enter:q.value,duration:touch?.1:.32,ease:'power1.out'})
  if(!touch)settleTimer=setTimeout(()=>settle(),130)
}
function settle(cancel=false){
  if(!gesture)return
  clearTimeout(settleTimer)
  const {base,value}=gesture
  gesture=null
  const end=cancel||value<.21?0:1
  transition?.kill()
  lock=performance.now()+260
  transition=gsap.to(state,{enter:end,duration:.15+.66*Math.abs(end-state.enter),ease:'power1.inOut',onComplete(){
    if(!end)state.index=base
    else history.pushState(null,'','#'+state.chapters[state.index].id)
    state.enter=1;state.old=null;dirty=true
  }})
}
canvas.addEventListener('pointerdown',e=>{
  if(reader.contains(document.activeElement))document.activeElement.blur()
  start=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,last:e.clientY}:null
  if(start){
    canvas.setPointerCapture(e.pointerId)
    if(find(start.x,start.y).startsWith('route-'))start.track=targets.get('route-0')
  }
})
canvas.addEventListener('pointermove',e=>{
  if(!start||state.menu||state.page!==null)return
  const dy=start.y-e.clientY,dx=e.clientX-start.x
  if(start.track&&!start.drag&&(start.sliding||Math.abs(dx)>Math.max(9,Math.abs(dy)))){
    start.sliding=true
    const {x,w}=start.track
    select(Math.min(5,Math.max(0,Math.floor((e.clientX-x)/w))))
    canvas.style.cursor='grabbing'
    return
  }
  if(!motion())return
  if(!start.drag&&Math.abs(dy)>Math.max(12,Math.abs(e.clientX-start.x)))start.drag=true
  if(start.drag){
    scrub((start.last-e.clientY)/Math.min(innerHeight*.45,380),true)
    start.last=e.clientY
  }
})
canvas.addEventListener('pointercancel',()=>{if(start?.drag)settle(true);start=null})
canvas.addEventListener('pointerup',e=>{
  if(!start)return
  if(start.sliding){start=null;canvas.style.cursor='default';return}
  const dx=e.clientX-start.x,dy=e.clientY-start.y,drag=start.drag
  start=null
  if(drag){settle();return}
  if(Math.hypot(dx,dy)<12)targets.get(find(e.clientX,e.clientY))?.fn()
  else if(Math.max(Math.abs(dx),Math.abs(dy))>44){
    if(Math.abs(dx)>Math.abs(dy))horizontal(-Math.sign(dx))
    else step(-Math.sign(dy))
  }
})
window.addEventListener('wheel',e=>{
  if(e.ctrlKey||state.menu)return
  const now=performance.now(),gap=now-lastWheel
  lastWheel=now
  if(gap>160)wheelTotal=0
  const dx=e.deltaX,dy=e.deltaY
  if(motion()&&state.page===null&&Math.abs(dy)>=Math.abs(dx)){
    if(!gesture&&now<lock&&Math.sign(dy)===state.dir)return
    if(!gesture&&state.old!=null&&Math.sign(dy)===-state.dir){
      gesture={base:state.old,dir:state.dir,value:state.enter}
    }
    if(!gesture&&gap<150&&Math.abs(dy)<5)return
    scrub(dy*(e.deltaMode?24:1)/320)
    return
  }
  if(now<lock||wheelTotal===Infinity)return
  wheelTotal+=(Math.abs(dx)>Math.abs(dy)?dx:dy)*(e.deltaMode?24:1)
  if(Math.abs(wheelTotal)>33){
    const dir=Math.sign(wheelTotal)
    if(Math.abs(dx)>Math.abs(dy))horizontal(dir);else step(dir)
    wheelTotal=Infinity;lock=now+430
  }
},{passive:true})
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(e.key==='Escape'){if(state.menu)menu(true);else if(state.page!==null)detail(null);return}
  if(e.key===' '&&e.target.tagName==='BUTTON')return
  const action={ArrowDown:()=>step(1),PageDown:()=>step(1),' ':()=>step(e.shiftKey?-1:1),
    ArrowUp:()=>step(-1),PageUp:()=>step(-1),ArrowRight:()=>horizontal(1),ArrowLeft:()=>horizontal(-1),
    Home:()=>swap(0),End:()=>swap(8),m:()=>menu(true)}[e.key]
  if(action){e.preventDefault();if(!e.repeat)action()}
})
window.addEventListener('popstate',()=>swap(fromHash(),false))
window.addEventListener('hashchange',()=>{if(fromHash()!==state.index)swap(fromHash(),false)})
window.addEventListener('resize',resize)
reduced.addEventListener('change',()=>{optIn=false;if(!motion()){settle();transition?.progress(1)}dirty=true})
resize()
for(const url of ['/logosvg.svg','/logosvg_reverse.svg',...Array.from({length:9},(_,i)=>'/story-letters/'+(i+1)+'.svg')])g.load(url)
const fonts=Promise.all([document.fonts.load('700 24px "Manrope Variable"','Ad2iction'),
  document.fonts.load('700 24px "Noto Sans TC Variable"','數據力')]).catch(()=>{})
Promise.race([fonts,new Promise(resolve=>setTimeout(resolve,1400))]).then(startShow)
function startShow(){
if(!transition){
  state.enter=motion()?0:1
  transition=gsap.to(state,{enter:1,duration:1.25,ease:'power2.out'})
}
let last=''
gsap.ticker.add((_,dt)=>{
  if(document.hidden&&!dirty)return
  state.still=!motion()
  if(!state.still)state.time+=Math.min(dt,60)/1000
  // Menus without a moving preview, long-form reading and settled posters
  // wait for input or a completed texture, even when animations are enabled.
  const idle=state.still||state.page!==null||state.enter===1&&state.change===1&&
    (state.menu?state.w<=920||state.h<=560:state.index>=6||state.index===4)
  const key=state.hover+'|'+state.focus+'|'+state.change+'|'+state.enter
  if(idle&&!dirty&&!repaint&&last===key)return
  last=key;repaint=false
  if(state.index===0&&!state.menu&&state.old==null){
    const id=state.hover||state.focus
    const ease=1-Math.exp(-Math.min(dt,60)/108)
    for(const [key,mode] of [['dataPose','heroData'],['techPose','heroTools']]){
      const aim=Number(id===mode&&!state.still)
      state[key]=Math.abs(state[key]-aim)<.001?aim:state[key]+(aim-state[key])*ease
    }
  }
  targets.clear()
  draw(g,state)
  const focus=targets.get(state.focus)
  if(focus){
    const {x,y,w,h}=focus,col='#CE340E'
    for(const [stroke,color] of [[5,'#F1EFEA'],[2.5,col]]){
      g.line(x,y,x+w,y,stroke,color);g.line(x,y+h,x+w,y+h,stroke,color)
      g.line(x,y,x,y+h,stroke,color);g.line(x+w,y,x+w,y+h,stroke,color)
    }
  }
  g.end()
  if(dirty&&state.old==null){accessible();dirty=false}
  document.querySelector('#loading').hidden=true
})
}
