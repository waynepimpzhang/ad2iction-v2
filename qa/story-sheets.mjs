import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
for(const [w,sw,sh] of [[1440,425,267],[667,380,214],[320,190,337],[390,190,411]]){
const p=await b.newPage({viewport:{width:sw*(w>400?3:5),height:sh*(w>400?3:2)}})
await p.setContent('<body style="margin:0;background:grey">'+['brands','dmcbrand','dmc','more','last','menu','years','contact'].map(k=>'<img width="'+sw+'" src="http://127.0.0.1:5292/qa/r'+w+k+'.jpg">').join(''))
await p.screenshot({path:'qa/checks'+w+'.jpg',quality:93})
}await b.close()
