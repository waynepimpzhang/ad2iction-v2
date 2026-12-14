/**
 * Nine strands, one orange lead. Coordinates are local CSS pixels. Every pose
 * can be evaluated at any time, including backwards during a chapter change.
 */
const ink='#17171A', paper='#F1EFEA', red='#FF4D21', grey='#808285'
const {sin, cos, PI, sqrt, min, max, abs, exp, hypot}=Math
const tau=PI*2
export function sourceAtPoint(j){
  for(let i=0;i<glyphs.length;i++){
    if(j<glyphs[i].length)return i
    j-=glyphs[i].length
  }
}
const clamp=n=>min(1,max(0,n))
const mix=(a,b,t)=>a+(b-a)*t
function arrival(t){
  const p=clamp(t)-1
  return 1+2*p*p*p+p*p
}
function identity(i,w,h){
  return [(i-4)*w/10,(i%2?1:-1)*min(.19*h,.069*w)]
}

// A closed curve projected twice around the origin. Its moving frame gives
// the nine paths equal spacing even as a fold approaches the viewer.
function knot(g,s){
  const {w,h,t,dx,dy,fg,bg,size,enter,dataPose,techPose}=s
  const rows=142, phase=t*.24, drift=t*.071
  const angle=-.44+dx*.22+.10*sin(t*.17)
  const beads=[]
  const rx=min(w*1.015,h*1.31), ry=min(h*1.005,w*1.28)
  const step=tau/rows
  const lift=.049+.022*dy
  let leader
  for(let j=0;j<rows;j++){
    const u=j*step+drift
    const v=3*u+phase, a=u*2+angle
    const z=sin(v), ca=cos(a), sa=sin(a)
    const projection=1+z*.114
    const radius=(.246+.113*cos(v))*projection
    const radial=-.339*z*projection+.342*cos(v)*(.246+.113*cos(v))
    const cx=radius*ca+z*dx*.034
    const cy=radius*sa-z*lift
    const vx=radial*ca-2*radius*sa+.102*cos(v)*dx
    const vy=radial*sa+2*radius*ca-3*lift*cos(v)
    const length=max(.01,hypot(vx,vy))
    const nx=vy/length, ny=-vx/length
    const twist=sin(2*u-t*.21+.64)*1.31
    const spacing=.025*(.77+.23*z)
    for(let k=0;k<9;k++){
      const off=(k-4)*spacing
      const a0=off*cos(twist)
      let depth=z+off*4.2*sin(twist)
      const pose=arrival((enter-k*.028)/.776)
      const slip=sin(twist)*off*.48
      let x=(cx+nx*a0+ny*slip)*rx,y=(cy+ny*a0-nx*slip)*ry
      let r=size*min(spacing*.47,length*step*.48)*(.7+.30*depth+.045*cos(6*u))
      // The headline previews the two chapters with the same nine strands.
      // Each bead has a stable index when switching between the two poses.
      if(dataPose||techPose){
        const keep=1-dataPose-techPose,frac=j/(rows-1)
        const phi=(frac-.5)*PI*.96
        const theta=frac*tau*1.82+k*tau/9+t*.27
        const latitude=cos(phi),pz=latitude*sin(theta)
        const sx=cos(theta)*latitude,sy=sin(phi)
        const phase=frac*tau*1.24+t*.75+k*.34,front=cos(phase)
        const signal=sin(phase)*.235*cos((frac-.5)*PI*.88)+(k-4)*.039
        x=x*keep+dataPose*(sx*.89-sy*.45)*size*.41+techPose*(frac-.5)*w*.9
        y=y*keep+dataPose*(sy*.89+sx*.45)*size*.41+techPose*signal*size
        depth=depth*keep+dataPose*pz+techPose*front
        r=r*keep+size*(dataPose*(.0057+.0029*pz)+techPose*(.0032+.0011*front))
      }
      const useLead=k===4 && j===13
      // Part the strands locally as the pointer crosses the front of the knot.
      const dxp=x-s.px,dyp=y-s.py
      const proximity=Number.isFinite(dxp)?exp(-(dxp*dxp+dyp*dyp)/(size*size*.011))*(.55+.28*depth):0
      const bead={x:mix((k-4)*w*.088,x+(proximity?dxp*proximity:0),pose),
        y:mix((k%2?1:-1)*h*.065,y+(proximity?dyp*proximity:0),pose),
        r:max(.32,r)*min(1,pose)*(1+proximity*.32),z:depth, color:depth<-.76?(s.dark?'#555659':'#B0B1AF'):depth<-.18?grey:fg}
      if(useLead)leader=bead
      else beads.push(bead)
    }
  }
  beads.sort((a,b)=>a.z-b.z)
  for(const b of beads)g.dot(b.x,b.y,b.r,b.color)
  const radius=size*.026*clamp(enter*2)
  if(radius>0){
    g.dot(leader.x,leader.y,radius*1.22,bg)
    g.dot(leader.x,leader.y,radius,red)
  }
}

