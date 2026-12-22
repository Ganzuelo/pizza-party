const $=s=>document.querySelector(s), game=$('main'), screenEl=$('canvas'), c=screenEl.getContext('2d',{alpha:false})
const W=1600,H=900,ground=720,end=17150,step=1/120, art={}
const rooms=[
 {name:'Open-Plan Plains',start:0,stop:5400},
 {name:'Meeting Room',start:5400,stop:11380},
 {name:'Office Kitchen',start:11380,stop:end+350}
]
const roomAt=x=>x<rooms[1].start?0:x<rooms[2].start?1:2
let chairs,pots
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), abs=Math.abs, sin=Math.sin
const rand=(a,b)=>a+Math.random()*(b-a)
const storage={get(k){try{return +localStorage.getItem('meets-v1-'+k)||0}catch{return 0}},set(k,v){try{localStorage.setItem('meets-v1-'+k,v)}catch{}}}
let mode='ready', t=0, anim=0, camera=0, hero, platforms, gaps, foes, loot, flags, particles, slices, coffees, stomps, checkpoint, shake, toast, toastTime, best=storage.get('ceo-time'), total, safe, passed, ready=false
const keys=new Set(), held=new Map()
const down=k=>keys.has(k)||[...held.values()].includes(k)
let ac, master, muted=!!storage.get('muted'), beat=0, nextBeat=0
function audio(){
 if(muted||!window.AudioContext)return
 if(!ac){ac=new AudioContext();master=ac.createGain(); master.gain.value=.46;master.connect(ac.destination)}
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
function note(hz,dur=.14,vol=.13,delay=0,wave='sine',to=hz){
 if(!ac||muted)return
 const a=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain()
 o.type=wave;o.frequency.setValueAtTime(hz,a);o.frequency.exponentialRampToValueAtTime(to,a+dur)
 v.gain.setValueAtTime(.0001,a);v.gain.exponentialRampToValueAtTime(vol,a+.008);v.gain.exponentialRampToValueAtTime(.0001,a+dur)
 o.connect(v).connect(master);o.start(a);o.stop(a+dur+.01)
}
function jingle(hzs,d=.084){hzs.forEach((hz,i)=>note(hz,.36,.18,i*d,'triangle'))}
function music(){
 if(!ac||muted)return
 let now=ac.currentTime
 if(nextBeat<now)nextBeat=now+.01
 if(nextBeat>now+.08)return
 if(boss){bossBeat(nextBeat-now);return}
 const chords=[[130.81,329.63,392,493.88],[110,261.63,329.63,392],[146.83,293.66,349.23,440],[98,246.94,293.66,392]]
 const room=roomAt(hero.x)
 const [bass,...ch]=chords[[[0,1,2,3],[1,2,1,3],[2,3,0,1]][room][Math.floor(beat/8)%4]],b=beat%8,delay=nextBeat-now
 if(b===0||b===4)note(bass*(b?1.5:1),.39,.14,delay)
 if([0,3,6].includes(b))ch.forEach(n=>note(n,.29,.037,delay,'triangle'))
 if([2,5,7].includes(b))note(ch[(beat+Math.floor(beat/8))%3]*2,.18,.048,delay)
 if(b%2===0)note(140,.09,.08,delay,'sine',52)
 if(room===1&&b%4===2)note(970,.055,.037,delay,'triangle',530)
 if(room===2&&b%2)note(ch[(b+1)%3]*2,.15,.05,delay,'sine')
 beat++;nextBeat+=hero.boost>0?.185:[.245,.217,.199][room]
}
function muteButton(){
 $('#sound').title=muted?'Enable sound (M)':'Mute (M)'
 $('#sound').ariaLabel=muted?'Enable sound':'Mute'
 $('#waves').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M16 8Q20 12 16 16M19 4Q27 12 19 20')
}
function toggleSound(){
 muted=!muted;storage.set('muted',+muted);muteButton();audio()
 if(master)master.gain.value=muted?0:.46
 if(!muted)jingle([440,660])
}
function setup(){
 boss=null
 hero={x:318,y:ground,vx:0,vy:0,dir:1,hp:3,on:true,support:null,coyote:.11,buffer:0,immune:0,boost:0,lock:0,stride:0}
 hero.rest=restPose()
 t=camera=coffees=stomps=slices=shake=toastTime=checkpoint=passed=beat=0;safe=318
 particles=[];loot=[];foes=[]
 // Landable surfaces in world pixels. The far-left edge and top are independent
 // of the artwork so a moving platform carries its rider and pickups together.
 platforms=[
 [460,387,355],[1040,446,357],[1660,493,331],[2160,351,325],
 [3010,504,340],[3520,360,376],[4230,487,350,62],
 [4940,469,360],[5620,439,332],[6090,313,311],[6640,465,346],
 [7330,473,370,68],[7860,348,325],[8180,389,246],
 [4580,350,285],[10010,311,320],[10380,470,362,75],
 [11010,401,340],[11575,471,315],[12280,334,318],[12790,416,349],
 [13610,483,355,80],[14160,364,310],[14880,485,340],
 [15430,397,361,48],[16020,468,354],[16500,334,329]
 ].map(([x,y,w,travel=0],i)=>({x,y,w,travel,base:x,rest:y,id:i,dx:0,dy:0,
    room:roomAt(x),lift:({8:57,10:87,11:73,16:83})[i]||0,
    fragile:[18,20,21,23,24,26].includes(i),trigger:null,falling:false}))
 gaps=[[2250,2500],[3650,3900],[5050,5320]]
 chairs=[[5970,189,345],[7330,258,475],[10520,340,540]].map(([x,range,speed])=>
  ({x,home:x,range,speed,dir:-1,hit:null}))
 pots=[12060,13265,14515,15760].map((x,i)=>({x,phase:i*.83,heat:0,warning:false}))
 flags=[2750,5480,8230,10040,11450,13500,14990,16280]
 function enemy(x,range,kind=0,platform=-1,speed=102){
  const p=platforms[platform],y=p?p.y:ground
  foes.push({x,y,range,kind,p,origin:x,dir:-1,h:kind?162:215,speed,dead:false,squashedAt:null,phase:x*.21})
 }
 enemy(893,192);enemy(1240,86,1,1);enemy(1850,152,1);enemy(3100,202)
 enemy(3360,106,1);enemy(4440,202,1);enemy(4740,130)
 enemy(6230,70,1,9);enemy(7970,75,0,12)
 // A run of short patrols allows chained bounces without touching the desk.
 enemy(8670,28,0,-1,47);enemy(9170,26,1,-1,52);enemy(9670,27,0,-1,49)
 enemy(11165,110,1);enemy(12420,82,0,19);enemy(12630,190,1)
 enemy(13910,185,1);enemy(15090,131);enemy(16185,80,1,25);enemy(16640,221)
 function item(x,y,type='pizza',p=null){loot.push({x,y,type,p,taken:false})}
 function trail(x,y,spacing,offsets,p=null){
  offsets.forEach((dy,i)=>item(x+(i-(offsets.length-1)/2)*spacing,y+dy,'pizza',p))
 }
 platforms.forEach((p,i)=>{
  const mid=p.x+p.w/2
  if([0,4,8,17,20,24].includes(i))item(p.x+p.w*.42,p.y-100,'coffee',p)
  else if([2,6,22].includes(i))trail(mid,p.y-81,105,[0,-51,-102],p)
  else if([3,10,18,26].includes(i))trail(mid,p.y-81,105,[-38,-68,-38],p)
  else if([5,11,16,23].includes(i))trail(mid,p.y-74,105,[-74,0],p)
  else if(i===7)trail(mid,p.y-82,97,[0,0,0,0],p)
  else if(i===13)trail(mid,p.y-76,105,[0,-68],p)
  else if(i===14)trail(mid,p.y-76,104,[-100,-50,0],p)
  else if(i===15)trail(mid,p.y-82,103,[0,-38,0],p)
 })
 trail(891,262,111,[40,0,40])
 // Low jumps, high routes, and a pair of airborne trails over the patrols.
 trail(2375,535,105,[82,19,0,19,82])
 trail(3775,548,114,[62,0,62])
 trail(5416,628,95,[-68,0])
 trail(6400,577,108,[39,-10,-55,-10,39])
 trail(7155,292,100,[0,-60])
 trail(10150,612,114,[-24,-58,-24])
 trail(12058,296,101,[70,0])
 trail(13336,278,105,[0,62])
 trail(14638,326,104,[-76,0,103,176,244])
 trail(15865,315,104,[-98,0,90])
 trail(8920,262,100,[72,0,72]);trail(9420,262,100,[72,0,72])
 for(const x of [1450,1550,2630,4000,6770,8070,9860,10920,13730,16030])item(x,631)
 trail(16860,596,95,[-73,0,35,35])
 total=loot.filter(o=>o.type==='pizza').length
}
function tell(str,dur=1.85){toast=str;toastTime=dur;$('#status').textContent=str}
function clearInput(){keys.clear();held.clear();document.querySelectorAll('.down').forEach(b=>b.classList.remove('down'));hero.buffer=0}
function state(next){
 mode=next;game.dataset.mode=mode;clearInput()
 $('#intro').hidden=mode!=='ready';$('#pause').hidden=mode!=='play';$('#veil').hidden=['play','ready'].includes(mode)
 if($('#veil').hidden){document.activeElement?.blur();return}
 const won=mode==='won',pause=mode==='paused',lost=mode==='lost'
 $('#title').textContent=pause?'On a break':lost?'Burnout!':'Sprint complete!'
 $('#line').textContent=pause?'Take the lift and beat the CEO by 5 PM.':lost?'HR put your burnout in the backlog.':t<=60?'The CEO gets a bonus. You get one slice.':'Overtime approved. Payment in crusts.'
 const tip=[['Binders','Jump over desk gaps'],['Chairs','Bounce off the backrest'],['Pizza boxes','Jump before they drop']][roomAt(hero.x)]
 let stats=pause?[['Move','Arrows or A / D'],['Jump','Space, W or Up'],tip,['8 slices','Recover one heart'],['Espresso','Charge through enemies'],['Pause / Sound','P / M']]:
 [['Pizza slices',slices+' / '+total],['Enemies flattened',stomps],['Double espressos',coffees],['Time',t.toFixed(1)+' s'],...(won?[['Best time',best.toFixed(1)+' s'],['Pay rise',slices===total?'1.51%':'1.5%']]:[])]
 if(boss){
  if(pause){
   $('#title').textContent='Sprint review'
   $('#line').textContent='Jump between the green posts to fire a slice.'
   stats=[['CEO hits',boss.hits+' / 3'],['Red tickets','Jump over them'],['Red columns','Move out of the way'],['Resume','P or Escape']]
  }else{
   if(lost)$('#line').textContent='The deadline stays. The goalposts move.'
   if(boss.practice)stats=[['Practice time',t.toFixed(1)+' s'],['CEO hits',boss.hits+' / 3']]
   else stats.splice(2,1,['CEO hits',boss.hits+' / 3'])
  }
 }
 $('#details').innerHTML=stats.map(([a,b])=>'<div><span>'+a+'</span><span>'+b+'</span></div>').join('')
 $('#again').textContent=pause?'Resume':lost?'Retry from checkpoint':'Play again'
 if(lost&&boss)$('#again').textContent='Retry boss'
 else if(lost&&!checkpoint)$('#again').textContent='Try again'
 else if(won&&boss?.practice)$('#again').textContent='Practise again'
 $('#reset').textContent=boss?.practice?'Play full level':'Restart level'
 $('#reset').hidden=!boss?.practice&&(won||lost&&!checkpoint)
 $('#again').focus({preventScroll:true})
}
function start(){
 if(!ready)return
 audio();setup();state('play');jingle([392,523,659]);tell('Hold jump to reach the coffee!',2.4)
}
function resume(){
 audio()
 if(mode==='lost'&&boss){if(boss.practice)t=0;state('play');enterSuite(boss.practice)}
 else if(mode==='won'&&boss?.practice)practiceBoss()
 else if(mode==='lost'&&checkpoint){respawn(checkpoint);hero.hp=3;state('play');tell('Back from sick leave')}
 else if(mode==='paused')state('play')
 else start()
}
function pause(){if(mode==='play')state('paused');else if(mode==='paused')resume()}
function respawn(x){
 hero.rest=restPose()
 Object.assign(hero,{x,y:ground,vx:0,vy:0,on:true,support:null,lock:0,immune:2,boost:0,dir:1})
 safe=x;camera=clamp(x-480,0,end+350-W);particles=[]
}
const less=matchMedia('(prefers-reduced-motion: reduce)').matches
function burst(x,y,n,colors=['#ffe255','#ff9665','#fff'],speed=315){
 for(let i=0;i<(less?n/3:n);i++){
 const life=rand(.26,.68);particles.push({x,y,vx:rand(-speed,speed),vy:rand(-speed*1.7,40),life,max:life,r:rand(4,12),color:colors[i%colors.length]})}
}
function hurt(pit=false,reason='That could’ve been an email.'){
 const h=hero
 if(!pit&&h.immune>0)return
 h.rest=restPose()
 h.hp--;shake=less?0:.22;note(270,.32,.23,0,'triangle',65)
 if(h.hp<=0){state('lost');return}
 if(pit){respawn(safe);tell('Budget cut! Mind the gap.');return}
 burst(h.x,h.y-112,11,['#ff6561','#fff8df'])
 h.immune=1.9;h.lock=.17;h.vx=-h.dir*348;h.vy=-532;h.on=false;h.support=null
 tell(reason,1.25)
}
function gapAt(x,edge=0){return gaps.some(([a,b])=>x>a-edge&&x<b+edge)}
function flatten(e){
 e.dead=true;e.squashedAt=t;stomps++
 // The first compressed pose meets the player's shoes. Launch immediately.
 hero.y=e.y-e.h*.81
 hero.vy=down('jump')?-1300:-950
 hero.coyote=hero.buffer=0;hero.on=false;hero.support=null
 note(e.kind?390:285,.115,.24,0,'triangle',65)
 note(e.kind?540:410,.17,.17,.065,'sine',e.kind?940:750)
 burst(e.x,e.y-e.h*.33,7,e.kind?['#ff65ac','#ffd567']:['#dbd7ff','#ffb346'],206)
}
function moveRoomProps(dt){
 for(const p of platforms){
  const lastY=p.y,age=p.trigger===null?0:t-p.trigger
  const x=p.base+sin(t*2.25)*p.travel
  p.dx=x-p.x;p.x=x
  p.y=p.rest+p.lift*sin(2.75*t+p.id)
  p.falling=age>.6
  if(p.falling){
   p.y+=1600*(age-.6)**2
   if(hero.support===p){hero.support=null;hero.on=false}
   if(age>2.1){p.trigger=null;p.falling=false;p.y=p.rest}
  }
  p.dy=p.trigger===null&&!p.lift?0:p.y-lastY
 }
 for(const a of chairs){
  if(a.hit!==null)continue
  a.x+=dt*a.speed*a.dir
  if(abs(a.x-a.home)>=a.range){a.dir*=-1;a.x=a.home-a.dir*a.range}
 }
 for(const p of pots){
  const phase=(t+p.phase)%3.35,wasWarning=p.warning
  p.warning=phase>=1.52&&phase<2.28
  p.heat=clamp(Math.min((phase-2.28)/.19,(3.35-phase)/.23),0,1)
  if(p.warning&&!wasWarning&&abs(hero.x-p.x)<835)note(680,.16,.09,0,'sine',910)
 }
}
function checkRoomHazards(old){
 const h=hero
 for(const a of chairs){
  if(a.hit!==null||abs(a.x-h.x)>97||h.y<536||h.y>ground+30)continue
  const bounce=h.vy>0&&old<=571
  if(bounce||h.boost){
   a.hit=t
   if(bounce){h.vy=down('jump')?-1420:-1080;h.on=false;h.support=null;h.coyote=0}
   burst(a.x,ground-130,10,['#ffd347','#fff9df'],230)
   note(230,.28,.19,0,'triangle',912)
  }else if(!h.immune)hurt(false,'Runaway chair!')
 }
 if(h.immune||h.boost||mode!=='play')return
 for(const p of pots){
  const dist=abs(h.x-p.x)
  if((dist<98&&h.y>ground-94)||(p.heat>0&&dist<78&&h.y>ground-94-p.heat*217)){
   hurt(false,p.heat?'Steam burn! Wait for the pause.':'Hot pot! Jump over it.')
   break
  }
 }
}
function tick(dt){
 const h=hero
 if(boss&&boss.stage==='defeat'){anim+=dt;bossStep(dt);updateParticles(dt);return}
 t+=dt;anim+=dt;music();shake=Math.max(0,shake-dt);toastTime-=dt
 if(!boss&&t>=60&&t-dt<60)tell('Unpaid overtime starts now',3)
 if(!boss)moveRoomProps(dt)
 for(const e of foes){
  if(e.dead)continue
  e.x+=e.dir*e.speed*dt;e.phase+=dt*8.8
  if(abs(e.x-e.origin)>=e.range){e.dir=e.x>e.origin?-1:1;e.x=clamp(e.x,e.origin-e.range,e.origin+e.range)}
  if(e.kind)e.h=Math.min(232,162+slices*2)
 }
 for(const k of ['lock','immune','boost','buffer','coyote'])h[k]=Math.max(0,h[k]-dt)
 if(h.on){h.coyote=.115;if(h.support){h.x+=h.support.dx;h.y+=h.support.dy}}
 const lastSupport=h.support
 const dir=Number(down('right'))-Number(down('left')),speed=h.boost?845:620
 if(dir&&h.lock===0)h.dir=dir
 const accel=(h.on?4580:3350)*dt
 if(!h.lock)h.vx+=clamp(dir*speed-h.vx,-accel,accel)
 if(h.buffer&&h.coyote){
  h.vy=-1560;h.coyote=h.buffer=0;h.on=false;h.support=null
  note(332,.25,.14,0,'triangle',890);burst(h.x,h.y-12,6,['#fffde0'],110)
 }
 let old=h.y
 h.x=clamp(h.x+h.vx*dt,68,boss?1110:end)
 h.vy+=dt*(h.vy<0&&!down('jump')&&h.vy < -700?5670:3210)
 h.y+=dt*h.vy
 h.on=false;h.support=null
 if(h.vy>=0){
  for(const p of platforms){
   if(!p.falling&&h.x>p.x-24&&h.x<p.x+p.w+24&&(p===lastSupport||old<=p.y-p.dy)&&h.y>=p.y){
    h.y=p.y;h.support=p;h.on=true
    if(p.fragile&&p.trigger===null){
     p.trigger=t;note(365,.14,.11,0,'triangle',202)
    }
   }
  }
  if(old<=ground&&h.y>=ground){
   const pit=gaps.find(([l,r])=>h.x>l+21&&h.x<r-21)
   if(pit){
    // Even if we took the high route, retry this gap from a short run-up.
    safe=h.vx>=0?pit[0]-235:pit[1]+235
   }else{h.y=ground;h.on=true}
  }
  if(h.on){
   if(h.vy>670)burst(h.x,h.y-4,5,['#faf4df'],114)
   h.vy=0
   if(h.y===ground&&!gapAt(h.x,110))safe=h.x
  }
 }
 if(h.y>H+205){hurt(true);if(mode==='lost')h.y=ground;return}
 if(h.on&&abs(h.vx)>60){
  h.stride+=dt*abs(h.vx)/296
  if(!less&&Math.random()<dt*12)burst(h.x-h.dir*72,h.y-8,1,['#fff2de'],56)
 }
 updateIdle(dt)
 if(boss){bossStep(dt);updateParticles(dt);return}
 for(const o of loot){
  const ox=o.x+(o.p?o.p.x-o.p.base:0)
  const oy=o.y+(o.p?.lift?o.p.y-o.p.rest:0)
  if(o.taken||abs(ox-h.x)>86||oy<h.y-205||oy>h.y+24)continue
  o.taken=true
  if(o.type==='coffee'){coffees++;h.boost=4.5;jingle([440,554,659,880]);tell('Double espresso! Charge through!',1.55)}
  else{
   const pitch=[587,659,784,880,988,1175,1319,1568][slices%8]
   slices++;note(pitch,.155,.135);note(pitch*1.5,.18,.08,.045)
   if(slices%8===0&&h.hp<3){
    h.hp++;jingle([659,880,1175],.07);tell('Whole pizza! +1 heart',1.4)
   }
  }
  burst(ox,oy,9)
 }
 checkRoomHazards(old)
 if(mode!=='play')return
 for(const e of foes){
  if(e.dead||abs(e.x-h.x)>e.h*.32+48||h.y-153>=e.y-8)continue
  const top=e.y-e.h*.83
  if(h.y<top)continue
  const stomp=h.vy>0&&old<top+36
  if(stomp)flatten(e)
  else if(h.boost){
   e.dead=true;burst(e.x,e.y-e.h*.6,25,['#ff6097','#ffe876','#e8fbff','#9e62cc'],405)
   note(180,.15,.2,0,'triangle',565)
  }else if(!h.immune)hurt()
  if(mode!=='play')return
 }
 if(h.x>flags[passed]&&h.y<=ground){
  checkpoint=flags[passed++];jingle([523,784])
  if(toastTime<=0||passed===2||passed===5||passed===8)tell(['Sprint started. Due yesterday.','Jump on rolling chairs!','Daily stand-up. Keep bouncing!','Ride the laptops!','Jump the pots. Watch for steam!','Pizza boxes give way!','Velocity up. Pay unchanged.','The CEO wants a sprint review.'][passed-1],1.9)
 }
 if(h.x>=end-35&&h.y===ground){
  enterSuite(false);return
 }
 camera+=(clamp(h.x-480,0,end+350-W)-camera)*(1-Math.exp(-dt*10))
 updateParticles(dt)
}
function updateParticles(dt){
 for(const q of particles){q.life-=dt;q.x+=q.vx*dt;q.vy+=dt*1020;q.y+=q.vy*dt}
 particles=particles.filter(q=>q.life>0)
}

// Drawing is in 1600 × 900 design pixels. Cache the sprite frames once at load.
function layer(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h;const ctx=el.getContext('2d')
 ctx.imageSmoothingQuality='high';paint(ctx);return el
}
function prepare(){
 const crop=(img,x,y,w,h,size=384)=>layer(Math.round(w*size/h),size,g=>g.drawImage(img,x,y,w,h,0,0,Math.round(w*size/h),size))
 art.cat=[crop(art.ceo,19,0,596,619,472),crop(art.ceo,629,0,625,619,472),
  crop(art.ceo,20,623,601,631,472),crop(art.ceo,647,638,607,616,472)]
 art.suite=crop(art.suite,0,0,1672,941,900)
 // The four matching expressions share the standing pose's foot position.
 const sheet=art.idle
 art.idle=crop(art.poses,51,10,498,600)
 art.blink=crop(sheet,51,10,498,600)
 art.glance=crop(sheet,678,10,498,600)
 art.stare=crop(sheet,51,637,498,600)
 art.talk=crop(sheet,678,637,498,600)
 art.step=crop(art.poses,645,10,530,590)
 art.run=crop(art.poses,31,637,523,577)
 art.air=crop(art.poses,720,628,450,606)
 for(const k of ['hero','scope','manager','coffee'])art[k]=crop(art[k],0,0,1254,1254,448)
 art.back=crop(art.office,0,0,1672,725,694)
 art.desk=crop(art.office,172,725,1328,216,206)
 art.walls=[art.back,crop(art.meeting,0,0,2172,546,694),crop(art.kitchen,0,0,2172,554,694)]
 art.counters=[art.desk,crop(art.meeting,0,546,2172,178,206),crop(art.kitchen,0,554,2172,170,206)]
 art.chair=crop(art.props,99,23,456,613,360)
 art.pot=crop(art.props,632,187,597,397,240)
 art.laptop=crop(art.props,11,907,605,151,126)
 art.box=crop(art.props,623,896,625,156,126)
 art.books=[[483,397],[1090,456]].map(([x,y])=>layer(390,79,g=>{
  g.beginPath();g.roundRect(0,1,382,76,8);g.clip();g.drawImage(art.binders,x,y,390,79,0,0,390,79)
 }))
 art.pizza=crop(art.pizza,106,12,1078,1230,204)
 // Each row of the atlas is a separate, hand-posed reaction and final pose.
 art.squash=[
  [crop(art.squash,30,48,686,454,256),crop(art.squash,746,198,753,286,144)],
  [crop(art.squash,25,527,648,469,256),crop(art.squash,715,704,795,273,144)]
 ]
}
function grad(y,h,...colors){
 const f=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f
}
function box(x,y,w,h,r,col,line='',lw=2){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
 if(line){c.lineWidth=lw;c.strokeStyle=line;c.stroke()}
}
function oval(x,y,w,h,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
function label(str,x,y,size,col='#fff9ed',align='center',outline=0){
 c.font=size+'px Lilita, sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round'
 if(outline){c.strokeStyle='#361b3e';c.lineWidth=outline;c.strokeText(str,x,y)}
 c.fillStyle=col;c.fillText(str,x,y)
}
function shadow(x,y,w){
 c.save();c.translate(x,y);c.scale(w,w*.14)
 const f=c.createRadialGradient(0,0,0,0,0,1);f.addColorStop(0,'#48203973');f.addColorStop(1,'#33153100');oval(0,0,1,1,f);c.restore()
}
function sprite(img,x,y,h,dir=1){
 const w=img.width*h/img.height
 c.save();c.translate(x,y);c.scale(dir,1);c.drawImage(img,-w/2,-h,w,h);c.restore()
}
function background(){
 const cam=Math.round(camera)
 for(const [i,r] of rooms.entries()){
  if(cam>=r.stop||cam+W<=r.start)continue
  const wall=art.walls[i],w=wall.width
  c.save();c.beginPath();c.rect(r.start-cam,0,r.stop-r.start,H);c.clip()
  if(i===0){
   const x=-Math.floor(cam*.207)
   c.drawImage(wall,x,0)
   c.save();c.translate(x+w*2,0);c.scale(-1,1)
   c.drawImage(wall,0,0);c.restore()
  }else{
   // Pan each single uninterrupted vista from its first to its last pixel.
   const x=Math.round((r.start-cam)*(w-W)/(r.stop-r.start-W))
   c.drawImage(wall,x,0)
   c.fillStyle=i===1?'#2e21402b':'#fff8e722';c.fillRect(0,0,W,694)
  }
  c.fillStyle=i===1?grad(694,206,'#655178','#392b55'):i===2?grad(694,206,'#7ebdac','#cbe2c8'):grad(694,206,'#8da0b6','#bad2d6')
  c.fillRect(0,694,W,206)
  c.fillStyle='#12092c22';c.fillRect(0,694,W,11)
  c.restore()
 }
 for(const r of rooms.slice(1)){
  const x=r.start-cam
  if(x<-50||x>W+50)continue
  const f=c.createLinearGradient(x-39,0,x+39,0)
  ;['#392b49','#785078','#e8b680','#714862','#382548'].forEach((col,i)=>f.addColorStop(i/4,col))
  box(x-39,-10,78,H+12,3,f)
  box(x-51,0,102,77,7,'#3f2a49')
  box(x-51,648,102,62,7,'#3f2a49')
 }
}
function desk(){
 for(const [idx,r] of rooms.entries()){
  if(camera>=r.stop||camera+W<=r.start)continue
  const a=art.counters[idx],w=a.width
  c.save();c.beginPath();c.rect(r.start,694,r.stop-r.start,206);c.clip()
  for(let i=0;r.start+i*w<Math.min(camera+W,r.stop);i++){
   const x=r.start+i*w
   if(x+w<camera)continue
   c.save();c.translate(x,694)
   if(i%2&&idx!==2){c.translate(w,0);c.scale(-1,1)}
   c.drawImage(a,0,0,w+.5,206);c.restore()
  }
  c.restore()
 }
 for(const [l,r] of gaps){
  if(l>camera+W+150||r<camera-150)continue
  c.fillStyle=grad(694,206,'#42456e','#241a3b','#180e26');c.fillRect(l,694,r-l,206)
  for(const x of [l-46,r]){
   c.fillStyle='#382642';c.fillRect(x,694,46,80)
   for(let i=0;i<4;i++){
    c.fillStyle='#ffcb36';c.beginPath();c.moveTo(x,695+i*20);c.lineTo(x+46,695+i*20+8);c.lineTo(x+46,704+i*20+8);c.lineTo(x,704+i*20);c.fill()
   }
  }
  label('BUDGET CUT', (l+r)/2,791,28,'#ff9878')
  for(let i=0;i<3;i++){
   c.strokeStyle='rgba(255,141,113,'+(.56+.32*sin(anim*4-i))+')';c.lineWidth=6
   let x=(l+r)/2,y=820+i*21;c.beginPath();c.moveTo(x-17,y);c.lineTo(x,y+10);c.lineTo(x+17,y);c.stroke()
  }
 }
}
function elevator(){
 const x=end-165,y=241
 box(x-17,y-15,364,494,16,grad(y,500,'#403952','#291e3e'))
 box(x-6,y-6,342,480,9,grad(y,460,'#fff6dd','#ce8460','#955277'))
 box(x+14,y+14,302,453,5,'#2d2037')
 let slide=clamp((hero.x-end+470)/320,0,1)
 box(x+32,y+28,266,429,3,grad(y,436,'#fffcd9','#f7c781','#c47149'))
 for(let i=0;i<2;i++){
  const w=148*(1-slide)+2
  box(i?x+315-w:x+15,y+17,w,448,2,grad(y,455,'#94b1c4','#e5f3fa','#9abbd4','#6e758e'))
 }
 box(x+55,y-85,220,70,15,'#225253','#f8dc83',6);label('LIFT',x+165,y-48,47,'#c4ffbd')
 box(x-86,456,58,116,13,'#493757','#ffeed2',3)
 for(const v of [0,1])oval(x-57,488+v*50,16,16,v?'#acf6aa':'#a9959b')
}
function drawSquash(e){
 const age=t-e.squashedAt
 if(age>=1.35)return
 const folded=age>=.085
 const img=art.squash[e.kind][+folded]
 const w=e.h*(folded?1.34:1.13),h=w*img.height/img.width
 c.save()
 c.globalAlpha=clamp((1.35-age)/.36,0,1)
 shadow(e.x,e.y,w*.56)
 sprite(img,e.x,e.y+2,h,-e.dir)
 if(folded&&!less){
  // Orbit three little cartoon stars above the flattened character.
  for(let i=0;i<3;i++){
   const a=i*Math.PI*2/3+age*7
   c.save();c.translate(e.x+w*.31*Math.cos(a),e.y-h-22+sin(a)*12);c.rotate(a*.58)
   c.beginPath()
   for(let j=0;j<10;j++){
    const r=j%2?7:15,k=j*Math.PI/5
    c.lineTo(r*sin(k),-r*Math.cos(k))
   }
   c.closePath();c.strokeStyle='#bd6417';c.lineWidth=4;c.stroke();c.fillStyle='#ffe952';c.fill()
   c.restore()
  }
 }
 c.restore()
}
function drawChair(a){
 const age=a.hit===null?0:t-a.hit
 if(age>.52)return
 c.save()
 if(a.hit===null){
  shadow(a.x,ground,98)
  if(!less)for(let i=0;i<3;i++){
   const w=26+11*i+7*sin(anim*15+i),x=a.x-a.dir*(93+7*i)
   box(x-(a.dir>0?w:0),ground-52-30*i,w,6,3,'#ffdf84')
  }
 }else{
  c.globalAlpha=1-age/.52
  c.translate(a.x+age*330,ground-104-590*age+1510*age*age)
  if(!less)c.rotate(7*age)
  c.translate(-a.x,104-ground)
 }
 sprite(art.chair,a.x,ground,210,-a.dir);c.restore()
}
function drawPot(p){
 const x=p.x, y=ground-94
 shadow(x,ground,112)
 if(p.heat>0){
  const rise=217*p.heat
  const f=grad(y-rise,rise,'#fff8e9a0','#ffffffef','#ffbb62c9')
  box(x-45,y-rise,90,rise+10,21,f)
  for(let i=0;i<13;i++){
   const r=(i/13+(less?0:t*1.85))%1
   const width=(21+24*r)*p.heat
   oval(x+31*sin(i*8+r*4),y-rise*r,width,width*.85,'#fffaf1be')
  }
  for(let i=-1;i<=1;i++){
   c.beginPath();c.strokeStyle='#ff914ac9';c.lineWidth=6
   for(let j=0;j<=22;j++)c.lineTo(x+29*i+sin(j*.48+t*8)*6,y-j*rise/25)
   c.stroke()
  }
 }
 if(p.warning){
  const r=less?24:24+sin(16*t)*2
  oval(x,y-63,r+4,r+4,'#652439');oval(x,y-63,r,r,'#ffbe30')
  label('!',x,y-62,40,'#5e1d2b')
 }
 sprite(art.pot,x+(p.warning&&!less?sin(t*50)*3:0),ground,121)
}
function drawPlatform(p){
 if(!p.room){c.drawImage(art.books[p.id%2],p.x,p.y-2,p.w,p.w*.204);return}
 if(p.y>H)return
 c.save()
 if(p.trigger!==null){
  const age=t-p.trigger
  if(p.falling)c.globalAlpha=clamp(1-(age-.6)*3.7,0,1)
  else if(!less)c.translate(sin(t*58)*4,0)
 }
 c.shadowColor='#30123566';c.shadowBlur=7;c.shadowOffsetY=6
 c.drawImage(p.room===1?art.laptop:art.box,p.x,p.y-5,p.w,p.w*.25)
 c.shadowColor='transparent'
 if(p.trigger!==null&&!p.falling){
  box(p.x+p.w*.16,p.y+8,p.w*.68,10,5,'#63202a')
  box(p.x+p.w*.16,p.y+8,p.w*.68*clamp(1-(t-p.trigger)/.6,0,1),10,5,'#fff870')
 }
 c.restore()
}
function objects(){
 for(const p of platforms){
  if(p.x>camera+W||p.x+p.w<camera)continue
  drawPlatform(p)
 }
 for(const [i,x] of flags.entries()){
  if(x<camera-65||x>camera+W+65)continue
  let on=i<passed;shadow(x,ground,69);box(x-29,ground-17,58,19,8,'#553652')
  box(x-6,ground-232,12,225,6,'#6a4760')
  oval(x,ground-235,13,13,'#ffbb2b')
  box(x+4,ground-218,86,62,7,on?'#007567':'#743e87','#fff2cc',4)
  if(!on)label('SAVE',x+47,ground-185,27)
  else{c.strokeStyle='#fff7c2';c.lineWidth=10;c.beginPath();c.moveTo(x+25,ground-186);c.lineTo(x+42,ground-171);c.lineTo(x+68,ground-202);c.stroke()}
 }
 if(camera+W>end-400)elevator()
 for(const a of chairs)if(abs(a.x-camera-W/2)<W/2+260)drawChair(a)
 for(const p of pots)if(abs(p.x-camera-W/2)<W/2+110)drawPot(p)
 for(const o of loot){
  if(o.taken||o.x<camera-155||o.x>camera+W+155)continue
  const x=o.x+(o.p?o.p.x-o.p.base:0),y=o.y+(o.p?.lift?o.p.y-o.p.rest:0)+sin(anim*3+o.x*.02)*7
  if(o.type==='pizza'){
   c.save();c.translate(x,y)
   c.rotate(-.07+(less?0:sin(anim*2.8+o.x*.012)*.105))
   c.shadowColor='#6e2b4499';c.shadowBlur=5;c.shadowOffsetY=4
   sprite(art.pizza,0,40,80)
   c.restore()
  }else{
   shadow(x,y+98,55)
   const f=c.createRadialGradient(x,y,16,x,y,126);f.addColorStop(0,'#ffff91cc');f.addColorStop(1,'#ffdf4e00')
   oval(x,y,126,126,f);sprite(art.coffee,x,y+78,159)
  }
 }
 for(const e of foes){
  if(e.x<camera-170||e.x>camera+W+170)continue
  if(e.dead){if(e.squashedAt!==null)drawSquash(e);continue}
  const h=e.h,hop=mode==='ready'?0:abs(sin(e.phase))*(e.kind?17:7)
  shadow(e.x,e.y,h*.52);sprite(e.kind?art.scope:art.manager,e.x,e.y-hop,h,-e.dir)
 }
}
function player(){
 const h=hero,x=h.x,y=h.y,run=h.on&&abs(h.vx)>35,phase=(h.stride%1)*4
 if(!gapAt(x))shadow(x,ground,Math.max(53,119-(ground-y)*.13))
 if(h.support)shadow(x,y,98)
 if(h.immune&&Math.floor(h.immune*12)%2)c.globalAlpha=.48
 const img=!h.on?art.air:run?[art.run,art.step,art.hero,art.step][Math.floor(phase)]:idleFrame(h.rest)
 let height=img===art.hero?222:img===art.run?226:img===art.air?227:218
 if(h.boost>0){
  const g=c.createRadialGradient(x,y-116,50,x,y-116,163);g.addColorStop(0,'#ffff81');g.addColorStop(1,'#ff9d1800')
  oval(x,y-116,163,163,g)
  for(let i=0;i<6;i++){
   let d=(anim*850+i*71)%162
   box(x-h.dir*(60+d)-21,y-38-i*19,55,7,4,'#ffef86')
  }
 }
 sprite(img,x,y-(run?abs(sin(phase*Math.PI/2))*9:0),height,h.dir)
 c.globalAlpha=1
}
function pill(x,y,w,h){
 box(x,y+4,w,h,h/2,'#25142a63')
 box(x,y,w,h,h/2,grad(y,h,'#523457','#261631'),'#906592',3)
}
function heart(x,y,full){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(0,17)
 c.bezierCurveTo(-8,9,-27,-1,-19,-15);c.bezierCurveTo(-14,-22,-4,-20,0,-13)
 c.bezierCurveTo(5,-20,15,-22,20,-13);c.bezierCurveTo(26,-2,10,10,0,17)
 c.fillStyle=full?grad(-19,37,'#ffaaa0','#ff454f','#dc1233'):'#735471';c.fill()
 c.lineWidth=2;c.strokeStyle=full?'#b82142':'#382341';c.stroke()
 if(full)oval(-10,-12,5,2,'#ffdbcc')
 c.restore()
}
function hud(){
 const compact=matchMedia('(pointer:coarse),(max-width:800px)').matches, portrait=innerHeight>innerWidth
 const n=portrait?0:mode==='play'?3:2
 const x=W-28-(portrait?116:compact?91:72)*n-233
 pill(28,25,323,65)
 for(let i=0;i<3;i++)heart(68+48*i,59,i<hero.hp)
 box(201,39,2,37,1,'#bb97b4');sprite(art.pizza,240,84,53)
 label('× '+slices,270,60,34,'#fff','left')
 const sec=Math.floor(t), ot=sec>=60
 pill(x,25,221,65)
 oval(x+37,57,19,19,'#ffcb38')
 c.strokeStyle='#5b3028';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x+37,45);c.lineTo(x+37,57);c.lineTo(x+46,61);c.stroke()
 label(ot?'OT +'+(sec-60)+'s':'4:59:'+String(sec).padStart(2,'0'),x+131,60,ot?30:35,ot?'#ffb593':'#fff')
 if(boss){drawBossHud();return}
 const len=365,px=800-len/2
 pill(px-21,36,len+42,41);box(px,50,len,13,6,'#1c102b')
 const zone=rooms[roomAt(hero.x)]
 label(zone.name,800,102,30,'#fff9eb','center',8)
 for(const r of rooms.slice(1))box(px+(r.start-318)/(end-353)*len-2,45,4,23,2,'#ffdb91')
 let progress=clamp((hero.x-318)/(end-353),0,1)
 box(px,50,Math.max(8,len*progress),13,6,'#6ce7c3')
 for(let x of flags)oval(px+(x-318)/(end-353)*len,56,4,4,'#fffaea')
 oval(px+len*progress,56,11,11,'#ffcb39')
 if(hero.boost){
  box(49,100,277,15,8,'#382042')
  box(51,102,273*hero.boost/4.5,11,6,'#ffcd41')
 }
 if(toastTime>0&&mode==='play'&&!portrait&&hero.y>246){
  c.font='32px Lilita';const w=c.measureText(toast).width+60
  pill(800-w/2,803,w,62);label(toast,800,836,32)
 }
}
// The camera leads the jump at the top of a binder. Keep the horizon stable
// on ordinary desk jumps and scroll the windows less than the foreground.
function liftCamera(y){
 const rise=Math.max(0,410-y)
 return Math.round(rise<160?rise*rise/320:rise-80)
}
function drawTitle(){
 c.drawImage(art.title,0,0,W,H)
 if(less)return
 c.save()
 c.fillStyle='#fffef2';c.shadowColor='#ffdb55';c.shadowBlur=12
 for(const [x,y,delay] of [[595,268,0],[833,55,.7],[1025,235,1.3],[641,558,2.2],[1084,386,3],[889,550,3.6]]){
  const phase=(anim+delay)%4.5
  if(phase>.72)continue
  const glow=sin(Math.PI*phase/.72),r=glow*22
  c.globalAlpha=glow
  c.beginPath();c.moveTo(x,y-r)
  for(const [dx,dy] of [[.8,0],[0,1],[-.8,0],[0,-1]])c.quadraticCurveTo(x,y,x+dx*r,y+dy*r)
  c.fill()
 }
 c.restore()
}
function render(){
 if(mode==='ready'){drawTitle();return}
 const shift=boss?0:liftCamera(hero.y)
 const r=hero.rest
 const aside=mode==='play'&&!boss&&r.lines&&r.age>=.45&&r.age<r.end?r.lines:null
 const message=mode==='play'?(boss?bossTip():aside?aside.join(' '):toastTime>0?toast:''):''
 if($('#phoneToast').textContent!==message)$('#phoneToast').textContent=message
 if(boss)c.drawImage(art.suite,0,0,W,H)
 else background()
 c.save()
 c.translate(-Math.round(camera)+(shake?rand(-5,5):0),shift)
 if(boss)drawSuite()
 else{desk();objects()}
 player()
 if(boss)drawShots()
 for(const q of particles){c.globalAlpha=clamp(q.life/q.max*1.8,0,1);oval(q.x,q.y,q.r,q.r,q.color)}
 c.restore();hud()
 if(aside&&innerWidth>=innerHeight)drawAside(aside,shift)
}

function press(action){
 if(mode==='ready')start()
 if(mode!=='play')return
 if(action==='jump')hero.buffer=.15
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else document.documentElement.requestFullscreen?.().catch(()=>tell('Full screen unavailable'))
}
if(!document.fullscreenEnabled)$('#full').hidden=true
document.addEventListener('fullscreenchange',()=>{$('#full').title=$('#full').ariaLabel=document.fullscreenElement?'Exit full screen':'Full screen'})
$('#full').onclick=fullscreen;$('#sound').onclick=toggleSound;$('#pause').onclick=pause
$('#again').onclick=resume;$('#reset').onclick=$('#start').onclick=start
$('#practice').onclick=practiceBoss
$('#home').onclick=()=>{setup();state('ready');$('#phoneToast').textContent=''}
for(const b of document.querySelectorAll('button'))b.addEventListener('click',()=>b.blur())
const actions={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump'}
addEventListener('keydown',e=>{
 if(!ready||e.ctrlKey||e.metaKey||e.altKey)return
 if((e.code==='Space'||e.code==='Enter')&&e.target instanceof HTMLButtonElement)return
 const a=actions[e.code]
 if(a||['KeyP','KeyM','Escape','Enter','KeyF'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 if(a){press(a);keys.add(a)}
 if(e.code==='Enter'&&mode!=='play')resume()
 if(e.code==='KeyP'||e.code==='Escape')pause()
 if(e.code==='KeyM')toggleSound()
 if(e.code==='KeyF'&&document.fullscreenEnabled)fullscreen()
})
addEventListener('keyup',e=>{keys.delete(actions[e.code])})
for(const b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);const a=b.dataset.key;press(a);held.set(e.pointerId,a);b.classList.add('down')}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{held.delete(e.pointerId);b.classList.remove('down')}
 b.oncontextmenu=e=>e.preventDefault()
}
function loseFocus(){if(mode==='play')pause();else if(ready)clearInput()}
addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus()})
let lastTime=0,lag=0
function frame(now){
 const elapsed=Math.min(.09,(now-lastTime)/1000);lastTime=now
 if(mode==='play'){
  lag+=elapsed
  while(lag>=step&&mode==='play'){tick(step);lag-=step}
 }else{lag=0;if(mode==='ready'&&!less)anim+=elapsed}
 render();requestAnimationFrame(frame)
}
async function init(){
 await Promise.all([document.fonts.load('48px Lilita'),...Object.entries(resources).map(async([k,uri])=>{
  const img=new Image();img.src=uri;await img.decode();art[k]=img
 })])
 prepare();setup();muteButton();render();ready=true;$('#load').hidden=true
 requestAnimationFrame(frame)
}
init().catch(err=>{$('#load').textContent='The office didn’t load. Reopen the HTML file in Chrome or Edge.';console.error(err)})
