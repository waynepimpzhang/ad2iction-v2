import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, ShaderMaterial, DoubleSide,
  InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute,
  Float32BufferAttribute, DynamicDrawUsage, CanvasTexture, LinearFilter, TextureLoader
} from 'three'

// All coordinates and tracking are in logical CSS pixels. Positive rotation
// turns clockwise. The engine only draws when begin/end are called by the site.
const FONT = '"Manrope Variable", "Noto Sans TC Variable", "Noto Sans TC", sans-serif'
const STRIDE = 16
const BOX = 0, DISC = 1, RING = 2, MASK = 3, IMAGE = 4, SLICE = 5
const clamp = v => Math.max(0, Math.min(1, v))
const font = (size, weight) => weight+' '+size+'px '+FONT
const colors = new Map()
function rgb(color) {
  if (colors.has(color)) return colors.get(color)
  const hex = color.replace('#','')
  const n = parseInt(hex.length===3 ? hex.replace(/./g,'$&$&') : hex,16)
  const value = [(n>>16 & 255)/255,(n>>8 & 255)/255,(n & 255)/255]
  if (colors.size>1024) colors.clear()
  colors.set(color,value)
  return value
}

// One quad per primitive. Every run of untextured shapes, even a whole field
// of several thousand differently sized dots, requires just one draw call.
// Runs are split only at texture changes to preserve exact painter's order.
const vertexShader = `
  attribute vec4 frame, axes, pigment, params;
  varying vec2 local, halfSize;
  varying float sliceU;
  varying vec4 ink, spec;
  void main(){
    halfSize = axes.zw;
    sliceU = axes.y;
    local = position.xy * (halfSize + (params.x < 2.5 ? 1.0 : 0.0));
    vec2 p = frame.xy + frame.zw * local.x + vec2(-frame.w,frame.z) * local.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x, -p.y, axes.x, 1.);
    ink = pigment;
    spec = params;
  }
`
// The film's solid colors and the source images are already sRGB values.
// Keep both in display space instead of applying a second transfer function.
const fragmentShader = `
  uniform sampler2D source;
  varying vec2 local, halfSize;
  varying float sliceU;
  varying vec4 ink, spec;
  void main(){
    if (spec.x > 2.5) {
      vec2 uv = .5 + .5 * local / halfSize * vec2(spec.z, -spec.w);
      if(spec.x > 4.5) uv += vec2(sliceU,-spec.y);
      vec4 sampleColor = texture2D(source, uv);
      if(spec.x > 4.5) {
        float grey = dot(sampleColor.rgb,vec3(.2126,.7152,.0722));
        sampleColor.rgb = mix(vec3(.05,.05,.06),vec3(.98,.965,.93),clamp(grey*1.17-.07,0.,1.));
        vec2 d = vec2(local.x,max(0.,abs(local.y)-halfSize.y+halfSize.x));
        float edge = halfSize.x - length(d);
        sampleColor.a *= clamp(.5+edge/max(.001,fwidth(edge)),0.,1.);
      }
      gl_FragColor = vec4(spec.x < 3.5 ? ink.rgb : sampleColor.rgb, sampleColor.a * ink.a);
    } else {
      float d;
      if (spec.x < .5) {
        vec2 offset = abs(local) - halfSize;
        d = max(offset.x,offset.y);
      } else {
        d = length(local) - halfSize.x;
        if (spec.x > 1.5) d = max(d, -d - spec.y);
      }
      float aa = max(.001, fwidth(d));
      gl_FragColor = vec4(ink.rgb, ink.a * clamp(.5-d/aa,0.,1.));
    }
  }
`

function geometry(capacity) {
  const geo = new InstancedBufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  geo.setIndex([0,1,2,0,2,3])
  const buffer = new InstancedInterleavedBuffer(new Float32Array(capacity*STRIDE),STRIDE)
  buffer.setUsage(DynamicDrawUsage)
  ;['frame','axes','pigment','params'].forEach((key,index)=>{
    geo.setAttribute(key,new InterleavedBufferAttribute(buffer,4,index*4))
  })
  return geo
}

