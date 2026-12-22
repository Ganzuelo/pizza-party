// Clicks through hero select, a level exit, the results screen and a level restart in real time.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../Pizza-Party.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForSelector('#load',{state:'hidden'})
  await p.evaluate(()=>{muted=true})
  await p.click('#start');assert.equal(await p.evaluate(()=>mode),'select');await p.screenshot({path:'flow-select.png'})
  await p.click('#anita');assert(await p.evaluate(()=>mode==='play'&&player1==='anita'&&level===0))
  for(const i of [0,1,2]){
   assert(await p.evaluate(i=>level===i&&flags.some(x=>roomAt(x)===i)&&levelSlices(i)>0,i))
   await p.evaluate(i=>{foes=[];chairs=[];respawn(finishes[i]-110);slices+=20;render()},i)
   await p.waitForTimeout(150);await p.screenshot({path:'flow-exit'+(i+1)+'.png'})
   await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>mode==='clear');await p.keyboard.up('ArrowRight')
   await p.waitForFunction(()=>clear.done);await p.waitForTimeout(300);await p.screenshot({path:'flow-results'+(i+1)+'.png'})
   if(i===1){ // Replaying a level restores what the player carried into it.
    const entrySlices=await p.evaluate(()=>entry.slices)
    await p.click('#replay');assert(await p.evaluate(n=>mode==='play'&&level===1&&slices===n,entrySlices))
    await p.evaluate(()=>{foes=[];chairs=[];respawn(finishes[1]-100)})
    await p.keyboard.down('ArrowRight');await p.waitForFunction(()=>mode==='clear');await p.keyboard.up('ArrowRight')
    await p.waitForFunction(()=>clear.done)
   }
   await p.click('#next')
   await p.waitForFunction(i=>mode==='play'&&(i<2?level===i+1:!!boss),i)
  }
  await p.waitForTimeout(600);await p.screenshot({path:'flow-boss.png'})
  assert.deepEqual(errors,[]);console.log('Flow test passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
