// 按左半边往左,右半边往右;上划起跳,空中再上划空翻;下拖减速。翼装上下拖控制高低。可以两只手轮流按:后按下的说了算,抬起后回到还按着的那根。
export function gesture(getPage,isAir){
 let list=[],lastUp=0,kind='',pulse={jump:0,flip:0}
 const top=()=>list[list.length-1]
 const state={get kind(){return kind},set kind(v){kind=v},get down(){return list.length>0},used:{left:0,right:0},swipes:0}
 function press(e){
  if(getPage()!=='run'||e.target.closest?.('button')||e.button>0)return false
  if(list.length&&(e.pointerType==='mouse'||kind==='mouse'))return false
  if(list.some(f=>f.id===e.pointerId))return false
  kind=e.pointerType==='mouse'?'mouse':'touch'
  list.push({id:e.pointerId,x:e.clientX,y:e.clientY,y0:e.clientY,topY:e.clientY,topT:performance.now(),armed:true})
  return true
 }
 function move(e){
  let f=list.find(f=>f.id===e.pointerId)
  if(!f)return
  let now=performance.now(),ny=e.clientY
  f.x=e.clientX
  if(!f.armed&&(ny>f.y+3||now-lastUp>110)){f.armed=true;f.topY=ny;f.topT=now}
  if(ny<f.y)lastUp=now
  if(now-f.topT>240){f.topY=f.y;f.topT=now}   // 从这一下移动之前的位置算起,一下就划完的也认
  f.y=ny
  if(f.y>f.topY){f.topY=f.y;f.topT=now}
  if(f.armed&&f.topY-f.y>Math.max(26,innerHeight*.045)){
   f.armed=false;state.swipes++;f.y0=f.y
   if(isAir())pulse.flip=.22;else pulse.jump=.22
  }
 }
 function release(e){list=e?list.filter(f=>f.id!==e.pointerId):[]}
 // 每个物理步读一次
 function read(p,dt){
  let k={},f=top()
  if(pulse.jump>0){pulse.jump-=dt;if(!p.fly){k.jump=true;if(p.h>0)pulse.jump=0}}
  if(pulse.flip>0){pulse.flip-=dt;if(!p.fly)k.flip=true}
  if(f){
   let dx=(f.x/innerWidth-.5)*2,a=Math.abs(dx),dy=(f.y-f.y0)/innerHeight
   if(a>.03){let v=Math.min(1,.45+a*1.1);k.turn=dx<0?-v:v;state.used[dx<0?'left':'right']+=dt}
   if(dy>.1)k.down=true
   if(p.fly&&dy<-.08)k.up=true
  }
  return k
 }
 return {press,move,release,read,state}
}
