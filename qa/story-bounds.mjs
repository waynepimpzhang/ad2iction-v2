import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome',args:['--disable-webgl']})
try{
const p=await browser.newPage({reducedMotion:'reduce'})
await p.goto('http://127.0.0.1:5292/v2/')
await p.waitForSelector('#loading[hidden]',{state:'attached'})
console.log(await p.evaluate(async()=>{
 const {draw}=await import('/v2/stage.js'),{chapters}=await import('/v2/content.js')
 const ctx=document.createElement('canvas').getContext('2d')
 const f=()=>{}
 const g={measure(t,s,w=700,tracking=0){ctx.font=w+' '+s+'px "Noto Sans TC Variable"';return ctx.measureText(t).width+tracking*(t.length-1)},begin:f,push:f,pop:f,dot:f,ring:f,image:f,line:f,depth:f,rect:f,text:f,distance:1000}
 const errors=new Set()
 for(const [w,h] of [[320,568],[360,640],[390,844],[568,320],[667,375],[768,1024],[1280,720],[1440,900],[1920,1080]]){
  for(const en of [false,true]){
   const c=chapters(en)
   for(const [index,ch] of c.entries()){
    for(let n=0;n<Math.max(1,ch.items.length);n++){
      const hits=[]
      const hit=(id,x,y,ww,hh)=>{
        if(x<-2||x+ww>w+2||y<-2||y+hh>h+2)errors.add([w,index,id,'off'].join('/'))
        for(const [other,X,Y,W,H] of hits){
          if(Math.min(X+W,x+ww)-Math.max(X,x)>10&&Math.min(Y+H,y+hh)-Math.max(Y,y)>10&&!id.startsWith('print'))errors.add([w,index,id,other].join('/'))
        }
        hits.push([id,x,y,ww,hh])
      }
      draw(g,{chapters:c,en,index,w,h,choice:Array(9).fill(n),enter:1,page:null,still:true,px:-999,py:-999,change:1,hit,time:0})
    }
   }
  }
 }
 return [...errors]
}))
}finally{await browser.close()}
