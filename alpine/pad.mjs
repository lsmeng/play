export function controller(ui,act){
 let last={},focus=-1,prev
 return page=>{
  let game=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
  if(!game)return null
  let b=n=>game.buttons[n]?.pressed,x=game.axes[0]||0,y=game.axes[1]||0
  let keys={left:b(14)||x<-.32,right:b(15)||x>.32,up:b(7)||b(12)||y<-.55,down:b(6)||b(13)||y>.55,jump:b(0),flip:b(2),retry:b(3),pause:b(9),back:b(1)}
  let tap=k=>keys[k]&&!last[k]
  if(page!==prev){focus=-1;prev=page}
  if(page==='run'){
   if(tap('pause')||tap('back'))act('pause')
   else if(tap('retry'))act('retry')
  }else{
   let list=Array.from(ui.querySelectorAll('button')).filter(el=>el.offsetWidth)
   if(tap('up')||tap('left')||tap('down')||tap('right')){
    let f=tap('up')||tap('left')?-1:1
    focus=(focus<0?f>0?0:list.length-1:(focus+f+list.length)%list.length)
    list[focus]?.focus()
   }
   if(tap('jump'))act(list[focus]?.dataset.id||'start')
   else if(tap('pause'))act('start')
   else if(tap('back'))act('menu')
  }
  last=keys
  return Object.fromEntries(Object.entries(keys).filter(([,v])=>v))
 }
}
