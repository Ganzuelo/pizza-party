// The three office levels form a row of sections. Coordinates inside a section are measured
// from its left edge, so a section can be moved, resized or added on its own.
// Physics limits: a full jump rises 379 px and covers about 600 px on the flat.
let buttons=[], flagLines=[], finishes=[]
function buildLevel(){
 platforms=[];gaps=[];chairs=[];pots=[];foes=[];loot=[];flags=[];buttons=[];flagLines=[]
 let at=0,room=0
 const section=(length,place)=>{place();at+=length}
 const enterRoom=i=>{rooms[i-1].stop=rooms[i].start=at;room=i}
 // Landable surfaces. A moving platform carries its rider and pickups together.
 // travel: sideways reach. lift: vertical reach. fragile: drops after 0.6 s.
 // gate: solid only while that sign-off button is running.
 function plat(x,y,w,{travel=0,lift=0,rate=2.75,phase=0,fragile=false,gate=null}={}){
  x+=at
  const p={x,y,w,travel,base:x,rest:y,id:platforms.length,dx:0,dy:0,room,lift,rate,phase,fragile,gate,trigger:null,falling:false}
  platforms.push(p);return p
 }
 // retry is where a fall puts the player. By default it is a short run-up away.
 const gap=(l,r,retry)=>gaps.push([at+l,at+r,retry===undefined?undefined:at+retry])
 const chair=(x,range,speed)=>chairs.push({x:at+x,home:at+x,range,speed,dir:-1,hit:null})
 const pot=(x,phase)=>pots.push({x:at+x,phase,heat:0,warning:false})
 // Important lines replace a message that is already showing.
 const flag=(x,line,important=false)=>{flags.push(at+x);flagLines.push([line,important])}
 const button=(x,p,time)=>{const b={x:at+x,p,time,until:-1};buttons.push(b);return b}
 function enemy(x,range,kind=0,p=null,speed=102){
  x+=at
  foes.push({x,y:p?p.y:ground,range,kind,p,origin:x,dir:-1,h:kind?162:215,speed,dead:false,squashedAt:null,phase:x*.21})
 }
 const item=(x,y,type='pizza',p=null)=>loot.push({x:at+x,y,type,p,taken:false})
 function trail(x,y,spacing,offsets,p=null){
  offsets.forEach((dy,i)=>item(x+(i-(offsets.length-1)/2)*spacing,y+dy,'pizza',p))
 }
 const over=(p,rise,spacing,offsets)=>trail(p.x-at+p.w/2,p.y-rise,spacing,offsets,p)
 const coffee=p=>item(p.x-at+p.w*.42,p.y-100,'coffee',p)
 let p

 // ---- Open-Plan Plains ----
 section(2700,()=>{ // First jumps
  coffee(plat(460,387,355));plat(1040,446,357)
  over(plat(1660,493,331),81,105,[0,-51,-102])
  over(plat(2160,351,325),81,105,[-38,-68,-38])
  gap(2250,2500)
  enemy(893,192);enemy(1240,86,1,platforms[1]);enemy(1850,152,1)
  trail(891,262,111,[40,0,40]);trail(2375,535,105,[82,19,0,19,82])
  for(const x of [1450,1550,2630])item(x,631)
 })
 section(2350,()=>{ // Cost savings: three quick cuts with no binders to help
  gap(700,930);gap(1260,1490,1095);gap(1820,2050,1655)
  for(const x of [815,1375,1935])trail(x,470,105,[50,0,50])
  enemy(330,120,1)
 })
 section(1400,()=>{ // Over the managers
  flag(50,'Sprint started. Due yesterday.')
  coffee(plat(310,504,340));over(plat(820,360,376),74,105,[-74,0])
  gap(950,1200)
  enemy(400,202);enemy(660,106,1)
  trail(1075,548,114,[62,0,62]);item(1300,631)
 })
 section(3050,()=>{ // Jump puzzle: zigzag up the binders, then drop over the far side
  flag(200,'Filing climb. Zigzag to the top!',true)
  // Wide enough that an espresso jump from the second binder still falls short.
  gap(800,2600)
  over(plat(880,540,190),80,90,[0]);over(plat(1230,330,190),80,90,[0])
  over(plat(890,110,190),80,90,[0]);over(plat(1230,-110,190),80,90,[0])
  p=plat(1590,-60,380);enemy(1790,95,1,p);over(p,190,105,[30,0,30])
  over(plat(2060,190,200),80,90,[0])
  trail(2700,420,90,[0,100,200])
 })
 section(1300,()=>{ // Run for the door
  over(plat(480,350,285),76,104,[-100,-50,0])
  over(plat(130,487,350,{travel:62}),81,105,[0,-51,-102])
  over(plat(840,469,360),82,97,[0,0,0,0])
  gap(800,1070)
  enemy(340,202,1);enemy(640,100)
 })

 // ---- Meeting Room ----
 enterRoom(1)
 section(2400,()=>{ // Rolling chairs
  flag(80,'Jump on rolling chairs!',true)
  coffee(plat(220,439,332,{lift:57,phase:8}))
  enemy(830,70,1,plat(690,313,311))
  over(plat(1240,465,346,{lift:87,phase:10}),81,105,[-38,-68,-38])
  over(plat(1930,473,370,{travel:68,lift:73,phase:11}),74,105,[-74,0])
  chair(570,189,345);chair(1930,258,475)
  trail(360,628,95,[-68,0])
  trail(1000,577,108,[39,-10,-55,-10,39]);trail(1755,292,100,[0,-60])
  item(1370,631)
 })
 section(3100,()=>{ // Jump puzzle: laptops need sign-off and it soon expires
  flag(150,'Get sign-off! Stand on the button.',true)
  gap(900,2760,600)
  const first=button(520,plat(380,430,280),5)
  over(plat(980,560,200,{gate:first}),80,90,[0])
  over(plat(1240,390,200,{gate:first}),80,90,[0])
  const middle=plat(1560,440,330),second=button(1730,middle,5)
  over(plat(2010,320,200,{gate:second}),80,90,[0])
  over(plat(2370,470,200,{gate:second,travel:70}),80,90,[0])
  trail(2860,560,95,[-40,20,60])
 })
 section(2100,()=>{ // Daily stand-up: chain bounces without touching the table
  enemy(170,75,0,plat(60,348,325))
  over(plat(380,389,246),76,105,[0,-68])
  flag(430,'Daily stand-up. Keep bouncing!')
  enemy(870,28,0,null,47);enemy(1370,26,1,null,52);enemy(1870,27,0,null,49)
  trail(1120,262,100,[72,0,72]);trail(1620,262,100,[72,0,72])
  item(270,631);item(2060,631)
 })
 section(2500,()=>{ // Elevator pitch: two lifts in opposite phase
  flag(200,'Elevator pitch. Time the lifts!',true)
  gap(750,1620)
  over(plat(860,430,240,{lift:140,rate:1.8}),80,100,[0,0])
  over(plat(1270,430,240,{lift:140,rate:1.8,phase:Math.PI}),80,100,[0,0])
  chair(2080,230,400);enemy(420,120)
  trail(2080,330,105,[40,0,40])
 })
 section(1480,()=>{ // Laptop ride
  flag(140,'Ride the laptops!')
  over(plat(110,311,320),82,103,[0,-38,0])
  over(plat(480,470,362,{travel:75,lift:83,phase:16}),74,105,[-74,0])
  coffee(plat(950,401,300))
  chair(620,340,540);enemy(1100,95,1)
  trail(250,612,114,[-24,-58,-24]);item(1020,631)
 })

 // ---- Office Kitchen ----
 enterRoom(2)
 section(2070,()=>{ // Hot pots
  flag(70,'Jump the pots. Watch for steam!',true)
  over(plat(195,471,315,{fragile:true}),81,105,[-38,-68,-38])
  enemy(1040,82,0,plat(900,334,318))
  coffee(plat(1410,416,349,{fragile:true}))
  pot(680,0);pot(1885,.83);enemy(1250,190,1)
  trail(678,296,101,[70,0]);trail(1956,278,105,[0,62])
 })
 section(2350,()=>{ // Steam alley: hop the row or take the boxes above it
  flag(150,'Steam alley. Pick your moment!',true)
  pot(650,0);pot(1150,1.1);pot(1650,2.2)
  over(plat(770,390,260,{fragile:true}),76,100,[0,0])
  over(plat(1270,340,260,{fragile:true}),76,100,[0,0])
  item(900,631);item(1400,631)
  enemy(2020,130)
 })
 section(1410,()=>{ // Loose boxes
  flag(50,'Pizza boxes give way!')
  plat(160,483,355,{travel:80,fragile:true})
  over(plat(710,364,310),81,105,[0,-51,-102])
  pot(1065,1.66);enemy(460,185,1)
  trail(1188,326,104,[-76,0,103,176,244]);item(280,631)
 })
 section(3500,()=>{ // Jump puzzle: every box collapses, so keep moving
  flag(250,'Don’t stop. The boxes won’t hold!',true)
  gap(750,1850);gap(2350,3260,1960)
  for(const [x,y,w] of [[840,540,210],[1160,390,200],[1500,530,200],[2430,520,190],[2700,330,180],[2990,480,180]])
   over(plat(x,y,w,{fragile:true}),80,90,[0])
  pot(2150,.6)
 })
 section(2290,()=>{ // Last call before the lift
  over(plat(20,485,340,{fragile:true}),74,105,[-74,0])
  flag(130,'Velocity up. Pay unchanged.')
  coffee(plat(570,397,361,{travel:48,fragile:true}))
  enemy(1325,80,1,plat(1160,468,354))
  over(plat(1640,334,329,{fragile:true}),81,105,[-38,-68,-38])
  pot(900,2.49);enemy(230,131);enemy(1780,221)
  flag(1420,'The CEO wants a sprint review.',true)
  trail(1005,315,104,[-98,0,90]);item(1170,631)
  trail(2000,596,95,[-73,0,35,35])
 })
 end=at;rooms[2].stop=end+350
 // Each room is a level. Its exit stands just inside the far wall.
 finishes=[rooms[0].stop-100,rooms[1].stop-100,end-35]
 total=loot.filter(o=>o.type==='pizza').length
}
const signedOff=p=>!p.gate||p.gate.until>t
function updateButtons(){
 for(const b of buttons){
  const live=b.until>t,near=abs(hero.x-b.x)<835
  // The countdown waits until the player steps off.
  if(hero.on&&hero.support===b.p&&abs(hero.x-b.x)<72){
   if(!live){jingle([523,659,880],.06);tell('Signed off. Go!',1.2)}
   b.until=t+b.time
  }else if(live&&near&&Math.ceil(b.until-t)!==Math.ceil(b.until-t+step))note(b.until-t<2?988:740,.07,.1)
 }
}
function drawButton(b){
 const y=b.p?b.p.y:ground,live=b.until>t,pressed=b.until-t>b.time-.05,sign=y-(pressed?290:112)
 box(b.x-66,y-15,132,17,7,'#3d2749','#fff2cc',3)
 const h=pressed?9:27
 box(b.x-46,y-13-h,92,h+3,8,live?grad(y-40,30,'#a4ffc9','#1b9d6b'):grad(y-40,30,'#ff9a86','#d3203f'),'#3d2749',4)
 box(b.x-78,sign,156,48,12,'#281732',live?'#66ff9d':'#ffc642',4)
 label(live?(b.until-t).toFixed(1):'SIGN HERE',b.x,sign+25,live?34:27,live?'#66ff9d':'#ffc642')
}
function drawGhost(p){
 c.save();c.globalAlpha=.3;c.drawImage(art.laptop,p.x,p.y-5,p.w,p.w*.25);c.restore()
 c.save();c.setLineDash([14,10]);c.strokeStyle='#fff2cc';c.lineWidth=4
 c.beginPath();c.roundRect(p.x,p.y-3,p.w,p.w*.23,9);c.stroke();c.restore()
 label('PENDING',p.x+p.w/2,p.y+p.w*.115,27,'#fff9eb','center',6)
}
