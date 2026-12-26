var e={eat_deng:`
deng: 先给他。他早上没吃。 | Give it to him first. He’s had nothing today.
@set e_deng
@if e_tu z
@end
# z
@play eat_swap
`,eat_tu:`
tu: 先给他。他胃不好。 | Give it to him first. His stomach’s bad.
@set e_tu
@if e_deng z
@end
# z
@play eat_swap
`,eat_swap:`
vera(smile): 你们面对面坐着。换一下就行了。 | You’re sitting opposite each other. You could just swap.
> 两碗面在桌子上换了个位置。过了一会儿,两双筷子都动了。 | Two bowls changed places on the table. After a while two pairs of chopsticks started to move.
`,eat_old_a:`
old_a: 吃了吗? | Have you eaten?
zhao: 吃了。这碗是你的。 | I have. This one’s yours.
old_a: 他走那天我也问他,吃了吗。他说吃了。 | I asked him that, the day he went. Have you eaten. He said yes.
old_a: 我回去一看,锅是满的。 | I went home and looked. The pot was full.
> 阿照在长椅上坐下来,把筷子塞进她手里。 | Edie sat down on the bench and put the chopsticks in her hand.
zhao(smile): 我也没吃。骗你的。一人一半。 | I haven’t eaten either. I was lying. Half each.
old_a: 我就知道。 | I knew it.
@set e_old
`,eat_man_a:`
man_a: 船是我卖的。我跟我哥说,漂走了。 | I sold the boat. I told my brother it drifted off.
vera(note): 卖了多少? | How much for?
man_a: 十二吊。 | Twelve strings.
man_a: 后来他划着那条船来看我。 | Then he came to visit me. He came in that boat.
zhao(sad): ……他说什么了? | …What did he say?
man_a: 说新买的,便宜。 | He said he’d just bought it. Said it was a bargain.
> 他低头看着碗,看了一会儿,吃了起来。 | He looked down into the bowl for a while, and then he began to eat.
@set e_man
`,eat_woman_a:`
woman_a: 一。……二。 | One. …Two.
> 她停在二上,不往下数了。 | She stopped at two and didn’t go on.
zhao: 小满在房顶上。 | Pip’s up on the roof.
woman_a: ……二。 | …Two.
zhao(smile): 他把鞋扔井里了。 | He threw his shoe down the well.
woman_a: 二、二半! | Two… two and a HALF!
> 她接过碗,眼睛盯着房顶,一口一口地吃。 | She took the bowl and ate, with her eyes on the roof the whole time.
@set e_woman
`,eat_done:`
mian: 都张嘴了? | Did they open their mouths?
zhao(smile): 张了。白师傅和阿谷换着吃的。 | They did. Master Wick and Tam swapped.
mian(smile): 那就行。能吃就能起来。 | That’ll do. If they can eat they can get up.
> 她转身去捞面,捞了两下,背对着她们站了一会儿。 | She turned back to the pot and stirred it twice, and then stood for a bit with her back to them.
mian(sad): 烟熏的。拿着,路上吃。 | It’s the smoke. Here. For the road.
@quest eat done
`,tam_deng:`
deng: 信在灯箱底下。 | The letter’s under the lamp chest.
zhao(surprise): 什么信? | What letter?
deng: ……信在灯箱底下。 | …The letter’s under the lamp chest.
@quest tam 0
@set tam_a
`,tam_tu:`
tu: 我给京里写过三封信。一封也没回。 | I wrote to the capital three times. Nobody ever answered.
vera(note): 写给谁? | Who did you write to?
tu: 灯作。人家不要我就算了,也不说一声。 | The lantern works. If they don’t want me, fine. They could have said.
@quest tam 0
@set tam_b
`,lampbox0:`
> 灯坊的灯箱,摞得很齐。 | The lamp chests, neatly stacked.
`,lampbox:`
> 最底下那只灯箱底下压着一封信,盖着京里灯作的印。 | Under the bottom chest was a letter with the seal of the lantern works in the capital.
vera(note): 八月二十寄的。……拆开过。 | Sent on the twentieth of the eighth month. …It’s been opened.
zhao(surprise): 哪儿看出来的? | How can you tell?
vera(smile): 糨糊比信封新。糊得很好。 | The paste is newer than the envelope. It’s very well done.
dee(sad): 他拆了。他舍不得。 | He opened it. He doesn’t want to lose him.
? 给阿谷 | Give it to Tam -> t
? 还给白师傅 | Give it back to Master Wick -> d
# t
@put zhao -13.4,2.6,0
> 阿谷接过信,翻到背面,看了很久。 | Tam took the letter, turned it over, and looked at the back of it for a long time.
tu: 糊得真好。看不出拆过。 | Lovely work. You’d never know it had been opened.
deng: 你跟他说—— | Tell him—
zhao(smile): 你自己说。 | Tell him yourself.
@goto m
# d
@put zhao -14.8,2,-.4
> 白师傅看着那封信,伸手去摸糨糊刷子。 | Master Wick looked at the letter and reached for the paste brush.
zhao(angry): 别糊了。 | Don’t paste it up again.
deng: 他走了,我又糊又画,一盏灯得做两天。 | If he goes I’ll have to build them and paint them. That’s two days a lantern.
zhao(smile): 你跟他说这句。 | Then tell him that.
> 白师傅把信放在桌子正中间。 | Master Wick put the letter in the exact middle of the table.
tu: ……糊得真好。看不出拆过。 | …Lovely work. You’d never know it had been opened.
# m
@say_off
@wait 1
deng: 纸省着用。京里贵。 | Go easy on the paper. It’s dear in the capital.
tu: 我还没说去呢。 | I haven’t said I’m going.
deng: 去。 | Go.
@anim deng off
@anim tu off
> 两个人都站起来了,都伸手去扶同一盏歪了的灯。 | They both got up, and they both reached out to straighten the same lantern.
@set tam_up
@quest tam done
`,pole_back:`
zhao(pole): 你看看,直不直。 | Have a look. Is it straight?
> 老邬把杆子举平,闭上一只眼。 | Burr held it level and closed one eye.
tie: 直。 | It’s straight.
tie: 她说别刻数。刻了数,人就光看数。 | She said no marks. Put marks on it and people only look at the marks.
vera(sad): ……我就光看数。 | …I only look at the marks.
tie: 说好十八交。我十九才打完,送过去,家里没人。 | I’d promised it for the eighteenth. I finished it on the nineteenth. I took it round and there was nobody in.
zhao(sad): 差那一天,她也还是会去。 | She’d have gone anyway. A day wouldn’t have changed it.
tie: 我晓得。我就是没跟人说过。 | I know that. I’d just never told anyone.
> 他站起来,把杆子递给阿照。 | He got up and held the pole out to Edie.
tie: 你用吧。这根不会弯。 | You have it. This one won’t bend.
@anim tie off
@set tie_up
@quest pole done
`,page_one:`
> 一页泡过水的纸。字很小,一格一格的。 | A water-stained page. Small square handwriting.
zhao(sad): 我妈的字。 | That’s Mum’s writing.
@quest pages 0
`,page1:`
> 右上角编着号:一。 | There is a number in the top corner: 1.
> 「九月二十。晴。湖面低了三毫米。复测两次,还是三毫米。」 | “20th of the ninth month. Clear. Lake down three millimetres. Measured twice more. Still three.”
> 「问了三家,都说自家没漏。」 | “Asked at three houses. They all say it isn’t them.”
`,page2:`
> 编号是二,背面粘着半截灯芯。 | Number 2, with half a lantern wick stuck to the back.
> 「十月初一。阴。镇上人夜里去水边说话,第二天都高兴。」 | “1st of the tenth month. Overcast. People here go down at night to talk to the water, and are cheerful the next day.”
> 「湖面又低三毫米。两件事先分开归档。」 | “Lake down another three. Two separate files, for now.”
vera(note): 我也是分开记的。 | I’ve been keeping them separate too.
`,page3:`
> 编号是三。纸里夹着盐,一抖就掉。 | Number 3. Salt fell out of the fold when Edie shook it.
> 「十月初七。两份归到一起了。话有分量。昨夜称了一句,二两七。」 | “7th. Have put the two files together. Words weigh something. Weighed one last night: a hundred and thirty-five grams.”
> 「没有听内容。」 | “Did not listen to what it said.”
> 下面隔了一行。 | Then a gap, and one more line.
> 「听了一点。」 | “Listened to a bit of it.”
`,page4:`
> 编号是四。让芦根扎穿了一个洞。 | Number 4. A reed root had grown straight through it.
> 「十月十二。阿照掉了一颗牙。她爸说扔房顶,她非要扔湖里。」 | “12th. Edie lost a tooth. Her father said throw it on the roof. She would only throw it in the lake.”
> 「没量。这条不归档。」 | “Took no measurements. Not for filing.”
dee(smile): 在我这儿呢。 | I’ve got that.
zhao(surprise): ……你留着它干吗。 | …What do you want it for?
`,page5:`
> 这一页没有编号。 | This page had no number.
> 「十月十八。阿照:底下有样东西得有人扶着。我去看看,扶稳了就回来。」 | “18th. Edie: there is something down there that needs holding up. I am going to have a look. Once it’s steady I’ll come back.”
> 「锅里有面。左边那只靴子老是歪,你别管它。」 | “There are noodles in the pot. The left boot always leans. Leave it be.”
> 「写了三遍,都不像话。明天当面跟她说。」 | “Have written this three times and it never sounds right. Will tell her myself tomorrow.”
zhao(sad): 她没说。 | She never did.
`,page_all:`
@say_off
@wait 1.6
> 阿照把五页纸理齐,折好,放进里面那层口袋。 | Edie squared up the five pages, folded them, and put them in her inside pocket.
vera(sad): 不看了? | Don’t you want to read it again?
zhao(sad): 我记住了。 | I’ve got it.
@quest pages done
`,dry1:`
@if dry_seen again
> 四面的盐格都有水,就这一格是干的。裂缝塞得进一只拳头。 | Every pan around it had water in it. This one was dry. You could have put your fist down the cracks.
vera(note): 盐壳一年一层。到第八十层,断了。 | The crust grows one layer a year. It stops at eighty.
dee(touch): 底下有东西没走。 | There’s something down there that never left.
@set dry_seen
@quest dry 0
? 记下地方 | Mark the spot | 支线「旱年」 · 等四个人到齐再来 | Optional boss · Come back with all four -> z
? 踩上去 | Step onto it | 挑战「旱年」 · 建议四人 11 级以上 | The Dry Year · Four at Lv. 11+ advised -> go
# again
? 踩上去 | Step onto it | 挑战「旱年」 · 建议四人 11 级以上 | The Dry Year · Four at Lv. 11+ advised -> go
? 先不管 | Leave it for now | 任务簿里记着地方 | The spot is in your journal -> z
# go
@fight dry boss=1 leave=1
@play dry_win
# z
`,fight_dry:`
# start
vera(surprise): 这儿一滴水也没有。 | There’s not one drop of water here.
dee(surprise): 我脚下是空的! | There’s nothing under me!
# phase
zhao(surprise): 太阳怎么越来越低? | Why’s the sun getting lower?
# win
vera(smile): 有风了。 | There’s a breeze.
`,dry_win:`
> 盐格中间冒出一点水,巴掌大,慢慢往裂缝里走。 | A little water came up in the middle of the pan, no bigger than a hand, and began to find its way along the cracks.
> 方圆蹲下来,把尺子插进去。 | Vera crouched down and stood her ruler in it.
vera(note): 一毫米。 | One millimetre.
zhao(surprise): 又降了? | Down again?
vera(smile): 往上的。 | Up.
@set dry_done
@quest dry done
`,t4_in:`
@music off 2.5
@put zhao 0,-61.5,0
@put vera 1.5,-63,0
@put dee -1.5,-62.8,0
@put toll .3,-64.6,0
@cam at 2.6,.8,-66.4 -.8,1.9,-36 fov=46
@wait 2.8
`,t4_bowls:`
@put zhao 0,.4,0
@put vera 1.7,-1.2,0
@put dee -1.6,-1,0
@put toll .5,-2.8,0
@cam at 3.4,1.3,-3.4 -.6,.5,12 fov=46
@wait 1.8
@cam pan 4.4,5.8,-2 -.4,0,34 fov=50 sec=5
@wait 5.2
@cam at 1.7,.55,8.6 -.3,.35,5 fov=36
@walk zhao 0,4.6,0 .9
@anim zhao Crouch_Idle_Loop
@wait 2.4
@face vera zhao
@wait 1.6
@anim zhao off
@wait .6
`,t4_last:`
@put zhao 0,45.7,0
@put vera 1.8,43.6,0
@put dee -1.7,43.8,0
@put toll .6,42,0
@cam at 1.9,1,48.8 -.2,.6,46 fov=36
@wait 1.6
@anim zhao Crouch_Idle_Loop
@wait 1.8
@anim zhao Consume
@cam close zhao - d=1.5
@wait 2.8
@anim zhao off
@wait 1.4
@heal
`,coat0:`
> 墙上挂着一件旧外套,肩章还在。上面没有灰。 | An old coat on a hook. The badge is still on it. There’s no dust on it at all.
`,coat1:`
> 墙上的外套是湿的。袖口在往下滴水。 | The coat on the wall was wet. Water was dripping from the cuffs.
zhao(sad): 他说一直没动过。 | He said nobody had touched it.
dee(sad): 是没动过。它湿了十一年。 | Nobody has. It’s been wet for eleven years.
> 阿照把它取下来,穿上了。袖子正好。 | Edie took it down and put it on. The sleeves were just right.
@give cl7
@set coat_got
`,coat2:`
> 墙上空了一块,颜色比旁边浅。 | There’s a patch on the wall, paler than the rest.
`,pot:`
@if dawn d
> 锅里有面。 | There are noodles in the pot.
@end
# d
> 锅是空的。洗过了,扣着。 | The pot’s empty. It’s been washed and turned upside down.
`,bed:`
> 三个枕头。中间那个是新换的套子。 | Three pillows. The one in the middle has a fresh cover on it.
`,board:`
@if dawn d
@if dark a
> 「今晚放灯。灯坊备了三百六十盏,一家一盏,多要的自己糊。」 | “Lanterns tonight. The lamp shop has made three hundred and sixty. One each. If you want more, build it yourself.”
> 「外人过湖须有人领。哪里深,当面说清。湖正衙。」 | “Strangers must be led across the lake. Tell them to their faces where it is deep. The Lake Office.”
@end
# a
> 告示还是昨天的。底下多了一行方圆的小字:「坐着的,见背面。站着的,另列。」 | Yesterday’s notices. Under them, in Vera’s small hand: “Sitting: see over. Standing: see separate list.”
@end
# d
> 昨天那行小字给人划掉了。旁边写着:「坐着的零人。(葛大不算,他在歇脚。)」 | The small line had been crossed out. Beside it: “Sitting: 0. (Not counting Hob. He’s having a rest.)”
`,lamp1:`
> 水边码着几盏没主的灯。 | There were a few spare lanterns stacked by the water.
? 放一盏给妈 | Float one for Mum -> m
? 放一盏给爸 | Float one for Dad -> d
? 算了 | Never mind -> n
# m
@sfx lantern_float
@ripple -8,-36 .6
> 灯漂出去一截,停住了。别的灯都从它旁边过去。 | It drifted out a little way and stopped. All the others went by on either side.
@goto z
# d
@sfx lantern_float
@ripple -8,-36 .6
zhao(smile): 他人还在呢。 | He’s still here, after all.
> 灯转了半圈,漂回来了。 | It turned half round and came floating back.
@goto z
# n
zhao: 一盏灯三文钱,漂出去就没了。 | Three coins, and off it floats.
# z
@set lamp_done
`,skip_lose:`
kid_b: 沉了。 | It sank.
kid_a: 你手腕别使劲。 | You’re trying too hard. It’s all in the wrist.
`,skip_dare:`
kid_a: 我哥打过七个。 | My brother got seven once.
zhao(surprise): 七个? | Seven?
kid_a: 七个。 | Seven.
@quest skip 0
`,skip7:`
kid_b: 五、六、七!七个! | Five, six, SEVEN! That’s seven!
kid_a: …… | …
zhao(smile): 你哥是不是也七个? | Same as your brother, then?
kid_a: 他五个。 | He got five.
kid_a: 我给他加了两个。 | I gave him two.
@set skip_seven
@quest skip done
`,trader2:`
@shop trader2
`,rest1:`
vera(note): 你吃东西吗? | Do you eat?
dee(arms): 不用。 | I don’t need to.
dee(arms): 我看她吃了十九年。什么味儿我都知道,就是没嚼过。 | I’ve watched her eat for nineteen years. I know what it all tastes like. I’ve just never chewed.
> 阿照掰了半块饼递过去。 | Edie broke a flatbread in two and held out half.
dee(surprise): ……硬。 | …It’s hard.
zhao(smile): 就是硬。 | That’s what they’re like.
dee(smile): 还有吗? | Is there any more?
`,rest2:`
zhao(smile): 你一天到晚数,晚上睡得着吗? | You count things all day. How do you ever get to sleep?
vera(smile): 数着数着就睡着了。 | I count until I’m asleep.
zhao: 数到多少? | How far do you get?
vera(note): 昨天九千四百。 | Nine thousand four hundred, last night.
zhao(surprise): 你管那叫睡觉。 | And you call that sleeping.
vera(note): 前天只有六千。 | It was only six the night before.
`,rest3:`
toll(bell): 打更的最怕什么,知道不? | Do you know what a watchman’s most afraid of?
zhao: 怕黑。 | The dark.
toll(smile): 怕睡过头。有一年腊月,我一睁眼,不知道几更了,就蒙了个五更。 | Oversleeping. One winter I opened my eyes and hadn’t a clue what time it was. So I guessed, and rang the fifth.
toll(smile): 全镇起来做早饭。碗都洗完了,天还黑着。 | The whole town got up and made breakfast. They’d done the washing-up and it was still dark.
vera(note): 差了多少? | How far out were you?
toll(sad): 两个时辰。 | Four hours.
vera(surprise): ……这个误差很大。 | …That’s a very large error.
`,rest4:`
vera(point): 这些东西要是掉下来,会掉到哪儿? | If one of those came loose, where would it land?
dee(smile): 上头。 | Up.
> 方圆摸出一文钱,往上一弹。没有下来。 | Vera took out a coin and flicked it into the air. It didn’t come down.
zhao(surprise): 那是你的钱? | Was that yours?
vera(note): 公家的。 | The Board’s.
> 她在本子上记了一笔:一文,上。 | She wrote it in her notebook. One coin. Up.
`,rest5:`
toll(bell): 我也写过信。给我娘。 | I wrote a letter once. To my mother.
vera: 寄了吗? | Did you post it?
toll(bell): 她就住隔壁。 | She lived next door.
zhao(surprise): 那你写什么信。 | Then why write a letter?
toll(sad): 当面说不出口啊。 | I couldn’t say it to her face, could I.
dee: 写的什么? | What did it say?
toll(smile): 「娘,咸了。」 | “Mum, it’s too salty.”
`,rest6:`
zhao(squat): 脚冷。 | My feet are cold.
dee(smile): 我不冷。我的脚没挨着地。 | Mine aren’t. They don’t touch the ground.
vera(note): 差两寸。我量过。 | Two inches clear. I’ve measured.
dee(surprise): 你什么时候量的? | When?
vera(note): 你睡着的时候。 | While you were asleep.
dee(arms): 我不睡觉。 | I don’t sleep.
vera(surprise): ……那你怎么没说? | …Then why didn’t you say so?
dee(smile): 你量得挺认真的。 | You were being so careful.
`,rest7:`
@if cold_toll c
toll(smile): 上去了,我请你们吃面。 | When we get back up, the noodles are on me.
zhao(smile): 你欠老板娘多少了? | How much do you owe Madge already?
toll(sad): 她没跟我说过。 | She’s never said.
vera(note): 她跟我说过。 | She told me.
@end
# c
> 三更坐在三步以外,把灯笼往这边推了推。 | Toll sat a few steps off, and pushed his lantern toward them.
zhao: 你自己不要? | Don’t you want it?
toll(sad): 我这儿亮着呢。 | I’ve plenty of light here.
> 他那边是黑的。阿照挪过去一点,没说话。 | It was dark where he was. Edie shifted over a little and said nothing.
`,rest8:`
vera(note): 报告我写了三页。 | I’ve written three pages of the report.
zhao: 写的什么? | What does it say?
vera(note): 「湖面回升,原因:话说开了。」 | “Lake level recovering. Cause: people talked.”
zhao(smile): 水务司能信? | Will the Board believe that?
vera: 不能。 | No.
vera(smile): 我改成「原因待查」。我得留下来查。 | I’ve changed it to “cause under investigation”. I’ll have to stay and investigate.
`};export{e as default};
