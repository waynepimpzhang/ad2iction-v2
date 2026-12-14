const ink='#17171A',paper='#F1EFEA',red='#FF4D21'
const {min,max,cos,PI}=Math
const clamp=n=>max(0,min(1,n))
const number=i=>'0'+(i+1)
const tracks=new WeakMap()

function wrap(g,text,width,size,en){
  const words=en?text.split(' '):Array.from(text)
  let line=''
  const lines=[]
  for(const word of words){
    const next=line+(en&&line?' ':'')+word
    if(line && g.measure(next,size,500)>width && !/^[，。？！、]/.test(word)){
      lines.push(line)
      line=word
    }else line=next
  }
  lines.push(line)
  return lines
}

const layouts=new WeakMap()
function layout(g,chapter,copyW,bodySize,en){
  const prior=layouts.get(g)
  if(prior?.chapter===chapter && prior.copyW===copyW && prior.bodySize===bodySize)return prior
  const rows=chapter.items.map(item=>{
    let lines=wrap(g,item.body,copyW-bodySize*.5,bodySize,en)
    // Balance the last line without changing the vertical rhythm between stops.
    for(let scale=.92;scale>.5;scale-=.06){
      const candidate=wrap(g,item.body,copyW*scale,bodySize,en)
      if(candidate.length>lines.length)break
      lines=candidate
    }
    return lines
  })
  const page={rows,maxLines:max(...rows.map(row=>row.length)),chapter,copyW,bodySize}
  layouts.set(g,page)
  return page
}

