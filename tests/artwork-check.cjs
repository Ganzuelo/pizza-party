const {chromium}=require('playwright'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(pathToFileURL(require('path').resolve(process.argv[2]||'rooms.html')).href)
 await p.waitForSelector('#load',{state:'hidden'})
 await p.evaluate(()=>{window.requestAnimationFrame=()=>{}})
 await p.waitForTimeout(120)
 const snap=name=>p.screenshot({path:'room-'+name+'.png'})
 await snap('title')
 for(const [x,tm,n] of [[4935,7.9,'door'],[5520,8.7,'chairs'],[6900,10.5,'meeting'],[8900,13,'chain'],[10960,15,'door2'],[11600,16.0,'kitchen'],[12820,18.65,'pot'],[14100,20.7,'oven'],[16100,24,'finish']]){
 await p.evaluate(([pos,tm])=>{
   muted=true;start();t=tm;anim=tm;passed=flags.filter(x=>x<pos+1).length
   checkpoint=flags[passed-1];respawn(pos);hero.immune=0;hero.vx=620;hero.stride=.59;toastTime=0
   moveRoomProps(0);slices=passed*5
   render()
 },[x,tm])
 await snap(n)
 }
 const checks=await p.evaluate(()=>{
  const checks=[]
  function check(ok,msg){if(!ok)throw Error(msg);checks.push(msg)}
  function setupAt(x,y=ground){start();hero.x=x;hero.y=y;hero.on=y===ground;hero.vy=0}
  function run(seconds){for(let i=0;i<Math.round(seconds*120);i++)tick(step)}
  setupAt(5900);tick(step);check(hero.hp===2,'chair side hit')
  setupAt(5900,530);hero.vy=910;tick(step);check(hero.hp===3&&hero.vy<0&&chairs[0].hit!==null,'chair bounce')
  setupAt(5900);hero.boost=1;tick(step);check(hero.hp===3&&chairs[0].hit!==null,'espresso clears chair')
  setupAt(5800,432);hero.vy=970;run(.3);check(hero.support===platforms[8]&&hero.y===hero.support.y,'riding lift')
  run(.95);check(hero.support===platforms[8]&&hero.y===hero.support.y,'lift reversal')
  setupAt(12060);tick(step);check(hero.hp===2,'pot contact')
  setupAt(12060,510);t=1.8;tick(step);check(pots[0].warning&&hero.hp===3,'warning without steam')
  t=2.6;tick(step);check(hero.hp===2&&pots[0].heat===1,'steam burn')
  setupAt(12060,364);t=2.6;tick(step);check(hero.hp===3,'steam clearance')
  setupAt(11700,470);hero.vy=260;run(.46);check(hero.on&&hero.support===platforms[18],'box holds')
  run(.26);check(!hero.on&&hero.y>471&&platforms[18].falling,'box collapses')
  run(1.6);check(platforms[18].trigger===null&&hero.y===ground,'box returns')
  check(total===96,'96 slices')
  return checks
 })
 console.log(checks)
 }finally{await b.close()}
})()