// The nine alternating dots of the mark become windows into the Taipei office.
function people(g,s){
  const {w,h,t,fg,size,enter,dx,dy,px,py}=s
  const span=min(w*.96,h*1.42),step=span/9
  const slice={cx:dx*step*.19,cy:step*.36+dy*step*.22,width:span+step,height:step*6.9}
  const heads=[]
  for(let i=0;i<9;i++){
    const x=(i-4)*step
    const focus=exp(-(((x-px)/step)**2*.48+(py/span)**2*2))
    const rise=arrival((enter-.03*i)/.76)
    const height=step*(4.24+.31*cos(.81*t-i*.96)+focus*.98)*rise
    const mid=step*((i%2?.68:-.54)+.31*sin(i*.81+t*.56)+.3)
    const y=mid-height*.5
    const sw=step*(.925+.055*focus)
    g.image('/about/4.jpg',x-sw/2,y,sw,height,{slice,alpha:clamp(rise)})
    heads.push([x,y-step*.48,step*(.31+.1*focus)*rise,i===4?red:i%2?grey:fg])
  }
  for(const p of heads)g.dot(...p)
}

// Glyphs for the six data sources. One lattice, six different silhouettes.
const glyphs=[
  ['0000111110000','0001111111000','0001111111000','0001111111000','0000111110000','0000011100000','0000000000000','0001111111000','0111111111110','0111111111110','1111111111111','1111111111111','1111111111111'],
  ['0000000000000','0011100011100','0111110111110','1111111111111','1111111111111','1111111111111','0111111111110','0011111111100','0001111111000','0000111110000','0000011100000','0000001000000','0000000000000'],
  ['0000011100000','0100001000010','0011000001100','0010011100100','0000111110000','1001111111001','1101111111011','1001111111001','0000111110000','0010011100100','0011000001100','0100001000010','0000011100000'],
  ['0000001000000','0000011100000','0000011100000','0000111110000','1111111111111','0111111111110','0011111111100','0001111111000','0001111111000','0011111111100','0011100011100','0110000000110','0000000000000'],
  ['0000111110000','0001100011000','0001100011000','0001100011000','0111111111110','0110111110110','0110111110110','1111111111111','1111111111111','1111111111111','1111111111111','1111111111111','0111111111110'],
  ['1000000000000','1100000000000','1111000000000','0111100000000','0111111000000','0011111110000','0011111111000','0001111100000','0001111110000','0001100111000','0001000011100','0000000001110','0000000000100']
].map(rows=>rows.flatMap((row,j)=>[...row].flatMap((cell,i)=>cell==='1'?[[i-6,j-6]]:[])))

export function dataLayout(w,h){
  const cw=min(w/3,h*.72),ch=min(h/2,cw*.95)
  return {cw,ch,span:min(cw*.64,ch*.64)}
}
function clusters(g,s){
  const {w,h,t,active,enter,fg,px,py,hover,focus}=s
  const {cw,ch,span}=dataLayout(w,h)
  const delta=span/13
  for(let k=0;k<6;k++){
    const ox=(k%3-1)*cw,oy=(k<3?-.5:.5)*ch-ch*.065
    const chosen=k===active,lit=hover==='pick'+k||focus==='pick'+k
    const size=delta*(chosen?.44:lit?.42:.36)
    const factor=chosen?.9+.1*s.change:lit?1:.9
    for(const [i,j] of glyphs[k]){
      const phase=arrival((enter-k*.026-(j+6)*.009)/.76)
      const x=ox+i*delta*factor,y=oy+j*delta*factor
      const mag=exp(-((x-px)**2+(y-py)**2)/(span*span*.038))
      const ripple=.06*cos(i*.7+j*.26-t*2)
      g.dot(x,y+(1-phase)*ch*.12,size*(1+mag*.27+ripple)*phase,chosen?red:lit?fg:'#ADADAF')
    }
  }
}

