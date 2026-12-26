import {labels,names,start,tick} from './game.js'
export const schemes=[
 ['破三阵再反击异兽，每颗余珠奖 2500 分','Break three seals and counter. Each ball left adds 2500.'],
 ['90 秒击败异兽，接稳定击撞靶奖 12000','90s to win. Cradle shots earn 12,000 on target.'],
 ['与山海纪最高分录像同种子竞分','Race the best Journey replay on the same seed.'],
 ['本地今日一次，退回标题后可续','One daily run. Resume from title.'],
 ['加重力、各阵多一击，限时 135 秒','Extra gravity, one more hit per phase. 135s.'],
 ['三次发球机会，每次双珠出发','Three lives. Launch twin balls.'],
 ['仅一颗珠，开球前五秒仍有护珠','One life. Five-second launch save.'],
 ['回看本台山海纪最高分的一局','Watch the best Journey run.'],
 ['携八珠走十域，路口任选其一，沿途拾取法器','Eight lives across ten lands. Choose routes and relics.'],
 ['单象两珠，合象一珠，每阵护珠一次。胜得一星。','Two lives for one sky. Dual skies: one life, one save per phase.']
]
export const lores=[
 ['钟山的日轮沉入海底。你拾起一枚玉珠，沿九尾的足迹，追回失落的十刻。','The sun sank into the sea. Follow the fox and recover the ten lost hours.'],
 ['狐火照见倒流的海。旋龟背上，刻着第一张天图。','Foxfire shows a reversed sea. A star map sleeps on a shell.'],
 ['石纹尽处，雷泽无人。只有夔的独足，踏着群钟的余音。','A lone hoof rings the last bells at the end of the stone trail.'],
 ['扶桑树上的日光裂为三颗。莫让最后一颗坠海。','Three sparks of sun hang in the mulberry tree. Catch them.'],
 ['开明兽守着天门。移开山岳，才看得清门后的夜。','Beyond the mountains, the open gate leads into the night.'],
 ['门后没有太阳。应龙说，烛龙闭眼，是为了让大火熄灭。','No sun. The dragon closed its eyes to smother a wildfire.'],
 ['干旱未退。借来羽渊的雨，让毕方在湿润的树梢停脚。','Bring the rain to the scorched woods so the crane can land.'],
 ['海底有一条比山还长的鱼，背上结着一整夜的霜。','A great fish carries the frost of an endless night.'],
 ['刑天从不沉睡。接住他的斧头，问清通往白昼的路。','The sleepless warrior guards the path to daylight.'],
 ['十刻归位，只欠一次呼吸。把昼与夜一同还给烛龙。','One breath remains. Return both day and night to the dragon.']
]
export const tips=[
 ['唤灵定住亮台。兽醒后挥板蓄势，唤灵显出狐心。','Freeze the light. Charge with a flip, reveal the heart.'],
 ['让珠入涡，三秒内对准亮甲按唤灵。','Enter the spiral. Release toward the lit shell in 3s.'],
 ['按数字谱敲亮钟。唤灵让三钟换音，兽醒后按提示转钟。','Follow the number score. Transpose the bells when prompted.'],
 ['唤灵分珠。保持双珠击日，兽醒后三珠击日，每击献一珠。','Split. Keep two balls for sun hits, then three. Each sun strike costs one.'],
 ['用唤灵切换山峰，打通左右山门。','Shift the blocking peaks to open either gate.'],
 ['唤灵逆流。先过两侧水道，趁潮水撞珠。','Reverse the current. Ride a side lane into the pearl.'],
 ['撞火种，火势满百则败。唤灵降雨，最后须趁雨攻击。','Hit fire. Rain cools the forest. Final hits require rain.'],
 ['唤灵切层。交替潜入和跃起，按箭头打冰与涡。','Dive and surface in turn. Aim at the marked target.'],
 ['斧入红区再唤灵，格挡后限时反击。漏三斧则败。','Parry in red, then strike quickly. Three misses lose.'],
 ['唤灵翻转重力，上下挡板同步。护住两端。','Invert gravity. The same keys control both pairs.']
]
export const relics=[['长生 · 补两珠','Life · gain two balls'],['回潮 · 唤灵冷却缩短两成','Tide · 20% faster recast'],['磐石 · 推台热量减半','Stone · half tilt'],['琉璃 · 碰撞得分翻倍','Glass · double hit points'],['霜华 · 下台反击多两秒','Frost · +2s opening next table'],['孤勇 · 花一珠换五万分','Valor · trade one life for 50,000']]
export function blank(){return {wins:{},high:{},ghost:{},feats:[],save:null,day:'',bestRun:0}}
export function today(){let d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
export function daily(n=today()){// Convert the local civil date to a serial day without DST gaps.
 let day=Date.UTC(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100)/86400000
 return ((day*7+8)%10+10)%10}
export function nextRun(s,index,item){
 let r=start(index,8,(s.seed0*37+index)%2147483647)
 r.left=s.left+(item===0?2:item===5?-1:0)
 r.frost=item===4
 r.path=[...s.path,s.level];r.relics=[...s.relics,item];r.score=s.score+(item===5?50000:0)
 return r
}
export function route(s){
 let options=names.map((_,i)=>i).filter(i=>i!==s.level&&!s.path.includes(i))
 let a=(s.seed0+s.level)%options.length
 return [options[a],options[(a+1)%options.length]].slice(0,Math.min(2,options.length))
}
export function awards(en){
 return names.map(a=>a[2+en]+(en?' · Seal':' · 拓印')).concat(names.map(a=>a[en]+(en?' · No drains':' · 无损')),names.map(a=>a[en]+(en?' · Wrath':' · 逆鳞')),[
 ['初胜','First seal'],['连击十二','Chain 12'],['一局挥中二十次','20 flips hit'],['一局推台十次','10 nudges'],['一局得分十万','100,000 points'],['每日获胜','Daily win'],['孤注获胜','Last stand'],['双生获胜','Twins'],['悬赏获胜','Bounty'],['十印归位','All seals'],['远征十域','Full trek'],['战胜自己的影子','Beat a ghost']].map(a=>a[en]))
}
export function finish(p,s){
 const i=s.level,m=s.mode,w=s.end==='win',key=i+'/'+m+(m===9?'/'+s.sky:''),old=p.high[key]||0,added=[]
 let add=n=>{if(!p.feats.includes(n)){p.feats.push(n);added.push(n)}}
 if(s.maxCombo>=12)add(31)
 if(s.hits>=20)add(32)
 if(s.nudges>=10)add(33)
 if(s.score>=100000)add(34)
 if(w){
  p.wins[key]=true;p.high[key]=Math.max(s.score,old)
  if(m===0){
   if(!p.ghost[i]||s.score>old)p.ghost[i]={record:s.record,seed:s.seed0,score:s.score,t:s.t,...s.first&&{first:1}}
   add(i)
   if(names.every((_,n)=>p.wins[n+'/0']))add(39)
  }
  if(!s.out)add(10+i)
  if(m===4)add(20+i)
  if(m===8&&s.path.length===9){p.bestRun=Math.max(s.score,p.bestRun);add(40)}
  if(m===2&&s.score>p.ghost[i].score)add(41)
  if([3,6,5,1].includes(m))add(35+[3,6,5,1].indexOf(m))
  add(30)
 }
 p.save=null
 return added
}
export function playback(tape,state){
 let r=state.reader||0
 if(tape.record[r]===state.t){state.input=tape.record[r+1];state.reader=r+2}
 tick(state,state.input||0)
}
export const glazes=[
 ['素银','Silver',0,0xffffff],['珊瑚','Coral',3,0xff633c],['翡翠','Jade',7,0x38ffaa],
 ['松蓝','Azure',13,0x43b8ff],['明金','Gold',20,0xffbc25],['紫晶','Amethyst',30,0xc792ff],
 ['霞光','Iris',48,0xff8fde],['星河','Milky way',75,0x9fffff],['赤日','Solar',110,0xff5b0a],['月魄','Moon',160,0xbbccff],['十全','Prism',240,0xffff77]
]
export function renown(p){return p.feats.length+Object.keys(p.wins).filter(k=>k.includes('/9/')).length}
