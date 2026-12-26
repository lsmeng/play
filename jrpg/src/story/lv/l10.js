import{G as t,wait as y}from"../../core/g.js";import{writeSlot as g}from"../../core/save.js";import*as u from"../../play/levels.js";import{feat as z}from"../../play/feats.js";import{stride as k}from"./l10_walk.js";import v from"../ch3.js";import s from"../ch4.js";const i=e=>async a=>(await(globalThis.__imp?__imp(()=>import("../../play/first.js")):import("../../play/first.js")))[e](a),c={x:.4,z:11.2,yaw:0},b=[["l10_a",i("twigs")],["l10_b1",i("pair")],["l10_b2",i("old")],["l10_b3",i("line")],["l10_c",i("chase")]],m=e=>b.find(([a])=>!e[a]),I=e=>e.l10_on&&!e.finale,f=e=>({...e,map:"t5",pos:{...c},party:e.l10?.party||e.party}),h=async e=>{const a=t.ui,o=a.fade;a.fade=(l,...n)=>l?o.call(a,l,...n):y(.02);try{await e()}finally{a.fade=o}},T=async e=>{const a=t.save,o=()=>e.go("dry","default");a.l10={party:a.l10?.party||[...a.party]},t.saveAs=f,a.party=["luo_kid"],await(a.flags.l10_a?h(o):o())},S=async e=>{const a=t.save;a.l10&&(a.party=a.l10.party),delete a.l10,t.saveAs=null,await h(()=>e.go("t5",c))},p=e=>e.guard(()=>e.play("l10_back")),x=["end_a","end_b","end_c"],H=e=>e.l10_on&&e.finale&&!e.l10_end&&!e.dawn,A=async(e,a)=>{const o=x.find(l=>a[l]);return await t.ui.fade(1,.4),t.map.id!=="lake"&&!(o==="end_a"&&t.map.id==="baiting")&&await h(()=>t.goto("lake","tower",{name:!1})),!o&&t.ui.fade&&await t.ui.fade(1,0),e.guard(()=>e.play(o?"l10_late":"rise"))},_=async(e,a)=>{a.t5_seen||(u.begin("l10"),e.set("t5_seen"),await e.play("t5_in"))},w=(e,a,o)=>{const l=t.save.chars[a],n=d=>+String(d||"").slice(-1)||0;e.give(o),l&&n(l.weapon)<n(o)&&(l.weapon=o)};let r=0;const W=async(e,a)=>{const o=m(a),l=t.map;if(l.id==="t5")return o?T(e):p(e);if(!o)return await S(e),p(e);await o[1](e)&&t.map===l&&(e.set(o[0]),m(a)&&g(0))};t.on("frame",()=>{if(t.saveAs===f&&(t.mode==="title"||t.mode==="boot"||!t.save?.l10)&&(t.saveAs=null),r&&t.story?.scene&&(t.mode==="field"||t.mode==="scene"&&!t.field.lock)&&(t.mode="scene",t.field.lock=t.field.held=1),r||t.mode!=="field"||t.play||t.ui?.busy||t.field.lock||!["t5","dry","lake","baiting"].includes(t.map?.id)||t.field.map!==t.map)return;const e=t.story,a=t.save?.flags;if(!e||e.on||!a)return;const l=(t.map.id==="t5"||t.map.id==="dry")&&I(a)?W:t.map.id==="t5"&&!a.t5_seen&&!a.finale?(n,d)=>n.guard(()=>_(n,d)):t.map.id!=="dry"&&H(a)?A:null;l&&(r=1,l(e,a).catch(n=>{console.error(n),(t.errors||=[]).push(String(n?.stack||n)),t.play=null,t.field&&(t.field.lock=t.field.held=0)}).finally(()=>{r=0}))});var G={ON:{"t5:enter":_,"fn:l10_stride":k,"t5:first":async(e,a)=>{!a.t5_met||a.finale||a.l10_on||(await e.play("l10_well"),e.set("l10_on"))},"fn:l10":async(e,a)=>{u.begin("l10"),e.set("t5_seen"),e.set("t5_met"),e.set("l10_on")},"fn:l10_voices":async e=>{(await(await(globalThis.__imp?__imp(()=>import("../../play/first.js")):import("../../play/first.js"))).voices(e))?.over==="win"&&t.save.run&&!t.save.run.missed&&z("back")},"fn:l10_soup":async(e,a)=>{a.l9_soup>=0&&await e.play("l10_soup"+a.l9_soup),a.l9_soup>=2&&(t.settings.difficulty??1)<2&&t.ui.toast({zh:"热汤暖手。对上罗湖正，阿照和阿昭各多一滴潮。",en:"Warm hands. Edie and Dee each start the Warden fight with 1 extra Tide."},"info")},"fn:l10_rod":e=>w(e,"zhao","pole4"),"fn:l10_edge":e=>w(e,"dee","blade5"),"fn:l10_side":e=>{e.N=[.7,-.71]},"fn:l10_lamp":e=>{e.N=[1,0]},"fn:l10_stand":async(e,a,o="zhun")=>{const l=await e.who(o);l.idleClip=null,l.sit=!1,l.pose=null,l.play("Idle_Loop",{fade:.01})},"fn:l10_dark":(e,a,o,l)=>h(()=>e.play(`
@go ${o} ${l}
`)),"fn:l10_end":async(e,a)=>{if(e.set("l10_end"),await u.finish("l10"),t.save.replay)return t.toTitle();await(await(globalThis.__imp?__imp(()=>import("../flow.js")):import("../flow.js"))).ON["fn:l11"](e,a)}},NPCS:{},EXITS:{},BARKS:{},SCENES:{t5_in:`
@music off 1
@put zhao 0,-11.4,0
@put vera 1.6,-13,0
@put dee -1.6,-12.6,0
@put toll .4,-14.6,0
@put zhun zhun
@anim zhun Sitting_Idle_Loop
@cam at 2.6,1.3,-15.5 -.4,2.4,8 fov=48
@place
> 纸带按年份垂下来。正中一张小凳，一盏灯。 | Paper strips hung in rows by year. A stool and a lamp stood in the middle.
@cam at 3.8,1.65,-3.5 0,1.1,4.5 fov=44 sec=5
@call l10_stride lamp
@face zhao zhun
zhao(surprise): ……妈。 | …Mum.
@say_off
@wait 1.2
> 纸条从她手里掉了。 | She dropped the slip.
@call l10_stand
@put zhun 0,5.5
@face zhun zhao
@music mother 3
@call l10_lamp
@cam auto
zhun(sad): 十三岁那年，你说再也不来了。 | At thirteen you swore you’d never come back.
zhun(smile): 隔了四天又来了。 | Four days later, there you were.
@word back
@if !w_3 heard
dee(sad): 那天下雨。 | It was raining.
zhun(smile): 对。那天下雨。 | Yes. It was raining.
# heard
zhao(sad): 你听见了。 | You heard me.
@cam at 2.7,1.8,2.1 -.4,1.1,4.9 fov=40
@call l10_stride shelf
@face zhun zhao
@cam auto
@word heard
zhun(sad): 答了，句句都答了。到了上面就剩个泡。 | I did. Every time. By the time it surfaced it was just a bubble.
zhao(sad): 我以为是鱼。 | I thought it was fish.
zhun(smile): 有时候是鱼。 | Sometimes it was fish.
> 她碰了碰阿照的头发，短的那头。 | She touched the short side of Edie’s hair.
zhun(smile): 剪了。 | You cut it.
zhao(sad): 七年了。 | Seven years ago.
zhun(smile): 我知道。在她那儿呢。 | I know. She’s got the rest.
dee(arms): 她很难带。 | She’s a handful.
zhao(smile): 哎。 | Hey.
@cam at 5.7,1.8,-3.2 0,1.1,3.6 fov=45
@call l10_stride sum
@face vera zhun
@cam auto
zhun: 没有漏点。湖底在往下坠。 | No leak. The lake bed is sinking.
zhun: 话有分量的。八十年，都压在这儿。 | Words weigh something. Eighty years of them, right here.
vera(note): ……一句话多重？ | …How much does one weigh?
zhun(smile): 问得好。我称过。 | I’ve weighed them, you know.
zhao: 你俩等会儿再称。妈，你跟我上去。 | Weigh them later. Mum, come up with us.
zhun(sad): 最早那句压在井里。我一松手，它就往上漏。 | The first words are in that well. If I let go, they’ll seep out.
@cam at 3.1,1.7,-3 -1,1,3.7 fov=46
@call l10_stride bell
@face toll zhun
@cam auto
toll(sad): ……我说了。 | …I did.
zhun(smile): 是挺凉的。 | It was cold.
> 三更张了张嘴，一句绕弯子的话也没找着。 | Toll opened his mouth. For once he had no story to tell instead.
@give mal5
@set t5_met
zhao: 那句是谁的？ | Whose words were they?
zhun: 你去听听。你认得。 | Go and listen. You’ll know him.
`,t5_talk:`
@call l10_lamp`+v.t5_talk,l10_well:`
@put zhao .4,11.2,0
@put vera 1.9,12.9,-2.4
@put dee -1.6,10.8,.4
@put toll -3.2,9.4,.6
@call l10_stand
@put zhun 0,8.9,0
@call l10_soup
@cam at 3.8,1.5,8.6 -.3,.7,12.8 fov=42
@put zhao .4,11.2,0
@anim zhao Crouch_Idle_Loop
@wait 1.2
> 石板底下是个小孩的声音。 | Under the slab was a child’s voice.
first: 我看见了。 | I saw.
@wait .8
`,l10_soup3:`
@face zhao zhun
zhun: 上头那碗面,是你端的? | Was that you with the noodles, up above?
zhao: 嗯。 | Mm.
zhun: 一滴都没漏下来。什么味儿的? | Not a drop came through. What did it taste of?
zhao: 咸的。 | Salt.
zhun: 那就是他煮的。 | That’s his, then.
`,l10_soup2:`
@face zhao zhun
zhun: 上头那碗面,是你端的? | Was that you with the noodles, up above?
zhao: 嗯。 | Mm.
zhun: 漏下来几滴。还是那么咸。 | A few drops came through. Still too salty.
`,l10_soup1:`
@face zhao zhun
zhun: 上头那碗面,是你端的? | Was that you with the noodles, up above?
zhao: 嗯。 | Mm.
zhun: 漏下来半碗。他盐还是放多了。 | Half of it came through my ceiling. He still oversalts it.
`,l10_soup0:`
@face zhao zhun
zhun: 上头那碗面,是你端的? | Was that you with the noodles, up above?
zhao: 嗯。洒了。 | Mm. I spilled it.
zhun: 全漏我这儿了。咸的。 | I know. All of it ended up down here. Salty.
zhao: 爸放多了。 | Dad put too much in.
zhun: 他一直放多。 | He always does.
`,l10_ma1:`
@put luo_ma ma
@face luo_kid luo_ma
luo_ma: 你在那儿插的什么? | What’s that you’ve stuck in out there?
luo_kid: 空的地方。踩了要掉下去的。 | The hollow places. If you step there you go in.
luo_ma: 谁叫你插的? | Who told you to do that?
luo_kid: 没人叫。 | Nobody.
> 她往岸上看了一眼。那边的路上起了一点灰。 | She looked back up the bank. There was a little dust on the road.
luo_ma: 拔了。 | Pull them up.
luo_kid: 拔了人家就看不见了。 | Then people won’t see where it is.
luo_ma: 锅里就那么点。都拔了,一根别剩。 | There’s only so much in the pot. Pull them all. Don’t leave one.
`,l10_ma2:`
@put luo_ma ma
> 她把五根树枝接过去,折断,塞进了灶膛。 | She took the five twigs, broke them and pushed them into the stove.
luo_ma: 上船坐着去。有人问路,就说好走。 | Go and sit on your boat. If anyone asks the way, tell them it’s safe.
`,l10_pair:`
@put ref_man -1.5,2.4,-1.1
@put ref_mother -.4,3.3,-1.2
@put luo_kid k
@put luo_ma line
@cam at -5.6,1.25,1.2 -1.4,1.15,2.6 fov=42
@fade 0 .7
ref_man: 小孩,从这儿过得去吗? | Hey, lad. Can you get across from here?
ref_mother: 绕路要走九天。 | It’s nine days the long way round.
> 你娘在晾衣裳。她没回头,手停了。 | Your mother was hanging out the washing. She didn’t turn round. Her hands had stopped.
? 好走。 | It’s safe. | 看着他们的鞋 | looking at their shoes -> z
? 好走的。 | It’s safe, yes. | 看着你娘 | looking at your mother -> z
? ……好走。 | …It’s safe. | 看着水 | looking at the water -> z
# z
ref_mother: 听见没有?好走。 | Hear that? It’s safe.
ref_man: 谢谢你啊。 | Much obliged.
`,l10_pair2:`
luo_kid: 过去了。 | They got over.
> 也许真的好走。 | Maybe it really was safe.
`,l10_old:`
@put ref_old -2.7,2.5,-1.4
@put luo_kid k
@put luo_ma line
@cam at -5.8,1.15,.6 -2.7,1.05,2.4 fov=40
@fade 0 .7
ref_old: 一个人坐这儿? | All on your own?
ref_old: 吃糖不吃? | Do you like sweets?
> 是一块麦芽糖,沾着他口袋里的线头。 | It was a lump of barley sugar with fluff from his pocket on it.
ref_old: 我走得慢。前头好不好走? | I’m a slow walker. Is it safe, up ahead?
? 好走。 | It’s safe. | 嘴里含着糖 | with the sweet in your mouth -> z
? 好走。 | It’s safe. | 声音很小 | very quietly -> z
? 你走慢一点。……好走。 | Go slowly. …It’s safe. | 你只想得出这一句 | it’s all you can think of -> z
# z
ref_old: 那就好。慢慢含着,别咬。 | That’s good. Make it last, now. Don’t bite it.
`,l10_hat:`
> 帽子搁在盐壳上,里头是干的。 | The hat was lying on the crust. It was dry inside.
`,l10_hat2:`
@put luo_ma ma
> 你娘看了看那顶帽子,没问是谁的。 | Your mother looked at the hat. She didn’t ask whose it was.
luo_ma: 吃饭了。 | Dinner’s ready.
`,l10_line:`
@put xiaoer -2.2,1.9,-1.3
@put luo_kid k
@put luo_ma ma
@cam at -5.4,1.1,.9 -2.3,.95,2.1 fov=38
@fade 0 .8
> 天快黑的时候,来了一队人。领头的那个跟你一般高。 | When it was nearly dark a long line of people came. The one in front was the same height as you.
xiaoer: 你吃的什么? | What are you eating?
luo_kid: 糖。 | A sweet.
xiaoer: 甜不甜? | Is it nice?
> 你把剩下的半块给了他。 | You gave him the half that was left.
xiaoer: 我叫小二。那边好不好走? | I’m Tom. Is it safe that way?
? 好走。 | It’s safe. | -> z
? 好走。 | It’s safe. | -> z
? …… | … | -> q
# q
xiaoer: 你不说,那就是好走。 | You’re not saying. So it’s safe.
> 你点了点头。 | You nodded.
@goto y
# z
xiaoer: 那就好。我腿都走细了。 | Good. My legs are worn thin.
# y
> 他回过头喊:「好走!」后头的人一个传一个,往后传。 | He turned round and shouted, “It’s safe!” They passed it back, one to the next, all the way down the line.
`,l10_go:`
luo_ma: 别看了。进屋。 | Stop looking. Come inside.
> 你没有动。 | You didn’t move.
`,l10_tell:`
@say_off
@wait .6
luo_kid: 我看见了。 | I saw.
@sfx bubble
@wait 1.2
luo_kid: 我没说。 | I didn’t say.
@sfx bubble
@wait 1.4
`,l10_back:`
@put zhao .4,11.2,0
@put vera 1.9,12.9,-2.4
@put dee -1.6,10.8,.4
@put toll -3.2,9.4,.6
@call l10_stand
@put zhun 0,8.9,0
@cam at 3.8,1.5,8.6 -.3,.7,12.8 fov=42
@anim zhao Crouch_Idle_Loop
@fade 0 .8
@wait .5
first: 我看见了。我没说。 | I saw. I didn’t say.
@anim zhao off
@cam auto
toll: 这声音我听过。……现在低多了。 | I know that voice. …It’s a good deal deeper now.
zhao: 是罗爷爷。他那年八岁。 | It’s Mr Rowe. He was eight.
vera: 过去了多少人? | How many went out?
zhun: 一百一十二个。镇上人都晓得不好走,没人吭声。 | A hundred and twelve. The whole town knew it wasn’t safe. Nobody spoke up.
zhun: 说给水听,就是从那天起的头。 | That’s how it began, telling it to the water.
@cam at 6,1.3,7.4 .9,.75,12 fov=34
@call l10_stride well
@sfx thunder_far
@shake .1 1.4
> 头顶很远的地方,有人踩着水,一步一步往湖心走。 | A long way overhead, somebody was wading out toward the middle of the lake, one step at a time.
@cam auto
dee: 他下来了。 | He’s coming down.
zhun: 去拦住他。别让他也下来。 | Go and stop him. Don’t let him come down here as well.
@call l10_stride pole
@call l10_rod
> 阿昭手里那把刃,跟着长了一截。 | In Dee’s hand, the blade grew to match.
@call l10_edge
zhao: 妈。 | Mum.
zhun: 快去。……还有,左边那只靴子,别老给我摆了。 | Go on. …And that left boot. You can stop straightening it.
zhao: 你看得见? | You can see that?
zhun: 从底下看,就剩两个鞋底。 | From down here it’s just two soles.
@set finale
@quest main 11
@fade 1 1
@heal
@call l10_dark lake tower
@call rise
`,rise:`
@music off 1
@if l10_vo vo
@if l10_luo up
@put zhao tower_z
@put vera tower_v
@put toll tower_t
@put dee tower_d
@put luo luo
@face zhao luo
@face vera luo
@face toll luo
@face dee luo
@cam at -54,2.3,-35 -67,1,-49 fov=40
@fade 0 1.2
@wait 1.2
> 天快亮了。本该只到脚踝的水，已经漫过罗湖正的膝盖。 | Nearly dawn. Where the water used to lap at his ankles, it covered the Warden’s knees.
@call l10_stride lake
vera: 他在往下沉。 | He’s sinking.
@call l10_stride reach
zhao: 我妈说了,别让你也下去。 | Mum says you can’t go too.
luo: 你妈是替别人下去的。我得自己去。 | She went for others. I have to go myself.
luo: 一百一十二个人,我得当面说。 | I owe all hundred and twelve of them an answer. In person.
@cam at -64.6,.55,-44.6 -69.6,.9,-50.6 fov=38 sec=1.4
@wait .9
> 他往前迈了一步。他的影子没动。 | He took a step. His reflection didn’t.
> 影子拄着篙,站得笔直,挡在他前面。 | It barred his way with its pole.
vera: 它不让他过去。 | It won’t let him through.
dee: 没说的那个,拦着想说的这个。 | The silent one won’t let the other speak.
@call l10_stride guard
@fight luo boss=1
@set l10_luo
@save
# up
@put zhao -66.6,-47.6,-2.4
@put luo -68.8,-49.9,.8
@put vera tower_v
@put toll tower_t
@put dee -64.8,-49.4,-1.7
@cam at -63.2,1.5,-51.4 -69.2,.8,-48.8 fov=42
@fade 0 .6
@sfx ice_crack
@shake .5 .9
> 影子手里的篙断了。裂口底下,水往上鼓。 | The pole broke in the reflection’s hands. Under the crack the water was swelling upward.
luo: 它上来了。 | It’s coming up.
mum: 阿照,我压不住了。 | Edie, I can’t hold it.
@music off .6
@shake .25 2.4
@call l10_stride echo
all: 我就拿了他家一根葱。 | It was only the one spring onion.
all: 板凳是我坐塌的。 | I was the one who broke the stool.
all: 没脸给她。 | I couldn’t look her in the face.
all: 水凉。我就说了一句水凉。 | It’s cold. That’s all I said to her. It’s cold.
all: 我看见了。我没说。 | I saw. I didn’t say.
vera: 一百……两百……数不过来。 | A hundred… two hundred… I can’t keep count.
toll: 那就别数了! | Then don’t!
@heal
@call l10_voices
@set l10_vo
@save
# vo
@put zhao -66.6,-47.6,-2.4
@put luo -68.4,-49.6,.8
@put vera -64,-45.8,-2.3
@put toll -65.8,-45.4,-2.5
@put dee -65,-49.2,-1.7
@env final_dawn 1
@cam at -58.6,2.6,-52 -69,.6,-46 fov=46
@fade 0 .8
@wait 1.6
> 声音都停在水面上,一句挨着一句,等着。 | The voices had stopped. They lay on the water, one beside another, waiting.
@cam auto
toll: 我这一槌下去,都能送回岸上。 | One stroke from me and they’ll all go ashore.
toll: 怎么送,你说。 | How, that’s up to you.
luo: 别问我。我要是有主意,用不着等八十年。 | Don’t look at me. If I’d had any ideas it wouldn’t have taken eighty years.
? 一块儿放。让全镇都听见 | All at once. Let the whole town hear. | 谁的话都藏不住 | Nobody gets to hide -> a
? 一句一句送回各家 | One by one, each to its own door. | 各人只听见自己的 | Everyone hears only their own -> b
? 先送最早那句。我替他说 | The first one first. I’ll say it for him. | 剩下的让他们自己来认 | The rest can wait to be claimed -> c
# a
@play end_a
@goto z
# b
@play end_b
@goto z
# c
@play end_c
# z
@call l10_end
`,l10_late:`
@if end_a a
@env final_dawn 0
@put zhao -66.6,-47.6,-2.4
@put luo -68.4,-49.6,.8
@put vera -64,-45.8,-2.3
@put toll -65.8,-45.4,-2.5
@put dee -65,-49.2,-1.7
@cam at -58.6,2.6,-52 -69,.6,-46 fov=46
@fade 0 .8
@if end_b b
@play end_c
@goto z
# b
@play end_b
@goto z
# a
@play end_a
# z
@call l10_end
`,end_a:[["@cam close luo",`@call l10_stride turn
@cam close luo`],["all: 那双鞋小。",`@call l10_stride ring
@anim toll Sword_Regular_A
@sfx toll_slow
@wait .6
@anim toll off
all: 那双鞋小。`],["@if !cold_toll x",`@call l10_stride echo
@if !cold_toll x`],["@cam close old_a",`@call l10_stride echo
@cam close old_a`],["@go baiting pier",`@call l10_dark baiting pier
@call l10_stand old_a
@call l10_stand man_a
@call l10_stand woman_a
@call l10_stand tie`],["mian 3.4,-34.4,3.14","mian 3.55,-33.7,3.47"],["qi -3.2,-34.2,3.14","qi -2.95,-33.65,2.99"],["kid_a 1,-35,3.14","kid_a 1.15,-33.65,3.30"],["kid_b 2,-34.5,3.14","kid_b 2.05,-33.8,3.36"],["old_a -1.4,-34.4,3.14","old_a -1.2,-33.75,3.12"],["man_a 5.4,-34,3.14","man_a -4.35,-33.4,2.89"],["woman_a -5.2,-34,3.14","woman_a -5.4,-33.65,2.81"],["tie 7.2,-33.8,3.14","tie .1,-33.45,3.22"],["man_a: 我爹也说过。",`@cam close man_a
man_a: 我爹也说过。`],["woman_a: 我当就我们家知道。",`@cam close woman_a
woman_a: 我当就我们家知道。`],["tie: 我家也是。",`@cam close tie
tie: 我家也是。`]].reduce((e,[a,o])=>e.replace(a,o),s.end_a),end_b:s.end_b.replace("@if !cold_toll x",`@call l10_stride ring
@sfx toll_slow .6
@if !cold_toll x`).replace("first: 我看见了。",`@call l10_stride echo
first: 我看见了。`).replace("vera(sad): 后头还有一页。",`@call l10_stride page
vera(sad): 后头还有一页。`).replace("@ripple toll 1","@ripple -65.8,-45.4 1").replace("@cam close luo",`@call l10_side
@cam close luo`),end_c:s.end_c.replace(/zhao\(sad\): 你跟到湖边[^\n]+\nluo\(sad\): 对。[^\n]+/,"@call l10_stride speak").replace("@cam close luo",`@call l10_stride echo
@cam close luo`).replace("@cam close luo",`@call l10_side
@cam close luo`),fight_luo:s.fight_luo.replace("# win",`toll: 他站着才嘴硬。翻倒了就打！ | He’s only tough standing up. Knock him over and hit him!
toll: 挡他三下，或把他翻过去。 | Block him three times, or turn him over.
# win`),fight_voices:`
# start
toll: 四百来口子一块儿说话,过年都没这么吵。 | Four hundred people talking at once. New Year’s never this loud.
# foe
zhao: 别挨个听!跟着更点走! | Don’t try to listen to them all! Go with the bell!
dee: 得挨个听。每一句都有主。 | No. One at a time. Every one of these has an owner.
# flip
mum: 右边那摞是老账,打散了就好。 | The heap on the right is old debts. Break it up and it’ll settle.
# phase
vera: 它们在往回缩,都往一句上靠。 | They’re closing in. They’re all leaning on one of them.
dee: 最早那句。 | The first one.
# win
mum: 好了。这下轻了。 | There. That’s lighter.
`}};export{G as default};
