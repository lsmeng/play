// 一根手指(或按住鼠标):按左半边往左,右半边往右;上划起跳,空中再上划空翻;下拖减速。翼装上下拖控制高低。
export function gesture(getPage,isAir){
 let id=null,x=0,y=0,y0=0,topY=0,topT=0,armed=true,lastUp=0,kind='',pulse={jump:0,flip:0}
 const state={get kind(){return kind},set kind(v){kind=v},get down(){return id!==null},used:{left:0,right:0},swipes:0}
 function press(e){
  if(getPage()!=='run'||e.target.closest?.('button')||e.button>0)return false
  if(id!==null)return false
  id=e.pointerId;kind=e.pointerType==='mouse'?'mouse':'touch';x=e.clientX;y=y0=topY=e.clientY;topT=performance.now();armed=true
  return true
 }
 function move(e){
  if(e.pointerId!==id)return
  let now=performance.now(),ny=e.clientY
  x=e.clientX
  if(!armed&&(ny>y+3||now-lastUp>110)){armed=true;topY=ny;topT=now}
  if(ny<y)lastUp=now
  if(now-topT>240){topY=y;topT=now}   // 从这一下移动之前的位置算起,一下就划完的也认
  y=ny
  if(y>topY){topY=y;topT=now}
  if(armed&&topY-y>Math.max(26,innerHeight*.045)){
   armed=false;state.swipes++;y0=y
   if(isAir())pulse.flip=.22;else pulse.jump=.22
  }
 }
 function release(e){if(!e||e.pointerId===id)id=null}
 // 每个物理步读一次
 function read(p,dt){
  let k={}
  if(pulse.jump>0){pulse.jump-=dt;if(!p.fly){k.jump=true;if(p.h>0)pulse.jump=0}}
  if(pulse.flip>0){pulse.flip-=dt;if(!p.fly)k.flip=true}
  if(id!==null){
   let dx=(x/innerWidth-.5)*2,a=Math.abs(dx),dy=(y-y0)/innerHeight
   if(a>.03){let v=Math.min(1,.45+a*1.1);k.turn=dx<0?-v:v;state.used[dx<0?'left':'right']+=dt}
   if(dy>.1)k.down=true
   if(p.fly&&dy<-.08)k.up=true
  }
  return k
 }
 return {press,move,release,read,state}
}
