// Letter viewBoxes and dot centers in the reference film's s9 coordinate
// systems. Keeping the two sets intact avoids re-typesetting the CI mark.
const glyphs = [
  [621.31,520.46,61.98,85.58], [709.22,475.5,51.44,85.58], [785.38,519.56,44.34,86.5],
  [873.05,475.5,20.27,85.58], [937.08,519.55,51.43,87.41], [1018.52,475.5,47.77,85.58],
  [1107.91,520.46,20.27,85.58], [1165.67,474.58,52.81,87.41], [1247.57,520.46,51.43,85.58]
]
const slots = [406.2,552.4,685.6,821.8,965.1,1108.4,1244.5,1377.8,1523.9]
const ink='#17171A', accent='#FF4D21', grey='#808285'
const mail='contact@ad2iction.com'
const clamp=n=>Math.max(0,Math.min(1,n))
const smooth=n=>clamp(n)**2*(3-2*clamp(n))

function assemble(g,s,cx,cy,scale,t){
  for(let i=0;i<9;i++){
    const a=Math.PI*(1+i*2/9)+2.1*(1-smooth(t/.47))
    const p=smooth((t-i*.015)/.45)
    const x=(slots[i]-960)*p+300*Math.cos(a)*(1-p)
    const y=((i%2?566.9:387.4)-480)*p+300*Math.sin(a)*(1-p)
    const r=(14+12.6*p)*scale
    g.push(cx+x*scale,cy+y*scale)
    if(p<1)g.depth((-1.05+.65*Math.sin(a))*(1-p)*g.distance)
    g.dot(0,0,r,grey)
    if(i===4)g.dot(0,0,r,accent,1-smooth((t-.7)/.2))
    g.pop()
  }
  glyphs.forEach(([x,y,w,h],i)=>{
    const p=clamp((t-.31-i*.022)/.4)
    const far=(1-p)**3
    const side=i%2?-1:1
    const k=1.8*scale
    const lift=side*(s.h*far-9*scale*Math.sin(p*Math.PI)**2)
    g.push(cx+(x+w/2-960)*k,cy+(y+h/2-541)*k+lift,1,clamp(p*5),side*far*.18)
    if(far)g.depth(-g.distance*far*(1+i*.07))
    g.image('/story-letters/'+(i+1)+'.svg',-w*k/2,-h*k/2,w*k,h*k,{tint:ink})
    g.pop()
  })
}

export function finale(g,s){
  const {w,h,pad,en,top,bottom,chapter,hover,focus}=s
  const H=bottom-top,W=w-2*pad,cx=w/2
  const t=s.still?1:clamp(s.reveal??1)
  const narrow=W<600&&H>325,low=H<340
  const title=chapter.title
  const font=Math.min(H*(narrow?.14:.204),W/(en?4.5:6.67),178)
  const titleW=g.measure(title,font,900,-font*.035)
  const msize=Math.max(14,Math.min(W/(narrow?14.4:21),H*.082,55))
  const mwidth=g.measure(mail,msize,730,-msize*.028)
  const gap=Math.min(38,H*.049)
  const label=Math.max(13,Math.min(W*.036,H*.034,24))
  const unit=Math.min(H*(narrow?.00054:.00046),W/(narrow?1630:3570),.45)
  const markH=unit*240
  const ruleY=bottom-(narrow?54:Math.max(48,markH))-gap*.55
  const markY=narrow?ruleY-gap-markH*.5:(ruleY+bottom)*.5
  const markX=narrow?cx:pad+unit*610
  if(!s.sample){
    const end=narrow?markY-markH*.5:ruleY
    const intro=low?0:label+gap*.78
    const mailH=Math.max(44,msize*1.36)
    const block=intro+font+gap+mailH
    const start=top+(end-top-block)*(narrow?.48:.49)
    const live=id=>hover===id||focus===id
    const mid=start+intro+font+gap+mailH*.5
    const x=cx-(mwidth+msize*1.18+52)/2
    const p=smooth((t-.46)/.4)
    g.push(0,(1-p)*18,1,p)
    if(!low)g.text(chapter.body,cx,start,label,ink,{weight:550,align:'center',alpha:.82,maxWidth:W})
    const titleX=cx-(titleW+font*.26)/2
    g.text(title,titleX,start+intro,font,ink,{weight:900,tracking:-font*.035})
    g.dot(titleX+titleW+font*.17,start+intro+font*.81,font*.09,accent)
    const r=msize*.39,ax=x+mwidth+msize*.68
    g.text(mail,x,mid-msize*.5,msize,ink,{weight:730,tracking:-msize*.028})
    g.dot(ax,mid,r*1.16,accent)
    const d=r*.48
    g.line(ax-d,mid+d,ax+d,mid-d,Math.max(1.4,r*.11),ink)
    g.line(ax-d,mid-d,ax+d,mid-d,Math.max(1.4,r*.11),ink)
    g.line(ax+d,mid-d,ax+d,mid+d,Math.max(1.4,r*.11),ink)
    if(live('mail'))g.line(x,mid+msize*.71,x+mwidth,mid+msize*.71,2,accent)
    s.hit('mail',x,mid-mailH/2,mwidth+msize*1.17,mailH,mail,()=>{location.href='mailto:'+mail})
    const copyX=ax+r+30
    const color=live('copy')?accent:ink
    if(s.copied===true){
      g.line(copyX-8,mid,copyX-2,mid+6,2,ink)
      g.line(copyX-2,mid+6,copyX+9,mid-6,2,ink)
    }else{
      for(const z of [-2.5,2.5]){
        const x=copyX+z-6,y=mid+z-7
        g.rect(x,y,12,14,color)
        g.rect(x+1.6,y+1.6,8.8,10.8,s.bg)
      }
    }
    const copyLabel=en?'Copy email':'複製信箱'
    if((s.copied!==null&&s.copied!==undefined||live('copy'))&&!low){
      const hint=s.copied?(en?'Copied':'已複製'):s.copied===false?(en?'Copy unavailable':'無法複製'):copyLabel
      g.text(hint,Math.min(w-pad-48,copyX),mid+mailH*.52+3,13,ink,{align:'center'})
    }
    s.hit('copy',copyX-22,mid-mailH/2,44,mailH,copyLabel,()=>s.copyMail(mail))
    g.pop()
    const lsize=Math.min(21,Math.max(14,W*(narrow?.041:.015)))
    const info=en?'Contact details':'聯絡資訊',tel='+886 2 8712 0996'
    const iw=g.measure(info,lsize)+28,tw=g.measure(tel,lsize)
    const tx=narrow?pad:w-pad-iw-tw-Math.min(W*.052,70)
    const iy=(ruleY+bottom)/2
    g.push(0,0,1,smooth((t-.65)/.3))
    g.line(pad,ruleY,w-pad,ruleY,1,ink,.28)
    g.text(tel,tx,iy-lsize/2,lsize,ink)
    if(live('tel'))g.rect(tx,iy+lsize*.85,tw,1.5,accent)
    s.hit('tel',tx,iy-22,tw,44,tel,()=>{location.href='tel:+886287120996'})
    g.text(info,w-pad-iw,iy-lsize/2,lsize,ink)
    const plus=w-pad-9
    g.line(plus-7,iy,plus+7,iy,2,accent)
    g.line(plus,iy-7,plus,iy+7,2,accent)
    if(live('contact-info'))g.rect(w-pad-iw,iy+lsize*.85,iw,1.5,accent)
    s.hit('contact-info',w-pad-iw,iy-22,iw,44,info,()=>s.detail(0))
    g.pop()
  }
  assemble(g,s,markX,markY,unit,t)
}
