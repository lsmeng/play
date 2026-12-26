// A blade travels between three heights. -1 is a flexible entry or an open stance.
export const lines=[['上','High'],['中','Mid'],['下','Low'],['通','Any']]
export const edges=[[1,2],[0,2],[-1,1],[2,0],[-1,1],[1,0],[2,0],[0,1],[0,1],[1,2],[-1,0],[2,1]]
const tactics=[
 ['探马','Scout'],['伏刀','Ambush'],['回身','Reversal'],['锁喉','Choke'],
 ['沉斧','Sunk axe'],['冲阵','Charge'],['重甲','Bulwark'],['追魂','Hunt'],['钩镰','Hook'],
 ['双戟','Twin blades'],['逐雪','Snow rush'],['寒芒','Glint'],['勒马','Rein in'],['挑灯','Beacon'],
 ['辕门','Halberd'],['锦帆','Full sail'],['拒马','Pikes'],['战鼓','War drum'],['塔影','Echo'],
 ['连环','Chains'],['听铃','Chime'],['困城','Siege'],['飞骑','Lance'],['寒铁','Iron'],
 ['暗灯','Blackout'],['移星','Polarity'],['穿杨','Volley'],['卷潮','Riptide'],['纵火','Kindle'],['浪墙','Seawall'],['钩索','Grapple'],['冲船','Board'],['缚桨','Bind'],['引火','Ignite'],['逆波','Undertow']
]
const asks={
 any:['落刀','Finish'],second:['第二招','2nd only'],brace:['先有甲','Guard first'],chain:['连招','Link'],red:['赤招','Ember'],steel:['玄招','Steel'],jade:['碧招','Jade'],scar:['先留痕','Scar first'],repeat:['同色','Repeat'],quick:['零步','Free'],temper:['淬炼','Tempered'],open:['破甲后','Strip first'],first:['首招','Opener'],switch:['换色','Switch'],late:['用尽步','Last step']
}
export function tell(s){
 const f=s.f,id=f.foe,n=f.turn-1
 let key=['any','chain','any','switch','second','first','open','brace','chain','brace','red','scar','switch','late',
 'chain',n%2?'late':'first','open',n%3===2?'first':'late','steel','repeat','jade',s.hp<s.max/2?'red':'brace',n?'chain':'first','temper','quick',n%2?'steel':'red','first','chain','switch','open','late','second','brace',n%2?'steel':'jade','repeat'][id]
 let line=([2,0,1][f.intent]+(n+id)%3)%3
 if(!s.book&&!s.chapter&&!s.row){key='any';line=[2,0,1][n%3]}
 if(id===4)line=[0,2,1][n%3]
 if(id===9)line=[2,0,1][n%3]
 if(id===14){
 line=[1,2,0][(n+ +!!f.rage)%3]
 if(f.rage){key='switch';f.hit+=3}
 }
 if(id===32)f.shell+=7
 if(id===33)f.hit+=n*2
 if(id===34&&!n)f.hit+=6
 if(id===18){line=n%2?1:0;f.hit+=4}
 if(id===20){line=n%2?2:1;f.hit+=4}
 if(id===22){line=n%2?2:0;f.hit+=4}
 if(id===24){line=1;if(!s.deck.some(v=>[2,7].includes(v%12)))key='chain'}
 if(id===25)line=n%2?0:2
 f.need=key;f.line=line;f.broken=false;f.stance=-1;f.chain=0
 if([6,16,29].includes(id))f.armor+=6
 if(id===4)f.hit+=4
 if(id===9)f.hit+=5
 if(id===14||id===25)f.hit+=3
 if(id===15&&n%2)f.hit+=6
 if(id===17&&n%3===2)f.hit+=7
 if(id===19)f.hit+=n*2
 if(id===20&&n%2)f.shell+=7
 if(id===21&&s.hp>=s.max/2)f.armor+=6
 if(id===22&&!n)f.hit+=8
 if(id===23){f.armor+=4;if(!s.deck.some(v=>v>=144))f.need='open'}
 if(id===24)f.shell+=5
}
export function opening(f,en=0){
 let miss=f.need==='second'&&f.count>=2||f.need==='first'&&f.count
 return {name:tactics[f.foe][en],ask:miss?['闭势','Closed'][en]:asks[f.need][en],miss:!!miss}
}
export const fits=(f,c)=>f.stance<0||c.from<0||c.from===f.stance
export function readBlade(s,c,swap){
 const f=s.f
 const ok={any:true,second:f.count===1,brace:f.guard>0,chain:f.stance>=0,red:c.k===0,steel:c.k===1,jade:c.k===2,scar:f.scar>0,repeat:f.last===c.k,quick:!c.cost,temper:c.id>=144,open:!f.armor,first:!f.count,switch:swap,late:c.cost===f.step}
 const cut=!f.broken&&f.line===c.to&&!!ok[f.need]&&fits(f,c)
 const link=f.stance>=0&&fits(f,c)
 const parry=cut?Math.min(f.hit,f.r===2?10:6):0
 // Only an unbroken warlord can punish a missed window.
 const risk=!cut&&!f.broken&&(
 f.foe===4&&f.count===1?5:f.foe===9&&!f.guard&&c.k===0?4:
 f.foe===14&&f.last===c.k?5:f.foe===19&&swap?2:
 f.foe===20&&c.cost===2?4:f.foe===24&&c.cost===2?3:0)
 return {cut,link,parry,risk:+risk,from:f.stance,to:c.to,line:f.line}
}
export function pivot(s){
 const f=s.f
 if(s.page!=='fight'||f.stance<0||(!f.step&&f.tide<2))return
 const x={pivot:true,from:f.stance,to:-1,line:f.line}
 if(f.tide>=2)f.tide-=2
 else f.step--
 f.stance=-1;f.chain=0
 return x
}
export const clues={
 0:['落刀对准破绽，可卸力并得势','Finish at the opening to soften the blow and gain tide'],
 4:['第二招若未破势，敌伤 +5','Second form only. Miss and he hits +5'],
 9:['先架甲再破戟，未破时空甲出赤敌伤 +4','Guard first. Before break, unguarded red adds 4 enemy hit'],
 14:['连招破戟，未破时同色失手敌伤 +5，半血改换色','Link to break. Repeating without a break adds 5 enemy hit. Switch at half HP'],
 15:['退潮抢首招，涨潮耗尽步','Open at ebb, spend last step at flood'],
 16:['先卸甲，再击破绽','Strip armor before the break'],
 17:['前两合用尽步，第三合抢首招','Spend all steps, open on beat three'],
 18:['用玄牌破塔影','Steel breaks the echo'],
 19:['同色断缆，未破时换色敌伤 +2','Repeat to break. Before break, switching adds 2 enemy hit'],
 20:['碧牌消音，未破时两步招失手敌伤 +4','Jade silences. A 2-step miss before break adds 4 enemy hit'],
 21:['自身血量不足一半时用赤，否则先架甲','Guard first, use red below half your HP'],
 22:['首合抢攻，之后连招','Open first, then link'],
 23:['淬炼破寒铁，无淬炼先卸甲','Temper to break, or strip armor if none'],
 24:['零步破灯，无则连招。未破时两步招失手敌伤 +3','Free forms or link if none. A 2-step miss before break adds 3 enemy hit'],
 25:['单合赤破，双合玄破','Odd turns ember, even turns steel']
}
