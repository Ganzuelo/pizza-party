// Proves the route can be finished unhurt and that the jump puzzles cannot be skipped.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path')
const url=require('url').pathToFileURL(path.resolve(process.argv[2]||'../Pizza-Party.html')).href
async function page(name,job){
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1280,height:720},offline:true}),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForSelector('#load',{state:'hidden'})
  await p.evaluate(()=>{window.requestAnimationFrame=()=>{};muted=true});await p.waitForTimeout(100)
  await p.addScriptTag({path:path.join(__dirname,'solver.js')})
  const r=await p.evaluate(job);console.log(name,JSON.stringify(r));assert.deepEqual(errors,[]);return r
 }finally{await b.close()}
}
;(async()=>{
 const [route,climb,pending,naive]=await Promise.all([
  page('Route',()=>solveLevel().report),
  page('Climb without its upper binders',()=>solveLevel({from:0,to:2,timeless:true,limit:2500,change(){
   const pit=gaps.find(g=>g[1]-g[0]>1700);platforms=platforms.filter(p=>!(p.x>pit[0]&&p.x<pit[1]&&p.y<200))
  }}).report),
  page('Laptops without sign-off',()=>solveLevel({from:4,to:5,timeless:true,limit:2500,change(){for(const b of buttons)b.p={}}}).report),
  page('Holding right and jumping',()=>{
   start();keys.add('right')
   for(let i=0;i<120*60&&mode==='play'&&!boss;i++){if(hero.on){press('jump');keys.add('jump')}tick(step)}
   return {mode,x:Math.round(hero.x),passed}
  })
 ])
 assert(route.every(r=>!r.failed)&&route.length===16)
 assert(climb.at(-1).failed&&climb.at(-1).tried<2500,'climb can be skipped')
 assert(pending.at(-1).failed&&pending.at(-1).tried<2500,'sign-off can be skipped')
 assert.equal(naive.mode,'lost')
 console.log('Level test passed')
})().catch(e=>{console.error(e);process.exit(1)})
