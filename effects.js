// Motion and atmosphere layer. Everything here is visual: it reads the
// simulation and never changes positions, collisions or timing.
let fx
const fxLines=[['Got a sec?','Per my last email…','Quick question!','Let’s take this offline.'],
 ['Just one more thing!','Tiny change!','While you’re in there…','Should be easy!']]
const fxPops=[['DELEGATED!','OUT OF OFFICE','RESTRUCTURED!','MEETING CANCELLED'],['DESCOPED!','WON’T FIX','BACKLOGGED!','PHASE TWO']]
function fxReset(){
 fx={squash:0,speed:0,lean:0,on:true,vy:0,sheets:[],pops:[],ghosts:[],paper:0}
}
function fxPrepare(){
 art.mote=layer(32,32,g=>{
  const f=g.createRadialGradient(16,16,0,16,16,16)
  f.addColorStop(0,'#fffbe0');f.addColorStop(.35,'#fff3b8aa');f.addColorStop(1,'#fff3b800')
  g.fillStyle=f;g.fillRect(0,0,32,32)
 })
 art.beam=layer(700,694,g=>{
  const f=g.createLinearGradient(200,0,430,110)
  f.addColorStop(0,'#fff0b000');f.addColorStop(.5,'#fff0b066');f.addColorStop(1,'#fff0b000')
  g.fillStyle=f;g.beginPath();g.moveTo(330,0);g.lineTo(560,0);g.lineTo(330,694);g.lineTo(0,694);g.fill()
  g.globalCompositeOperation='destination-in'
  const fade=g.createLinearGradient(0,0,0,694);fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000')
  g.fillStyle=fade;g.fillRect(0,0,700,694)
 })
}
function fxSheet(x,y,kind,color,power=1){
 fx.sheets.push({x,y,kind,color,vx:rand(-260,260)*power,vy:rand(-520,-190)*power,
  turn:rand(0,6),spin:rand(-3,3),flip:rand(0,6),life:rand(1.2,2.1),size:rand(.8,1.15)})
}
function fxPapers(x,y,n,power){
 if(less)return
 for(let i=0;i<n;i++)fxSheet(x+rand(-40,40),y-10,'page','#fffdf4',power)
}
function fxStomp(e){
 fx.pops.push({x:e.x,y:e.y-e.h*.9,age:0,kind:e.kind,text:fxPops[e.kind][(stomps-1)%4]})
 fx.speed-=5
 if(less)return
 for(let i=0;i<14;i++)fxSheet(e.x+rand(-60,60),e.y-e.h*rand(.3,.8),
  e.kind?'note':i<10?'feather':'page',e.kind?['#ff4fa0','#ff4fa0','#ffd94d','#ff9a3d'][i%4]:i<10?['#8d88a8','#6b6788','#a59fc0'][i%3]:'#fffdf4',1.15)
}
function fxTick(dt){
 const h=hero
 // Damped spring: stretch on take-off, squash on landing.
 if(h.on&&!fx.on&&fx.vy>500){
  fx.speed-=fx.vy/430
  if(h.y===ground&&!boss)fxPapers(h.x,h.y,fx.vy>1300?5:2,.8)
 }
 if(!h.on&&h.vy<-900&&fx.vy>=0)fx.speed+=3.4
 fx.on=h.on;fx.vy=h.vy
 fx.speed+=(-430*fx.squash-23*fx.speed)*dt;fx.squash=clamp(fx.squash+fx.speed*dt,-.2,.16)
 const lean=h.on?h.vx/620*.07:h.dir*clamp(h.vy/1500,-1,1)*.09
 fx.lean+=(lean-fx.lean)*(1-Math.exp(-dt*13))
 if(h.on&&h.y===ground&&abs(h.vx)>500&&!boss&&(fx.paper-=dt)<=0){fx.paper=rand(.3,.65);fxPapers(h.x-h.dir*60,h.y,1,.6)}
 for(const q of fx.sheets){
  q.life-=dt;q.flip+=dt*7;q.turn+=q.spin*dt
  q.vx*=1-1.7*dt;q.vy+=(150-q.vy)*2.6*dt
  q.x+=(q.vx+60*sin(q.flip*.7))*dt;q.y+=q.vy*dt
 }
 fx.sheets=fx.sheets.filter(q=>q.life>0)
 for(const p of fx.pops)p.age+=dt
 fx.pops=fx.pops.filter(p=>p.age<1.1)
 fx.ghosts=fx.ghosts.filter(g=>anim-g.at<.24)
 for(const [i,e] of foes.entries()){
  if(e.dead)continue
  e.face=(e.face??-e.dir)+(-e.dir-(e.face??-e.dir))*(1-Math.exp(-dt*22))
  e.talk=Math.max(-5,(e.talk??-5)-dt)
  if(e.talk<=-5&&abs(h.x-e.x)<430&&abs(h.y-e.y)<330){e.talk=1.7;e.says=fxLines[e.kind][i%4]}
 }
}
function fxSprite(img,x,y,h,dir,sx,sy,rot){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(sx,sy);sprite(img,0,0,h,dir);c.restore()
}
function fxFoe(e){
 const img=e.kind?art.scope:art.manager
 if(less){shadow(e.x,e.y,e.h*.52);sprite(img,e.x,e.y,e.h,-e.dir)}
 else{
  const s=sin(e.phase),air=abs(s),hop=air*(e.kind?24:9)
  // Weight goes into the feet between steps, then the body springs up.
  const sy=e.kind?.9+.16*air:.965+.055*air
  shadow(e.x,e.y,e.h*(.55-.09*air))
  fxSprite(img,e.x,e.y-hop,e.h,e.face??-e.dir,1/sy,sy,s*(e.kind?.05:.085))
 }
 if(e.talk>0&&e.y-e.h>205){
  const pop=clamp(Math.min((1.7-e.talk)/.12,e.talk/.12),0,1)
  c.save();c.translate(e.x,e.y-e.h-26);c.scale(pop,pop)
  c.font='28px Lilita';const w=c.measureText(e.says).width+40
  box(-w/2,-52,w,52,20,'#fff9e9','#3c203e',4)
  c.beginPath();c.moveTo(-9,-3);c.lineTo(2,15);c.lineTo(15,-3);c.fillStyle='#fff9e9';c.fill()
  c.beginPath();c.moveTo(-9,0);c.lineTo(2,16);c.lineTo(15,0);c.strokeStyle='#3c203e';c.lineWidth=4;c.stroke()
  label(e.says,0,-24,28,'#3c203e');c.restore()
 }
}
function fxHero(img,x,y,h,dir){
 if(less){sprite(img,x,y,h,dir);return}
 if(hero.boost){
  for(const g of fx.ghosts){
   const a=c.globalAlpha;c.globalAlpha=a*.34*(1-(anim-g.at)/.24);sprite(g.img,g.x,g.y,g.h,g.dir);c.globalAlpha=a
  }
  const last=fx.ghosts.at(-1)
  if(!last||anim-last.at>.045)fx.ghosts.push({img,x,y,h,dir,at:anim})
 }
 const rest=hero.on&&abs(hero.vx)<35?.009*sin(anim*2.7):0
 const sy=1+fx.squash+rest
 fxSprite(img,x,y,h,dir,1/sy,sy,fx.lean)
}
function fxAir(){
 if(boss||camera>=rooms[0].stop)return
 const edge=rooms[0].stop-camera
 c.save();c.beginPath();c.rect(0,0,Math.min(W,edge),694);c.clip()
 c.globalCompositeOperation='screen'
 for(let i=0;i<5;i++){
  c.globalAlpha=less?.5:.5+.3*sin(anim*.55+i*1.9)
  // Wrap the beams so they reach the end of a long room.
  c.drawImage(art.beam,((i*620+580-camera*.207)%3100+3100)%3100-700,0)
 }
 c.globalCompositeOperation='source-over'
 for(let i=0;i<46;i++){
  const drift=less?0:anim*(9+i%5*4)
  const x=((i*197.3+drift-camera*(.25+i%4*.07))%1720+1720)%1720-60
  const y=((i*89.7-drift*.6)%640+640)%640+20+(less?0:14*sin(anim*.8+i))
  const r=5+i%4*3
  c.globalAlpha=.35+.45*sin(i*2.1+(less?0:anim*1.3))**2
  c.drawImage(art.mote,x-r,y-r,2*r,2*r)
 }
 c.restore()
}
function fxWorld(){
 for(const q of fx.sheets){
  c.save();c.globalAlpha=clamp(q.life*2.5,0,1)
  c.translate(q.x,q.y);c.rotate(q.turn);c.scale(q.size,q.size*(.3+.7*abs(Math.cos(q.flip))))
  if(q.kind==='feather'){
   c.beginPath();c.moveTo(-20,0);c.quadraticCurveTo(-4,-13,20,-2);c.quadraticCurveTo(0,11,-20,0)
   c.fillStyle=q.color;c.fill();c.strokeStyle='#4a4666';c.lineWidth=2;c.beginPath();c.moveTo(-26,1);c.lineTo(14,-1);c.stroke()
  }else if(q.kind==='note')box(-14,-14,28,28,2,q.color,'#a3215f66',1.5)
  else{
   box(-17,-22,34,44,2,q.color,'#8a7a9a',1.5)
   for(let i=0;i<4;i++)box(-11,-14+i*8,i===3?12:22,3,1,'#b9aec6')
  }
  c.restore()
 }
 for(const p of fx.pops){
  const s=p.age<.09?.5+p.age/.09*.75:1+.25*Math.max(0,1-(p.age-.09)/.1)
  if(p.age<.2&&!less){
   c.save();c.translate(p.x,p.y+45);c.globalAlpha=1-p.age/.2;c.strokeStyle='#fffbe2';c.lineWidth=9;c.lineCap='round'
   for(let i=0;i<10;i++){const a=i*Math.PI/5,r=70+p.age*520;c.beginPath();c.moveTo(r*Math.cos(a),r*.6*sin(a));c.lineTo((r+38)*Math.cos(a),(r+38)*.6*sin(a));c.stroke()}
   c.restore()
  }
  c.save();c.globalAlpha=clamp((1.1-p.age)*4,0,1)
  c.translate(p.x,Math.max(175,p.y+30-(less?0:p.age*62)));c.scale(s,s);c.rotate(-.05)
  label(p.text,0,0,46,p.kind?'#ff9ccb':'#ffe15a','center',11);c.restore()
 }
}
