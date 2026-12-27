/* 手机层:只在触屏设备上起作用,电脑上什么都不做。
   1 切到后台停声音,切回来接上(iPhone 来电、锁屏后声音会被系统掐断,下一次碰屏幕时恢复)
   2 长按不弹系统菜单、两指不缩放网页  3 需要横屏的游戏竖着拿时提示(html 上写 data-turn) */
(function(){if(!matchMedia('(pointer:coarse)').matches)return;
var A=[],held=[];['AudioContext','webkitAudioContext'].forEach(function(n){var C=window[n];if(!C||C.__p)return;var P=new Proxy(C,{construct:function(t,a){var x=new t(...a);A.push(x);return x}});P.__p=1;window[n]=P});
function back(){A.forEach(function(x){if(x.state==='interrupted'||(held.indexOf(x)>=0&&x.state==='suspended'))x.resume().then(function(){var i=held.indexOf(x);if(i>=0)held.splice(i,1)}).catch(function(){})})}
document.addEventListener('visibilitychange',function(){if(document.hidden)A.forEach(function(x){if(x.state==='running'){held.push(x);x.suspend()}});else back()});
addEventListener('pageshow',back);['touchend','pointerup','click'].forEach(function(n){addEventListener(n,function(){if(!document.hidden)back()},{capture:true,passive:true})});
addEventListener('contextmenu',function(e){if(!/INPUT|TEXTAREA/.test(e.target.tagName))e.preventDefault()});
['gesturestart','gesturechange'].forEach(function(n){document.addEventListener(n,function(e){e.preventDefault()},{passive:false})});
if(document.documentElement.hasAttribute('data-turn')){var on=function(){if(document.getElementById('turn-phone'))return;var en=/^en/i.test(document.documentElement.lang||''),d=document.createElement('div');d.id='turn-phone';
 d.innerHTML='<i></i><b></b>';d.lastChild.textContent=en?'Turn your phone sideways':'把手机横过来玩';
 var s=document.createElement('style');s.textContent='#turn-phone{display:none}@media(orientation:portrait) and (max-width:620px){#turn-phone{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;gap:34px;align-items:center;justify-content:center;background:#0d1416;color:#eef1ea;font:600 20px/1.5 "PingFang SC","Noto Sans CJK SC",sans-serif;touch-action:none}#turn-phone i{width:58px;height:104px;border:3px solid currentColor;border-radius:11px;animation:turn-phone 2.6s ease-in-out infinite}}@keyframes turn-phone{0%,25%{transform:none}60%,100%{transform:rotate(90deg)}}';
 document.head.appendChild(s);document.body.appendChild(d);['pointerdown','touchstart','click'].forEach(function(n){d.addEventListener(n,function(e){e.stopPropagation()})})};
 document.body?on():addEventListener('DOMContentLoaded',on)}
})();
