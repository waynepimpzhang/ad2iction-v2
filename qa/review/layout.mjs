import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const b=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
try{
const p=await b.newPage({reducedMotion:'reduce'})
await p.goto('http://127.0.0.1:5292/v2/')
await p.waitForSelector('#loading[hidden]',{state:'attached'})
const report=await p.evaluate(async()=>{
  const {draw}=await import('/v2/stage.js'),{chapters}=await import('/v2/content.js')
  const {createEngine}=await import('/v2/engine.js')
  const {measure}=createEngine(document.createElement('canvas'))
  const f=()=>{},errors=[],little=[],views=[[320,568],[360,640],[390,844],[430,932],[568,320],[667,375],[844,390],[740,740],[768,1024],[1024,768],[1280,720],[1440,900],[1920,1080],[2560,1080]]
  let frames=0
  for(const [w,h] of views)for(const en of [false,true]){
    const list=chapters(en)
    function check(index,n,page=null,menu=false){
      const rects=[],texts=[],stack=[]
      let x=0,y=0,k=1
      const note=(type,...extra)=>errors.push([w,en?'en':'zh',index,n,page,menu,type,...extra])
      const g={measure,begin:f,dot:f,ring:f,line:f,depth:f,rect:f,image:f,distance:1000,
        push(dx=0,dy=0,scale=1){stack.push([x,y,k]);x+=dx*k;y+=dy*k;k*=scale},
        pop(){[x,y,k]=stack.pop()},
        text(label,dx,dy,size,col,{maxWidth=Infinity,weight=700,tracking=0,align='left'}={}){
          if(menu&&stack.length>0)return
          const len=measure(label,size,weight,tracking)
          const width=Math.min(len,maxWidth)*k,height=Math.min(1,maxWidth/len)*size*k
          const left=x+dx*k-width*(align==='center'?.5:align==='right'?1:0),top=y+dy*k
          if(left< -2||left+width>w+2||top< -2||top+height>h+2)note('offscreen',label)
          if(height<11)little.push([w,en?'en':'zh',index,n,page,menu,height.toFixed(1),label])
          for(const [name,X,Y,W,H] of texts){
            // The hero is typeset one glyph per call, with optical letter spacing.
            if(index===0&&!menu&&name.length===1&&label.length===1&&Math.abs(Y-top)<1&&Math.abs(X+W-left)<height*.045)continue
            if(Math.min(X+W,left+width)-Math.max(X,left)>5&&Math.min(Y+H,top+height)-Math.max(Y,top)>Math.min(H,height)*.31)note('overlap',name,label)
          }
          texts.push([label,left,top,width,height])
        }
      }
      frames++
      draw(g,{chapters:list,en,index,w,h,choice:Array(9).fill(n),enter:1,menu,page,still:true,px:-999,py:-999,change:1,time:0,
        hit(id,x,y,ww,hh){
          if(x< -2||x+ww>w+2||y< -2||y+hh>h+2)note('bounds',id)
          for(const [other,X,Y,W,H] of rects){
            if(Math.min(X+W,x+ww)-Math.max(X,x)>9&&Math.min(Y+H,y+hh)-Math.max(Y,y)>9&&!id.startsWith('print'))note('controls',id,other)
          }
          rects.push([id,x,y,ww,hh])
        }
      })
    }
    for(const [i,c] of list.entries()){
      for(let j=0;j<Math.max(1,c.items.length);j++)check(i,j)
      for(let j=0;j<c.details.length;j++)check(i,0,j)
      check(i,0,null,true)
    }
  }
  return {views,frames,errors,little}
})
await writeFile('qa/review/layout.json',JSON.stringify(report,null,2))
console.log(report.frames,report.errors.length,report.little.length)
console.log([...new Set(report.errors.map(r=>[r[0],r[1],r[2],...r.slice(6)].join('|')))].slice(0,35).join('\n'))
console.log([...new Set(report.little.map(r=>[r[0],r[2],...r.slice(6)].join('|')))].slice(0,22).join('\n'))
}finally{await b.close()}
