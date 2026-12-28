// 假的微信小游戏环境:没有 DOM、没有 window 上的浏览器东西。游戏包里碰到就是 undefined,读属性直接报错。
// 真机没有的画布写法(filter、roundRect、letterSpacing…)和画布元素的 DOM 属性也报错。
;(function(){
'use strict'
const Q=new URLSearchParams(location.search),BASE='game/',own={},hook=n=>{const l=own[n]=[];return f=>{if(typeof f==='function')l.push(f)}},fire=(n,a)=>(own[n]||[]).slice().forEach(f=>f(a))
const ES=new Set('Object Function Array Number parseFloat parseInt Infinity NaN undefined Boolean String Symbol Date Promise RegExp Error AggregateError EvalError RangeError ReferenceError SyntaxError TypeError URIError JSON Math Intl ArrayBuffer Atomics Uint8Array Int8Array Uint16Array Int16Array Uint32Array Int32Array Float32Array Float64Array Uint8ClampedArray BigUint64Array BigInt64Array DataView Map BigInt Set WeakMap WeakSet WeakRef Proxy Reflect decodeURI decodeURIComponent encodeURI encodeURIComponent escape unescape isFinite isNaN console setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame'.split(' '))
const names=new Set();for(let o=window;o&&o!==Object.prototype;o=Object.getPrototypeOf(o))for(const k of Object.getOwnPropertyNames(o))if(/^[A-Za-z_$][\w$]*$/.test(k)&&!ES.has(k))names.add(k)
for(const k of ['eval','arguments','globalThis','wx','GameGlobal','module','exports','require'])names.delete(k)
const BAN=[...names,'globalThis']
// —— 画布 ——
const C2='fillStyle strokeStyle lineWidth lineCap lineJoin miterLimit font textAlign textBaseline globalAlpha globalCompositeOperation shadowBlur shadowColor shadowOffsetX shadowOffsetY save restore beginPath closePath moveTo lineTo arc arcTo quadraticCurveTo bezierCurveTo rect fill stroke clip fillRect strokeRect clearRect fillText strokeText measureText drawImage translate rotate scale transform setTransform createLinearGradient createRadialGradient createPattern getImageData putImageData createImageData lineDashOffset setLineDash canvas'.split(' ')
const listen=(t,n,f,o)=>EventTarget.prototype.addEventListener.call(t,n,f,o)
function dress(c){const get=c.getContext.bind(c),made={}
 c.getContext=(t,o)=>{if(made[t])return made[t];if(t!=='2d'){if(t==='webgl2'&&Q.has('gl1'))return null;return made[t]=get(t,o)}
  const x=get('2d');for(let p=CanvasRenderingContext2D.prototype,k=Object.getOwnPropertyNames(p),i=0;i<k.length;i++)if(!C2.includes(k[i])&&k[i]!=='constructor')Object.defineProperty(x,k[i],{get(){throw Error('小游戏画布没有 '+k[i])},set(){throw Error('小游戏画布没有 '+k[i])}})
  return made[t]=x}
 c.toTempFilePathSync=o=>{o=o||{};const t=document.createElement('canvas');t.width=o.destWidth||o.width||c.width;t.height=o.destHeight||o.height||c.height;t.getContext('2d').drawImage(c,o.x||0,o.y||0,o.width||c.width,o.height||c.height,0,0,t.width,t.height);return t.toDataURL(o.fileType==='jpg'?'image/jpeg':'image/png',o.quality||.9)}
 c.toTempFilePath=o=>{const p=c.toTempFilePathSync(o);o.success&&o.success({tempFilePath:p})}
 for(const k of ['style','addEventListener','removeEventListener','parentNode','appendChild','getBoundingClientRect','clientWidth','clientHeight'])Object.defineProperty(c,k,{get(){throw Error('小游戏画布没有 '+k)}})
 return c}
let screenCanvas=null
const stage=document.getElementById('stage'),rect=()=>stage.getBoundingClientRect()
function createCanvas(){const c=document.createElement('canvas');if(!screenCanvas){screenCanvas=c;const r=rect();c.width=r.width;c.height=r.height;c.id='screen';stage.appendChild(c)
  listen(c,'webglcontextlost',e=>e.preventDefault())
  for(const [d,n] of [['touchstart','Start'],['touchmove','Move'],['touchend','End'],['touchcancel','Cancel']])listen(stage,d,e=>{if(e.cancelable)e.preventDefault();const r=rect(),m=l=>[...l].map(t=>({identifier:t.identifier,clientX:t.clientX-r.left,clientY:t.clientY-r.top,pageX:t.clientX-r.left,pageY:t.clientY-r.top}));wake();fire('onTouch'+n,{touches:m(e.touches),changedTouches:m(e.changedTouches),timeStamp:e.timeStamp})},{passive:false})
  // 电脑上用鼠标代替手指
  let down=0;const mouse=(n,e)=>{const r=rect(),t=[{identifier:99,clientX:e.clientX-r.left,clientY:e.clientY-r.top}];wake();fire('onTouch'+n,{touches:n==='End'?[]:t,changedTouches:t,timeStamp:e.timeStamp})}
  listen(stage,'mousedown',e=>{down=1;mouse('Start',e)});listen(window,'mousemove',e=>{if(down)mouse('Move',e)});listen(window,'mouseup',e=>{if(down){down=0;mouse('End',e)}})}
 return dress(c)}
// —— 文件、分包 ——
const url=p=>/^(data|blob|http)/.test(p)?p:BASE+p,store={},loaded=new Set(),packs=()=>(cfg.subpackages||[])
let cfg={}
const need=p=>{const s=packs().find(s=>p.replace(/^\/?/,'').startsWith(s.root.replace(/^\/?/,'')));if(s&&!loaded.has(s.name))throw Error('分包还没下载就读 '+p)}
async function pull(p,bin){need(p);if(store[p])return store[p];const r=await fetch(url(p));if(!r.ok)throw Error('没有文件 '+p);return store[p]=await r.arrayBuffer()}
const fs={readFile(o){pull(o.filePath).then(b=>o.success&&o.success({data:o.encoding?new TextDecoder(o.encoding).decode(b):b.slice(0)}),e=>o.fail?o.fail({errMsg:''+e.message}):console.error(e))}}
// —— 声音 ——
function inner(){const a=new Audio();let on={};const o={get src(){return a.src},set src(v){need(v);a.src=url(v)},get loop(){return a.loop},set loop(v){a.loop=v},get volume(){return a.volume},set volume(v){a.volume=Math.max(0,Math.min(1,v))},autoplay:false,obeyMuteSwitch:true,get paused(){return a.paused},get duration(){return a.duration},get currentTime(){return a.currentTime},
 play(){if(Q.get('mute')!=='1')a.play().catch(()=>{pend.add(a)})},pause(){pend.delete(a);a.pause()},stop(){pend.delete(a);a.pause();a.currentTime=0},seek(t){a.currentTime=t},destroy(){a.pause();a.src=''}}
 for(const k of ['Canplay','Play','Pause','Stop','Ended','Error','TimeUpdate'])o['on'+k]=f=>a.addEventListener(k.toLowerCase(),f);return o}
const pend=new Set(),ctxs=[];function wake(){for(const a of pend){a.play().catch(()=>{});pend.delete(a)}for(const c of ctxs)if(c.state==='suspended'&&!hidden)c.resume()}
let hidden=false
// —— 分享:真机是发给好友,这里弹一条能复制的网址 ——
let shareFn=null
function share(o){const u=location.origin+location.pathname+'?'+(o.query||'');window.__shares=(window.__shares||[]).concat({...o,url:u});const b=document.getElementById('share');if(!b)return
 b.querySelector('img').src=o.imageUrl||'';b.querySelector('b').textContent=o.title||'';b.querySelector('a').href=u;b.hidden=false;const s=b.querySelector('.go');s.onclick=async()=>{try{if(navigator.share)await navigator.share({title:o.title,url:u});else{await navigator.clipboard.writeText(o.title+' '+u);s.textContent='网址已复制'}}catch(e){}};s.textContent=navigator.share?'发给好友':'复制网址'}
const info=()=>{const r=rect(),top=+(Q.get('top')||(r.height/r.width>1.9?47:20)),b=r.height/r.width>1.9?34:0;return {brand:'devtools',model:'假手机',platform:'android',SDKVersion:'3.7.0',pixelRatio:/*auto27+*/self.__pa?__pa.ratio(1):/*auto27-*/Math.max(1,+(Q.get('dpr')||devicePixelRatio)),windowWidth:r.width,windowHeight:r.height,screenWidth:r.width,screenHeight:r.height,statusBarHeight:top,safeArea:{left:0,right:r.width,top,bottom:r.height-b,width:r.width,height:r.height-top-b},benchmarkLevel:+(Q.get('bench')||20)}}
const api={createCanvas,createImage(){const i=new Image(),d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(i,'src',{get(){return d.get.call(i)},set(v){need(v);d.set.call(i,url(v))}});return i},
 getSystemInfoSync:info,getWindowInfo:info,getDeviceInfo:info,getMenuButtonBoundingClientRect(){const i=info(),w=87,h=32,t=i.statusBarHeight+4;return {width:w,height:h,top:t,bottom:t+h,right:i.windowWidth-7,left:i.windowWidth-7-w}},
 onTouchStart:hook('onTouchStart'),onTouchMove:hook('onTouchMove'),onTouchEnd:hook('onTouchEnd'),onTouchCancel:hook('onTouchCancel'),onShow:hook('onShow'),onHide:hook('onHide'),onWindowResize:hook('onWindowResize'),onAudioInterruptionBegin:hook('onAudioInterruptionBegin'),onAudioInterruptionEnd:hook('onAudioInterruptionEnd'),onError:hook('onError'),onMemoryWarning:hook('onMemoryWarning'),
 getFileSystemManager:()=>fs,
 loadFont(p){need(p);const n='F'+p.replace(/\W/g,'');const f=fonts[p];return f?f:null},
 loadSubpackage({name,success,fail}){const s=packs().find(s=>s.name===name),t={onProgressUpdate(){}};if(!s){setTimeout(()=>fail&&fail({errMsg:'没有这个分包 '+name}));return t}
  setTimeout(()=>{if(Q.get('slow')==='1'&&!window.__fast)return setTimeout(go,4000);go()},+(Q.get('lag')||60));function go(){loaded.add(name);runFile(s.root+'game.js').then(()=>success&&success({}),e=>fail&&fail({errMsg:''+e}))}return t},
 getStorageSync(k){const v=localStorage.getItem('wx:'+k);return v==null?'':JSON.parse(v)},setStorageSync(k,v){localStorage.setItem('wx:'+k,JSON.stringify(v))},removeStorageSync(k){localStorage.removeItem('wx:'+k)},
 vibrateShort(o){(window.__vib=window.__vib||[]).push(o&&o.type);try{navigator.vibrate&&navigator.userActivation&&navigator.userActivation.hasBeenActive&&navigator.vibrate({light:8,medium:16,heavy:28}[o&&o.type]||12)}catch(e){}},
 createInnerAudioContext:inner,createWebAudioContext(){const c=new (window.AudioContext||window.webkitAudioContext)();if(Q.get('mute')==='1'){const g=c.createGain();g.gain.value=0;g.connect(c.destination);Object.defineProperty(c,'destination',{value:g})}ctxs.push(c);return c},setInnerAudioOption(){},
 getLaunchOptionsSync(){const q={};for(const [k,v] of Q)q[k]=v;return {scene:q.k?1007:1001,query:q,path:''}},getEnterOptionsSync(){return api.getLaunchOptionsSync()},
 shareAppMessage:share,onShareAppMessage(f){shareFn=f},showShareMenu(){},setPreferredFramesPerSecond(){},triggerGC(){},getPerformance:()=>({now:()=>performance.now()*1000}),setKeepScreenOn(){},showToast(o){console.log('[toast]',o.title)},getOpenDataContext(){return {postMessage(){},canvas:null}},setUserCloudStorage(){},reportEvent(){}}
const wx=new Proxy(api,{get(t,k){if(k in t)return t[k];return undefined}})
// —— 跑包 ——
const text={},mods={},G={},fonts={}
async function fetchText(p){return text[p]??=await fetch(url(p)).then(r=>{if(!r.ok)throw Error('没有 '+p);return r.text()}).then(t=>matchMedia('(pointer:coarse)').matches?t.replace('清掉微信里的小游戏数据','清掉这个网站的数据'):t)}
function makeRequire(){return p=>{p=p.replace(/^\.?\//,'');if(!/\.js$/.test(p))p+='.js';if(mods[p])return mods[p].exports;if(!text[p])throw Error('require 找不到 '+p);return exec(p)}}
function exec(p){const m=mods[p]={exports:{}};new Function(...BAN,'wx','GameGlobal','module','exports','require','"use strict";'+text[p]+'\n//# sourceURL='+p).call(undefined,...BAN.map(()=>undefined),wx,G,m,m.exports,makeRequire());return m.exports}
async function runFile(p){await fetchText(p);return exec(p)}
Object.assign(G,{wx});window.__wx={api,fire,G,info,loaded,share(){const o=shareFn&&shareFn();if(o)share(o)},hide(){hidden=true;ctxs.forEach(c=>c.suspend());fire('onHide',{})},show(q){hidden=false;fire('onShow',{scene:1001,query:q||{}})}}
document.addEventListener('visibilitychange',()=>document.hidden?__wx.hide():__wx.show())
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{const r=rect();fire('onWindowResize',{windowWidth:r.width,windowHeight:r.height})},150)})
;(async()=>{cfg=await fetch(BASE+'game.json').then(r=>r.json());window.__t0=performance.now()
 await Promise.all((window.WX_FONTS||[]).map(async p=>{const n='W'+p.replace(/\W/g,'');const f=new FontFace(n,'url('+BASE+p+')');await f.load();document.fonts.add(f);fonts[p]=n}))
 await runFile('game.js')})().catch(e=>{console.error(e);const d=document.getElementById('err');if(d){d.hidden=false;d.textContent='没打开:'+e.message}})
})()
