// Loaded into the game page by the tests. It searches short run and jump inputs
// on the real tick() and refuses any that cost a heart, one checkpoint at a time.
const solverMoves=[]
for(const d of ['right','left'])for(const n of [8,24])solverMoves.push([d,0,n,999])
solverMoves.push(['',0,24,999])
for(const d of ['right','left'])for(const hold of [6,60])for(const drift of [40,70,999])solverMoves.push([d,hold,0,drift])
solverMoves.push(['',60,0,999])
function solverMove([d,hold,n,drift],watch){
 const hp=hero.hp;keys.clear();if(d)keys.add(d)
 if(hold){press('jump');keys.add('jump')}
 for(let i=0;i<300;i++){
  if(hold&&i===hold)keys.delete('jump')
  if(i===drift)keys.delete(d)
  tick(step);watch?.()
  if(!['play','clear'].includes(mode)||hero.hp<hp||hero.y>ground+60)return false
  if(mode==='clear'){leaveLevel();return true}
  if(hold?i>3&&hero.on:i>=n&&hero.on)return true
 }
 return false
}
// Options: from and to are indexes into solverGoals(). change edits the level before the search.
// timeless ignores the clock when comparing states, so a hopeless search ends.
// Checkpoints and level exits in the order the player meets them.
const solverGoals=()=>[...flags.map(x=>({x:x+20,flag:x})),...finishes.map(x=>({x}))].sort((a,b)=>a.x-b.x)
function solveLevel({from=-1,to=99,change=()=>{},timeless=false,limit=9000}={}){
 const save=()=>structuredClone({hero,t,anim,platforms,gaps,chairs,pots,foes,loot,buttons,passed,safe,slices,coffees,stomps,checkpoint,camera,toast,toastTime,nextAside,level,entry})
 const load=s=>{
  particles=[]
  ;({hero,t,anim,platforms,gaps,chairs,pots,foes,loot,buttons,passed,safe,slices,coffees,stomps,checkpoint,camera,toast,toastTime,nextAside,level,entry}=structuredClone(s))
  keys.clear();mode='play';boss=clear=wipe=null
 }
 start();change()
 const goals=solverGoals()
 if(from>=0){const x=goals[from].flag;respawn(x);passed=flags.indexOf(x)+1;checkpoint=x;hero.immune=0}
 let state=save();const path=[],report=[]
 for(let i=from+1;i<=Math.min(to,goals.length-1);i++){
  const {x:goal,flag}=goals[i],floor=level,open=[{s:state,f:0,path:[]}],seen=new Set()
  let found=null,tried=0,reach=0
  while(open.length&&!found&&tried<limit){
   let b=0;for(let k=1;k<open.length;k++)if(open[k].f<open[b].f)b=k
   const node=open.splice(b,1)[0];tried++
   for(const [k,m] of solverMoves.entries()){
    load(node.s);if(!solverMove(m))continue
    if(boss||(flag?hero.x>goal&&hero.y===ground:level>floor)){found={path:[...node.path,k],s:boss?null:save()};break}
    reach=Math.max(reach,hero.x)
    const key=[Math.round(hero.x/45),Math.round(hero.y/25),timeless?hero.boost>0:Math.floor(t/.4),buttons.map(b=>b.until>t)].join()
    if(seen.has(key))continue
    seen.add(key);open.push({s:save(),path:[...node.path,k],f:t+Math.max(0,goal-hero.x)/700})
   }
  }
  report.push({failed:!found,goal,tried,reach:Math.round(reach),t:+t.toFixed(1)})
  if(!found)break
  path.push(...found.path);state=found.s
 }
 return {report,path}
}
function replay(path,watch){start();for(const k of path)if(!solverMove(solverMoves[k],watch))throw Error('Replay diverged at '+hero.x)}
