const h=(o,e)=>t=>t.includes(o)?t.replace(o,()=>o+`
`+e.trim()):t,m=(o,e)=>t=>{const l=t.lastIndexOf(o);return l<0?t:t.slice(0,l)+e.trim()+`
`+t.slice(l)},w=(o,e)=>t=>t.includes(o)?t.replace(o,()=>e.trim()):t,i=(o,e)=>o+" | "+e,p=i("vera: 量湖的?叫什么?","Measure the lake? What was the name?"),y=i("vera: 我的老师。十一年前来量这个湖,没有回去。她叫周准。","My teacher. She came to survey this lake eleven years ago and never went back. Her name is Joan True."),f=i("vera: 靴子。早上那双?","The boots. This morning?"),b=i("> 出门的时候,方圆看见他又盛了一碗,放在灶台边上,没有动筷子。","On the way out Vera saw him fill one more bowl and set it by the stove, and not pick up his chopsticks."),v=i("dee: 词忘了,调子还记得。街上有人在哼。","They’ve forgotten the words but not the tune. Someone out there’s humming it."),T=i("toll: 你们先走。我腿有点麻。","You go on ahead. My leg’s gone to sleep."),u="@anim zhao off",_={boots:[[p,h(p,`
? 周准。 | Joan True. | 上回你蹲下去摆靴子,没答 | Last time you saw to the boots and never answered -> said
? (蹲下去摆靴子) | (Crouch and see to the boots) -> go
# said
> 方圆的铅笔停在纸上。 | Vera’s pencil stopped on the page.
zhao: 准头的准。 | True as in level.
vera: 我知道是哪个准。 | I know how it’s spelled.
zhao: 你听说过她? | You’ve heard of her?
vera: ……到镇上再说。 | …Let’s get to town first.
@call said_1
# go`)]],edge:[[y,w(y,`
vera: 早上你说的那个名字。她是我老师。 | That name, this morning. She was my teacher.
vera: 她十一年前来量这个湖,没有回去。 | She came to survey this lake eleven years ago and never went back.`),"said_1"],[f,w(f,`
vera: 可靴子是你摆的。你每次都摆。 | But you straighten her boots. Every time.`),"said_1"]],supper:[[b,h(b,`
? 爸,那碗给谁的? | Dad. Who’s that one for? | 上回你看见了,没问 | You saw it last time and didn’t ask -> said
? 走吧,灯要开始了。 | Come on. They’ll be starting. -> go
# said
> 石墩拿抹布擦灶台,擦了一圈。 | Dad wiped the stove, all the way round.
shidun: 留着。 | Keeping it.
zhao: 都凉了。 | It’ll go cold.
shidun: 凉了我吃。 | I eat it cold.
> 他找了个盘子,把碗口盖上了。 | He found a plate and put it over the bowl.
zhao: 那你……别等太晚。 | Then… don’t stay up too late.
shidun: 嗯。 | Mm.
@call said_2
# go`)]],l6_first:[[v,h(v,`
? 更叔,你怕钓上来哪句? | Toll. Which one are you afraid I’ll catch? | 上回他往后躲,你没问 | Last time he kept backing off, and you let it go -> said
? 再钓一句。 | Let’s catch another. -> go
# said
toll: 我?我一个打更的,能有什么话。 | Me? I ring a bell. What would I have to say?
> 他往后退了一步。 | He took a step back.
zhao: 沉得深不深? | Is it down deep?
toll: ……深。你这线不够长。 | …Deep. You haven’t the line for it.
zhao: 那到了底下我再问你。 | Then I’ll ask you further down.
toll: 你别钓。到那儿我自己说。 | Don’t fish for it. When we get there I’ll say it myself.
@call said_6
# go`)]],boss5a:[[T,w(T,`
toll: ……就是这儿。容我站一会儿。 | …This is the place. Let me stand here a minute.`),"said_6"]],t4_last:[[u,m(u,`
? 妈。面还热着。 | Mum. It’s still hot. | 上回你一个字都没说 | Last time you didn’t say a word -> said
? (不出声) | (Say nothing) -> go
# said
@sfx bubble
@wait 1.4
> 碗里的汤晃了一圈。这层没有风。 | The broth went round once in the bowl. There was no wind on this floor.
> 底下有人咳嗽了一声。 | Somewhere below, somebody coughed.
vera: 谁? | Who was that?
dee: 楼下。 | Downstairs.
toll: 那小点声。人家在干活。 | Keep it down, then. Someone’s working.
@call said_9
# go`)]],t4_last0:[[u,m(u,`
? 妈。面洒了。 | Mum. I spilled it. | 上回你一个字都没说 | Last time you didn’t say a word -> said
? (不出声) | (Say nothing) -> go
# said
@wait 1.4
> 底下有人咳嗽了一声。 | Somewhere below, somebody coughed.
vera: 谁? | Who was that?
dee: 楼下。 | Downstairs.
toll: 那小点声。人家在干活。 | Keep it down, then. Someone’s working.
@call said_9
# go`)]]},I=i("zhao: 妈。","Mum."),z=i("zhao: 我用一下。","I’m borrowing it."),k={l10_back:[[I,h(I,`
? 爸天天给你留一碗。 | Dad keeps a bowl for you. Every night. | 上回没来得及说 | You ran out of time, last time -> said
? (接过杆子,走) | (Take the pole and go) -> go
# said
zhun: 留了十一年? | For eleven years?
zhao: 搁灶台边上。早上他自己吃掉。 | By the stove. He eats it himself in the morning.
zhun: 凉的? | Cold?
zhao: 凉的。 | Cold.
> 周准把墙上的纸条理了理,理了两遍。 | Joan straightened the slips on the wall. Then she straightened them again.
zhun: 叫他趁热吃。 | Tell him to eat it while it’s hot.
@call said_10
# go`)]],coda:[[z,h(z,`
zhao: 爸。妈叫你趁热吃。 | Dad. Mum says eat it while it’s hot.
> 石墩端着碗,停住了。 | Dad stopped with the bowl halfway.
shidun: 她说的? | She said that?
zhao: 嗯。我问她的。 | Mm. I asked her.
shidun: 天天都凉了。 | It went cold every night.
> 他吃了一大口,烫得直吸气。 | He took a great mouthful and sucked in air, because it was scalding.
mum: ……咸不咸? | …Too salty?
shidun: 咸。 | Yes.`),"all"]]},L=(o,e)=>!e||(e==="all"?["said_1","said_2","said_6","said_9","said_10"].every(t=>o[t]):o[e]),W=(o,e,t,l)=>{const s=_[o]||l&&k[o];return s?s.reduce((r,[,n,d])=>L(t,d)?n(r):r,e):e};function D(o,e){let t=0;const l={said_1:1,said_2:1,said_6:1,said_9:1,said_10:1};for(const[s,r]of Object.entries({..._,...k})){const n=o[s];if(e(n,"no scene "+s),!n)continue;for(const[a]of r)e(n.includes(a),`${s}: line gone: ${a.slice(0,40)}`),t++;const d=W(s,n,l,1);e(d!==n,s+" unchanged");const g=d.split(`
`).map(a=>a.trim());for(const a of["said","go"])e(g.filter(c=>c==="# "+a).length<2,`${s}: label ${a} twice`);const S=new Set(n.split(`
`).map(a=>a.trim()));for(const a of g)if(!S.has(a)&&!/^[@#]/.test(a)&&a){const[c,M]=a.replace(/^(\? |> |\w+: )/,"").split(" | ");e(M,s+" no English: "+a),e([...c].length<=25,`${s} too long: ${c}`)}}return t+" lines found"}export{k as LATER,_ as TWICE,D as check,W as retell};
