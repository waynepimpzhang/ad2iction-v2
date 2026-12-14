const paper='#F1EFEA', grey='#C9C8C4', accent='#FF4D21', ink='#101012'
const clamp=(v,lo,hi)=>Math.min(Math.max(v,lo),hi)
const num=i=>String(i).padStart(2,'0')

// A line break never splits an English word or leaves a full stop on its own.
function wrap(g,copy,width,size,weight){
  const rows=[]
  for(const paragraph of copy.split('\n')){
    let row=''
    for(const token of paragraph.match(/[a-zA-Z0-9@.‘’/\-]+|./gu)||[]){
      if(row && g.measure(row+token,size,weight)>width && !/^[，。！？、：；」』）.,?!]/.test(token)){
        rows.push(row.trim())
        row=''
      }
      if(row || token.trim())row+=token
    }
    if(row.trim())rows.push(row.trim())
  }
  return rows
}

function yearGrid(g,{w,h,pad,en,chapter,hit,detail,hover},start,end){
  const list=[[en?'Team':'團隊',0],[en?'Figures':'數字',2]]
  for(let year=2022;year>=2013;year--){
    list.push([String(year),chapter.details.findIndex(a=>a.title.startsWith(String(year)))])
  }
  const cols=w<530?3:h<480?6:4
  const cw=(w-pad*2)/cols,rh=(end-start)/(12/cols)
  const size=clamp(Math.min(cw*.19,rh*.36),15,58)
  list.forEach(([title,dest],i)=>{
    const x=pad+i%cols*cw,y=start+Math.floor(i/cols)*rh
    const id='year-'+dest, on=hover===id
    g.line(x,y,x+cw-6,y,1,on?accent:'#57575a')
    g.text(title,x,y+(rh-size)*.5,size,on?accent:paper,{weight:700,maxWidth:cw-12})
    if(i>1)g.dot(x+cw-14,y+rh*.5,3,on?accent:grey)
    hit(id,x,y,cw,rh,title,()=>detail(dest))
  })
}

export function details(g,state){
  const {w,h,top,bottom,pad,en,chapter,page,hit,close,detail,hover}=state
  const item=chapter.details[page]
  if(!item)return
  const about=chapter.id==='about'
  const n=chapter.details.length-(about?1:0), width=w-2*pad
  const H=bottom-top, small=H<410, phone=width<610
  const control=clamp(H*.068,44,62), label=clamp(width*.013,13,19)
  const byYear=about&&page!==n
  const back=byYear?(en?'By year':'紀事索引'):(en?'Back':'返回')
  const heading=chapter.id==='dmc'&&width<340?'DMC':chapter.kicker
  const y=top+control*.5
  g.text(heading,pad,y-label*.5,label,grey,{weight:600,tracking:.2,maxWidth:width-100})
  const color=hover==='detail-back'?accent:paper
  g.text(back,w-pad,y-label*.5,label,color,{align:'right'})
  const cx=w-pad-g.measure(back,label)-18
  if(byYear){
    for(const dx of [-4,4])for(const dy of [-4,4])g.dot(cx+dx,y+dy,2.5,accent)
  }else{
    g.line(cx-6,y,cx+8,y,1.5,color)
    for(const d of [-1,1])g.line(cx-6,y,cx,y+d*6,1.5,color)
  }
  hit('detail-back',cx-12,top,w-pad-cx+12,control,back,about?()=>detail(byYear?n:0):close)
  if(about&&page===n)return yearGrid(g,state,top+control+6,bottom)
  g.line(pad,top+control,w-pad,top+control,1,'#49494B')
  const nextY=bottom-control*.5
  const start=top+control+8, end=n>1?bottom-control-12:bottom
  const room=end-start
  const image=item.image
  const columns=image&&!phone&&room>212
  const available=columns?width*.48:width
  let titleSize=clamp(available*.088,23,82)
  let size=clamp(available*.036,16,30)
  if(small){size=16;titleSize=24}
  const linkSpace=item.url?44:0
  const gap=small?10:clamp(room*.046,15,36)
  let lines,headline,copyHeight
  for(;;){
    lines=wrap(g,item.body,available-size*.5,size,500)
    headline=wrap(g,item.title,available,titleSize,800)
    copyHeight=lines.length*size*1.56+headline.length*titleSize*1.22+gap+linkSpace
    if(copyHeight<=room||titleSize<=20&&size<=14)break
    titleSize=Math.max(20,titleSize-2)
    size=Math.max(14,size-.5)
  }
  const pictureHeight=columns?Math.min(width*.43*.75,room):Math.min(room-copyHeight-gap,width*.5)
  const above=image&&!columns&&pictureHeight>80?pictureHeight+gap:0
  let current=start+(room-copyHeight-above)*.5
  if(columns)g.image(image,pad+width*.55,start+(room-pictureHeight)*.5,width*.45,pictureHeight,{fit:'cover'})
  else if(above){
    g.image(image,pad,current,width,pictureHeight,{fit:'cover'})
    current+=above
  }
  for(const line of headline){
    g.text(line,pad,current,titleSize,paper,{weight:800,maxWidth:available})
    current+=titleSize*1.22
  }
  current+=gap
  for(const line of lines){
    const phone=line.startsWith('+886')
    if(phone)hit('detail-tel',pad,current+size/2-22,g.measure(line,size,500)+15,44,line,()=>{location.href='tel:+886287120996'})
    g.text(line,pad,current,size,phone&&hover==='detail-tel'?accent:grey,{weight:500,maxWidth:available})
    current+=size*1.56
  }
  if(item.url){
    const title=chapter.id==='contact'?(en?'Email us':'寄送郵件'):(en?'Join our team':'加入我們')
    g.text(title+'  ↗',pad,current+13,16,hover==='detail-link'?paper:accent)
    hit('detail-link',pad,current,165,44,title,()=>window.open(item.url,'_blank','noopener,noreferrer'))
  }
  if(n===1)return
  const lineY=bottom-control-4
  g.line(pad,lineY,w-pad,lineY,1,'#49494B')
  g.line(pad,lineY,pad+width*(page+1)/n,lineY,2,accent)
  g.text(num(page+1)+'   /   '+num(n),w/2,nextY-label/2,label,grey,{align:'center'})
  for(const direction of [-1,1]){
    const next=direction>0, dest=page+direction
    const id=next?'detail-next':'detail-prev'
    const text=next?(en?'Next':'下一頁'):(en?'Previous':'上一頁')
    const disabled=dest<0||dest>=n
    const col=disabled?'#656568':hover===id?accent:paper
    const x=next?w-pad:pad
    g.line(x,nextY,x-direction*18,nextY,1.6,col)
    for(const sign of [-1,1])g.line(x,nextY,x-direction*6,nextY+sign*6,1.6,col)
    g.text(text,x-direction*26,nextY-label/2,label,col,{align:next?'right':'left',maxWidth:width*.36-26})
    const targetWidth=Math.min(150,width*.36)
    if(!disabled)hit(id,x-(next?targetWidth:0),bottom-control,targetWidth,control,text,()=>detail(dest))
  }
}
