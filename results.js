// Levels and the results screen. Each room is its own level with a finish line.
// Crossing it stops the clock, plays a short celebration and shows the results.
let level=0,entry,clear=null,wipe=null
const clearLines=['The open plan will cope without you.','Meeting adjourned. A follow-up is booked.','Someone still took your lunch.']
const ratings=[[.9,'Exceeds expectations','Same pay.'],[.6,'Meets expectations','No raise.'],[.3,'Shows potential','Allegedly.'],[0,'Needs improvement','HR has been cc’d.']]
const levelSlices=i=>loot.filter(o=>o.type==='pizza'&&roomAt(o.x)===i).length
const sliceIcon=()=>{
 const el=$('#sliceIcon'),g=el.getContext('2d'),h=112,w=h*art.pizza.width/art.pizza.height
 g.clearRect(0,0,120,120);g.drawImage(art.pizza,60-w/2,4,w,h)
}
function resultsReset(){level=0;clear=null;wipe=null;entry={t:0,slices:0,coffees:0,stomps:0,hp:3}}
function enterLevel(i){
 level=i;clear=null
 entry={t,slices,coffees,stomps,hp:hero.hp}
 passed=flags.filter(x=>x<rooms[i].start).length
 respawn(i?rooms[i].start+140:318)
 checkpoint=i?hero.x:0
 hero.immune=i?1:0;shake=0;fxReset()
 state('play')
}
function restartLevel(){
 // The boss has its own retry, so a restart from there begins a new run.
 if(boss||!level){start();return}
 const keep=entry,i=level
 audio();setup()
 t=keep.t;slices=keep.slices;coffees=keep.coffees;stomps=keep.stomps;hero.hp=keep.hp
 enterLevel(i)
}
function finishLevel(){
 const time=t-entry.t,key='level-'+(level+1)+'-time-2',old=storage.get(key)
 const got=slices-entry.slices,of=levelSlices(level),record=!old||time<old
 if(record)storage.set(key,time)
 clear={age:0,time,got,of,old,record,open:false,done:false,hops:0,count:0,tick:0}
 hero.vx=hero.boost=hero.immune=0;hero.dir=level<2?-1:1;toastTime=0
 state('clear')
 jingle([523,659,784,1047,1319],.09)
 if(level<2)burst(finishes[level],ground-150,34,['#ffcc29','#ff5674','#80ffdb','#fffdf2'],430)
 $('#status').textContent='Level '+(level+1)+' complete.'
}
function openResults(){
 const r=clear,next=level<2?rooms[level+1].name:'Executive Suite'
 const rating=ratings.find(([v])=>r.got/r.of>=v)
 r.open=true
 $('#clearTitle').textContent='Level '+(level+1)+' complete!'
 $('#clearLine').textContent=clearLines[level]
 $('#clearBest').textContent=r.record?(r.old?'New best! Was '+r.old.toFixed(1)+' s':'First time on record'):'Best '+r.old.toFixed(1)+' s'
 $('#clearRun').textContent=slices+' this run'
 $('#rating').innerHTML='<b>'+rating[1]+'</b> '+rating[2]
 $('#nextName').textContent='Up next: '+next
 $('#rating').classList.remove('on')
 sliceIcon();showCount(0);$('#results').hidden=false
}
function showCount(f){
 $('#clearTime').textContent=(clear.time*f).toFixed(1)+' s'
 $('#clearSlices').innerHTML=Math.round(clear.got*f)+' <small>/ '+clear.of+'</small>'
}
function settleResults(){
 clear.done=true;showCount(1);$('#rating').classList.add('on')
 note(196,.2,.2,0,'triangle',98)
 $('#status').textContent='Level '+(level+1)+' complete. Time '+clear.time.toFixed(1)+' seconds. '+clear.got+' of '+clear.of+' pizza slices.'
 $('#next').focus({preventScroll:true})
}
// The first press finishes the count. The next one moves on.
function clearPress(){
 if(!clear?.open||wipe||clear.age<1.3)return
 if(clear.done)nextLevel();else settleResults()
}
function nextLevel(){
 if(mode!=='clear'||wipe)return
 audio();$('#results').hidden=true
 if(less)leaveLevel()
 else wipe={age:0,closing:true,x:hero.x-camera,y:hero.y-110}
}
function leaveLevel(){
 if(level<2)enterLevel(level+1)
 else{clear=null;state('play');enterSuite(false)}
 if(!less)wipe={age:0,closing:false,x:hero.x-camera,y:hero.y-110}
}
function clearStep(dt){
 const h=hero,r=clear
 anim+=dt;r.age+=dt;shake=Math.max(0,shake-dt)
 if(wipe){wipe.age+=dt;if(wipe.age>=.38)leaveLevel();return}
 if(!h.on){
  h.vy+=3210*dt;h.y+=h.vy*dt
  if(h.y>=ground){h.y=ground;h.vy=0;h.on=true;h.support=null}
 }else if(!less&&r.hops<2&&level<2){r.hops++;h.vy=-820;h.on=false}
 updateParticles(dt);fxTick(dt)
 camera+=(clamp(h.x-480,rooms[level].start,rooms[level].stop-W)-camera)*(1-Math.exp(-dt*10))
 if(!r.open&&r.age>=(less?.3:.95))openResults()
 if(r.open&&!r.done){
  r.count+=dt
  const f=less?1:clamp((r.count-.2)/.95,0,1)
  showCount(1-(1-f)**2)
  if(f<1&&f>0&&(r.tick-=dt)<=0){r.tick=.075;note(587+f*590,.07,.07,0,'triangle')}
  if(f===1)settleResults()
 }
}
function wipeTick(dt){if(wipe&&(wipe.age+=dt)>=.42)wipe=null}
function drawWipe(){
 if(!wipe)return
 const f=clamp(wipe.age/(wipe.closing?.38:.42),0,1),r=1750*(wipe.closing?(1-f)**2:f*f)
 c.fillStyle='#231430';c.beginPath();c.rect(0,0,W,H);c.arc(wipe.x,wipe.y,r,0,Math.PI*2,true);c.fill()
}
function clearFrame(){
 const phase=clear.age%3.4
 return !less&&phase>2.4&&phase<2.55?cast[player1].shut:art.stare
}
function drawFinish(i){
 const x=finishes[i]
 if(x<camera-250||x>camera+W+250)return
 const cut=clear&&level===i,age=cut?clear.age:0
 shadow(x,ground,150)
 for(const side of [-1,1]){
  const px=x+side*78
  box(px-23,ground-20,46,23,8,'#553652','#361b3e',4)
  box(px-9,ground-330,18,315,6,grad(ground-330,315,'#a7709a','#5d3b5d'),'#361b3e',4)
 }
 // Finish tape. It snaps in the middle and the halves drop.
 for(const side of [-1,1]){
  c.save();c.translate(x+side*69,ground-128)
  if(cut)c.rotate(-side*Math.min(1.45,age*(less?99:5))*(1+(less?0:.12*sin(age*12)*Math.exp(-age*2))))
  for(let k=0;k<6;k++){
   const w=69/6,kx=side>0?-w*(k+1):w*k
   c.fillStyle=k%2?'#fff8e9':'#ff5b63';c.fillRect(kx,-9,w+.6,18)
  }
  c.restore()
 }
 box(x-103,ground-412,206,92,17,grad(ground-412,92,'#523457','#261631'),'#ffcb38',6)
 label('CLOCK OUT',x,ground-378,35,'#ffe471')
 label('LEVEL '+(i+1)+' EXIT',x,ground-345,21,'#c4ffbd')
 // Clock face on top, forever one minute from five.
 oval(x,ground-444,38,38,'#361b3e');oval(x,ground-444,31,31,'#fff8e9')
 c.strokeStyle='#5b3028';c.lineWidth=5;c.lineCap='round';c.beginPath()
 c.moveTo(x-4,ground-467);c.lineTo(x,ground-444);c.lineTo(x+9,ground-430);c.stroke()
}
