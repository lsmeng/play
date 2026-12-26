import {books,heroes,tell} from './rules-tc26.mjs'
export const get=k=>{try{return localStorage.getItem('ride2'+k)}catch{}}
export const put=(k,v)=>{try{localStorage.setItem('ride2'+k,v);return true}catch{return false}}
export function read(k,fallback=null){try{return JSON.parse(get(k))??fallback}catch{return fallback}}
export const presets=[
 ['Space','KeyF','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7'],
 ['KeyE','KeyR','KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ'],
 ['Enter','KeyQ','KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN','KeyM']
]
export const opts={tier:0,volume:4,key:0,font:0,color:0,shake:0,guide:1,...read('opts',{})}
export const profile={marks:[],forms:[],wins:[],...read('vault',{})}
export const badges=[
 ...books.map((b,i)=>[b[0][0]+'印',b[0][1], '完成卷 '+(i+1),'Clear book '+(i+1),s=>s.page==='win'&&s.book===i]),
 ...heroes.map((h,i)=>[h[2],h[3],h[0]+' 带队通关','Clear with '+h[1],s=>s.page==='win'&&s.h===i]),
 ['出鞘','Draw steel','初次出招','Play a form',s=>s.plays>0],
 ['破阵','Breakthrough','赢得第一战','Win a duel',s=>s.wins>0],
 ['铁衣','Ironclad','一合积甲 20','Reach 20 guard',s=>s.f?.guard>=20],
 ['千创','Death by cuts','叠加 10 痕','Reach 10 scars',s=>s.f?.scar>=10],
 ['长虹','Full tide','施放绝技','Use an art',s=>s.arts>0],
 ['连星','Seven stars','一卷发动 7 次绝技','Use 7 arts in a run',s=>s.arts>=7],
 ['百金','Deep pockets','持有 100 钱','Carry 100 coins',s=>s.gold>=100],
 ['青锋','Fine edge','拥有 4 张淬炼牌','Hold 4 tempered cards',s=>s.deck.filter(i=>i>=144).length>=4],
 ['守关','The watch','胜一位守将','Defeat a keeper',s=>s.items.length>0],
 ['虎口','Fierce','战胜强敌','Defeat an elite',s=>s.f?.r===1&&s.page==='reward'],
 ['无伤','Unscathed','击破守将回血后满血','At full HP after a keeper',s=>s.node==='boss'&&['reward','win'].includes(s.page)&&s.hp===s.max],
 ['百招','A hundred moves','一卷出招 100 次','Play 100 moves in a run',s=>s.plays>=100],
 ['藏书','Library','历次收集 48 招','Collect 48 forms',()=>profile.forms.length>=48],
 ['险峰','The high road','险途通关','Win on Veteran',s=>s.page==='win'&&s.mode],
 ['日行','Daybreak','每日通关','Complete a daily ride',s=>s.page==='win'&&s.trial===1],
 ['迎刃','The gauntlet','强攻通关','Win the assault challenge',s=>s.page==='win'&&s.trial===2],
 ['雁归','All roads','十二卷通关','Clear all twelve books',()=>profile.wins.length===12]
]
export function collect(s){
 let awards=[]
 if(s.page==='win'&&!profile.wins.includes(s.book))profile.wins.push(s.book)
 for(let id of s.deck)if(!profile.forms.includes(id%144))profile.forms.push(id%144)
 for(let [i,b] of badges.entries())if(!profile.marks.includes(i)&&b[4](s)){
 profile.marks.push(i);awards.push(i)
 }
 put('vault',JSON.stringify(profile))
 return awards
}
export const slotKey=i=>Number(i)?'save'+i:'save'
export function saved(i){
 const s=read(slotKey(i))
 if(!s||!Array.isArray(s.deck)||!heroes[s.h]||!s.page||!books[s.book||0])return null
 if(s.page==='fight'&&!s.f.need)tell(s)
 return {book:0,trial:0,turns:0,arts:0,origin:s.seed,...s}
}
export function daily(){
 const d=new Date().toISOString().slice(0,10),seed=Number(d.replaceAll('-',''))
 return {d,seed,h:(seed*7+3)%4,book:(7*seed+Math.floor(seed/11))%12}
}
