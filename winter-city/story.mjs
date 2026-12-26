import {days,needsEscort,homes,capacity,cadence,required,names,reply} from './game.mjs'
export const aid=[
 '炉工每三夜送一煤|Furnace crew brings coal every third night',
 '船夫免去逆风煤耗|Boatmen cancel wind costs',
 '修女让医馆多救一人|Sisters heal one more',
 '矿工让工场多清一层|Miners clear an extra layer',
 '邮差隔夜找到避风路|Couriers avoid wind on alternate nights',
 '钟楼每三夜送两粮|Bell keepers bring two food every third night',
 '伤员带来御寒毯，冻伤减一|Blankets save one life per cold ward',
 '缆工隔夜送煤|Riggers supply coal on alternate nights',
 '邻居每夜扫掉一层新雪|Neighbors remove one layer of snowfall',
 '木场隔夜送粮|The mill delivers food on alternate nights',
 '俘虏隔夜送煤|Prisoners deliver coal on alternate nights',
 '把一户人家送回故乡|Bring a family home']
const relief=['给孩子热汤|Feed the children','搭救船夫|Save the crew','烧热病房|Heat the ward','送矿工下井|Lower the miners','让家书抵达|Deliver letters','父子守钟|Keep them together','抢救伤员|Rescue wounded','先放人下来|Lower the refugees','开门收留|Open the door','破门搜救|Break in','救治俘虏|Treat prisoners','接回邻居|Bring them back']
const salvage=['留粮封门|Bar the gate','先拉粮袋|Haul up sacks','保全口粮|Boil food','封井|Seal the well','出城采购|Fetch supplies','派儿子出城|Send his son','夺取辎重|Take stores','先降货篮|Lower the goods','熄灯藏粮|Hide in darkness','留油守夜|Keep oil','占领仓库|Take the depot','留下麦种|Keep the seed']
const news=['','冰面连成一片。去河心接粮橇。|The ice holds. Retrieve the grain.','咳嗽声沿街传开。封住病源。|A cough spreads. Cut the chain.','井水里有敲击声。有人从地下摸进来。|Knocking in the wells. Sappers are below.','今夜有两个人拿着同一枚邮戳。|Two couriers carry the same stamp.','围军熄了烽火。改用钟声传令。|The beacons are dark. Sound the bells.','第一块飞石砸进了北墙。|A boulder hits the north wall.','河口被封。山上还有最后一条索道。|Only the cable can reach the city now.','今夜要摸黑接人。巡兵正在过桥。|Make the rescue in darkness. Patrols cross the bridge.','火星越过了河堤。风要转向了。|Sparks cross the quay. The wind shifts.','敌军少了三顶帐篷。换回我们的人。|Three tents vanished. Bargain for our people.','解冻了。闸门再打不开，河水就会冲进家门。|Thaw. Open the locks before the river swallows us.']
export const letters=[
'炉工阿榛说，城门那边有六个孩子。他们能挤在我家，只求你留一口热汤。|Hazel at the furnace can take in six children from the gate. Can you spare a pot of soup?',
'冰下有灯在晃，是艘没沉到底的船。先拉绳子那头的船夫，还是先拉粮袋？|A light under the ice. The barge is going down. Haul out the crew or the sacks?',
'修女写道，病房只剩最后一筐柴。烧水给病人，还是煮沸整条街的口粮？|One basket of wood remains. Heat the ward or boil the food for the street?',
'敌兵挖到了井底。矿工愿冒险下井救人，前提是把明早的面包带上。|The miners can rescue those trapped by the sappers. They need tomorrow’s bread.',
'邮差藏了一整袋没有寄出的家书。给他马车送信，就要放弃今晚的采购。|A sack of unsent letters. The last cart can deliver them or fetch supplies.',
'守钟人听不见了。他说，要是我儿子能留下来给我打手势，钟就不会停。|The bell keeper has gone deaf. His son could stay to signal him, or go for fuel.',
'北墙裂开了。伤员躺在断墙里，墙外是散落的敌军辎重。雪马上会盖住一切。|Wounded behind the wall, stores outside it. Snow will cover both before dawn.',
'绞盘只准再转一圈。山顶避难所和仓库各有一只吊篮等着下来。|One last turn of the winch. One basket carries refugees, one carries stores.',
'灯灭以后有人敲了三声门。门外是失散的邻居，脚印会把巡兵带来。|Three knocks after dark. Lost neighbors. Their tracks could lead the patrol to our cache.',
'火场里只听得见狗叫。它守着木场一家人的地窖。破门要烧掉备用油。|The dog guards a cellar where a family is trapped. Burn the reserve oil to open it?',
'围军开始撤退。敌营留下了一队冻伤的俘虏和一座没人看守的仓库。|The besiegers withdrew. The frostbitten prisoners and an unguarded depot remain.',
'阿榛把最后一条船留给你。能载回对岸的人，也能载回明年春播的麦种。|Hazel saved one last boat. Bring home the stranded families or next year’s grain.']
export function story(k,s,L,B,icon,quota){
 let alive=s.letters.filter(i=>!i).length
 const head=t=>'<h2>'+icon('mail')+L(t)+'</h2>',p=t=>'<p>'+L(t)+'</p>'
 const choice=i=>{
 let {pop,food,coal}=reply(s,i),signed=n=>n<0?'−'+(-n):n>0?'+'+n:'0'
 return B('a'+i,L((i?salvage:relief)[s.c])+'　'+signed(pop)+' '+L('人|lives')+'　'+signed(food)+' '+L('粮|food')+'　'+signed(coal)+' '+L('煤|coal'),'choice')
 }
 if(k==='letter')return head('写给守城人|To the keeper')+p(letters[s.c])+choice(0)+choice(1)+(s.pop>=homes(s)?p('城内已满，救人只计入救援，不增加人口。|Full city. Rescuing counts as aid but adds no population.'):'')+p(L('救人后三夜各多耗一粮。留下物资，居民上限永久减二至 |Rescue costs 1 extra food for 3 nights. Salvage lowers the cap by two to ')+(homes(s)-2))+p(s.single?'救援会记入纪念章。|Rescues count toward honors.':L(s.c<11?'若救人，下章|Rescue for next watch　':'若救人，|Rescue　')+L(aid[s.c]))
 if(k==='lost')return head(s.pop<=0?'街上没了脚印|No tracks left':'街坊撤离了|The wards fled')+p(s.pop>0&&needsEscort(s)&&s.d>=4?'没有队伍抵达。首夜和第四夜完成现场，随后两夜从队伍所在街起火，途经目的地。至少送达一队。|No escort made it. Solve on night 1 or 4, then start at Go and pass To within two nights. Deliver at least one group.':s.pop>0&&(s.calls||0)<required(s)?'现场驰援不足。首夜、第四夜与末夜有现场，困难时花两粮请援军。|Too few missions. On nights 1, 4 and last, call for help with two food.':s.pop>0?'本章求援未达标。每夜照亮旗旁的街区并完成现场。|Missed your quota. Light the flag and finish the task.':s.last.food<0?'粥锅空了。轮流接通磨坊和温室。|Empty pots. Rotate the mill and gardens.':s.last.fall?'积雪压垮了屋顶。先清积雪最深的一街。|Roofs gave way. Clear the deepest drift first.':'让每一街至少三夜暖一次。|Heat every ward once in three nights.')+p(L('守住|Saved')+' '+s.wins+' / '+quota(s)+(s.wins<quota(s)?'　'+L('还差 |')+(quota(s)-s.wins)+L(' 夜| to go'):''))+(s.c<11&&!s.single?p(L('过了这一章，就是|Next chapter: ')+L(names[s.c+1])):'')+B('redo','重排昨夜|Undo night','primary')+B('retry','重开本章|Retry chapter')+B('home','标题|Title')
 if(k==='won'){
 let last=s.c===11||s.single
 return head(last?'最后的回信|The last letter':L(names[s.c+1]))+p(L('本章守住 |Calls saved ')+s.wins+'　'+s.pop+L(' 人幸存。| survivors.'))+(last?B('next0','读信|Read letter','primary'):p(news[s.c+1])+p(L('煤粮各补足五，居民回城 +|Stores raised to at least 5. Returning residents +')+Math.min(5,homes(s)-s.pop)+L('。选一门永久工艺。|. Pick one permanent craft.'))+capacity.map((limit,i)=>{
 const n=s.perks[i]||0
 if(n>=limit)return ''
 let t=[L('煤炉　|Stove　'),L('种床　|Hotbed　'),L('缝合　医馆救 |Sutures　Hospice heals ')+(n+2)+' → '+(n+3),L('屋梁　塌屋损失 |Beams　Collapse loss ')+(9-2*n)+' → '+(7-2*n),L('毛毡　冻伤损失 |Felt　Cold loss ')+(4-n)+' → '+(3-n)][i]
 if(i<2)t+=L('首夜起每 |From day 1, every ')+(cadence[n]||'—')+' → '+cadence[n+1]+L(i?' 夜送一粮| days +1 food':' 夜送一煤| days +1 coal')
 return B('next'+i,t+'<b>'+(n+1)+' / '+limit+'</b>','choice')
 }).join(''))
 }
 if(k==='end')return head(s.single?'执勤结束|Watch completed':alive>=8?'河上又有人唱歌了|Songs on the water':s.pop<45?'空屋的钥匙|Keys to empty homes':'春日邮戳|Spring postmark')+p(s.single?'守城人，城楼上给你留着灯。|Keeper, your lamp still burns.':alive>=8?'你接进城的人们，现在轮班撑渡船。每过一户，他们就报一遍名字。我们都在。|The people you rescued work the ferry now. They call the roll at every door. We are here.':s.pop<45?'退水以后我挨家试了钥匙。有些门再也没人开了。|When the water receded I tried every key. Some doors stayed closed.':'围军走了，留下十二封信。阿榛把它们封进桥梁里，让下一座城记得。|The army left. Hazel sealed twelve letters into the bridge to remind the next city.')+p(s.pop+L(' 人幸存　| survivors　')+s.renown+L(' 夜求援得救| calls answered'))+(s.single?p(L('守住 |Saved ')+s.wins+' / '+days[s.c]+(s.wins<days[s.c]?'　'+L('全守还差 |')+(days[s.c]-s.wins)+L(' 夜| short of a perfect watch'):''))+B('again','再守一次|Stand this watch again','primary')+B('home','返回标题|Back to title'):B('home','返回标题|Back to title','primary'))
}
