var e={mian:{day:[`
mian: 别站门口,挡着我的锅。 | Don’t stand in the doorway, you’re blocking my pot.
`,`
mian: 你爸今天又买了四个人的面。你家几口人? | Your dad bought noodles for four again. How many of you are there?
zhao(sad): 他饭量大。 | He eats a lot.
mian(smile): 他?他瘦得跟捞面筷子似的。 | Him? He’s as thin as my chopsticks.
`,`
@shop noodle
`],festival:[`
mian: 今天不卖面,卖热水。都蹲那儿说话,嗓子要干的。 | No noodles tonight. Hot water. All that talking, they’ll be dry.
`,`
mian(smile): 我不去。我有话白天就说完了。 | Not me. I’ve said everything I had to say by lunchtime.
`],dawn:[`
@if end_a a
@if end_b b
mian: 来认话的都排到码头了。我给他们下面。 | They’re queuing down to the quay to claim their words. I’m feeding them.
@end
# a
mian(sad): 昨儿夜里有三家说我的面咸。三家! | Last night three households said my noodles were too salty. THREE!
zhao(smile): 是有点咸。 | They are a bit salty.
mian(sad): 你早说啊! | You could have SAID!
@end
# b
mian(smile): 早饭一个客人没有。都在家说话呢。 | Not one customer for breakfast. They’re all at home talking.
mian(sad): 行。我歇一天。……歇得真难受。 | Fine. I’ll have a day off. …I hate it.
`,`
@shop noodle
`]},fu:{day:[`
fu: 盐池子的闸?关了!……我去看看。 | The gate? It’s shut! …I’ll just go and check.
`],festival:[`
fu: 你桂嫂让我来占个地方。我占了。她又不来了。 | Gwen told me to save her a place. I saved it. Now she’s not coming.
`],aftermath:[`
@if hob_up u
> 葛大坐在井沿上,看着自己的手。 | Hob sat on the edge of the well, looking at his hands.
fu: 就差三文。 | Only three short.
@end
# u
fu: 她让我坐着歇会儿。我都坐了一早上了。 | She’s told me to sit down and rest. I’ve been sitting down all morning.
`],dawn:[`
fu: 镯子赎回来了。她嫌紧。 | I got the bracelet back. She says it’s too tight.
fu: 她说九年前也紧。九年前她怎么不说? | She says it was too tight nine years ago. Why didn’t she say so nine years ago?
`]},qi:{day:[`
qi: 他就是耳朵不好。你别学他。 | It’s his ears, that’s all it is. Don’t you go copying him.
`],festival:[`
qi: 我跟水说什么?我跟它说葛大? | What would I tell the water? About Hob?
qi: 它听着都嫌烦。 | It’d get fed up.
`],aftermath:[`
@if hob_up u
qi: 你先去盐田帮我问。我看着他。 | Go and ask at the Pans for me. I’ll keep an eye on him.
@end
# u
qi: 九年!我想起来又想骂。 | Nine YEARS! I think of it and I want to start all over again.
`],dawn:[`
qi: 他现在什么都说。早上起来跟我说,他梦见一条鱼。 | He tells me everything now. This morning he told me he’d dreamed about a fish.
vera(note): 什么鱼? | What kind of fish?
qi: 你别问!你一问他又要说! | Don’t ask! He’ll only start again!
`]},deng:{day:[`
deng: 你跟他说,糨糊稀了。 | Tell him the paste’s too thin.
`],festival:[`
deng: 他画的那盏鲤鱼漂得最远。 | That carp he painted has gone the furthest.
deng: 你别跟他说。 | Don’t tell him I said so.
`],aftermath:[`
deng: 信在灯箱底下。 | The letter’s under the lamp chest.
`,`
@if tam_up u
> 白师傅看着桌子正中间。 | Master Wick was looking at the middle of the table.
@end
# u
deng: 他下个月走。我得教他怎么省纸。 | He leaves next month. I’ve got to teach him not to waste paper.
`],dawn:[`
deng: 他说逢年过节回来。 | He says he’ll be back for the holidays.
deng: 我说回来干吗,路费贵。 | I said what for, it costs money.
tu: 他昨天把我的铺盖晒了。 | He aired my bedding yesterday.
`]},tu:{day:[`
tu: 你跟他说,糨糊是他调的。 | Tell him he mixed it.
`],festival:[`
tu: 三百六十盏,他糊的,一盏都没漏水。 | Three hundred and sixty. He built every one, and not one’s let water in.
tu: 你别跟他说。 | Don’t tell him I said so.
`],aftermath:[`
tu: 一封也没回。 | They never answered.
`,`
@if tam_up u
> 阿谷手里拿着一支干了的画笔。 | Tam was holding a paintbrush that had dried out.
@end
# u
tu: 他让我把那条鲤鱼画完再走。 | He says I can’t go till I’ve finished that carp.
`],dawn:[`
tu: 京里的灯作有四十个人。他说人多糨糊费得快。 | There are forty people at the lantern works. He says think of the paste they must get through.
`]},old_a:{day:[`
old_a: 吃了吗? | Have you eaten?
zhao(smile): 吃了,婆婆。 | Yes, Granny.
old_a: 再吃点。 | Eat a bit more.
`,`
old_a: 从这儿看湖,跟我小时候一样。就是水近了。 | The lake looks the same from here as when I was little. It’s just come closer.
`],festival:[`
old_a: 我年年来,年年跟他说一句。 | I come every year and tell him the same thing.
zhao: 说什么? | What do you tell him?
old_a: 问他吃了没有。 | I ask him if he’s eaten.
`],aftermath:[`
old_a: 锅是满的。 | The pot was full.
`],dawn:[`
@if end_a a
old_a: 吃了吗? | Have you eaten?
zhao: 没有。 | No.
old_a: 哟。头一回听你说没有。来,坐。 | Well! That’s the first time you’ve ever said no. Come on, sit down.
@end
# a
old_a: 我奶奶那句憋了一辈子。我比她强,我憋了六十年。 | My gran kept that in her whole life. I did better. I only kept it in for sixty years.
old_a: 吃了吗? | Have you eaten?
`]},kid_a:{day:[`
kid_a: 你敢不敢从栈桥跳下去? | Bet you wouldn’t jump off the jetty.
zhao(pole): 水到脚脖子。跳下去就站着了。 | It’s ankle deep. I’d just be standing in it.
kid_a: ……那你敢不敢。 | …Bet you wouldn’t, though.
`],festival:[`
kid_a: 我娘在那边哭呢。她说是烟熏的。 | Mum’s over there crying. She says it’s the smoke.
kid_a: 灯又没烟。 | Lanterns don’t smoke.
`],aftermath:[`
kid_a: 她数到二了!我听见了! | She got to two! I heard her!
`],dawn:[`
kid_a: 她数到三了。 | She got to three.
zhao(smile): 然后呢? | And then what?
kid_a: 然后她也不知道了。她就笑。 | Then she didn’t know either. She just laughed.
`]},kid_b:{day:[`
kid_b: 我们有一条船。你不能上。 | We’ve got a ship. You can’t come on it.
`],festival:[`
kid_b: 我许了个愿。 | I made a wish.
vera(smile): 许的什么? | What did you wish?
kid_b: 说了就不灵了。……要一条狗。 | If I tell you it won’t come true. …A dog.
`],aftermath:[`
kid_b: 今天我把五块糕都吃了。没人管。肚子疼。 | I ate five cakes today and nobody stopped me. My tummy hurts.
`],dawn:[`
kid_b: 我爹知道狗的事了! | Dad knows about the dog!
kid_b: 他说不行。 | He said no.
kid_b: 他以前都是说「再说吧」。 | He always used to say “we’ll see”.
`]},tie:{day:[`
tie: 别碰那根,烫。 | Don’t touch that one, it’s hot.
`,`
@shop smith
`],festival:[`
tie: 不去。鞋不行。 | I’m not going down there. It’s the shoes.
`],aftermath:[`
@if tie_up u
tie: 直不直? | Is it still straight?
@shop smith2
@end
# u
@shop smith2
`],dawn:[`
@if end_a a
tie: 她给我做了双新的。大了。 | She’s made me a new pair. They’re too big.
tie: 我说了。 | I told her.
@shop smith2
@end
# a
tie: 全镇都来看我的脚。 | The whole town’s been round to look at my feet.
@shop smith2
`]},yan:{day:[`
yan: 买不买不要紧,看看。 | Buy or don’t buy. Have a look.
@if yan_paid paid
yan: 上回你帮我推车,还欠你二十文。 | I still owe you twenty from when you pushed the cart.
@gold 20
yan: 够买颗梅子。打起来含一颗,能缓过来。 | That’ll buy a plum. Have one in a fight and you’ll feel better.
@set yan_paid
# paid
@shop trader
`],festival:[`
yan: 你们这儿放灯不要钱啊?可惜了。 | You people float these for free? What a waste.
@if yan_paid paid
yan: 上回你帮我推车,还欠你二十文。 | I still owe you twenty from when you pushed the cart.
@gold 20
yan: 够买颗梅子。打起来含一颗,能缓过来。 | That’ll buy a plum. Have one in a fight and you’ll feel better.
@set yan_paid
# paid
@shop trader
`],aftermath:[`
@shop trader2
`],dawn:[`
yan: 我本来今天走。看见个热闹,就再待一天。 | I was off today. Then I saw there was something going on, so I’m stopping another day.
yan: 你们这儿话卖不卖? | Do you people sell the words?
zhao(smile): 不卖。 | No.
yan: 那我就说一句。……这鸡蛋不新鲜。便宜点给你。 | Then I’ll give you one free. …The eggs aren’t fresh. I’ll knock a bit off.
@shop trader2
`]},toll:{day:[`
> 三更靠着钟睡着了。钟底下压着一张纸:「打更的歇着呢,有事晚上来。」 | Toll was asleep against the bell. There was a note under it: “Watchman resting. Please have your emergency at night.”
`],festival:[`
toll(lamp): 三更天冷,记得加衣裳。……这句不收钱。 | Third watch, turning cold, mind you wrap up. …No charge for that one.
`]},luo:{day:[`
luo: 天黑以前把他们领回来。 | Have them back before dark.
`],festival:[`
> 罗湖正背对着满湖的灯,站在坡顶上。 | The Warden stood at the top of the hill with his back to the lanterns.
luo(sad): 三百六十盏。少一盏。 | Three hundred and sixty. One short.
zhao(surprise): 少谁的? | Whose?
luo: 去玩吧。 | Go and enjoy yourself.
`],aftermath:[`
luo: 那两个地方,水底下是空的。绕着走。 | There’s nothing under the water at either of those places. Go round.
`],dawn:[`
@if end_a a
@if end_b b
luo: 哪里深,都告诉她了? | You told her where it was deep?
zhao(smile): 说了说了。 | I told her, I told her.
luo: 嗯。我就问问。 | Mm. I was only asking.
> 他笑了一下。 | He smiled.
@end
# a
luo: 今天有十九个人跟我说早。 | Nineteen people said good morning to me today.
zhao(smile): 平时几个? | How many is it usually?
luo: 平时我不等他们说完。 | Usually I don’t wait for them to finish.
@end
# b
luo: 念到六十一了。歇口气。 | I’ve got to sixty-one. I’m having a breather.
vera(note): 我替您记着。下一个也叫小满。 | I’m keeping your place. The next one’s called Pip as well.
luo(sad): 我知道。跟我一般大。 | I know. He was my age.
`]},man_a:{day:[`
man_a: 晚上放灯,你家几盏? | How many lanterns are you floating tonight?
zhao: 一盏。 | One.
man_a: 你家去年也是一盏。你爸放了又捞回去了。 | It was one last year as well. Your dad put it in and then he fished it out again.
`],festival:[`
man_a: 说完了。轻快! | That’s me done. I feel ten pounds lighter!
`],aftermath:[`
man_a: 漂走了。……是我卖的。 | It drifted off. …I sold it.
`],dawn:[`
man_a: 我给我哥写信了。写了四个字:船是你的。 | I’ve written to my brother. Four words. “The boat was yours.”
man_a: 他早知道。他就是等我说。 | He knew all along. He was just waiting for me to say it.
`]},woman_a:{day:[`
woman_a: 小满!我数到三啊!一! | Pip! I’m going to count to three! ONE!
> 小满已经跑远了。 | Pip was already a long way off.
`],festival:[`
woman_a: 没哭。烟熏的。 | I’m not crying. It’s the smoke.
`],aftermath:[`
woman_a: 二。……二。 | Two. …Two.
`],dawn:[`
woman_a: 我数到三了。原来三也没什么。 | I got to three. There’s nothing to it, it turns out.
`]},shidun:{festival:[`
shidun: 早点回。 | Don’t be late.
`],aftermath:[`
shidun(sad): 没事。 | I’m fine.
`]},worker1:{any:[`
worker1: 走水边那条道。盐壳子薄。 | Take the path by the water. The crust’s thin.
`]},worker2:{any:[`
worker2: 我就坐一会儿。 | I’m just sitting for a minute.
`]},zhun:{any:[`
zhun: 按年份放,不按人放。按人放,就老想着是谁。 | I file them by year, not by name. By name, you keep thinking about who it was.
`,`
zhun: 井在后头。 | The well’s behind me.
`]}};export{e as default};
