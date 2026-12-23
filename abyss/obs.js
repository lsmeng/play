// OBS exercise. Distances in km, travel times in seconds, chart at 2 units/km.
const colors = ['#88ffcd', '#85cfff', '#ffcc80']
const letters = 'ABC'
const range = (n, fn) => Array.from({length:n}, (_,i) => fn(i))
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y)

export function exercise(seed) {
  // Include high bits and sign even for seeds outside the 32-bit range.
  let state = 2166136261
  for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619)
  const random = () => {
    state = (state + 0x6D2B79F5) | 0
    let n = Math.imul(state ^ state >>> 15, 1 | state)
    n ^= n + Math.imul(n ^ n >>> 7, 61 | n)
    return ((n ^ n >>> 14) >>> 0) / 4294967296
  }
  const pick = n => Math.floor(random()*n)
  const shuffle = a => {
    for (let i=a.length-1; i>0; i--) {
      const j = pick(i+1)
      ;[a[i],a[j]] = [a[j],a[i]]
    }
    return a
  }
  const mode = ((seed%3)+3)%3
  const report = ['escalate','monitor','relay'][mode]
  const sea = ['pending','quiet','confirmed'][mode]
  const mw = ([8.1,4.8,7.9][mode]+pick(6)/10).toFixed(1)
  const depth = 10+pick(11)
  const origin = 2+pick(6)
  const sites = range(4, i => ({
    x:153+(i%2)*105+pick(19), y:122+Math.floor(i/2)*92+pick(11)
  }))
  const epicenter = pick(4)
  const source = sites[epicenter]
  // Snap the *station* along its bearing so both picks lie on half seconds.
  // Vp = 6, Vs = 3.6. Slant range = 9(S-P). Remove depth before plotting.
  const stations = [[75,70],[355,69],[211,286]].map(([x,y],i) => {
    const aim = {x:x+pick(17)-8, y:y+pick(17)-8}
    const d = distance(aim,source)
    const gap = Math.round(Math.hypot(d/2,depth)/9)
    const radius = Math.sqrt((9*gap)**2-depth**2)
    const p = origin+1.5*gap, s = origin+2.5*gap
    const start = gap-pick(3)
    return {
      x:source.x+(aim.x-source.x)*2*radius/d,
      y:source.y+(aim.y-source.y)*2*radius/d,
      name:letters[i],color:colors[i],p,s,gap,radius,
      choices:[start,start+1,start+2]
    }
  })
  return {depth,stations,sites,epicenter,mw,sea,report,
    order:shuffle(['escalate','monitor','relay']),end:Math.max(...stations.map(a=>a.s))+5}
}

// Synthetic ground motion. P and S ticks share the same time base across rows.
function trace(a,end,i) {
  const px = a.p*300/end, sx = a.s*300/end
  const packet = (x,k,f) => x<0 ? 0 : Math.exp(-x/k)*
    (.62*Math.sin(x*f+i)+.38*Math.sin(2.68*x+.021*x*x+1.3))
  const points = range(501,j=>{
    const x = j*.6
    const y = 17+.8*Math.sin(j*7.3+i)*Math.cos(j*3.9)+
      8*packet(x-px,22,1.28)+17*packet(x-sx,38,.94)
    return x.toFixed(1)+','+y.toFixed(1)
  })
  return `<svg aria-hidden="true" viewBox="0 0 300 34" preserveAspectRatio="none">
    <path d="M0 17H300 ${range(Math.floor(end/5),j=>'M'+(j+1)*1500/end+' 0v34').join(' ')}" stroke="#7eccc641" stroke-width=".55"/>
    <rect class="ob-span" x="${px}" width="${sx-px}" height="34" fill="currentColor" opacity=".12"/>
    <polyline points="${points.join(' ')}" fill="none" stroke="currentColor" stroke-width="1.15"/>
    <path class="ob-p" d="M${px} 0v34m0-34h5l-5 5" stroke="#efffff" fill="#efffff"/>
    <path class="ob-s" d="M${sx} 0v34m0-34h5l-5 5" stroke="#efffff" fill="#efffff"/>
  </svg>`
}

