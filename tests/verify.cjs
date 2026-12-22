const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const url=pathToFileURL(require('path').resolve(process.argv[2]||'../outputs/Pizza-Party.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>console.error('ERROR',e.message))
 await p.goto(url);await p.waitForSelector('#load',{state:'hidden'})
 await p.evaluate(()=>{window.requestAnimationFrame=()=>{}})
 await p.waitForTimeout(100)
 await p.addScriptTag({path:require('path').join(__dirname,'solver.js')})
 const result=await p.evaluate(()=>{
  let min=Infinity,frame
  muted=true
  const plan=solveLevel()
  if(plan.report.some(r=>r.failed))throw Error(JSON.stringify(plan.report.at(-1)))
  const watch=()=>{
   if(boss)return
   min=Math.min(min,hero.y+liftCamera(hero.y)-227)
   if(hero.y<0&&!frame){render();frame=screenEl.toDataURL()}
  }
  replay(plan.path,watch)
  const lift=t
  for(let i=0;i<120*60&&mode==='play';i++){
   keys.clear()
   if(boss.stage==='open'){
    const d=boss.x-hero.x
    if(Math.abs(d)>45)keys.add(d>0?'right':'left')
    if(Math.abs(d)<310&&hero.on)press('jump')
    keys.add('jump')
   }
   tick(step)
  }
  return {stats:{mode,slices,checkpoint,last:flags.at(-1),coffees,stomps,min,hp:hero.hp,lift,t,deadline},frame}
 })
 const s=result.stats;console.log('Full run',s)
 assert.equal(s.mode,'won');assert(s.min>90&&s.t<s.deadline&&s.slices>0&&s.checkpoint===s.last)
 require('fs').writeFileSync('high.png',Buffer.from(result.frame.split(',')[1],'base64'))
 const test=await p.evaluate(()=>{
  const ran=[]
  function check(condition,msg){if(!condition)throw new Error(msg);ran.push(msg)}
  start();keys.add('right');for(let i=0;i<1200&&mode==='play';i++)tick(step)
  check(mode==='lost','Walking without jumping loses')
  resume();check(t===0&&hero.hp===3,'Fresh start')
  respawn(flags[0]-300)
  keys.add('right')
  for(let i=0;i<1200&&mode==='play'&&!checkpoint;i++){if(hero.on){press('jump');keys.add('jump')}tick(step)}
  check(checkpoint===flags[0],'First checkpoint')
  hurt(true);hurt(true);hurt(true)
  check(mode==='lost','Burnout');resume()
  check(mode==='play'&&hero.hp===3&&hero.x===flags[0],'Retry')
  start()
  for(let i=0;i<deadline*120+10;i++)tick(step)
  check(t>deadline&&mode==='play'&&toast.includes('overtime'),'Overtime')
  press('jump');keys.add('jump')
  for(let i=0;i<65;i++)tick(step)
  check(hero.y<370,'Full jump')
  start();press('jump');tick(step)
  for(let i=0;i<45;i++)tick(step)
  check(hero.y>410&&hero.y<520,'Tap jump')
  start();hero.x=890;hero.y=490;hero.vy=850;hero.on=false
  for(let i=0;i<15;i++)tick(step)
  check(hero.hp===3&&stomps===1&&hero.vy<0,'Stomp')
  return ran
 })
 console.log(test)
 const q=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
 await q.goto(url);await q.tap('#start');await q.tap('#max')
 const client=await q.context().newCDPSession(q)
 const points=await q.evaluate(()=>Array.from(document.querySelectorAll('.pad button')).slice(1).map((el,id)=>{const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,id}}))
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points})
 await q.waitForTimeout(350)
 const coords=await q.evaluate(()=>[hero.x,hero.y,[...held.values()]])
 console.log('Touch',coords);assert(coords[0]>357&&coords[1]<630)
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 assert.equal(await q.evaluate(()=>held.size),0)
 }finally{await b.close()}
})()
