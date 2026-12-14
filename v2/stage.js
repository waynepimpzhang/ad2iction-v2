import {blend,handoff,smooth} from './handoff.js'
import {art,dataLayout} from './art.js'
import {details} from './details.js'
import {route} from './route.js'
import {finale} from './finale.js'

const ink='#17171A',paper='#F1EFEA',dark='#101012',accent='#FF4D21'
const {min,max,sin,cos,PI}=Math
const clamp=(n,a=0,b=1)=>max(a,min(b,n))
const num=i=>String(i+1).padStart(2,'0')
const isDark=i=>[1,2,5,6,7].includes(i)
const bg=i=>isDark(i)?dark:paper
const ease=t=>1-(1-clamp(t))**3
const unit=n=>Math.round(n/4)*4
function arrow(g,x,y,len,col,ang=0,weight=2){
  g.push(x,y,1,1,ang)
  g.line(-len*.5,0,len*.5,0,weight,col)
  for(const d of [-1,1])g.line(0,len*.45*d,len*.5,0,weight,col)
  g.pop()
}
function wrap(g,copy,size,maxWidth,weight=500){
  const lines=[]
  let row=''
  for(const token of copy.match(/[a-z0-9.%&’'/-]+\s*|./gi)||[]){
    if(row&&g.measure(row+token,size,weight)>maxWidth&&!/^[。？、，；：！]/.test(token)){
      lines.push(row.trim());row=''
    }
    row+=token
  }
  if(row.trim())lines.push(row.trim())
  return lines
}
// Keep short final lines out of the editorial copy, especially a lone Chinese glyph.
function balanced(g,copy,size,width,weight=500){
  let rows=wrap(g,copy,size,width,weight)
  for(let k=.965;rows.length>1&&k>.55;k-=.035){
    const candidate=wrap(g,copy,size,width*k,weight)
    if(candidate.length!==rows.length)break
    rows=candidate
  }
  return rows
}
function link(g,s,id,x,y,label,fn,maxWidth=300,primary=true){
  const over=s.hover===id||s.focus===id
  const size=s.short?14:clamp(s.w*.0125,15,21)
  const radius=s.short?15:s.small?17:21
  const gap=primary?radius*2+12:27
  const len=min(maxWidth,g.measure(label,size,600)+gap+2)
  const cx=x+(primary?radius:len-10),cy=y+22
  const pos=primary?x+gap:x
  if(primary)g.dot(cx,cy,radius,over?s.fg:accent)
  g.text(label,pos,cy-size*.5,size,s.fg,{maxWidth:len-gap,weight:600})
  arrow(g,cx,cy,16,primary?(over?s.bg:ink):s.fg,over?0:-PI/4,1.6)
  if(over||!primary)g.line(pos,cy+size*.83,x+len,cy+size*.83,over?2:1,over?accent:s.fg)
  s.hit(id,x,y,len,44,label,fn)
  return len
}
function frame(g,s){
  const {w,h,pad,fg,hover,focus,en,hit,go,top,small,short,menu,page,index}=s
  const lit=id=>hover===id||focus===id
  const cy=top*.49,L=short?102:small?clamp(w*.31,114,160):clamp(w*.118,136,205)
  g.image(s.dark?'/logosvg_reverse.svg':'/logosvg.svg',pad,cy-L*.0966,L,L*.1933)
  hit('logo',pad,cy-22,L,44,en?'Ad2iction home':'Ad2iction 首頁',()=>go(0))
  let x=w-pad-16
  const menuCol=lit('menu')?accent:fg
  for(const d of [-1,1]){
    if(menu||page!==null)g.line(x-8,cy-d*8,x+8,cy+d*8,2,menuCol)
    else{
      g.line(x-10+d*4,cy+d*4,x+10+d*4,cy+d*4,2,fg)
      g.dot(x-d*12,cy+d*4,2.3,menuCol)
    }
  }
  hit('menu',x-23,cy-22,45,44,menu||page!==null?(en?'Close':'關閉'):(en?'Chapters':'章節目錄'),page!==null?s.close:s.menuToggle)
  x-=small?53:65
  const size=clamp(.0115*w,14,20)
  g.text(en?'繁中':'EN',x,cy-size/2,size,fg,{align:'center'})
  if(lit('lang'))g.rect(x-10,cy+size*.91,20,2,accent)
  hit('lang',x-22,cy-22,44,44,en?'繁體中文':'English',s.language)
  if(w>720&&!menu&&page===null){
    x-=52
    for(const [key,i] of [['Contact',8],['DMC',5],['About',1]]){
      const wide=g.measure(key,size,600),left=x-wide
      if(i===index||lit(key))g.dot(left-12,cy,4,accent)
      g.text(key,left,cy-size/2,size,fg,{weight:600})
      hit(key,left-11,cy-22,wide+22,44,key,()=>go(i))
      x=left-clamp(w*.035,40,72)
    }
  }
  if(menu||page!==null)return
  const y=(h+s.bottom)/2
  const fs=small?13:15
  const preview=[hover,focus].find(id=>/^step[0-8]$/.test(id))
  const shown=preview?+preview.slice(-1):index
  const label=s.chapters[shown].label
  g.text(num(shown),pad,y-fs/2,fs,fg,{weight:800})
  g.text('/  09',pad+24,y-fs/2,fs,fg,{weight:550,alpha:.68})
  const labelW=small?0:min(w*.155,150)
  if(!small){
    g.text(label,pad+81,y-fs/2,fs,fg,{maxWidth:labelW})
    if(lit('index')||preview)g.rect(pad+81,y+13,min(labelW,g.measure(label,fs)),2,accent)
  }
  hit('index',pad,y-22,small?64:81+labelW,44,en?'All chapters':'全部章節',s.menuToggle)
  if(w>810){
    const gap=clamp(w*.033,38,60)
    for(let i=0;i<9;i++){
      const xx=w*.5+(i-4)*gap
      if(i<8)g.line(xx,y,xx+gap,y,1,fg,.22)
      if(lit('step'+i))g.ring(xx,y,11,1.5,fg)
      g.dot(xx,y,i===index?5:3,i===index?accent:fg,i<=index?1:.48)
      hit('step'+i,xx-gap/2,y-22,gap,44,s.chapters[i].label,()=>go(i))
    }
  }
  const r=short?17:21,right=w-pad-r-1
  let edge=right-22
  if(index===8){
    const title=en?'Home':'回首頁'
    const extent=g.measure(title,14)+26
    edge=w-pad-extent
    g.text(title,edge,y-7,14,fg)
    arrow(g,w-pad-10,y,16,fg,-PI*.75,1.7)
    if(lit('next'))g.rect(edge,y+13,extent,2,accent)
    hit('next',edge,y-22,extent,44,title,()=>go(0))
  }
  for(const d of [1,-1]){
    if(d===-1&&index===0||d===1&&index===8)continue
    const xx=d===1?right:edge-31,id=d===1?'next':'prev'
    const over=lit(id),to=index+d
    g.ring(xx,y,r,1,fg,over?1:.54)
    if(over)g.dot(xx,y,r,fg)
    arrow(g,xx,y,16,over?s.bg:fg,d*PI/2,1.6)
    hit(id,xx-22,y-22,44,44,(d===1?(en?'Next, ':'下一章 '):(en?'Previous, ':'上一章 '))+s.chapters[to].label,()=>go(to))
    edge=xx-22
  }
  if(index===0){
    const prompt=small?(en?'Swipe up':'向上滑動'):(en?'Scroll to explore':'向下捲動')
    g.text(prompt,right-35,y-7,14,fg,{weight:600,align:'right'})
    edge=right-35-g.measure(prompt,14,600)
  }
  const pauseX=edge-33
  const pCol=lit('pause')?accent:fg
  if(s.paused||s.still){
    g.line(pauseX-4,y-7,pauseX-4,y+7,1.7,pCol)
    for(const d of [-1,1])g.line(pauseX-4,y+7*d,pauseX+6,y,1.7,pCol)
  }else for(const dx of [-4,2])g.rect(pauseX+dx,y-6,2.5,12,pCol)
  hit('pause',pauseX-22,y-22,44,44,s.still?(en?'Play animations':'播放動畫'):(en?'Pause animations':'暫停動畫'),s.pause)
}
function contents(g,s){
  const {w,h,pad,en,top,fg,chapters,hover,focus,go,hit,index}=s
  const wide=w>920&&h>560
  const cols=h<500?3:1
  const rh=min((h-top-25)/Math.ceil(9/cols),120),cw=(w-2*pad)*(wide?.46:1)/cols
  const start=top+(h-top-rh*Math.ceil(9/cols))*.4
  const cursor=[hover,focus].find(id=>/^ch[0-8]$/.test(id))
  const picked=cursor?+cursor.slice(-1):(s.menuPreview??index)
  for(let i=0;i<9;i++){
    const c=chapters[i],x=pad+i%cols*cw,y=start+Math.floor(i/cols)*rh
    const active=picked===i,color=active?accent:fg
    const size=clamp(rh*.4,18,47)
    g.line(x,y,x+cw-6,y,1,fg,.24)
    g.text(num(i),x,y+rh*.5-7,14,color)
    g.text(c.label,x+36,y+(rh-size)*.48,size,color,{maxWidth:cw*(cols>1?.57:.44),weight:active?850:720})
    if(cols===1&&cw>300)g.text(i===5&&cw<500?'Consulting':c.kicker,x+cw*.49,y+rh*.5-6,clamp(w*.01,12,16),fg,{weight:500,alpha:active?1:.76,tracking:.15,maxWidth:cw*.4})
    if(active&&cols===1)arrow(g,x+cw-20,y+rh*.5,20,color,-PI/4)
    hit('ch'+i,x,y,cw,rh,c.title,()=>go(i))
  }
  if(!wide)return
  // Reuse the working scene, including the selected service, for the preview.
  const view=layout({...s,w:1280,h:800,pad:66,top:80,bottom:720,small:false,short:false,
    menu:false,hover:'',focus:'',px:-999,py:-999,change:1,preview:true,hit:()=>{}},picked,1)
  const pw=min((w-2*pad)*.458,(h-top)*1.04),ph=pw*.625,px=w-pad-pw
  const y=top+(h-top-ph)*.39
  const fs=clamp(pw*.031,16,22)
  const intro=balanced(g,chapters[picked].body,fs,pw)
  g.rect(px-1,y-1,pw+2,ph+2,fg,.24)
  g.rect(px,y,pw,ph,view.bg)
  g.push(px,y,pw/1280)
  render[picked](g,view)
  g.pop()
  intro.forEach((line,j)=>g.text(line,px,y+ph+24+j*fs*1.55,fs,fg,{weight:520,maxWidth:pw}))
  hit('preview',px,y,pw,ph,chapters[picked].title,()=>go(picked))
}
function hero(g,s){
  const {w,pad,en,top,bottom,small,short,fg,reveal}=s
  const H=bottom-top,W=w-pad*2
  const stacked=small&&H>360
  const artBox=stacked?[pad*.24,top+H*.485,w-pad*.48,H*.52]:[w*.43,top-H*.035,w*.567,H*1.07]
  g.push()
  g.depth(-.22*(1-reveal)*g.distance)
  art(g,{...s,x:artBox[0],y:artBox[1],w:artBox[2],h:artBox[3],enter:reveal})
  g.pop()
  if(s.sample)return
  const left=stacked?W:w*.405
  const compact=short||stacked&&H<565
  const lead=en?['Data','Technology']:['數據力','科技力']
  const fs=compact?14:stacked?clamp(.038*w,15,21):clamp(min(w*.0148,H*.035),16,26)
  const tagline=compact?14:stacked?clamp(w*.043,16,24):clamp(w*.015,16,25)
  const gap=compact?10:clamp(H*(stacked?.023:.044),14,42)
  const body=en?balanced(g,s.chapter.body,fs,left*(stacked?1:.9)):s.chapter.body.replace('，','，\n').split('\n')
  const intro=H>315?tagline+gap*.82:0
  const showBody=H>285&&(!stacked||H>505)
  const textH=showBody?gap*.75+body.length*fs*1.56:0
  const space=stacked?H*.5:H*.94
  const room=space-intro-textH-44-gap*.9
  const font=min(left/(en?5.55:3.83),max(28,room/2.08),H*(stacked?.12:.224))
  const titleHeight=font*(en?2.1:2.08)
  let y=top+((stacked?H*.5:H)-titleHeight-intro-textH-44-gap*.9)*(stacked?.32:.49)
  if(intro){
    const introText=en?'Your MarTech driving force':'你的 MarTech 原動力'
    g.text(introText,pad+1,y,tagline,fg,{weight:600,tracking:.2,alpha:reveal})
    y+=intro
  }
  // The second line steps into the space below the plus sign.
  for(let row=0;row<2;row++){
    const str=lead[row],tracking=font*(en?-.037:-.026)
    const offset=row&&!en?.65*font:0
    let dx=pad+offset-font*(en?.035:.018)
    const base=y+row*font*(en?.96:1.025)
    const startX=dx
    for(let i=0;i<str.length;i++){
      const phase=ease((reveal-.018*i-.11*row)/.62)
      g.text(str[i],dx,base+(1-phase)*font*.34,font,fg,{weight:900,alpha:phase})
      dx+=g.measure(str[i],font,900)+tracking
    }
    const id=row?'heroTools':'heroData'
    const len=dx-startX-tracking
    s.hit(id,startX,base,len,font,str+' · '+s.chapters[row+2].title,()=>s.go(row+2))
    if(s.hover===id||s.focus===id){
      const shift=s.still?1:row?s.techPose:s.dataPose
      g.rect(startX+2,base+font*(en?(row?1.13:.917):1.012),(len-4)*(shift??1),max(2,font*.019),accent)
    }
    if(!row){
      g.push(dx+font*.42,base+font*(en?.535:.51),reveal,1,(1-reveal)*PI)
      g.rect(-font*.235,-font*.061,font*.47,font*.122,accent)
      g.rect(-font*.061,-font*.235,font*.122,font*.47,accent)
      g.pop()
    }
  }
  y+=titleHeight
  g.push(0,0,1,ease((reveal-.19)/.81))
  if(showBody){
    y+=gap*.75
    for(const line of body){
      g.text(line,pad+1,y,fs,fg,{weight:510,alpha:.85,maxWidth:left})
      y+=fs*1.56
    }
  }
  y+=gap*.9
  const primary=link(g,s,'explore',pad,y,en?'Meet Ad2iction':'認識艾迪英特',()=>s.go(1),left)
  const spaceX=clamp(left*.078,18,48)
  const extra=left-primary-spaceX
  if(extra>(en?105:92))link(g,s,'services',pad+primary+spaceX,y,en?'Our services':'一站式服務',()=>s.go(4),extra,false)
  g.pop()
}
function dataKeys(g,s,x,y,w,h){
  const {cw,ch}=dataLayout(w,h)
  const fs=clamp(cw*(s.en?.086:.105),12,18)
  const compact=s.en&&cw<137?['Profiles','Interests','Lifestyle','Brands','Purchases','Footprints']:null
  s.chapter.items.forEach((item,i)=>{
    const left=x+w/2+(i%3-1.5)*cw,top=y+h/2+(Math.floor(i/3)-1)*ch
    const id='pick'+i,on=i===s.active||s.hover===id||s.focus===id
    const label=compact?.[i]??item.title
    if(ch>59)g.text(label,left+cw/2,top+ch*.85-fs/2,fs,s.fg,{align:'center',alpha:on?1:.76,weight:on?800:550,maxWidth:cw*.96})
    s.hit(id,left,top,cw,ch,item.title,()=>s.select(i))
  })
}
function choices(g,s,x,y,width,height,rows){
  const {chapter,active,fg,select,hit,hover,focus,en}=s
  const tools=s.index===3
  const labels=tools?(en?['Research','CMP','DMP','DSP / SSP','Filtering','NLP']:['消費者市調','創意管理','數據管理','廣告交易','內容推薦','語言分析']):
    (en?['Data','Media','Creative','Insights']:['數據','媒體','創意','洞察'])
  const cols=labels.length/rows
  const step=width/cols
  const fs=clamp(width*.036,13,19)
  labels.forEach((label,i)=>{
    const dx=x+step*(i%cols),dy=y+Math.floor(i/cols)*height
    const id='pick'+i,chosen=i===active,lit=hover===id||focus===id
    const color=chosen?accent:fg
    const textWidth=step-(tools?9:5)
    g.rect(dx,dy+2,textWidth,chosen?3:1,color,chosen||lit?1:.35)
    g.text(label,dx,dy+height*.53-fs/2,fs,fg,{maxWidth:textWidth,alpha:chosen||lit?1:.72,weight:chosen?850:550})
    hit(id,dx,dy,step,height,chapter.items[i].title,()=>select(i))
  })
}
function feature(g,s){
  const {w,h,top,bottom,pad,chapter:c,active,small,short,fg,index,change,reveal,en}=s
  const H=bottom-top,W=w-2*pad
  const about=index===1,data=index===2,tools=index===3,dmc=index===5
  const item=c.items[active]
  const landscapeTools=tools&&short&&!small
  const x=small?pad:dmc?w*.544:pad
  const textW=small?W:w*(dmc?.403:.409)
  const artH=small?min(H*(data?.52:about?.483:.43),H-(about||data?206:tools?250:290)):(H-(landscapeTools?48:0))*.91
  const box=small?[pad,top,W,max(88,artH)]:dmc?[pad*.62,top+H*.05,w*.45,H*.9]:[w*.487,top+H*.045,w*.47,artH]
  const [ax,ay,aw,ah]=box
  g.push()
  g.depth(-(1-reveal)*.53*g.distance)
  art(g,{...s,x:ax,y:ay,w:aw,h:ah,enter:reveal})
  g.pop()
  if(s.sample)return
  if(data)dataKeys(g,s,...box)
  else if(item)s.hit('art',ax,ay,aw,ah,en?'Next item':'切換下一項',()=>s.select((active+1)%c.items.length))
  const space=small?H-ah-6:H
  const more=about||dmc
  const rows=tools?(landscapeTools?1:2):dmc?1:0
  const buttonH=unit(clamp(H*.09,44,64))
  const footer=rows*buttonH+(more?44:0)
  const gap=short?8:unit(clamp(H*(small?.025:.043),12,36))
  const kicker=dmc?'DMC  /  '+c.kicker:c.kicker
  const ksize=short?12:clamp(textW*.03,14,18)
  const header=kicker&&(space>240||!short)?ksize+gap*.75:0
  const leading=short?1.42:1.62
  const fs=small?clamp(w*.042,15,22):short?14:clamp(min(w*.0147,H*.043),16,26)
  const title=item?.title||c.title
  let titleRows=[title]
  if(about&&!short&&!small)titleRows=en?['We are','Ad2iction']:['我們是','艾迪英特']
  if(tools&&[0,4,5].includes(active)&&!short&&!small)titleRows=[['Panel &','Research'],null,null,null,['Information','Filtering'],['Natural Language','Processing']][active]
  if(dmc&&!en&&active===3&&!small&&!short)titleRows=['市場分析與','消費者洞察']
  let size=small?clamp(w*.1,30,64):min(w*(about?.080:tools?.062:.069),H*(about?.181:.165))
  for(const line of titleRows)size=min(size,textW*100/g.measure(line,100,850,-2.5))
  const body=balanced(g,item?.body||c.body,fs,textW)
  const block=header+size*1.1*titleRows.length+gap*.84+fs*leading*body.length
  // Reserve a fixed zone for the selectors. Text can change length without
  // moving the next control out from under the pointer.
  const occupied=footer+(footer?gap*.96:0)
  const scale=clamp((space-occupied)/block,.34,1)
  const origin=bottom-space
  let y=origin+max(0,space-(block*scale+occupied))*.48
  let foot=y+block*scale+gap*.96
  if(rows){
    foot=bottom-footer-(landscapeTools?0:min(max(0,(space-occupied)*.12),space*(small?.045:.085)))
    foot=max(foot,origin+block*scale+gap*.96)
    y=origin+max(0,foot-gap*.96-block*scale-origin)*.86
  }
  g.push(x,y,scale)
  y=0
  if(header){
    g.dot(ksize*.35,ksize*.55,ksize*.31,accent)
    g.text(kicker,ksize*1.35,0,ksize,fg,{weight:600,tracking:.17,maxWidth:textW-28})
    y+=header
  }
  for(const row of titleRows){
    g.text(row,-size*.022,y+(1-change)*10,size,fg,{weight:850,maxWidth:textW,tracking:-.025*size,alpha:.5+.5*change})
    y+=size*1.1
  }
  y+=gap*.84
  for(const row of body){
    g.text(row,0,y,fs,fg,{weight:500,alpha:.86,maxWidth:textW})
    y+=fs*leading
  }
  g.pop()
  if(rows){
    choices(g,s,x,foot,landscapeTools?W:textW,buttonH,rows)
    foot+=rows*buttonH
  }
  if(more){
    const label=about?(en?'Our team':'認識團隊'):(en?'Explore this service':'深入了解服務')
    const len=link(g,s,'read',x,foot,label,()=>s.detail(dmc?active:0),textW)
    if(about&&textW-len>134)link(g,s,'years',x+len+30,foot,en?'Milestones':'歷年紀事',()=>s.detail(c.details.length-1),textW-len-30,false)
  }
}
// A stack of six flat prints. Distant prints move less than the one in hand.
function brands(g,s){
  const {w,h,top,bottom,pad,chapter:c,active,fg,hit,hover,en,small,short,select,change,reveal}=s
  const H=bottom-top,item=c.items[active],W=w-2*pad
  const titleSize=small?clamp(w*.076,22,36):min(w*.057,H*.115)
  const y=top+H*.024
  if(!short)g.text(c.title,pad,y,titleSize,fg,{weight:850,maxWidth:W*.85})
  const sw=small?min(W*.83,H*.44):min(W*.455,H*.81)
  const sh=sw*.585
  const cx=small?w*.48:w*.667,cy=small?y+titleSize+H*.076+sh*.5:top+H*.516
  const spread=small?sw*.191:sw*.198
  const offset=s.still?0:clamp((s.px-w*.5)/w,-.5,.5)
  for(let rank=5;rank>=0;rank--){
    const j=(rank+active)%6,m=rank===0?0:Math.ceil(rank/2)*(rank%2?1:-1)
    const z=s.preview?0:-.136*rank-(1-change)*.21-(1-reveal)*.55
    const k=1/(1-z)
    const xx=cx+m*spread*(s.preview?.13:.62)+offset*sw*.032*k
    const yy=cy+Math.abs(m)*sh*.065
    g.push()
    g.depth(z*g.distance)
    const X=w/2+(xx-w/2)/k-sw/2,Y=h/2+(yy-h/2)/k-sh/2
    const lean=s.preview||s.sample?0:m*.051+(rank===0?(1-change)*.06:0)
    g.push(X+sw*.5,Y+sh*.5,1,1,lean)
    g.push(-X-sw*.5,-Y-sh*.5)
    g.rect(X-2,Y-2,sw+4,sh+4,dark)
    g.image(c.items[j].image,X,Y,sw,sh,{fit:'cover',alpha:rank?max(.26,.86-rank*.1):1})
    g.pop()
    g.pop()
    g.pop()
    if(!rank)hit('print'+j,xx-sw*k/2,yy-sh*k/2,sw*k,sh*k,en?'Next brand':'下一個品牌',()=>select((active+1)%6))
  }
  const left=pad,available=small?W:short?w*.39:w*.305
  const start=small?cy+sh*.5+H*.069:top+H*(short?.045:.335)
  const title=short?25:small?min(36,H*.06):min(H*.115,w*.055)
  g.text(item.title,left,start,title,fg,{weight:850,maxWidth:available})
  const fs=short?14:small?15:clamp(w*.014,16,24)
  const rows=balanced(g,item.body,fs,available)
  const lineH=fs*(short?1.32:1.55)
  const textY=start+title*1.18+H*.018
  for(let i=0;i<rows.length;i++)g.text(rows[i],left,textY+i*lineH,fs,fg,{weight:500,alpha:.85,maxWidth:available})
  const url=item.url
  if(url)link(g,s,'open-brand',left,textY+lineH*rows.length+H*.018,
    url==='#dmc'?(en?'Explore DMC':'認識 DMC'):(en?'Visit website':'前往網站'),
    url==='#dmc'?()=>s.go(5):()=>window.open(url,'_blank','noopener'),available)
  const twoLines=small&&W<440&&H>555
  const stride=W/(twoLines?3:6)
  c.items.forEach((b,i)=>{
    const x=pad+(twoLines?i%3:i)*stride,id='brand'+i
    const yy=bottom-(twoLines&&i<3?92:46)
    g.rect(x,yy+2,stride-5,i===active?3:1,i===active?accent:fg,i===active||hover===id?1:.32)
    const title=small&&stride<74?['Ad2','DMC','Share','Cr.ed',en?'Movie':'神搜',en?'K-pop':'歐搜哇'][i]:b.title
    g.text(title,x,yy+15,small?14:17,fg,{weight:i===active?800:600,alpha:i===active||hover===id?1:.74,maxWidth:stride-6})
    hit(id,x,yy,stride,46,b.title,()=>select(i))
  })
}
function clients(g,s){
  const {w,top,bottom,chapter:c,pad,fg,small,hover,focus,hit,short}=s
  const H=bottom-top,W=w-2*pad,cols=small?3:4
  const size=min(H*.135,w*(small?.113:.079))
  const start=top+.024*H
  const caption=clamp(W*.016,14,22)
  g.text(c.title,pad,start,size,fg,{weight:850,tracking:-size*.025,maxWidth:W*.8})
  if(!short){
    const below=small||W<810
    g.text(c.body,below?pad:w-pad,below?start+size+H*.028:start+size-caption,caption,fg,
      {weight:520,align:below?'left':'right',maxWidth:below?W:W*.43,alpha:.8})
  }
  const y=top+(small||W<810?.263:.223)*H,cw=W/cols,rh=(bottom-y-H*.025)/Math.ceil(c.items.length/cols)
  const current=[hover,focus].find(id=>/^client\d+$/.test(id))
  c.items.forEach((item,i)=>{
    const X=pad+i%cols*cw,Y=y+Math.floor(i/cols)*rh,id='client'+i
    const p=ease((s.reveal-i*.025)/.65)
    if(i%cols===0)g.line(pad,Y,w-pad,Y,1,fg,.26)
    const lit=current===id
    const showName=(small||lit)&&!short
    const factor=p*(lit?1.035:1)
    const ww=cw*clamp(.77-.26*item.coverage,.52,.7)*factor
    const hh=rh*(small?.396:.5)*factor*(item.title==='3M'?.81:1)
    const yOffset=showName?-rh*.075:0
    g.image(item.image,X+(cw-ww)/2,Y+(rh-hh)/2+yOffset,ww,hh,{alpha:!current||lit?1:.64})
    if(showName){
      const fs=clamp(cw*.08,12,16)
      const name=cw<132?({'Cathay United Bank':'Cathay United','Mitsubishi Motors':'Mitsubishi'}[item.title]??item.title):item.title
      g.text(name,X+cw/2,Y+rh*.81-fs/2,fs,fg,{align:'center',weight:570,alpha:.8,maxWidth:cw*.91})
    }
    if(item.url){
      const r=clamp(cw*.045,8,15)
      arrow(g,X+cw-r,Y+r+4,r,lit?accent:fg,-PI*.25,lit?2:1.2)
      if(lit)g.rect(X,Y-1,cw,3,accent)
      hit(id,X,Y,cw,rh,item.title+(s.en?', visit website':'，開啟官網'),()=>window.open(item.url,'_blank','noopener'))
    }
  })
  g.line(pad,y+rh*Math.ceil(c.items.length/cols),w-pad,y+rh*Math.ceil(c.items.length/cols),1,fg,.26)
}
const render=[hero,feature,feature,feature,route,feature,brands,clients,finale]
function layout(s,index,reveal){
  const darkMode=isDark(index)||s.menu||s.page!==null
  return {...s,index,chapter:s.chapters[index],active:s.choice[index],reveal,dark:darkMode,
    fg:darkMode?paper:ink,bg:darkMode?dark:paper}
}
export function draw(g,state){
  const {w,h,index,menu,page,old,enter,dir}=state
  const small=w<980&&h>w,short=h<540
  const pad=unit(small?w*.058:w*.052)
  const top=unit(clamp(h*.116,short?52:64,120)),bottom=h-unit(clamp(h*.109,short?48:64,112))
  const changing=old!=null&&enter<1&&!menu&&page===null
  const reveal=changing?ease((enter-.35)/.65):enter
  const s=layout({...state,small,short,pad,top,bottom},index,reveal)
  const previous=changing&&enter<.5
  const ui=previous?layout(s,old,1):s
  const tone=changing?smooth((enter-.24)/.52):1
  const background=changing?blend(bg(old),s.bg,tone):s.bg
  g.begin(background)
  if(menu)contents(g,s)
  else if(page!==null)details(g,{...s,bottom:h-18})
  else {
    // The faint registration dots stay behind the illustration, clear of type.
    if([0,2,3,5].includes(ui.index)){
      const grid=small?24:36
      const opacity=changing?Math.abs(2*enter-1):1
      for(let x=pad;x<=w-pad;x+=grid)for(let y=top;y<=bottom;y+=grid){
        const u=x/w,v=(y-top)/(bottom-top)
        const edge=small?(ui.index===0?v:1-v):ui.index===5?1-u:u
        const alpha=clamp((edge-.51)*6)*clamp(min(v,1-v)*8)
        if(alpha>0)g.dot(x,y,.82,ui.fg,alpha*.135*opacity)
      }
    }
    if(changing){
      const i=min(old,index),t=dir===1?enter:1-enter
      const color=bg(old)===s.bg?ui.fg:background>'#888888'?ink:paper
      handoff(g,layout(s,i,1),layout(s,i+1,1),t,render,color)
    }else render[index](g,s)
  }
  frame(g,ui)
}