// A fictional shelf, trench and coastal port. Contours are illustrative.
function bathymetry(t) {
  const coast = (x,j) => {
    const y = j*4, f = x/420
    return (x+16*Math.sin(y/54+f*5)+9*Math.cos(y/27-f*4)+
      4*Math.sin(y/13+f*9)+2*Math.cos(y*.32)+f*f*3*Math.sin(y*7)).toFixed(1)+','+y
  }
  const contours = range(49,i=>{
    const edge = i===48, x = 427-(48-i)*10
    return `<path d="M${range(89,j=>coast(x,j)).join(' ')} H520V0Z"
      fill="${edge?'#355855':i<23?'#001928':'#43beb6'}" fill-opacity="${edge?1:.027}"
      stroke="${edge?'#b7d8bb':'#70d7ce'}" stroke-opacity="${edge?.8:i%5?.075:.185}" stroke-width="${edge?1.8:1}"/>`
  }).join('')
  const ridges = [[42,213,7],[261,44,4],[340,299,6]].map(([x,y,n])=>
    `<g transform="translate(${x} ${y}) rotate(25)" fill="#449a9a" fill-opacity=".04" stroke="#81c8bf" stroke-opacity=".18">
      ${range(n,j=>`<path transform="scale(${.18+j*.14})" d="M-24 0C-38-36-7-82 6-64S15-24 27-6S22 42 4 54S-11 13-24 0Z"/>`).join('')}
    </g>`).join('')
  const grid = range(12,i=>'M'+i*40+' 0v352').join(' ')+range(9,i=>'M0 '+i*40+'h480').join(' ')
  return `${contours}${ridges}<path stroke="#b0f2ea" opacity=".13" d="${grid}"/>
    <g fill="#d7f2e8" font-family="monospace" font-size="17">
      <path d="M18 316v7h80v-7M58 316v7" stroke="currentColor" stroke-width="2" fill="none"/>
      <text x="33" y="312">40 km</text>
      <text x="452" y="30" text-anchor="middle">N</text>
      <path d="M452 35l-8 25 8-5 8 5Z"/><path d="M452 35v20l8 5Z" fill="#598585"/>
      <rect x="409" y="165" width="10" height="10" stroke="#fff" stroke-width="2" fill="#092c33"/>
      <text x="466" y="197" text-anchor="end" font-family="sans-serif" stroke="#183937" stroke-width="5" paint-order="stroke">${t('港口','Port')}</text>
    </g>`
}

function chart(q,t) {
  const rings = q.stations.map((a,i)=>`<g data-ring="${i}" visibility="hidden" stroke="${a.color}" fill="none">
    <circle cx="${a.x}" cy="${a.y}" r="${2*a.radius}" stroke="#021017" stroke-width="7.8" opacity=".78"/>
    <circle cx="${a.x}" cy="${a.y}" r="${2*a.radius}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="${['none','11 5','3 4'][i]}"/>
  </g>`).join('')
  const marks = q.stations.map(a=>`<g transform="translate(${a.x} ${a.y})">
    <circle r="24" fill="#05242d" opacity=".72"/>
    <path d="M0-21L21 16H-21Z" fill="${a.color}" stroke="#04252c" stroke-width="2" stroke-linejoin="round"/>
    <text fill="#04252c" text-anchor="middle" y="10" font-family="Arial,sans-serif" font-weight="bold" font-size="19">${a.name}</text>
  </g>`).join('')
  const pins = q.sites.map((a,i)=>`<button type="button" class="ob-pin" data-site="${i+1}" data-x="${a.x}" data-y="${a.y}" disabled
    aria-label="${t('候选点','Site ')}${i+1}" style="left:${a.x/4.8}%;top:${a.y/3.52}%">
    <span>${i+1}</span></button>`).join('')
  return `<div class="ob-chart" role="group" aria-label="${t('震中候选点','Candidate epicenters')}">
    <svg aria-hidden="true" viewBox="0 0 480 352">${bathymetry(t)}${rings}${marks}</svg>
    ${pins}
  </div>`
}