function createStage(canvas,gl) {
  const renderer = new WebGLRenderer({canvas,context:gl,alpha:false,antialias:false})
  const scene = new Scene()
  const camera = new PerspectiveCamera()
  const pool=[]
  let used=0, run=null
  function batch(texture) {
    if (run && run.material.uniforms.source.value===texture) return run
    if (!pool[used]) {
      const material=new ShaderMaterial({
        uniforms:{source:{value:texture}},vertexShader,fragmentShader,
        transparent:true,depthTest:false,depthWrite:false,side:DoubleSide
      })
      material.forceSinglePass=true
      const mesh=new Mesh(geometry(8),material)
      mesh.frustumCulled=false
      mesh.renderOrder=used
      scene.add(mesh)
      pool.push(mesh)
    }
    run=pool[used++]
    run.visible=true
    run.geometry.instanceCount=0
    run.material.uniforms.source.value=texture
    return run
  }
  function issue(t,kind,cx,cy,w,h,color,opacity,angle=0,thickness=0,texture=null,u=1,v=1,offset=0) {
    if (opacity<=0 || t.alpha<=0 || w<=0 || h<=0 || !t.s) return
    const mesh=batch(texture)
    const index=mesh.geometry.instanceCount++
    let buffer=mesh.geometry.attributes.frame.data
    if(index===buffer.count) {
      const old=mesh.geometry
      mesh.geometry=geometry(index*2)
      mesh.geometry.instanceCount=index+1
      mesh.geometry.attributes.frame.data.array.set(buffer.array)
      buffer=mesh.geometry.attributes.frame.data
      old.dispose()
    }
    const cos=angle ? Math.cos(t.rot+angle) : t.c
    const sin=angle ? Math.sin(t.rot+angle) : t.d
    const col=rgb(color), a=buffer.array
    let k=index*STRIDE
    a[k++]=t.x+t.s*(t.c*cx-t.d*cy)
    a[k++]=t.y+t.s*(t.d*cx+t.c*cy)
    a[k++]=cos; a[k++]=sin; a[k++]=t.z; a[k++]=offset
    a[k++]=w*t.s*.5; a[k++]=h*t.s*.5
    a[k++]=col[0]; a[k++]=col[1]; a[k++]=col[2]; a[k++]=clamp(opacity)*t.alpha
    a[k++]=kind; a[k++]=kind===SLICE?thickness:thickness*t.s; a[k++]=u; a[k++]=v
  }
  return {
    issue,
    resize(w,h,dpr,distance){
      renderer.setDrawingBufferSize(w,h,dpr)
      // Fit the z=0 plane exactly to the viewport. Use explicit painter's
      // order so a translucent annotation never disappears behind an object.
      camera.position.set(w/2,-h/2,distance)
      camera.fov=Math.atan(h/(2*distance))*360/Math.PI
      camera.aspect=w/h
      camera.near=.1
      camera.far=distance*1000
      camera.updateProjectionMatrix()
    },
    begin(bg) {
      renderer.setClearColor(bg)
      used=0; run=null
    },
    end(){
      for(let i=0;i<pool.length;i++) {
        const mesh=pool[i]
        if(i>=used) {
          mesh.visible=false
          mesh.material.uniforms.source.value=null
          continue
        }
        const buffer=mesh.geometry.attributes.frame.data
        buffer.clearUpdateRanges()
        buffer.addUpdateRange(0,mesh.geometry.instanceCount*STRIDE)
        buffer.needsUpdate=true
      }
      renderer.render(scene,camera)
    },
    dispose(){
      for(const mesh of pool){mesh.material.dispose();mesh.geometry.dispose()}
      renderer.dispose()
    }
  }
}

