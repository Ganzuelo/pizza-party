// Resting behaviour runs on the simulation clock so it freezes on pause.
const maxLines=[
 ['This is a simulation…'],
 ['Another day in paradise.'],
 ['If I work hard enough,','they’ll see it and give me','a promotion.']
]
const anitaLines=[
 ['I’m acting my wage.'],
 ['That sounds like a','leadership problem.'],
 ['I automated this','six months ago.'],
 ['My resignation letter','is in drafts.'],
 ['Weird. My landlord','doesn’t accept pizza.']
]
let asides=maxLines,nextAside=0
function restPose(wait=12){
 return {wait,blink:rand(2.4,4.6),age:0,lines:null,still:false}
}
function updateIdle(dt){
 const h=hero,r=h.rest
 if(!h.on||h.vx||h.immune||h.lock||keys.size||held.size){
  if(r.still)h.rest=restPose()
  return
 }
 r.still=true
 if(r.lines){
  r.age+=dt
  if(r.age>=.45&&r.age-dt<.45)$('#status').textContent=r.lines.join(' ')
  if(r.age>r.end+.32){h.rest=restPose(rand(17,22));h.rest.still=true}
  return
 }
 r.blink-=dt
 if(r.blink<-.135)r.blink=rand(2.7,5.2)
 if(boss)return
 r.wait-=dt
 if(r.wait<=0&&toastTime<=0){
  r.lines=asides[nextAside];nextAside=(nextAside+1)%asides.length
  r.end=r.lines.length===1?4.1:6.4
 }
}
function idleFrame(r){
 if(!r.lines)return !less&&r.blink<=0?art.blink:art.idle
 if(!less&&(r.age<.18||r.age>r.end+.17))return art.glance
 const speaking=r.age-.45
 // Vary the syllable lengths and hold the stare when the line finishes.
 if(!less&&speaking>0&&speaking<(r.lines.length===1?1.55:3.9)
    &&speaking%1.36<1.12&&sin(speaking*23+.7*sin(speaking*11))>-.1)return art.talk
 return art.stare
}
function drawAside(lines,shift){
 const head=hero.x-Math.round(camera)+hero.dir*26
 const faceY=hero.y+shift-150
 const side=head<W/2?1:-1
 const size=innerWidth<=850?44:38,leading=size+4
 c.save()
 c.font=size+'px Lilita, sans-serif'
 const w=Math.ceil(Math.max(...lines.map(line=>c.measureText(line).width)))+56
 const h=leading*lines.length+32
 const above=faceY-h-74>=131
 const offset=above?37:114
 const x=side===1?head+offset:head-offset-w
 const y=above?faceY-h-74:Math.max(131,faceY-h/2)
 const ink='#3c203e',paper='#fff9e9'
 c.lineJoin='round'
 box(x,y+7,w,h,27,'#361b3e50')
 box(x,y,w,h,27,paper,ink,6)
 const edge=side===1?x:x+w
 c.save()
 c.translate(edge,y);c.scale(side,1)
 c.beginPath()
 if(above){
  c.moveTo(39,h-1)
  c.quadraticCurveTo(35,h+23,13,h+42)
  c.quadraticCurveTo(59,h+34,80,h-1)
 }else{
  const base=clamp(faceY-y,36,h-36)
  c.moveTo(1,base-15);c.quadraticCurveTo(-10,base,-43,faceY-y+8)
  c.quadraticCurveTo(-19,base+19,1,base+16)
 }
 c.fillStyle=paper;c.fill();c.strokeStyle=ink;c.lineWidth=6;c.stroke()
 c.restore()
 lines.forEach((line,i)=>label(line,x+w/2,y+18+leading*(i+.5),size,ink))
 c.restore()
}