const style = `
.ob-scope{box-sizing:border-box;container:obs / inline-size;pointer-events:auto;touch-action:pan-y;width:100%;height:100%;max-height:100dvh;overflow:auto;overscroll-behavior:contain;scrollbar-color:#418479 #061d23;background:#00111aa6;display:flex;padding:clamp(6px,2vmin,26px);color:#eefaf7;font:clamp(15px,1.08vw,20px)/1.4 Arial,"Microsoft YaHei",system-ui,sans-serif;--ob-mint:#98f4d1;--ob-dim:#add0cd;--ob-wire:#9be5d23d;--ob-mono:ui-monospace,"SFMono-Regular",Consolas,monospace}
.ob-scope *{box-sizing:border-box}
.ob-scope [hidden]{display:none!important}
.ob-scope .ob-unit{width:min(100%,63em);flex:none;margin:auto;border:1px solid #699b96;background:linear-gradient(130deg,#0c363a 0%,#06262c 54%,#041c24);box-shadow:0 20px 80px #0009,inset 0 2px #c5fff023;padding:1.35em 1.55em}
.ob-scope .ob-head,.ob-scope .ob-line{display:flex;align-items:center;gap:.65em;justify-content:space-between}
.ob-scope .ob-head{border-bottom:1px solid var(--ob-wire);padding-bottom:1em;margin-bottom:1.15em}
.ob-scope .ob-head>svg{width:3em;color:var(--ob-mint)}
.ob-scope .ob-title{flex:1}
.ob-scope .ob-title b{display:block;font-size:1.65em;line-height:1.17;letter-spacing:.01em}
.ob-scope .ob-kicker{color:var(--ob-mint);font:700 .78em/1.7 var(--ob-mono);letter-spacing:.12em;text-transform:uppercase}
.ob-scope .ob-progress{font:700 .9em var(--ob-mono);color:var(--ob-dim);white-space:nowrap}
.ob-scope button{pointer-events:auto;touch-action:manipulation;cursor:pointer;min-height:46px;border:1px solid #82c4bb8c;background:#123e42;color:#f0fffb;font:inherit;line-height:1.3;padding:.55em .8em;border-radius:4px;transition:background .16s,border-color .16s}
.ob-scope button:disabled{opacity:1;cursor:default}
.ob-scope button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.ob-scope button:active:not(:disabled){transform:scale(.97)}
.ob-scope button.ob-exit{color:#ceedeb;background:transparent;border-color:var(--ob-wire);font-size:.95em}
.ob-scope .ob-grid{display:grid;grid-template-columns:minmax(0,1.14fr) minmax(0,1fr);gap:1.35em;align-items:start}
.ob-scope .ob-chart{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 5% 15%,#216465,#052337 52%,#073040);border:1px solid #83c5be88;box-shadow:0 3px 14px #00171952}
.ob-scope .ob-chart>svg{display:block;width:100%;height:auto}
.ob-scope .ob-chart:after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 25px #0005;pointer-events:none}
.ob-scope [data-ring][visibility=visible]{animation:ob-appear .42s ease-out}
.ob-scope button.ob-pin{position:absolute;margin:-23px 0 0 -23px;width:46px;height:46px;min-height:46px;border:0;padding:0;display:grid;place-items:center;border-radius:50%;background:none;overflow:visible}
.ob-scope .ob-pin:before{content:"";width:10px;height:10px;border:2px solid #fff;border-radius:50%;background:#001923aa;box-shadow:0 0 0 2px #001c2499}
.ob-scope .ob-pin span{position:absolute;bottom:65%;left:64%;border-radius:50%;display:grid;place-items:center;font:700 16px var(--ob-mono);color:#062931;background:#fff;width:24px;height:24px;box-shadow:0 2px 6px #071e28}
.ob-scope .ob-pin:is([data-site="1"],[data-site="2"]) span{left:11px;bottom:32px}
.ob-scope .ob-pin:disabled:not(.ob-lock) span{display:none}
.ob-scope .ob-pin:disabled:not(.ob-lock):before{opacity:.55;transform:scale(.58)}
.ob-scope .ob-pin:enabled{box-shadow:inset 0 0 0 1px #edfff993;background:#a1f8e81a}
.ob-scope .ob-pin.ob-lock:before{background:#fff;box-shadow:0 0 0 6px #80f4c5a0,0 0 25px #89ffd6}
.ob-scope .ob-pin.ob-lock span{background:var(--ob-mint)}
.ob-scope .ob-pin.ob-lock:after{content:"";position:absolute;inset:4px;border-radius:100%;border:2px solid var(--ob-mint);animation:ob-pulse 2.4s ease-out infinite}
.ob-scope .ob-meta{margin-top:.7em;font-size:.9em;color:var(--ob-dim)}
.ob-scope .ob-meta strong{color:var(--ob-mint)}
.ob-scope .ob-meta .ob-line{gap:.35em}
.ob-scope .ob-note{border-top:1px solid var(--ob-wire);margin-top:.8em;padding-top:.7em;color:var(--ob-dim);font-size:.92em}
.ob-scope .ob-panel{display:grid;gap:.55em;min-width:0}
.ob-scope .ob-station{display:flex;align-items:center;gap:.72em;border:1px solid var(--ob-wire);padding:.52em .78em;background:#00192199}
.ob-scope .ob-station[data-active]{border-color:var(--ink-station);box-shadow:inset 0 0 28px #79eab11c}
.ob-scope .ob-id{font:700 1.44em var(--ob-mono);color:var(--ink-station)}
.ob-scope .ob-trace{flex:1;min-width:0}
.ob-scope .ob-trace .ob-line{font:600 .96em var(--ob-mono);gap:.16em;white-space:nowrap}
.ob-scope .ob-trace svg{display:block;width:100%;height:2.05em;margin-top:.27em;color:var(--ink-station)}
.ob-scope .ob-range{color:var(--ink-station);font-size:.9em}
.ob-scope .ob-prompt{line-height:1.45;margin:.2em 0;font-weight:bold}
.ob-scope .ob-prompt:focus{outline:none}
.ob-scope .ob-station:not([data-p-done]) .ob-p,.ob-scope .ob-station:not([data-s-done]) :is(.ob-s,.ob-span){visibility:hidden}
.ob-scope .ob-strip{position:relative;display:block}
.ob-scope [data-active] .ob-strip{cursor:crosshair;touch-action:manipulation}
.ob-scope [data-active] .ob-trace svg{height:5.5em;background:#03151d}
.ob-scope .ob-nib,.ob-scope .ob-axis{display:none}
.ob-scope [data-active] .ob-nib{display:block;position:absolute;inset:0 auto 0 0;width:2px;background:#ffcb84;box-shadow:0 0 7px #ffa33a80;pointer-events:none}
.ob-scope [data-active] .ob-axis{display:block;position:relative;height:1.14em;color:var(--ob-dim);font: .8em var(--ob-mono)}
.ob-scope .ob-axis span{position:absolute;transform:translateX(-50%)}
.ob-scope .ob-buttons{display:grid;grid-template-columns:auto 1fr auto;gap:.45em}
.ob-scope button[data-lock]{color:#fed491;font:600 1em var(--ob-mono);padding:.4em .2em}
.ob-scope .ob-info{font-size:.93em;color:var(--ob-dim)}
.ob-scope .ob-info[data-error]{color:#ffb69f}
.ob-scope button.ob-miss{color:#ffb69f;border-color:#ff9778;background:#572d29}
.ob-scope .ob-bulletin{display:grid;gap:.54em;padding:.8em 1em;border:1px solid var(--ob-wire);background:#051c23;color:#d4edec}
.ob-scope .ob-bulletin b{color:#ffd298;font:700 1.25em var(--ob-mono)}
.ob-scope button[data-report]{display:flex;width:100%;align-items:center;justify-content:space-between;gap:.7em;text-align:left;min-height:3.3em}
.ob-scope button[data-report]:after{content:"›";font-size:1.35em;color:var(--ob-mint)}
@media(hover:hover){
 .ob-scope button:enabled:hover{background:#24665e;border-color:#b5f9db;color:white}
 .ob-scope button.ob-pin:enabled:hover{background:#cfffe839;box-shadow:inset 0 0 0 2px white}
}
@keyframes ob-appear{from{opacity:0}to{opacity:1}}
@keyframes ob-pulse{from{opacity:.9;transform:scale(.6)}to{opacity:0;transform:scale(2.7)}}
@media(prefers-reduced-motion:reduce){.ob-scope *,.ob-scope *:after{animation:none!important;transition:none!important}}
@container obs (max-width:830px){
 .ob-scope .ob-unit{font-size:14px;padding:.8em}
 .ob-scope .ob-grid{gap:.8em;grid-template-columns:1fr 1fr}
 .ob-scope .ob-head{padding-bottom:.6em;margin-bottom:.7em}
 .ob-scope .ob-station{padding:.48em .55em;gap:.55em}
}
@container obs (max-width:640px){
 .ob-scope .ob-unit{max-width:32em;padding:.64em}
 .ob-scope .ob-grid{grid-template-columns:100%;gap:.55em}
 .ob-scope .ob-head>svg,.ob-scope .ob-note{display:none}
 .ob-scope .ob-title b{font-size:1.37em}
 .ob-scope .ob-kicker{letter-spacing:.06em}
 .ob-scope .ob-meta{margin:.4em 0 0}
 .ob-scope .ob-panel{gap:.4em}
 .ob-scope .ob-trace svg{height:1.65em;margin-top:.12em}
 .ob-scope .ob-station{padding:.32em .55em}
 .ob-scope .ob-chart{max-width:360px;margin:auto}
 .ob-scope .ob-progress{font-size:.84em}
 .ob-scope [data-phase="report"] .ob-chart{max-width:265px}
}
@media(max-height:520px) and (orientation:landscape){
 .ob-scope .ob-unit{font-size:14px;padding:.55em .8em}
 .ob-scope .ob-head{margin-bottom:.55em;padding-bottom:.42em}
 .ob-scope .ob-title{display:flex;align-items:center;gap:.8em}
 .ob-scope .ob-title b{font-size:1.32em}
 .ob-scope .ob-panel{gap:.35em}
 .ob-scope .ob-station{padding:.3em .62em}
 .ob-scope .ob-trace svg{height:1.55em;margin-top:.1em}
 .ob-scope .ob-chart{max-width:380px;margin:auto}
 .ob-scope .ob-note{display:none}
 .ob-scope .ob-bulletin{gap:.3em;padding:.55em .8em}
}
`

