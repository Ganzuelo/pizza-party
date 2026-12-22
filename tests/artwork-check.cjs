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
 for(const [x,tm,n] of [[3300,5,'cuts'],[7100,9,'climb'],[10335,14,'door'],[10920,15,'chairs'],[13500,20,'signoff'],[17400,25,'chain'],[19100,29,'lifts'],[21960,34,'door2'],[22600,35,'kitchen'],[24900,40,'steam'],[29450,48,'boxes'],[33300,55,'finish']]){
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
  function setupAt(x,y=ground){start();level=roomAt(x);hero.x=x;hero.y=y;hero.on=y===ground;hero.vy=0}
  function run(seconds){for(let i=0;i<Math.round(seconds*120);i++)tick(step)}
  const lift=()=>platforms.find(p=>p.lift),loose=()=>platforms.find(p=>p.fragile),seat=()=>chairs[0].home-70,stove=()=>pots[0].x
  start()
  setupAt(seat());tick(step);check(hero.hp===2,'chair side hit')
  setupAt(seat(),530);hero.vy=910;tick(step);check(hero.hp===3&&hero.vy<0&&chairs[0].hit!==null,'chair bounce')
  setupAt(seat());hero.boost=1;tick(step);check(hero.hp===3&&chairs[0].hit!==null,'espresso clears chair')
  setupAt(lift().x+180,432);hero.vy=970;run(.3);check(hero.support===lift()&&hero.y===hero.support.y,'riding lift')
  run(.95);check(hero.support===lift()&&hero.y===hero.support.y,'lift reversal')
  setupAt(stove());tick(step);check(hero.hp===2,'pot contact')
  setupAt(stove(),510);t=1.8;tick(step);check(pots[0].warning&&hero.hp===3,'warning without steam')
  t=2.6;tick(step);check(hero.hp===2&&pots[0].heat===1,'steam burn')
  setupAt(stove(),364);t=2.6;tick(step);check(hero.hp===3,'steam clearance')
  setupAt(loose().x+125,470);hero.vy=260;run(.46);check(hero.on&&hero.support===loose(),'box holds')
  run(.26);check(!hero.on&&hero.y>471&&loose().falling,'box collapses')
  run(1.6);check(loose().trigger===null&&hero.y===ground,'box returns')
  check(total===142,'142 slices')
  return checks
 })
 console.log(checks)
 }finally{await b.close()}
})()