export function createEngine(canvas,invalidate=()=>{}) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'})
  const gpu=gl && createStage(canvas,gl)
  const ctx=gpu ? null : canvas.getContext('2d')
  // The artwork paths already start with a slash. Prefix the Pages project path.
  const loader=new TextureLoader().setPath(import.meta.env.BASE_URL.replace(/\/$/,''))
  const metric=document.createElement('canvas').getContext('2d')
  const widths=new Map(), labels=new Map(), images=new Map(), tinted=new Map()
  const stack=[]
  let state, dpr=1, bytes=0, frame=0, distance=1, cx=0, cy=0
  function resetFonts(){
    widths.clear()
    for(const entry of labels.values()) entry.texture?.dispose()
    labels.clear(); bytes=0
    invalidate()
  }
  document.fonts.addEventListener('loadingdone',resetFonts)
  function measure(string,size,weight=700,tracking=0) {
    const key=[weight,size,tracking,string].join('|')
    if(widths.has(key))return widths.get(key)
    metric.font=font(size,weight)
    metric.letterSpacing=tracking+'px'
    const width=metric.measureText(string).width-tracking
    if(widths.size>4096) widths.clear()
    widths.set(key,width)
    return width
  }
  function label(string,size,weight,tracking,width,color) {
    // Quantize only raster resolution, not layout. A scale tween should
    // reuse the same glyph texture, rather than uploading a new one each tick.
    const sampling=size<34?Math.max(2,dpr):Math.max(1.35,dpr)
    const pixels=Math.min(512,Math.ceil(size*sampling*Math.max(1,state.s*distance/(distance-state.z))/8)*8)
    const ratio=Math.round(tracking/size*10000)/10000
    const key=[weight,pixels,ratio,gpu?'':color,string].join('|')
    let entry=labels.get(key)
    if(!entry) {
      const raster=document.createElement('canvas')
      const padding=.22, emWidth=width/size+padding*2
      const res=Math.min(pixels,4096/emWidth)
      raster.width=Math.ceil(emWidth*res)
      raster.height=Math.ceil((1+padding*2)*res)
      const c=raster.getContext('2d')
      c.font=font(res,weight)
      c.letterSpacing=ratio*res+'px'
      c.fillStyle=gpu?'white':color
      c.fillText(string,padding*res,(.88+padding)*res)
      const texture=gpu?new CanvasTexture(raster):null
      if(texture) {
        // Small labels use the first mip level for clean strokes at 1× DPR.
        texture.generateMipmaps=size<34
        if(!texture.generateMipmaps)texture.minFilter=LinearFilter
      }
      entry={texture,raster,padding,w:raster.width/res,h:raster.height/res,bytes:raster.width*raster.height*4}
      bytes+=entry.bytes
      labels.set(key,entry)
    }
    entry.frame=frame
    return entry
  }
  function resize(w,h){
    dpr=Math.min(2,window.devicePixelRatio||1)
    cx=w/2; cy=h/2
    distance=Math.max(w,h)*1.25
    if(gpu)gpu.resize(w,h,dpr,distance)
    else {canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
  }
  function begin(bg){
    frame++
    stack.length=0
    state={x:0,y:0,z:0,s:1,c:1,d:0,rot:0,alpha:1}
    if(gpu)gpu.begin(bg)
    else {
      ctx.setTransform(1,0,0,1,0,0)
      ctx.globalAlpha=1
      ctx.fillStyle=bg
      ctx.fillRect(0,0,canvas.width,canvas.height)
      ctx.scale(dpr,dpr)
    }
  }
  function push(x=0,y=0,scale=1,alpha=1,rotationRadians=0) {
    const t=state, rot=t.rot+rotationRadians
    stack.push(t)
    state={x:t.x+t.s*(t.c*x-t.d*y),y:t.y+t.s*(t.d*x+t.c*y),z:t.z,s:t.s*scale,
      c:Math.cos(rot),d:Math.sin(rot),rot,alpha:t.alpha*clamp(alpha)}
    if(ctx){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(rotationRadians)}
  }
  function pop(){
    if(!stack.length)return
    state=stack.pop()
    ctx?.restore()
  }
  function depth(z=0){
    state.z=Math.min(z,distance*.995)
    if(ctx){
      const k=distance/(distance-state.z)
      ctx.setTransform(dpr*k,0,0,dpr*k,dpr*cx*(1-k),dpr*cy*(1-k))
      ctx.translate(state.x,state.y)
      ctx.rotate(state.rot)
      ctx.scale(state.s,state.s)
    }
  }
  function paint(color,alpha){
    ctx.globalAlpha=state.alpha*clamp(alpha)
    ctx.fillStyle=ctx.strokeStyle=color
  }
  function dot(x,y,r,color,alpha=1){
    if(r<=0)return
    if(gpu)return gpu.issue(state,DISC,x,y,r*2,r*2,color,alpha)
    paint(color,alpha)
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  }
  function ring(x,y,r,width,color,alpha=1){
    if(r<=0||width<=0)return
    if(width>=2*r)return dot(x,y,r+width/2,color,alpha)
    if(gpu)return gpu.issue(state,RING,x,y,2*r+width,2*r+width,color,alpha,0,width)
    paint(color,alpha)
    ctx.lineWidth=width
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()
  }
  function rect(x,y,w,h,color,alpha=1){
    if(gpu)return gpu.issue(state,BOX,x+w/2,y+h/2,Math.abs(w),Math.abs(h),color,alpha)
    paint(color,alpha)
    ctx.fillRect(x,y,w,h)
  }
  function line(x1,y1,x2,y2,width,color,alpha=1){
    if(width<=0)return
    const dx=x2-x1,dy=y2-y1
    if(gpu)return gpu.issue(state,BOX,x1+dx/2,y1+dy/2,Math.hypot(dx,dy),width,color,alpha,Math.atan2(dy,dx))
    paint(color,alpha)
    ctx.lineWidth=width
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()
  }
  function text(string,x,y,size,color,{weight=700,align='left',alpha=1,maxWidth=Infinity,tracking=0}={}){
    if(size<=0||maxWidth<=0||!string?.toString()||alpha<=0||state.alpha<=0)return
    const width=measure(string,size,weight,tracking)
    if(width<=0)return
    const e=label(string,size,weight,tracking,width,color)
    const s=Math.min(1,maxWidth/width), em=size*s
    x-=width*s*(align==='center'?.5:align==='right'?1:0)+e.padding*em
    y-=e.padding*em
    const w=e.w*em,h=e.h*em
    if(gpu)gpu.issue(state,MASK,x+w/2,y+h/2,w,h,color,alpha,0,0,e.texture)
    else {ctx.globalAlpha=state.alpha*clamp(alpha);ctx.drawImage(e.raster,x,y,w,h)}
  }
  function load(url) {
    if(!images.has(url)) images.set(url,loader.load(url,texture=>{
      invalidate()
      if(!/\.svg(?:$|[?#])/i.test(url))return
      // SVG files in the CI pack declare tiny intrinsic sizes. Rasterizing
      // those exact sizes would blur the letter edges in the logo reveal.
      const src=texture.image
      const k=Math.max(1,(url.includes('story-')?640:1536)/Math.max(src.width,src.height))
      const raster=document.createElement('canvas')
      raster.width=Math.ceil(src.width*k)
      raster.height=Math.ceil(src.height*k)
      raster.getContext('2d').drawImage(src,0,0,raster.width,raster.height)
      texture.image=raster
      texture.needsUpdate=true
    }))
    return images.get(url)
  }
  function image(url,x,y,w,h,{fit='contain',alpha=1,tint,slice}={}){
    const texture=load(url)
    let source=texture.image
    if(!source?.width||w<=0||h<=0)return
    const ratio=(source.width/source.height)/(w/h)
    const cx=x+w/2,cy=y+h/2
    if(slice){
      // All nine apertures see the same photograph in world coordinates.
      const k=Math.max(slice.width/source.width,slice.height/source.height)
      const u=w/(k*source.width),v=h/(k*source.height)
      const ox=(cx-slice.cx)/(k*source.width),oy=(cy-slice.cy)/(k*source.height)
      if(gpu)return gpu.issue(state,SLICE,cx,cy,w,h,'#fff',alpha,0,oy,texture,u,v,ox)
      ctx.save()
      ctx.globalAlpha=state.alpha*clamp(alpha)
      ctx.beginPath()
      ctx.roundRect(x,y,w,h,w/2)
      ctx.clip()
      ctx.filter='grayscale(1) contrast(1.15)'
      ctx.drawImage(source,(.5+ox-u/2)*source.width,(.5+oy-v/2)*source.height,u*source.width,v*source.height,x,y,w,h)
      ctx.restore()
      return
    }
    let u=1,v=1
    if(fit==='cover'){u=Math.min(1,1/ratio);v=Math.min(1,ratio)}
    else {w*=Math.min(1,ratio);h*=Math.min(1,1/ratio)}
    if(gpu)return gpu.issue(state,tint?MASK:IMAGE,cx,cy,w,h,tint||'#fff',alpha,0,0,texture,u,v)
    if(tint){
      const key=tint+'|'+url
      if(!tinted.has(key)){
        const dst=document.createElement('canvas')
        dst.width=source.width
        dst.height=source.height
        const c=dst.getContext('2d')
        c.drawImage(source,0,0)
        c.globalCompositeOperation='source-in'
        c.fillStyle=tint
        c.fillRect(0,0,dst.width,dst.height)
        if(tinted.size>8)tinted.clear()
        tinted.set(key,dst)
      }
      source=tinted.get(key)
    }
    ctx.globalAlpha=state.alpha*clamp(alpha)
    ctx.drawImage(source,(1-u)*source.width/2,(1-v)*source.height/2,u*source.width,v*source.height,cx-w/2,cy-h/2,w,h)
  }
  function end(){
    gpu?.end()
    if(bytes>32*1024*1024){
      for(const [key,e] of labels){
        if(frame-e.frame<2)continue
        e.texture?.dispose()
        labels.delete(key)
        bytes-=e.bytes
        if(bytes<24*1024*1024)break
      }
    }
  }
  function dispose(){
    document.fonts.removeEventListener('loadingdone',resetFonts)
    resetFonts()
    for(const texture of images.values())texture.dispose()
    images.clear()
    tinted.clear()
    gpu?.dispose()
  }
  return {resize,begin,end,push,pop,depth,get distance(){return distance},dot,ring,rect,line,text,image,load,measure,dispose}
}