/** Mount one self-contained drill. Only submitted wrong answers cost first pass. */
export function observatory(container, english, seed, onWin, onCancel) {
  const t = (cn,en) => english ? en : cn
  const q = exercise(seed)
  let index = 0, first = true, closed = false
  const title = t('三站定位震中','Locate the epicenter')
  const note = t('海底地震仪记录海床振动。岩石里 P 波先到，S 波后到。间隔越长，震源越远。','The stations sense ground motion. In rock, P arrives before S. A longer gap means a more distant source.')
  const unit = container.ownerDocument.createElement('div')
  unit.className = 'ob-scope'
  unit.lang = english ? 'en' : 'zh-CN'
  unit.innerHTML = `<style>${style}</style>
    <section class="ob-unit" data-phase="time" data-depth="${q.depth}">
      <div class="ob-head">
        <svg viewBox="0 0 55 45" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M0 23H12L17 14 23 33 29 3 35 41 40 18 44 23H55"/><path opacity=".4" d="M2 6H16M2 39H16M41 6H53M41 39H53"/></svg>
        <div class="ob-title"><div class="ob-kicker">OBS　/　${t('海底台网演练','Network drill')}</div><b role="heading" aria-level="2">${title}</b></div>
        <span class="ob-progress">01 / 02</span>
        <button type="button" data-cancel class="ob-exit">${t('脱离','Detach')}</button>
      </div>
      <div class="ob-grid">
        <div>${chart(q,t)}
          <div class="ob-meta"><div class="ob-line"><strong class="ob-count"></strong><span>${t('海床下','Below seabed')} ${q.depth} km</span></div></div>
          <div class="ob-note">${note}</div>
        </div>
        <div class="ob-panel"></div>
      </div>
    </section>`
  container.replaceChildren(unit)
  const get = s => unit.querySelector(s)
  const panel = get('.ob-panel')
  const box = get('.ob-unit')
  const pin = i => get('[data-site="'+(i+1)+'"]')
  const prompt = text => `<div class="ob-prompt" tabindex="-1">${text}</div>`
  const info = text => `<div class="ob-info" role="status" aria-live="polite" tabindex="-1">${text}</div>`
  const records = q.stations.map((a,i)=>`
    <div class="ob-station" style="--ink-station:${a.color}" data-station="${a.name}" data-p="${a.p}" data-s="${a.s}" data-x="${a.x}" data-y="${a.y}">
      <span class="ob-id">${a.name}</span>
      <div class="ob-trace">
        <div class="ob-line"><span data-reading="p">P —</span><span data-reading="s">S —</span>
          <span class="ob-range"></span></div>
        <div class="ob-strip" data-length="${q.end}">${trace(a,q.end,i)}<i class="ob-nib"></i></div>
        <div class="ob-axis">${range(Math.floor((q.end-1)/5)+1,j=>'<span style="left:'+j*500/q.end+'%">'+j*5+'</span>').join('')}</div>
      </div>
    </div>`).join('')
  panel.innerHTML = records+'<div class="ob-next"></div>'+info('')
  let cursor=0, phase='p'
  const move = v => {
    cursor = Math.min(q.end,Math.max(0,Math.round(v*2)/2))
    get('[data-active] .ob-nib').style.left=100*cursor/q.end+'%'
    get('[data-lock]').textContent=t('标记 ','Pick ')+phase.toUpperCase()+'  '+cursor.toFixed(1)+' s'
  }
  function mark() {
    const a=q.stations[index], record=get('[data-active]'), status=get('.ob-info')
    if(Math.abs(cursor-a[phase])>1){
      first=false
      status.setAttribute('data-error','')
      status.textContent=(cursor<a[phase]?t('偏早。','Early. '):t('偏晚。','Late. '))+
        (phase==='p'?t('找平静段结束、第一串小波刚起跳的位置。','Look where the quiet line first breaks.'):t('找第二串波突然变大的起点。','Find the onset of the louder second packet.'))
      return
    }
    status.removeAttribute('data-error')
    record.querySelector('[data-reading="'+phase+'"]').textContent=phase.toUpperCase()+' '+a[phase].toFixed(1)+' s'
    record.setAttribute('data-'+phase+'-done','')
    if(phase==='p'){
      phase='s'
      move(a.p+1)
      get('.ob-prompt').textContent=t(a.name+' 站 · 标出第二次起振 S',a.name+' · Mark the S arrival')
      status.textContent=t('再点幅度明显变大的起点。每格 5 秒。','Tap where the larger packet begins. Grid spacing is 5 s.')
      return
    }
    record.removeAttribute('data-active')
    record.querySelector('.ob-range').textContent = 'Δ '+a.gap+' s · '+Math.round(a.radius)+' km'
    get('[data-ring="'+index+'"]').setAttribute('visibility','visible')
    index++
    step()
  }
  const aim = e => {
    const strip=e.target.closest('[data-active] .ob-strip')
    if(!strip)return false
    const r=strip.getBoundingClientRect()
    move((e.clientX-r.left)*q.end/r.width)
    return true
  }
  unit.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')aim(e)})
  function step() {
    const a = q.stations[index]
    get('.ob-count').textContent = '△ '+t('海底地震仪','OBS')+'　'+index+' / 3'
    const next = get('.ob-next')
    const status = get('.ob-info')
    status.removeAttribute('data-error')
    if (a) {
      get('[data-station="'+a.name+'"]').setAttribute('data-active','')
      phase='p'
      next.innerHTML = prompt(t(a.name+' 站 · 标出第一次起振 P',a.name+' · Mark the P arrival'))+
        '<div class="ob-buttons"><button type="button" data-move="-1">−1 s</button><button type="button" data-lock></button><button type="button" data-move="1">+1 s</button></div>'
      move(0)
      status.textContent = t('点击波形上小波开始的位置。也可用左右键移标，回车确认。','Tap the start of the first small packet, or use arrows and Enter.')
    } else {
      box.dataset.phase = 'locate'
      unit.scrollTop = 0
      next.innerHTML = prompt(t('点选三条圆周共同经过的编号。','Tap the numbered point on all three circles.'))
      status.textContent = t('每个圈给出一站的可能范围。三站共同锁定一个震中。','One circle gives possible locations. All three together locate the epicenter.')
      q.sites.forEach((_,i)=>{ pin(i).disabled = false })
    }
    get('.ob-prompt').focus({preventScroll:true})
  }

  const reports = {
    escalate:t('立即上报海啸风险，请中心评估预警','Flag tsunami risk for immediate warning assessment'),
    monitor:t('常规上报，继续监测水位','File a routine report and keep monitoring sea levels'),
    relay:t('转发中心已确认的海啸观测通报','Relay the center’s confirmed tsunami detection')
  }
  function briefing() {
    box.dataset.phase = 'report'
    q.sites.forEach((_,i)=>{
      pin(i).disabled = true
      if (i===q.epicenter) pin(i).classList.add('ob-lock')
      else pin(i).hidden = true
    })
    get('.ob-title b').textContent = t('海啸预警研判','Tsunami assessment')
    get('.ob-progress').textContent = '02 / 02'
    get('.ob-count').textContent = '◎ '+t('震中已锁定 · ','Epicenter · ')+(q.epicenter+1)
    get('.ob-note').textContent = t('地震波比海啸传播得快。预警中心可先用地震参数评估风险，再用深海压力计和验潮站的水位资料更新判断。',
      'Seismic waves outrun tsunamis. Warning centers can assess risk early and update it with deep-ocean pressure and coastal sea-level data.')
    const quiet = q.sea==='quiet'
    const mechanism = quiet ?
      t('以水平走滑为主，未见大范围海床升降。','Mostly horizontal slip. No sign of widespread seafloor uplift or drop.') :
      t('浅层逆冲，大片海床突然抬升。','Shallow thrust fault. A broad area of seabed rose abruptly.')
    const evidence = {
      pending:t('深海水位数据尚未传回。','Deep-ocean readings are still pending.'),
      quiet:t('水位站暂未报告异常。','No unusual sea levels reported so far.'),
      confirmed:t('预警中心已用多站水位记录确认海啸。','The warning center has verified a tsunami on multiple water-level records.')
    }
    panel.innerHTML = `<div class="ob-bulletin" data-mw="${q.mw}" data-sea="${q.sea}">
      <div class="ob-line"><span>${t('区域台网补报','Regional update')}</span><b>Mw ${q.mw}</b></div>
      <div>${mechanism}</div><div>${evidence[q.sea]}</div></div>
      ${prompt(t('给岸上的值班员发哪条消息？','Which message goes to the shore team?'))}
      ${q.order.map(r=>`<button type="button" data-report="${r}">${reports[r]}</button>`).join('')}
      ${info(t('大范围海床骤升降能推动海水。仅凭 P/S 到时无法确认海啸。','Sudden, widespread seabed motion can lift water. P/S times alone cannot confirm a tsunami.'))}`
    unit.scrollTop = 0
    get('.ob-prompt').focus({preventScroll:true})
  }
  function miss(button,message) {
    first = false
    button.classList.add('ob-miss')
    button.disabled = true
    const status = get('.ob-info')
    status.setAttribute('data-error','')
    status.textContent = message
    status.focus({preventScroll:true})
  }
  function finish(won) {
    if (closed || unit.parentNode !== container) return
    closed = true
    unit.remove()
    if (won) onWin(first)
    else onCancel()
  }
  unit.addEventListener('keydown',e=>{
    e.stopPropagation()
    if (box.dataset.phase==='time') {
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(cursor+(e.key==='ArrowLeft'?-.5:.5))}
      if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();mark()}
    }
    if (e.key==='Escape') { e.preventDefault(); finish(false) }
  })
  unit.addEventListener('click',e=>{
    e.stopPropagation()
    if (!closed && aim(e)) return mark()
    const button = e.target.closest('button')
    if (closed || !button || !unit.contains(button) || button.disabled) return
    const d = button.dataset
    if ('cancel' in d) return finish(false)
    if (d.move && box.dataset.phase==='time') return move(cursor+Number(d.move))
    if ('lock' in d && box.dataset.phase==='time') return mark()
    if (d.site && box.dataset.phase==='locate') {
      const i = +d.site-1
      if (i===q.epicenter) return briefing()
      const errors = q.stations.map(a=>distance(q.sites[i],a)/2-a.radius)
      const j = errors.map(Math.abs).indexOf(Math.max(...errors.map(Math.abs)))
      const name = letters[j]
      miss(button,t(d.site+' 号点离 '+name+' 站太'+(errors[j]>0?'远':'近')+'，再看 '+name+' 圈。',
        'Site '+d.site+' is too '+(errors[j]>0?'far from ':'close to ')+name+'. Check its circle.'))
    } else if (d.report && box.dataset.phase==='report') {
      if (d.report===q.report) return finish(true)
      miss(button,q.sea==='confirmed' ?
        t('中心已经用水位实测确认海啸，岸上需要这条最新通报。','The center has verified a tsunami. Shore needs that update.') :
        d.report==='relay' ? t('还没有经中心确认的海啸水位记录。','There is no verified tsunami observation yet.') :
        q.sea==='pending' ? t('强震让大片海床骤升。应尽快提示风险，无需等水位回传。','A major quake lifted a wide area. Flag the risk before water data arrive.') :
        t('这次地震较小，海床主要水平移动。直接引发海啸的可能性低，仍需监测。','Small, mainly horizontal slip makes a direct tsunami unlikely. Keep monitoring.'))
    }
  })
  step()
}
