const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../outputs/Pizza-Party.html')).href)
 await p.waitForSelector('#load',{state:'hidden'})
 await p.evaluate(()=>{window.requestAnimationFrame=()=>{}})
 await p.waitForTimeout(120)
 const snap=name=>p.screenshot({path:'sample-'+name+'.png'})
 await snap('title')
 const data=await p.evaluate(()=>{
  muted=true
  const tests=[]
  for(const count of [0,25])for(const pos of [-50,-20,10,40,70,100,130].map(d=>flags[4]+d)){
   start();respawn(pos);hero.immune=0;slices=count
   keys.add('right');press('jump');keys.add('jump')
   let path=[],n=0
   for(let i=0;i<360;i++){tick(step);if(hero.on||stomps!==n){path.push([Math.round(hero.x),Math.round(hero.y),stomps]);n=stomps;if(hero.on)break}}
   tests.push([count,pos,stomps,JSON.stringify(path)])
  }
  return tests
 })
 console.log(data)
 await p.evaluate(()=>{start();respawn(flags[4]-20);hero.immune=0;passed=5;toastTime=0;keys.add('right');press('jump');keys.add('jump')})
 for(const n of [1,2,3]){
 const report=await p.evaluate(n=>{
  for(let i=0;i<155&&stomps<n;i++)tick(step)
  for(let i=0;i<18;i++)tick(step)
  render()
  return [hero.hp,stomps,hero.x]
 },n)
 console.log(report)
 assert.equal(report[1],n);assert.equal(report[0],3)
 await snap('chain'+n)
 }
 console.log(await p.evaluate(()=>{
  const tests=[]
  function check(ok,what){if(!ok)throw Error(what);tests.push(what)}
  for(const ix of [0,1]){
   start();let e=foes[ix]
   hero.x=e.x;hero.y=e.y-e.h*.83-2;hero.on=false;hero.vy=555;hero.boost=2
   tick(step);check(e.squashedAt===t&&stomps===1&&hero.vy<0&&hero.hp===3,'boosted stomp '+ix)
   let a=e.squashedAt;for(let i=0;i<180;i++)tick(step)
   check(e.squashedAt===a&&e.dead&&stomps===1&&hero.hp===3,'single kill '+ix)
  }
  start();hero.x=foes[0].x;hero.boost=2;tick(step)
  check(foes[0].dead&&foes[0].squashedAt===null&&stomps===0,'lateral charge')
  start();const first=loot.find(o=>o.type==='pizza')
  hero.x=first.x;hero.y=first.y+35;tick(step);tick(step)
  check(slices===1&&first.taken,'pizza counter')
  start();slices=7;hero.hp=2;hero.x=first.x;hero.y=first.y+35;tick(step)
  check(slices===8&&hero.hp===3,'full pizza heals')
  start();hero.x=2360;hero.y=716;hero.vy=810;hero.on=false
  for(let i=0;i<60;i++)tick(step)
  check(hero.hp===2&&hero.x===2015&&hero.on,'retry at gap')
  return tests
 }))
 }finally{await b.close()}
})()
