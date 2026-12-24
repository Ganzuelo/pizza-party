import sharp from 'sharp'
import fs from 'node:fs'
process.chdir(import.meta.dirname)
// Match the cannon and head size across the firing poses. The source drawings differ in aspect ratio.
const frames={
 idle:['phil',74,0,1402,1024,790,1002,194,266],
 'wind-up':['philReactions',74,142,860,713,526,699,191,264],
 throw:['philReactions',1089,139,821,716,381,702,197,250],
 impact:['philReactions',154,1150,645,355,334,339,144,262],
 flat:['philReactions',1025,1424,952,132,475,112,42,303],
 letter:['phil-letter',240,70,770,1135,null,null,48,33]
}
const timeline={windUpMs:440,releaseMs:1040,recoveryMs:1360,loopMs:2600,release:[139,92],speed:500,impactMs:85,stompMs:1350}
fs.writeFileSync('crops.json',JSON.stringify({fields:['sheet','left','top','width','height','anchorX','anchorY','displayHeight','displayWidth'],frames,timeline},null,2))
const sprites={}
for(const [k,[f,left,top,width,height,x,y,h,w]] of Object.entries(frames)){
 const {data,info}=await sharp(f+'.png').extract({left,top,width,height}).resize({width:w,height:h,fit:'fill'}).png().toBuffer({resolveWithObject:true})
 sprites[k]=(cx,cy)=>({input:data,left:Math.round(cx-(x==null?info.width/2:x*info.width/width)),top:Math.round(cy-(y==null?h/2:y*h/height))})
}
const canvas=(width,height)=>sharp({create:{width,height,channels:4,background:'#e4edf6'}})
const layers=[]
for(const [i,k] of Object.keys(frames).entries()){
 let x=320*(i%3),y=250*Math.floor(i/3)
 layers.push(sprites[k](x+[188,192,153,160,160,160][i],y+(i===5?112:210)),{left:x,top:y+218,input:Buffer.from(`<svg width="320" height="32"><text x="160" y="20" font-family="sans-serif" font-weight="bold" font-size="15" text-anchor="middle" fill="#22334b">${['Ready','Wind-up','Recoil','Impact','Flattened','Phishing email'][i]}</text></svg>`)})
}
await canvas(960,500).composite(layers).png().toFile('proof.png')
async function gif(name,steps){
 const pages=[],delay=[]
 for(const [key,ms,x] of steps){
 const items=[sprites[key](336,210)]
 if(x!=null)items.push(sprites.letter(x,210-timeline.release[1]))
 pages.push(await canvas(480,228).composite(items).raw().toBuffer());delay.push(ms)
 }
 await sharp(Buffer.concat(pages),{raw:{width:480,height:228*steps.length,pageHeight:228,channels:4}}).gif({delay,loop:0}).toFile(name+'.gif')
}
await gif('phil-fire',[['idle',440],['wind-up',600],...Array.from({length:12},(_,i)=>[i<8?'throw':'idle',40,336-timeline.release[0]-timeline.speed*0.04*i]),['idle',1080]])
await gif('phil-stomp',[['idle',650],['impact',85],['flat',1265]])
