const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../Pizza-Party.html')).href
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [device,width,height] of [['desktop',1280,720],['phone',390,844],['land',844,390]]){
  const p=await browser.newPage({viewport:{width,height},offline:true,hasTouch:device!=='desktop',isMobile:device!=='desktop'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForSelector('#load',{state:'hidden',timeout:8000})
  await p.evaluate(()=>{window.requestAnimationFrame=()=>{};muted=true})
  await p.waitForTimeout(100)
  await p.click('#start');await p.click('#max')
  const snap=async n=>{await p.evaluate(()=>render());await p.screenshot({path:'idle-'+device+'-'+n+'.png'})}
  const advance=seconds=>p.evaluate(seconds=>{for(let i=0;i<Math.round(seconds/step)&&mode==='play';i++)tick(step);render()},seconds)
  await p.evaluate(()=>{nextAside=2;hero.rest.blink=3})
  await advance(3.05);assert(await p.evaluate(()=>idleFrame(hero.rest)===art.blink))
  if(device==='desktop')await snap('blink')
  await advance(8.8);assert(await p.evaluate(()=>!hero.rest.lines))
  await advance(.23);assert(await p.evaluate(()=>idleFrame(hero.rest)===art.glance))
  await advance(.25);assert(await p.evaluate(()=>idleFrame(hero.rest)===art.stare))
  await advance(.2);assert(await p.evaluate(()=>idleFrame(hero.rest)===art.talk))
  await snap('promotion')
  await p.click('#pause');await advance(3);assert(await p.evaluate(()=>hero.rest.age<.55))
  await p.click('#again')
  if(device==='desktop'){
   await advance(7);assert(await p.evaluate(()=>!hero.rest.lines))
   await advance(21.8);assert(await p.evaluate(()=>hero.rest.lines===asides[0]))
   await snap('simulation')
   await p.keyboard.down('ArrowLeft');await advance(.04);await p.keyboard.up('ArrowLeft')
   assert(await p.evaluate(()=>!hero.rest.lines&&hero.dir===-1))
   await advance(12.8);assert(await p.evaluate(()=>hero.rest.lines===asides[1]))
   await snap('paradise')
   await p.keyboard.down('Space');await advance(.1);await p.keyboard.up('Space')
  }else{
   await p.locator('[data-key=jump]').tap();await advance(.1)
  }
  assert(await p.evaluate(()=>!hero.rest.lines&&!hero.on&&!$('#phoneToast').textContent))
  await p.evaluate(()=>{practiceBoss();hero.rest.wait=0})
  await advance(1);assert(await p.evaluate(()=>!hero.rest.lines))
  assert.deepEqual(errors,[])
  console.log('Idle test passed:',device)
  await p.close()
 }
 }finally{await browser.close()}
})()
