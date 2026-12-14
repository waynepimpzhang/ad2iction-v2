import {sourceAtPoint} from './art.js'
const accent='#FF4D21', ink='#17171A'
const {PI,sin,cos,min,max}=Math
export const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
export function blend(a,b,t){
  if(a===b||t<=0)return a
  if(t>=1)return b
  const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16)
  let v=0
  for(const shift of [0,8,16]) v|=Math.round(mix((x>>shift)&255,(y>>shift)&255,t))<<shift
  return '#'+v.toString(16).padStart(6,'0')
}

// Sample the live drawings, including the selected item, pointer and current
// wave phase. No screenshot or detached animation has to match the next pose.
function sample(g,s,render){
  const dots=[],images=[],stack=[]
  let x=0,y=0,k=1
  const skip=()=>{}
  const probe={
    measure:g.measure,distance:g.distance,depth:skip,text:skip,line:skip,rect:skip,ring:skip,
    push(dx=0,dy=0,scale=1){stack.push([x,y,k]);x+=dx*k;y+=dy*k;k*=scale},
    pop(){[x,y,k]=stack.pop()},
    dot(dx,dy,r,c,a=1){if(a>0&&r>0)dots.push({x:x+dx*k,y:y+dy*k,r:r*k,c})},
    image(url,dx,dy,w,h){images.push({url,x:x+(dx+w/2)*k,y:y+(dy+h/2)*k,w:w*k,h:h*k})}
  }
  render(probe,{...s,hit:skip,hover:'',focus:'',change:1,reveal:1,sample:true})
  const body=dots.filter(d=>d.c!==s.bg)
  if(s.index===2){
    const active=body.filter(d=>d.c===accent)
    return {body,dots:body,images,leader:active[Math.floor(active.length/2)]}
  }
  const leader=body.filter(d=>d.c===accent).pop()
  return {body,dots:body.filter(d=>d.c!==accent),images,leader}
}
const at=(a,b,t)=>({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)})
function bead(g,a,b,p,r,c,alpha=1){
  const x=mix(a.x,b.x,p),y=mix(a.y,b.y,p)
  g.dot(x,y,r,c,alpha)
}
function travel(g,i,A,B,t,fg,active){
  const a=A.dots,b=B.dots
  const p=smooth((t-.12)/.76),pulse=sin(PI*p)
  const shade=c=>c===accent?accent:c==='#808285'?'#808285':fg
  let from=A.leader,to=B.leader
  if(i===0||i===1){
    // The nine points above the office photograph are the anchors.
    const people=i===0?B:A
    const heads=people.heads
    const field=i===0?a:b
    const u=i===0?p:1-p
    for(let j=0;j<field.length;j++){
      const d=field[j],head=heads[j%9]
      const phase=smooth((u-.12*(j%9)/9)/.9)
      bead(g,d,head,phase,d.r*(1-phase*.65),shade(d.c),1-smooth((phase-.72)/.28))
    }
    for(const head of heads){
      const grow=smooth((u-.33)/.48)
      if(head.c!==accent)g.dot(head.x,head.y,head.r*grow,shade(head.c))
    }
  }else if(i===2){
    // Group selected data into the tool's face; other samples outline its bezel.
    const face=b[0],R=face.r/.88
    for(let j=0;j<a.length;j++){
      const d=a[j],angle=j*2.39996323
      const edge=sourceAtPoint(j)!==active
      const radius=R*(edge?1:.82*Math.sqrt((j%96)/96))
      const target={x:face.x+radius*cos(angle),y:face.y+radius*sin(angle)}
      bead(g,d,target,p,mix(d.r,edge?1.6:R*.052,p),shade(d.c),1-smooth((p-.65)/.35))
    }
    g.dot(face.x,face.y,face.r*smooth((p-.53)/.47),ink)
    const icon=B.images[0],k=smooth((p-.6)/.4)
    if(k>0)g.image(icon.url,icon.x-icon.w*k/2,icon.y-icon.h*k/2,icon.w*k,icon.h*k,{tint:'#F1EFEA',alpha:k})
  }else if(i===3||i===4){
    const wave=(i===3?B:A).stations
    const start=wave[0],stride=wave[1].x-start.x
    const mid=(wave[0].y+wave[1].y)/2,amp=mid-start.y
    const curve=u=>({x:start.x+stride*u,y:mid-amp*cos(PI*u)})
    if(i===3){
      const center=a[0],R=center.r/.88
      g.dot(center.x,center.y,center.r*(1-smooth(p*1.8)),ink)
      let last
      for(let j=0;j<=132;j++){
        const angle=PI*(.5-j/66)
        const v=at({x:center.x+R*cos(angle),y:center.y+R*sin(angle)},curve(j/22-.5),p)
        if(last)g.line(last.x,last.y,v.x,v.y,1.6,ink,.65)
        last=v
      }
      const marks=[from,...a.slice(1)]
      wave.forEach((d,j)=>bead(g,marks[j],d,p,mix(marks[j].r,d.r,p),fg))
    }else{
      for(let j=0;j<b.length;j++){
        const id=j>=453?j+1:j, u=id%39/38*6-.5,row=Math.floor(id/39)
        const q=curve(u)
        q.y+=(row-11)*stride*.035*pulse
        bead(g,q,b[j],p,mix(1,b[j].r,p),shade(b[j].c))
      }
    }
  }else if(i===5){
    const print=B.images[0],center=B.center
    to=center
    for(let j=0;j<a.length;j++){
      const id=j>=453?j+1:j, u=id%39/38-.5,v=Math.floor(id/39)/22-.5
      const end={x:center.x+u*print.w,y:center.y+v*print.h}
      bead(g,a[j],end,p,a[j].r*(1-p*.7),shade(a[j].c))
    }
    g.image(print.url,center.x-print.w/2,center.y-print.h/2,print.w,print.h,{alpha:smooth((p-.63)/.37)})
  }else if(i===6){
    for(let j=B.images.length-1;j>=0;j--){
      const print=A.images[j%6],d=B.images[j],q=smooth((p-.12*(j%4)/3)/.88)
      const center=at(print,d,q),shrink=1-smooth(q/.55)
      const w=print.w*shrink,h=print.h*shrink
      if(j<6&&w>1)g.image(print.url,center.x-w/2,center.y-h/2,w,h)
      const grow=smooth((q-.44)/.56)
      g.dot(center.x,center.y,min(d.w,d.h)*.09,fg,(1-grow)*(1-shrink))
      if(grow>0)g.image(d.url,center.x-d.w*grow/2,center.y-d.h*grow/2,d.w*grow,d.h*grow)
    }
    from=A.center;to=B.images[4]
  }else if(i===7){
    from=A.images[4];to=b[4]
    A.images.forEach((d,j)=>{
      const dest=b[j%9],q=smooth((p-(j%3)*.04)/.92)
      bead(g,d,dest,q,mix(min(d.w,d.h)*.11,dest.r,q),fg,j>=9?1-q:1)
    })
  }
  if(from&&to)bead(g,from,to,p,mix(from.r||6,to.r||6,p),accent)
}
export function handoff(g,first,second,t,render,fg){
  const i=first.index
  const states=[first,second].map(s=>{
    const shot=sample(g,s,render[s.index])
    if(s.index===1){
      shot.heads=shot.body
    }
    if(s.index===4){
      shot.stations=shot.dots.filter((d,j)=>j===0||d.x!==shot.dots[j-1].x)
    }
    if(s.index===6){
      const front=shot.images.pop()
      shot.images.reverse()
      shot.images.unshift(front)
      shot.center=front
    }
    return shot
  })
  const fadeOut=1-smooth(t/.31),fadeIn=smooth((t-.69)/.31)
  if(fadeOut||fadeIn){
    const incoming=fadeIn>0,scene=incoming?second:first
    const opacity=incoming?fadeIn:fadeOut
    g.push(0,(incoming?1:-1)*12*(1-opacity),1,opacity)
    render[scene.index](g,{...scene,hit:()=>{},reveal:scene.index===8?.54+.46*opacity:1})
    g.pop()
  }
  g.push(0,0,1,1-max(fadeOut,fadeIn))
  travel(g,i,...states,t,fg,first.active)
  g.pop()
}
