// 平台接口:以后接 YouTube Playables、CrazyGames 的 SDK,只改这一个文件。现在没有接任何 SDK。
// 四个函数:开始(游戏 → 平台)、暂停(平台 → 游戏)、静音(平台 → 游戏)、存档(两个方向)。
const PRE='alpine1:'
let paused=()=>{},muted=()=>{}
export const host={
 // 'ready' 标题能点了;'play' 开始滑;'stop' 停下来(暂停、摔倒、冲线、回标题)
 start(kind){},
 // 平台叫停或放行:host.pause(true) / host.pause(false)。停的时候不算、不画、不出声
 pause(on=true){paused(!!on)},
 // 平台静音开关,不改玩家自己的音量设置:host.mute(true) / host.mute(false)
 mute(on=true){muted(!!on)},
 // 存档。save() 读出全部 {键:字符串},可以返回 Promise;save(all,key) 写回去,写不进返回 false
 save(all,key){
  if(!all){
   let out={}
   try{for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k.startsWith(PRE))out[k.slice(PRE.length)]=localStorage.getItem(k)}}catch{}
   return out
  }
  try{localStorage.setItem(PRE+key,all[key]);return true}catch{return false}
 }
}
export function connect(onpause,onmute){paused=onpause;muted=onmute}
globalThis.alpineHost=host
