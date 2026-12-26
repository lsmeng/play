var e={t1_in:`
@put zhao z
@put vera 1.5,-25.4,0
@put dee -1.4,-25.2,0
@put toll .3,-26.8,0
@cam at 3.4,.8,-28.5 -1,5.5,-4 fov=56
@fade 0 1.6
@place
@wait 1.4
> 天在脚底下。镇子在头顶上,倒着。 | The sky was under their feet. The town was over their heads, upside down.
@cam auto
vera: 重力没变。变的是别的。 | Gravity’s the same. It’s everything else that isn’t.
toll: 这是咱们下街。那块招牌是老王家的,他欠我两壶酒。 | That’s our own lower street. There’s Ward’s sign. He owes me two jugs.
dee: 这层放的是小事。 | This floor is the small stuff.
zhao: 多小? | How small?
dee: 谁拿了谁一根葱。 | Who took whose spring onion.
vera: 倒影能信吗?在上面是它先动。 | Can we trust the reflections? Up there, they move first.
dee: 在这儿,水里的才是真的。上头那个慢半拍,是装的。 | Down here the one in the water is the real one. The one on top is half a beat behind. It’s only pretending.
`,n1a:`
@cam auto
r1: 葱! | An onion!
zhao(surprise): 啊? | Sorry?
r1: 十四年前,他跟隔壁借了一根葱,没还。每天晚上过来跟水说一遍。葱!我听了五千多遍! | Fourteen years ago he borrowed a spring onion from next door and never gave it back. Every night he comes and tells the water. Onion! I’ve heard it five thousand times!
vera(note): 五千一百一十。 | Five thousand, one hundred and ten.
r1: 你看!她懂! | You see? She understands!
zhao: 那你想要什么? | So what do you want?
r1: 我就想看看那根葱。 | I just want to see the onion.
`,n1b:`
r1: 葱呢? | Where’s my onion?
`,n1c:`
> 阿照把葱递过去。倒影双手接了,举到眼前。 | Edie held out the onion. The reflection took it in both hands and held it up to the light.
r1: 就这么一根? | Is that all it is?
zhao(smile): 就这么一根。 | That’s all it is.
r1: ……我还以为多大呢。 | …I thought it would be bigger.
@set n1_ok
`,n2a:`
r2: 她把她婆婆的板凳坐塌了,说是猫坐的。 | She sat on her mother-in-law’s stool and broke it, and said it was the cat.
zhao(smile): 猫坐不塌板凳。 | A cat can’t break a stool.
r2: 她婆婆也这么说。她就说,是两只猫。 | That’s what the mother-in-law said. So she said it was two cats.
toll(smile): 这事我晓得!那年全镇找那两只猫,我打着更还得学猫叫。 | I remember this! The whole town was out looking for those cats. I had to ring the watch and miaow.
r2: 板凳给我拿来。我坐着等她自己来认。 | Bring me the stool. I’ll sit on it till she comes and owns up.
`,n2b:`
r2: 站了二十年了。腿酸。 | Twenty years I’ve been standing. My legs ache.
`,n2c:`
> 倒影把板凳放稳,坐了上去。没塌。 | The reflection set the stool down, tested it, and sat. It held.
r2: 稳当。 | Steady.
vera(surprise): 它只剩三条腿。 | It’s only got three legs.
r2: 三条腿才稳当。你那架子不也是三条。 | Three’s what makes it steady. So’s that thing on your back.
vera(smile): ……对。 | …That’s correct.
@set n2_ok
`,n3a:`
r3: 鞋小了。 | The shoes are too small.
zhao(surprise): 就这个? | That’s it?
r3: 他老婆做的,做了一个月。他说合脚。穿了二十年。 | His wife made them. It took her a month. He said they fitted. He’s worn them for twenty years.
vera(surprise): 一双鞋穿二十年? | One pair, for twenty years?
r3: 她年年给他做新的。照着那双的尺寸。 | She makes him a new pair every year. She uses the old ones for the size.
> 他低头看着自己的脚。 | He looked down at his feet.
r3: 他疼他的。我也跟着疼。 | It’s his feet. But they’re my feet too.
`,n3b:`
r3: 拿一只来就行。我就想给他看看。 | One’s enough. I just want to show him.
`,n3c:`
r3: 你试试。 | Try it on.
> 阿照把脚伸进去,没伸到底。 | Edie put her foot in. It didn’t go all the way.
zhao(smile): 小了。 | It’s too small.
r3: 你看!三个字!说完了!有多难? | You see? Three words! All done! How hard was that?
@set n3_ok
`,fish_onion:`
@sfx splash_s
> 一根葱。在水里泡了十四年,还挺绿。 | A spring onion. Fourteen years in the water, and still quite green.
@set p_onion
`,fish_stool:`
@sfx splash_s
> 一条板凳,少一条腿。凳面上有一个很清楚的屁股印。 | A stool, one leg missing. There was a very clear print of somebody’s behind on the seat.
@set p_stool
`,fish_shoe:`
@sfx splash_s
> 一只布鞋,针脚很密,没怎么穿过。 | One cloth shoe, finely stitched, hardly worn.
@set p_shoe
`,t1_open:`
@sfx door
@shake .08 .6
> 街尾那块水面塌下去一阶,又塌下去一阶,变成了楼梯。 | At the end of the street the water sank by one step, and then by another, until it was a staircase.
r1: 你们还往下走? | You’re going further down?
zhao: 嗯。 | Yep.
r1: 往下就不好笑了。 | It stops being funny from here.
`,t2_in:`
@put zhao 0,-26.6,0
@put vera 1.5,-27.4,0
@put dee -1.4,-27.2,0
@put toll .3,-28.8,0
@cam at -4,1.1,-31 2,5,-6 fov=54
@place
@wait 1.2
> 一格一格的信,从水面一直排到头顶看不见的地方。有些信像鸟一样停在格子边上。 | Letters, slot upon slot, from the water up to where you couldn’t see. Some of them perched on the edges like birds.
@cam auto
vera: 邮局。 | A post office.
dee: 写了没寄的。写了一半的。想写没写的。 | Written and never sent. Half written. Meant to be written.
toll: 没写的也算? | Even the ones nobody wrote?
dee: 那种最多。 | Those most of all.
vera: 有三格亮着灯。 | There are three slots with a light in them.
`,hole1:`
> 这一格上画着一只圆规。里头有七封信,一年一封。 | A pair of compasses was drawn on this slot. There were seven letters in it, one for each year.
vera(surprise): 这是我的。 | These are mine.
zhao: 写给谁的? | Who to?
vera(sad): 老师。她走了以后第四年开始写的。 | My teacher. I started the fourth year after she’d gone.
> 方圆抽出第一封,看了一眼,念了。 | Vera pulled out the first one, looked at it, and read it aloud.
vera(sad): 「老师,我今天升了三级测量员。没人可说,说给您。」 | “Dear Miss True, today I was made Surveyor, third grade. I had nobody to tell, so I’m telling you.”
zhao: 后面六封呢? | And the other six?
vera: 问的是同一道题。照湖的水去哪儿了。 | They all ask the same thing. Where is Mirror Lake’s water going?
@if dee_told_vera z
> 阿照把手里那封信翻过来,又翻回去。 | Edie turned the letter over in her hands, and turned it back.
zhao(sad): 头一天你说她名字的时候,我想把你推湖里。 | The first day, when you said her name, I wanted to push you in the lake.
vera: 我知道。你手抬了一下。 | I know. Your hand moved.
zhao(sad): 昨晚阿昭想说的就是这句。 | That’s what Dee was going to say, by the fire.
vera: 那现在呢? | And now?
zhao(smile): 现在不想了。 | Now I don’t.
vera(note): 记下了。 | Noted.
dee: 她还想问—— | She also wants to ask—
zhao(sad): 我自己问。她还有什么事?随便什么都行。 | I’ll ask it myself. What else was she like? Anything.
vera(smile): 她爱吃酸的。上课嘴里含着梅子,「四」和「十」分不清。 | She liked sour things. She’d lecture with a plum in her cheek. You couldn’t tell her “fifteen” from her “fifty”.
@set dee_told_vera
@set told_self
# z
@set hole_1
@call holes
`,hole2:`
> 这一格上画着一双靴子。三十几封,笔迹都不一样,收信人写的都是周准。 | A pair of boots. Thirty-odd letters, all in different hands, all addressed to Joan True.
zhao(surprise): 镇上人给她写过信? | People in town wrote to her?
vera(sad): 「周老师,借你的锥子放你家门口了。」……日期是她走了以后第二天。 | “Miss True, I’ve left that awl you lent me by your door.” …It’s dated the day after she went.
toll(lamp): 「灯不亮了怎么修,你教过,我忘了。」这是老白的字。 | “You showed me how to fix the lamp when it won’t light, and I’ve forgotten.” That’s Wick’s hand.
dee(sad): 「对不起。是我跟阿照说她淹死了。」这封没写名字。 | “I’m sorry. I’m the one who told Edie she’d drowned.” There’s no name on this one.
> 阿照把那封拿过去看了两遍,放回原来的格子里。 | Edie took it and read it twice, and put it back in the slot it came from.
zhao(sad): 米婆婆。她写「淹」字老少一点。 | Granny Mills. She never could spell “drowned”.
@set hole_2
@call holes
`,hole3:`
> 这一格上画着一口钟。里头就一张纸,只写了个日期。 | A bell. There was one sheet of paper inside, with a date on it and nothing else.
vera: 十月十九。十一年前。 | The nineteenth of October. Eleven years ago.
zhao(surprise): 放灯节后第四天。 | Four days after Lantern Night.
vera(sad): 她下去的那天。 | The day she went down.
> 三更站在后头,没有过来。 | Toll was standing some way back. He hadn’t come over.
toll(sad): 打更的,天天写日期。写顺手了。 | A watchman writes the date every night. Force of habit.
dee(angry): 他—— | He—
toll(lamp): 走吧,往下走吧。 | Come on. Let’s get on down.
@set hole_3
@call holes
`,hole_again:`
> 灯还亮着。信都看过了。 | The light was still on. They’d read these.
`,desk_shut:`
> 一张长桌,一盏灯,一沓信。信纸粘在桌上,揭不起来。 | A long table, a lamp, a stack of letters. They were stuck to the wood and wouldn’t lift.
vera(point): 先把那三格亮灯的看完。 | We should finish the three with lights in them first.
`,desk:`
@put zhao z
@put vera v
@put dee -2.8,6.2,.6
@put toll 2.8,3.6,0
> 桌上那沓信松开了。压着它的是一台旧经纬仪。 | The stack of letters had come loose. An old theodolite was sitting on top of it.
vera(surprise): 十七号。这是她的。 | Number seventeen. This is hers.
vera(smile): 司里说是弄丢了,扣了她两个月薪水。 | The Board said she’d lost it. They docked her two months’ pay.
zhao(smile): 她拿来压纸。 | She’s using it as a paperweight.
@give tri4
> 最上面那张只写了四个字:「阿照今天」。 | The top sheet had two words on it. “Edie today”
zhao(sad): 今天什么? | Today what?
> 阿昭伸手摸了一下,指头上沾了墨。 | Dee touched it. Her finger came away black.
dee(touch): 还没干。 | It’s still wet.
@wait .8
> 她把那半句话拿了起来。纸边很利。 | She picked up the half a sentence. The edge of it was very sharp.
@give blade4
@sfx door
@set t2_g1
vera(point): 后面的门开了。 | The way down is open.
`,t3_in:`
@put zhao 0,-28.4,0
@put vera 1.5,-29.2,0
@put dee -1.4,-29,0
@put toll .3,-30.6,0
@cam at 3.6,.9,-33 -1,4.6,-8 fov=54
@place
@wait 1.2
toll: 这是咱们镇的夜里。 | This is our town at night.
@cam auto
zhao: 你怎么看出来的? | How can you tell?
toll: 看窗户。天亮前最后灭的就那几扇,我都认得。 | The windows. There’s only ever a few still lit before dawn. I know every one of them.
vera: 有哪几家? | Whose are they?
toll: 睡不着的那几家。 | The ones who can’t sleep.
`,w1:`
voice: 我一说「我数到三」,他就听话。 | When I say I’ll count to three, he does as he’s told.
voice: 我从来没数到过三。数到了他要是不听,我就没辙了。 | I’ve never got to three. If I got there and he still didn’t, I’d have nothing left.
vera(note): 小满他娘。 | Pip’s mother.
zhao(sad): 他今天还等着她数呢。 | He was waiting for her to count, this morning.
@set w_1
`,w2:`
voice: 我把他的信烧了。他问我,我说没有信。 | I burned his letter. When he asked me, I said there wasn’t one.
voice: 他现在还天天去码头问。 | He still goes down to the quay every day to ask.
zhao(surprise): ……码头那个? | …The one down at the quay?
toll(sad): 刮风下雨都去。 | Every day. In any weather.
dee(sad): 这句她说了六百多遍。 | She’s said this one more than six hundred times.
@set w_2
`,w3:`
voice: 我再也不来了。你又不在。我跟一摊水说什么话。 | I’m not coming any more. You’re not even there. What am I doing, talking to a puddle?
> 是个小姑娘的声音。 | It was a girl’s voice.
zhao(sad): 别听了。 | That’s enough. Come on.
vera(surprise): 这是谁? | Who is it?
dee(sad): 十三岁。那天下雨。 | She was thirteen. It was raining.
zhao(angry): 我说别听了。走。 | I said that’s enough.
@set w_3
`,boss5:`
@put zhao z
@put vera v
@put dee d
@put toll -.2,1.6,0
@cam at 2.8,1.1,-1.5 -.6,5.4,16 fov=50
@wait 1.4
> 街的尽头,钟楼倒挂着,钟口朝上,接着满满一口水。 | At the end of the street the bell tower hung upside down. The bell’s mouth was full of water to the brim.
@cam auto
toll(sad): 那口是我的钟。 | That’s my bell.
> 他站住了。 | He had stopped.
zhao: 走啊。 | Come on, then.
toll: 你们先走。我腿有点麻。 | You go on ahead. My leg’s gone to sleep.
dee: 那天晚上你在。 | You were there that night.
@say_off
@wait 1.6
zhao(surprise): 哪天晚上? | What night?
dee(angry): 她下去那天晚上。他在栈桥上打五更。他看见了。 | The night she went down. He was on the jetty, ringing the fifth watch. He saw her.
zhao(sad): 更叔。 | Toll.
> 三更把灯笼放在水面上,灯笼没有沉。 | Toll put his lantern down on the water. It didn’t sink.
toll(sad): 我当她去量水。她常半夜去量水。 | I thought she was going out to measure. She was always out there at night.
toll(sad): 她把靴子脱了,摆好,跟我点了个头。我还跟她说,水凉。 | She took her boots off, set them straight, and nodded to me. I said, mind, it’s cold.
toll(sad): 她就往下走。水那么浅,她一直往下走。 | And she went down. It’s ankle deep, and she kept on going down.
zhao(angry): 第二天你跟谁说了? | Who did you tell, the next day?
toll(sad): 都说是淹死了。我要是说我看见了,就是我没拦。 | They were all saying drowned. If I said I’d seen it, then I was the one who didn’t stop her.
toll(sad): 后来一年一年的,越来越说不出口。 | And then it was a year, and then it was two. It didn’t get any easier to say.
zhao(angry): 十一年。你天天晚上从我家门口过。 | Eleven years. You walked past our door every night.
toll(sad): 你家的灯灭得最晚。 | Yours was always the last light out.
@say_off
@wait 1
@cam at 1.6,.7,4 0,3.4,15.5 fov=44 sec=1.6
@wait 1.4
> 倒挂的钟楼里,有人在接着打更。没有声音。 | Up in the hanging tower, somebody went on ringing the watch. There was no sound.
toll(surprise): ……那是我。 | …That’s me.
@fight wugeng boss=1
@put zhao -.6,5.2,.4
@put toll 1.2,6.4,-2.6
@put dee 3.2,4.2,-.8
@put vera -2.6,4.4,.8
@sfx toll_slow
> 钟响了。 | The bell rang.
@wait 1.2
toll(smile): 回来了。 | There it is.
> 他把背上的钟卸下来,放在水里,自己也跪了下来。 | He took the bell off his back, set it in the water, and got down on his knees beside it.
@anim toll Fixing_Kneeling
toll(sad): 阿照,对不住。 | Edie. I’m sorry.
? 地上都是水,起来。 | Get up. The floor’s wet. | 先原谅他 | Forgive him -> y
? 我现在不想跟你说话。 | I don’t want to talk to you just now. | 不原谅,也不赶他走 | Not forgiven. Not sent away, either -> n
# y
@anim toll off
toll(surprise): 你不骂我? | Aren’t you going to shout at me?
zhao: 上去再骂。 | When we’re back up top.
toll(smile): 哎。 | Right.
zhao(sad): 「水凉。」她听见这句了吧。 | “Mind, it’s cold.” She’d have heard you say that.
toll(smile): 听见了。她还笑了一下。 | She did. She smiled.
@set forgave_toll
@goto z
# n
@anim toll off
toll(sad): 好。 | All right.
zhao(angry): 你跟着走,走后头。 | You can come. Walk at the back.
toll(sad): 好。 | All right.
vera: ……那我走中间。 | …I’ll take the middle, then.
@set cold_toll
@word sorry
# z
@give mal4
@set t3_g1
`,fight_wugeng:`
# start
toll(angry): 听不见声的。看他的手,看水里。 | You won’t hear it coming. Watch his hands. Watch the water.
# foe
dee(smile): 三更,你敲你的!你一敲,就听得见了! | Toll, ring yours! When you ring, we can hear it!
# flip
zhao(surprise): 他也背着口钟。跟你一样,背右边。 | He’s got a bell on his back too. Same side as yours.
# phase
toll(lamp): 五更了。该天亮了。 | Fifth watch. It ought to be getting light.
`,t5_in:`
@music off 1
@put zhao 0,-11.4,0
@put vera 1.6,-13,0
@put dee -1.6,-12.6,0
@put toll .4,-14.6,0
@put zhun zhun
@anim zhun Sitting_Idle_Loop
@cam at 2.6,1.3,-15.5 -.4,2.4,8 fov=48
@place
@wait 1.4
> 一条条写着字的纸带从四面垂下来,按年份分了格。中间一张小凳,一盏灯。 | Strips of paper hung down on every side, all written on, sorted by year. In the middle there was a small stool, and a lamp.
zhun: 葛大,九年前,镯子。放这边。 | Hob. Nine years ago. Bracelet. That goes here.
zhun: 老板娘……老板娘没有。她从来不来。 | Madge… nothing for Madge. She never comes.
@walk zhao z 1.1 &
@cam pan 1.9,1.35,2.6 -.2,1.05,6 fov=36 sec=4
@wait 2.6
> 她没有回头。 | She didn’t look round.
zhun: 等一下,我把这条归完。 | One moment. Let me finish this one.
@face zhao zhun
@wait 1
zhao(surprise): ……妈。 | …Mum.
@say_off
@wait 1.8
> 纸条从她手里掉了。 | The strip of paper dropped out of her hand.
@anim zhun off
@face zhun zhao
@music mother 3
@cam auto
zhun(sad): 你十三岁那年,说再也不来了。 | When you were thirteen you said you were never coming back.
zhun(smile): 隔了四天又来了。 | Four days later you came back.
@word back
@if !w_3 heard
dee(sad): 那天下雨。 | It was raining.
zhun(smile): 对。那天下雨。 | It was. It was raining.
# heard
zhao(sad): 你听见了。 | You heard that.
zhun(smile): 都听见了。这一格都是你的。 | I heard all of it. This whole shelf is you.
@word heard
zhao(angry): 那你怎么不答我? | Then why didn’t you answer me?
zhun(sad): 答了,句句都答了。到了上面就剩个泡。 | I did. Every single time. By the time it got to the top it was only a bubble.
> 阿照站着没动。那些年夜里,湖面上总在冒泡。 | Edie stood where she was. All those nights there had been bubbles coming up.
zhao(sad): 我以为是鱼。 | I thought it was fish.
zhun(smile): 有时候是鱼。 | Sometimes it was fish.
@say_off
@wait 1.2
@walk zhao 0,4.6 .8
> 她伸手碰了碰阿照的头发,短的那头。 | She reached out and touched Edie’s hair, where it had been cut.
zhun(smile): 剪了。 | You’ve cut it.
zhao(sad): 七年了。 | Seven years ago.
zhun(smile): 我知道。在她那儿呢。 | I know. She’s got the rest of it.
dee(smile): 我一直替你看着她。 | I’ve been looking after her for you.
zhun(smile): 辛苦了。 | That can’t have been easy.
dee(arms): 她很难带。 | She’s a handful.
zhao(smile): 哎。 | Hey.
@walk vera v 1.5
@face vera zhun
vera(sad): 老师。 | Miss True.
zhun: 方圆。你那道题算出来没有? | Vera. Did you ever get that sum to come out?
vera(note): 每天三毫米,五十七万方。我找不到漏点。 | Three millimetres a day. Half a million tonnes. I can’t find the leak.
zhun: 没有漏点。湖底在往下坠。 | There isn’t a leak. The bottom’s sinking.
zhun: 话有分量的。八十年,都压在这儿。 | Words weigh something. That’s eighty years of them, all resting here.
vera(note): ……一句话多重? | …How much does one weigh?
zhun(smile): 问得好。我称过。 | Good question. I’ve weighed them.
zhao: 你俩等会儿再称。妈,你跟我上去。 | You two can weigh things later. Mum, come up with us.
> 周准看了看那口盖着石板的井。 | Joan looked over at the well, with the slab across it.
zhun(sad): 上不去。最早的那句压在井里,我一松手,它就往上漏。 | I can’t. The first one is down that well. If I let go of it, it starts to come up.
zhun: 三更在吗? | Is Toll there?
@walk toll t 1.3
@face toll zhun
toll(surprise): 在。 | I’m here.
zhun: 你说水凉。 | You told me it was cold.
toll(sad): ……我说了。 | …I did.
zhun(smile): 是挺凉的。 | It was.
> 三更张了张嘴,一句绕弯子的话也没找着。 | Toll opened his mouth. For once he had no story to tell instead.
@give mal5
@set t5_met
zhao: 那句是谁的? | Whose is it? The first one.
zhun: 你去听听。你认得。 | Go and listen. You’ll know him.
`,t5_talk:`
zhun: 井在后头。别把石板掀开,贴着听就行。 | The well’s behind me. Don’t lift the slab. Just put your ear to it.
`,first:`
@put zhao .4,11.2,0
@put vera 2.2,10.2,-.4
@put dee -1.6,10.8,.4
@put toll -3.2,9.4,.6
@put zhun 1.2,8.8,0
@cam at 3.8,1.5,8.6 -.3,.7,12.8 fov=42
@anim zhao Crouch_Idle_Loop
@wait 1.2
> 石板底下是个小孩的声音。 | Under the slab was a child’s voice.
first: 我看见了。 | I saw.
first: 我没说。 | I didn’t say.
@wait 1
first: 我看见了。我没说。 | I saw. I didn’t say.
@anim zhao off
@cam auto
toll: 这声音我听过。……现在低多了。 | I know that voice. …It’s a good deal deeper now.
vera: 八十年前。旱年。 | Eighty years ago. The dry year.
zhao: 罗爷爷那年八岁。 | Mr Rowe was eight.
zhun: 那年湖干了一大半,走得了人。来了一队逃荒的,一百一十二个,想从湖上抄近路。 | The lake was more than half gone that year. You could walk on it. A hundred and twelve people came through, running from the famine, and they wanted to cut across.
zhun: 湖中间有几处是空的,镇上人都晓得。 | There were places in the middle with nothing underneath. Everyone in town knew.
zhun: 没人跟他们说。怕他们不走了,留下来分粮。 | Nobody told them. They were afraid they’d stay, and there wasn’t enough food.
@say_off
@wait 1.2
zhun: 有个小孩跟到湖边,他看见了。回去谁也没告诉,半夜跑回来,跟水说了。 | One child followed them down to the shore, and he saw. He didn’t tell anyone. In the middle of the night he came back and told the water.
zhun: 说给水听,就是从那天起的头。 | That’s how it began, telling it to the water.
vera: 公文。八封。每十年一封。 | The letters. Eight of them. One every ten years.
zhao: 他见谁都问,哪里深,说了没有。 | He asks everyone who comes across. Did somebody tell you where it’s deep?
@sfx thunder_far
@shake .1 1.4
> 头顶很远的地方,有人踩着水,一步一步往湖心走。 | A long way overhead, somebody was wading out toward the middle of the lake, one step at a time.
dee: 他下来了。 | He’s coming down.
zhun: 去拦住他。别让他也下来。 | Go and stop him. Don’t let him come down here as well.
@walk zhun 1.2,10 1
> 她从墙边拿下一根杆子。每一格都是她自己刻的。 | She took a pole down from the wall. She had cut every mark on it herself.
zhun: 拿着。比你那根直。 | Take this. It’s straighter than yours.
@give pole4
> 阿昭手里那把刃,跟着长了一截。 | In Dee’s hand, the blade grew to match.
@give blade5
zhao: 妈。 | Mum.
zhun: 快去。……还有,左边那只靴子,别老给我摆了。 | Go on. …And that left boot. You can stop straightening it.
zhao: 你看得见? | You can see that?
zhun: 从底下看,就剩两个鞋底。 | From down here it’s just two soles.
@set finale
@quest main 11
@fade 1 1
@heal
@go lake tower
@call rise
`};export{e as default};
