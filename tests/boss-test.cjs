const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'fight-test.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),errors=[]
 try{
 for(const [device,width,height] of [['desktop',1280,720],['land',844,390],['phone',390,844]]){
  const p=await b.newPage({viewport:{width,height},offline:true,hasTouch:device!=='desktop',isMobile:device!=='desktop'})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForSelector('#load',{state:'hidden',timeout:8000})
  await p.evaluate(()=>{window.requestAnimationFrame=()=>{}})
  await p.waitForTimeout(100)
  const snap=async n=>{await p.evaluate(()=>render());await p.screenshot({path:'boss-'+device+'-'+n+'.png'})}
  const advance=n=>p.evaluate(n=>{for(let i=0;i<n&&mode==='play';i++)tick(step)},n)
  await snap('start')
  await p.click('#start');await snap('cast');await p.click('#anita')
  assert(await p.evaluate(()=>player1==='anita'&&art.idle===cast.anita.idle))
  assert.equal(await p.evaluate(()=>mode),'play')
  await advance(12);await snap('office')
  await p.click('#pause');await p.click('#home')
  assert.equal(await p.evaluate(()=>mode),'ready')
  await p.click('#practice');await p.click('#max')
  await advance(320)
  await snap('fight')
  await p.click('#pause');await snap('pause');await p.click('#again')
  await advance(110)
  await snap('asap')
  await advance(2800)
  assert.equal(await p.evaluate(()=>mode),'lost')
  await snap('lost');await p.click('#again')
  assert(await p.evaluate(()=>boss.practice&&boss.hits===0&&hero.hp===3))
  if(device==='desktop'){
   const move=async(n)=>{
    const v=await p.evaluate(()=>{
     for(let i=0;i<800&&mode==='play'&&boss.stage!=='throw';i++){
      keys.clear()
      if(boss.stage==='open'){
       const d=boss.x-hero.x
       if(Math.abs(d)>45)keys.add(d>0?'right':'left')
       if(Math.abs(d)<315&&hero.on)press('jump')
       keys.add('jump')
      }
      tick(step)
     }
     keys.clear()
     return [boss.stage,boss.hits,hero.hp,t]
    })
    console.log('shot',v);assert.equal(v[0],'throw');assert.equal(v[1],n)
   }
   await move(0);await advance(31);await snap('launch')
   await advance(57);await snap('hit')
   await advance(270);await snap('drop')
   await move(1);await advance(90);await move(2);await advance(90);await snap('down')
   await advance(300);await snap('win')
   assert(await p.evaluate(()=>mode==='won'&&boss.hits===3&&best===0))
   await p.click('#reset')
   assert(await p.evaluate(()=>!boss&&mode==='play'&&hero.x===318))
   console.log(await p.evaluate(()=>{
    muted=true;respawn(end);t=deadline-2;slices=47;checkpoint=flags.at(-1);hero.immune=0;tick(step)
    if(mode!=='clear')throw Error('kitchen exit missed')
    leaveLevel();if(!boss)throw Error('no boss after level 3')
    for(let i=0;i<2700&&mode==='play';i++)tick(step)
    if(mode!=='lost')throw Error('boss did not kill idle player')
    resume()
    if(!boss||boss.practice||hero.hp!==3||boss.hits!==0||slices!==47||t<deadline)throw Error('checkpoint lost')
    return 'Full level boss retry preserves clock and slices'
   }))
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
