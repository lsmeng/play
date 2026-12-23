const art={
brand:'M2 24Q24 1 46 24Q24 47 2 24ZM24 1V10M24 38V47M13 5L16 12M35 5L32 12M6 12L11 16M42 12L37 16M15 24A9 9 0 1 0 33 24A9 9 0 1 0 15 24M24 17L27 24L24 31L21 24ZM8 36Q13 32 18 36T28 36T38 36',
files:'M3 6H9L11 9H21V20H3ZM6 3H20V6M8 13H16',
sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
off:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M16 15L21 10',
home:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15M8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12',
reset:'M4 10A8 8 0 1 1 6 18M4 4V10H10',
hint:'M9 17Q9 15 7 13A7 7 0 1 1 17 13Q15 15 15 17ZM10 20H14M11 22H13',
drag:'M5 10Q-3 14 12 17Q27 14 19 10M18 5L12 2L6 5V13L12 16L18 13ZM6 5L12 8L18 5M12 8V16M9 13L13 17L9 20',
zoom:'M4 10A6 6 0 1 0 16 10A6 6 0 1 0 4 10M15 15L21 21M7 10H13M10 7V13'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 '+(k==='brand'?'48 48':'24 24')+'"><path d="'+art[k]+'"/></svg>'
export function decorate(L,w,mute,tall){
 for(let id of ['brand','files','sound','home','hint','reset']){
  if(w&&id==='hint')continue
  const a=document.getElementById(id)
  let label=id==='sound'?L(mute?'开启声音|Unmute':'静音|Mute'):a.textContent
  a.setAttribute('aria-label',label);a.innerHTML=icon(id==='sound'&&mute?'off':id)+(id==='sound'?'':label)
 }
 document.querySelector('#controls').innerHTML=icon('drag')+L('拖动背景翻看|Drag to inspect')+icon('zoom')+L(tall?'双指缩放|Pinch to zoom':'滚轮缩放|Wheel to zoom')
}