// The original line drawings from scene five sit in six different bezels.
function tools(g,s){
  const {size,t,active,fg,enter,dx}=s
  const R=size*.442*arrival(enter)
  if(R<1)return
  const n=active%6
  const phase=t*.23+dx*.26+n*tau/6-(1-s.change)*.92
  const count=[9,12,18,24,30,36][n]
  g.ring(0,0,R,max(1,R*.005),fg,.65)
  g.dot(0,0,R*.88,ink)
  if(s.dark) g.ring(0,0,R*.88,1,paper,.42)
  for(let i=0;i<count;i++){
    const a=i*tau/count+phase
    const x=cos(a),y=sin(a)
    const outer=R*.83, inner=R*(.765-.04*cos(6*a-t))
    g.line(x*inner,y*inner,x*outer,y*outer,max(1,R*.008),paper,.64)
  }
  for(let j=0;j<6;j++){
    const a=phase-j*tau/6
    g.dot(R*cos(a),R*sin(a),R*(j===0?.072:.03),j===0?red:fg)
  }
  const half=R*(.32+.16*s.change)
  g.image('/story-art/'+(n+1)+'.svg',-half,-half,half*2,half*2,{fit:'contain',tint:paper})
}

// Retain the intermediate particle positions so a new selection can interrupt
// a move without losing the identity of any of the 897 samples.
const fields=new WeakMap()
function consulting(g,s){
  const {w,h,t,fg,active,enter,dx,dy,size}=s
  const columns=39,rows=23
  let field=fields.get(g)
  if(!field){
    field={current:new Float32Array(columns*rows*3),active}
    fields.set(g,field)
  }
  if(field.active!==active){
    field.active=active
    field.from=field.current.slice()
  }
  if(s.change>=1)field.from=null
  const angle=dx*.42+t*.12, shift=t*.74+dy
  let leader
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const u=i/(columns-1)-.5,v=j/(rows-1)-.5
    const a=u*tau+angle,b=v*tau+shift
    let x=u*.9,y=v*.84,weight=.7
    switch(active){
      case 0:{
        const wave=sin(a*1.48+b*.46)*cos(v*PI)
        x+=.032*sin(b)*cos(u*PI)
        y+=.19*wave
        weight=.63+.35*wave
        break
      }
      case 1:{
        const fan=.14+.82*abs(sin(a*.83+v*.23))
        x=u*.93
        y=(v*.62*fan+.136*sin(a+shift))
        weight=.54+.39*fan
        break
      }
      case 2:{
        const twist=a+v*1.36+.36*sin(a*3+shift)
        const r=.28+.29*v+.048*sin(4*a+shift)
        x=cos(twist)*r
        y=sin(twist)*r
        weight=.62+.33*sin(2*a+shift)
        break
      }
      default:{
        const lens=exp(-((u-.16*sin(shift))**2+(v-dy*.12)**2)*10)
        x=.9*u+.07*cos(b+u*4)*lens
        y=v*.77+.086*cos(a*2+shift)*lens
        weight=.28+.88*lens
      }
    }
    const index=(j*columns+i)*3
    if(field.from){
      const k=clamp((s.change-i*.002)/.924)
      x=mix(field.from[index],x,k)
      y=mix(field.from[index+1],y,k)
      weight=mix(field.from[index+2],weight,k)
    }
    field.current[index]=x
    field.current[index+1]=y
    field.current[index+2]=weight
    const anim=arrival((enter-i*.006)/.772)
    const X=x*w,Y=mix(0,y*h,anim)
    const r=size*.012*weight*clamp(anim)
    if(i===24&&j===11)leader=[X,Y]
    else g.dot(X,Y,r,weight>.54?fg:grey)
  }
  g.dot(...leader,size*.027,s.bg)
  g.dot(...leader,size*.021,red)
}
function home(g,s){
  for(let k=0;k<9;k++){
    const [x,y]=identity(k,s.w,s.h)
    const p=arrival((s.enter-k*.033)/.73)
    const a=k*tau/9
    g.dot(mix(.34*s.size*cos(a),x,p),mix(.34*s.size*sin(a),y,p),min(s.size*.067,s.w*.032),k===4?red:grey)
  }
}
const render=[knot,people,clusters,tools,null,consulting,null,null,home]
export function art(g,{index,x,y,w,h,time=0,px,py,active=0,enter=1,change=1,still=false,dark=false,hover,focus,dataPose=0,techPose=0}){
  const draw=render[index]
  if(!draw||w<=0||h<=0)return
  const cx=x+w/2,cy=y+h/2
  const mouse=Number.isFinite(px)&&Number.isFinite(py)&&!still
  const mx=mouse?px-cx:0,my=mouse?py-cy:0
  const attenuation=mouse?exp(-.58*((mx/w)**2+(my/h)**2)):0
  g.push(cx,cy)
  draw(g,{w,h,active,dark,hover,focus,dataPose,techPose,t:time,size:min(w,h),enter:still?1:clamp(enter),change:still?1:clamp(change),
    px:mouse?mx:Infinity,py:mouse?my:Infinity,dx:mx/w*attenuation*2,dy:my/h*attenuation*2,
    fg:dark?paper:ink,bg:dark?'#101012':paper})
  g.pop()
}