// An open wave with six extrema, like the tracking shot in scene six.
// The curve's height may change but the targets keep their x positions.
export function route(g,s){
  const {w,top,bottom,pad,en,hover,hit,detail,select,active,chapter,still}=s
  const H=bottom-top,W=w-pad*2
  const left=pad,right=w-pad
  const narrow=W<625 && H>310
  const low=H<340
  const reveal=still?1:clamp(s.reveal??1)
  const change=still?1:clamp(s.change??1)
  const item=chapter.items[active]
  const bodySize=min(26,max(low?13:15,min(H*.032,W*.019)))
  const copyW=narrow?W:W*.48
  const {rows,maxLines}=layout(g,chapter,copyW,bodySize,en)
  const lines=rows[active]
  const lineHeight=bodySize*1.55
  const bodyHeight=maxLines*lineHeight
  const sub=min(44,max(19,min(W*(narrow?.074:.031),H*.063)))
  const bottomBlock=narrow?sub+12+bodyHeight+48:max(sub+43,bodyHeight)
  const divider=bottom-bottomBlock-min(30,H*.036)
  const titleSize=min(118,H*.144,W*.128)
  const kickerSize=min(16,max(11,H*.021))
  const titleY=top+(low?0:kickerSize+max(8,H*.022))
  const titleBottom=titleY+titleSize
  if(!low){
    g.text(chapter.kicker,left,top,kickerSize,ink,{weight:600,tracking:.15})
  }
  const titleWidth=min(W*.89,g.measure(chapter.title,titleSize,900))
  g.text(chapter.title,left,titleY,titleSize,ink,{weight:900,maxWidth:titleWidth})
  g.dot(left+titleWidth+titleSize*.205,titleY+titleSize*.78,titleSize*.087*reveal,red)
  if(!low){
    const note=en?'Drag the dot or select a step':'拖曳橘點或點選各站'
    const fs=min(17,max(13,W*.014)),len=g.measure(note,fs,600)
    const inline=W-titleWidth>len+titleSize*.6+36
    const y=inline?titleY+titleSize*.78:top+kickerSize*.55
    if(inline||len+180<W){
      g.text(note,right,y-fs*.5,fs,ink,{weight:600,align:'right',alpha:.82})
      const mid=right-len-28
      g.line(mid-15,y,mid+15,y,1.4,ink)
      for(const d of [-1,1])for(const u of [-1,1])g.line(mid+15*d,y,mid+9*d,y+5*u,1.4,ink)
    }
  }

  const captions= W<365?(en?['Study','Trends','Data','Media','Ideas','Review']:['市調','趨勢','數據','投放','創意','優化']):
    en?['Research','Trends','Collection','Delivery','Creative','Review']:
    ['消費者洞察','市場趨勢','數據收集','精準投遞','創意企劃','成效優化']
  const waveArea=divider-titleBottom,mid=titleBottom+waveArea*.5
  const stride=W/6
  const captionSize=min(21,H*.032,stride/(W<365?3.1:en?5:4))
  const showLabels=captionSize>=12 && waveArea>174
  const digitSize=min(45,stride*.44,max(14,waveArea*.13))
  const stroke=max(1.5,min(W*.0025,4))
  const radius=min(21,max(6,min(waveArea*.052,stride*.127)))
  const amp=max(0,min(waveArea*(showLabels?.17:.21),stride*(narrow?.98:.46)))
  const base=left+stride/2
  const y=t=>mid-cos(PI*t)*amp*reveal
  let track=tracks.get(g)
  if(!track||track.target!==active){
    track={from:track?.at??active,target:active,at:0}
    tracks.set(g,track)
  }
  const position=track.at=track.from+(active-track.from)*change
  const lead=(position+.5)*reveal-.5
  const x=t=>base+stride*t
  const segments=120
  for(let j=0;j<segments;j++){
    const a=j/20-.5,b=(j+1)/20-.5
    if(a>lead && j%2)continue
    g.line(x(a),y(a),x(b),y(b),a<=lead?stroke:stroke*.6,ink,a<=lead?1:.42)
  }
  // Pointing to a station traces only the stretch that will be travelled.
  const target=[hover,s.focus].find(id=>/^route-\d$/.test(id))
  if(target&&!s.sample){
    const dest=Number(target.slice(-1))
    for(let j=0;j<76;j++){
      const a=lead+(dest-lead)*j/76,b=lead+(dest-lead)*(j+1)/76
      g.line(x(a),y(a),x(b),y(b),stroke,red,.86)
    }
  }
  for(let i=0;i<6;i++){
    const cx=x(i),cy=y(i),dir=i%2?1:-1
    const id='route-'+i
    const lit=hover===id||s.focus===id
    const focus=i===active
    const r=radius*(lit?1.18:1)
    const alpha=clamp(reveal*2-i*.19)
    g.dot(cx,cy,r,ink,alpha)
    if(i>position)g.dot(cx,cy,r*.72,paper,alpha)
    if(lit)g.ring(cx,cy,r*1.6,1.3,red,alpha)
    const offset=r*1.65+6
    const digitY=cy-dir*(offset+digitSize*.5)-digitSize*.5
    g.text(number(i),cx,digitY,digitSize,focus||lit?'#C63913':ink,{align:'center',weight:900,alpha})
    const captionY=cy+dir*(offset+captionSize*.5)-captionSize*.5
    if(showLabels)g.text(captions[i],cx,captionY,captionSize,ink,{weight:700,align:'center',alpha,maxWidth:stride*1.04})
    const hitTop=min(cy-22,digitY,mid-22,showLabels?captionY:cy)-5
    const hitEnd=max(cy+22,digitY+digitSize,mid+22,showLabels?captionY+captionSize:cy)+5
    hit(id,cx-stride*.5,hitTop,stride,hitEnd-hitTop,number(i)+' '+chapter.items[i].title,()=>select(i))
  }
  // The lead travels on the curve between arbitrary stations, not in a straight line.
  g.dot(x(lead),y(lead),radius*1.37,paper)
  g.dot(x(lead),y(lead),radius*1.14,red)
  if(target||change<1)g.ring(x(lead),y(lead),radius*1.55,1.3,red,.85)

  g.line(left,divider,right,divider,1,ink,.3)
  const rowY=divider+min(30,H*.036)
  g.text(item.title,left,rowY,sub,ink,{weight:850,maxWidth:narrow?W:W*.48,alpha:.58+.42*change})
  const linesY=narrow?rowY+sub+12:rowY
  const copyX=narrow?left:right-copyW
  lines.forEach((line,i)=>g.text(line,copyX,linesY+lineHeight*i,bodySize,ink,{weight:500,alpha:.5+.5*change,maxWidth:copyW}))
  const label=en?'Explore this step':'深入了解這一步'
  const action='process-detail',lit=hover===action||s.focus===action
  const txtSize=min(19,max(14,bodySize*.85)), width=g.measure(label,txtSize,700)
  const cy=narrow?bottom-19:rowY+sub+25
  const end=left+width+26+(lit?4:0)
  g.text(label,left,cy-txtSize/2,txtSize,lit?'#B53511':ink,{weight:600})
  g.line(end-14,cy,end,cy,1.7,red)
  g.line(end-6,cy-6,end,cy,1.7,red)
  g.line(end-6,cy+6,end,cy,1.7,red)
  hit(action,left,cy-22,width+40,44,label,()=>detail(active))
}
