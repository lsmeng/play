var e={mian3:`
mian(sad): 吃啊!坨了!我叫你们吃啊! | Eat! It’s going soft! I said EAT!
> 广场上坐了一圈人,每人面前一碗面。没有一个人动。 | People sat all round the square, a bowl of noodles in front of each of them. Nobody moved.
zhao(surprise): 老板娘,你没事? | Madge. You’re all right?
mian(sad): 我有什么事?我嗓子都喊劈了。一早上就我一个人说话,你不知道这有多累。 | Me? I’ve shouted myself raw. I’ve been doing all the talking since dawn. You’ve no idea how tiring that is.
vera(note): 您平时去水边说话吗? | Do you ever go down and talk to the water?
mian(smile): 跟水说?图什么?水又不会回嘴。 | The water? What for? It can’t answer back.
> 方圆在本子上写了一行。 | Vera wrote a line in her notebook.
mian: 你们腿脚好,帮我跑一趟。五碗,送到手上,看着他们张嘴。钱不要,不用找了。 | You’ve got legs. Run these round for me. Five bowls, right into their hands, and watch them open their mouths. No, I don’t want paying. Keep the change.
@word change
@quest eat 0
@set c_mian
`,mian3b:`
mian: 送到没有?别搁地上,搁手里! | Did they get them? In their hands, not on the ground!
@shop noodle
`,qi3:`
qi: 葛大。葛大!你闸关了没有? | Hob. Hob! Did you shut that gate?
> 葛大坐在井沿上,看着自己的手。 | Hob sat on the edge of the well, looking at his hands.
qi: 你说句话。你骂我一句也行。 | Say something. Call me something.
zhao(sad): 桂嫂。 | Gwen.
qi: 我站得住。我有什么站不住的,我什么话不是当面跟他说的? | I’m on my feet. Why wouldn’t I be? I’ve never had a thing to say I didn’t say to his face.
qi: 他有。他有事不跟我说,跑去跟水说。 | He had, though. He had something, and he didn’t tell me, he went and told the water.
vera(note): 昨天他当着您的面说了四十七句。 | He said forty-seven things to you yesterday. I counted.
qi: 那都是废话! | That was just talk!
> 她把伞撑开,挪了挪,给他挡住太阳。 | She put up the sunshade and shifted it over until he was out of the sun.
qi: 你去盐田帮我问问。他天天收工晚回来一刻钟,我问他,他说腿疼。 | Ask at the Pans for me. Every day he’s a quarter of an hour late home. I asked him, and he said it was his legs.
@quest hob 0
@set hob_ask
@set c_qi
`,kids3:`
kid_a: 阿照姐,今天没人管我们。 | Edie, nobody’s told us off all day.
kid_b: 我上房顶了。没人骂。 | I went on the roof. Nobody yelled.
kid_a: 不好玩。 | It’s no fun.
vera(note): 你们跟水说过话吗? | Have you two ever told the water anything?
kid_b: 说过!我说小满尿过床! | I have! I told it Pip wet the bed!
kid_a: 你当着我面说的! | You said it right in front of me!
kid_b: 那就不算跟水说? | So that one doesn’t count?
vera(smile): 不算。 | It doesn’t count.
kid_a: 我娘也坐着。她老说「我数到三」。我把鞋扔井里了,她也没数。 | Mum’s sat down too. She always says “I’ll count to three”. I threw my shoe in the well and she never even started.
zhao(smile): 哪只鞋?我给你捞。 | Which shoe? I’ll get it out.
kid_a: 我想让她数。 | I want her to count.
@word three
@set c_kids
`,yan3:`
yan: 哎,活人!买点什么?就剩我还开张。 | Oh, live ones! What’ll it be? I’m the only one still open.
vera(surprise): 你也没坐下。 | You haven’t sat down.
yan: 我外地的。听人说你们这儿的水灵,上礼拜就想去说两句,一忙就忘了。 | I’m from out of town. They told me the water here works wonders. I’ve been meaning to go and have a word all week, and it kept slipping my mind.
zhao(smile): 你要跟它说什么? | What were you going to tell it?
yan: 就我这秤吧……没什么。下次,下次一定。 | Well, these scales of mine… Nothing. Next time. Next time, definitely.
@word next
@set c_yan
@shop trader2
`,tie3:`
> 老邬坐在炉子前头,锤子还在手里,一下一下敲着空砧子。 | Burr sat at his forge with the hammer still in his hand, tapping an empty anvil.
tie: 坐着也是坐着。有活儿就拿来。 | I’m sat here anyway. If you’ve got work, bring it.
zhao(surprise): 你能说话? | You can talk?
tie: 能。我那句短。 | I can. Mine was a short one.
zhao: 哪句? | What was it?
tie: 她订的东西,我晚打了一天。 | Something she’d ordered. I was a day late making it.
@quest pole 0
tie: 一根没刻数的杆子。插在芦荡里头了。你路过,替我看一眼它还直不直。 | A pole with no marks on it. It’s standing out in the Reeds. If you’re passing, see if it’s still straight.
@set tie_met
@shop smith2
`,dad:`
> 门口摆着一排面碗。洗干净的,口朝上。 | Noodle bowls stood in a row outside the door. Washed, right way up.
zhao(surprise): 爸? | Dad?
@put zhao 0,-1.2,.6
@put dee -1.3,-1.9,.5
@put vera 1.1,-2.1,.1
@cam at -2.8,1.9,-2.6 1.4,.9,1 fov=48
@wait 1
> 屋里也是碗。桌上,灶上,床沿上,一直摞到窗台。 | There were bowls inside too. On the table, on the stove, along the bed, stacked up to the window.
@cam auto
vera(surprise): 光这面墙就有三百一十只。 | Three hundred and ten on this wall alone.
> 石墩坐在桌前,两只手放在桌上。 | Dad sat at the table with both hands flat on it.
zhao(sad): 爸,起来。 | Dad. Get up.
shidun(sad): 没事。 | I’m fine.
zhao(sad): 你每天晚上多盛一碗。我以为你没吃饱。 | You filled an extra bowl every night. I thought you were still hungry.
> 石墩把离她最近的一只碗转了半圈,让缺口朝里。 | Dad turned the nearest bowl half round, so the chip faced away from her.
dee(sad): 他没跟水说过话,一句都没有。他就把碗搁在水上。 | He never said a word to it. Not one. He just set the bowl down on the water.
vera(sad): 那他怎么也坐下了? | Then why has he sat down?
dee(sad): 碗都回来了。 | They came back.
zhao(angry): 你别说了。 | Stop it.
dee: 是你自己想—— | It’s what you were—
zhao(angry): 我说别说了。 | I said stop.
> 阿照收了两只碗,找不到地方放,又搁回去了。 | Edie picked up two bowls, couldn’t find anywhere to put them, and set them back down.
shidun(sad): 面在锅里。 | Noodles in the pot.
@word fine
@set c_dad
`,deduce:`
@cam auto
vera(note): 等一下。我列了张表。站着的,坐着的。 | Wait. I’ve made a table. Standing, sitting.
vera(note): 站着的有老板娘、桂嫂、两个小孩、盐贩子。他们哪点一样? | Standing: Madge, Gwen, the two children, Pinch. What have they got in common?
# q
? 都吃得好 | They eat well. -> a
? 有话当场就说了 | They say it there and then. -> b
? 都不下水 | They stay out of the lake. -> c
# a
vera: 盐贩子昨天吃了半张冷饼。 | Pinch had half a cold flatbread yesterday.
dee(arms): 她在瞎猜。 | She’s guessing.
@goto q
# c
vera: 那两个小孩昨天下了七回水。 | Those two children were in it seven times yesterday.
zhao(smile): 你连这个都数。 | You counted that as well.
@goto q
# b
vera(smile): 对。他们有话当场就说了,一句没攒下。 | Yes. They say it on the spot. Nothing put by.
vera: 攒着的人,昨天夜里连本带利全收回来了。 | Anyone who’d been putting it by got the lot back last night, with interest.
dee(arms): 我早上就说了。 | I said so this morning.
vera(note): 我得有两条独立的证据。 | I need two independent sources.
> 方圆拿笔在表上又画了一格。 | Vera ruled another column.
vera(note): 没坐下的其实有两种。一种什么都往外说。还有一种,连水都没告诉。 | There are really two kinds who didn’t sit. Some tell everybody. Some didn’t even tell the water.
zhao: 这种有谁? | Who’s in that one?
vera(point): 打更的那位不在。钟楼上是空的。 | Your watchman’s missing. The bell tower’s empty.
dee: 那个老头也算。他还没轮到。 | The old man counts. His turn hasn’t come yet.
> 坡顶上,罗湖正拄着篙站着,脸朝着湖。 | At the top of the hill the Warden stood leaning on his pole, facing the lake.
@quest main 7
@set deduced
`,luo2:`
@put zhao -.4,33.4,0
@put vera 1.2,32.8,0
@put dee -1.7,32.2,.2
luo(angry): 湖上不许去。 | Nobody goes on the lake.
zhao(sad): 罗爷爷,镇上四百多人起不来。 | Mr Rowe, there are four hundred people down there who can’t get up.
luo: 坐着好。坐着不出事。 | Let them sit. Nobody comes to harm sitting down.
> 他光着脚。靴子脱在衙门口,摆得很齐。 | He was barefoot. His boots stood in the office doorway, neatly side by side.
vera(surprise): 您的靴子。 | Your boots.
luo: 洗了,晾着。 | Washed. They’re drying.
dee: 你想下去。 | You want to go down there.
> 罗湖正头一回正眼看她。先看脸,再看她悬着的脚。 | The Warden looked straight at her for the first time. At her face, and then at her feet, which weren’t quite touching the ground.
luo(angry): 你说什么? | Say that again?
dee(arms): 你听见了。 | You heard.
@word what
vera: 昨天您说公文明天再说。今天就是明天。 | Yesterday you said the letter could wait till tomorrow. It’s tomorrow.
? 把公文交给他 | Hand over the letter. | 第八封了 | Number eight -> give
? 先留着 | Hold on to it. | 他现在这样子 | Look at the state of him -> keep
# give
@take writ
@set writ_given
> 他拿指甲挑开封口,从头看到尾,又照原来的折痕折好,放进怀里。 | He slit it with a thumbnail and read it through. Then he folded it back along its own creases and put it inside his coat.
vera(note): 您得签个字。 | You need to sign for it.
luo(sad): 湖上不许去。 | Nobody goes on the lake.
> 这一句比刚才轻。 | It came out quieter than the first time.
@goto z
# keep
zhao: 算了。你让他现在签字? | Leave it. You want a signature out of that?
vera: 规定是当面交。 | The rule is, in person.
zhao(smile): 又没说哪天。 | It doesn’t say which day.
luo(angry): 嘀咕什么。 | What are you two muttering.
zhao(smile): 没事。 | Nothing.
# z
@cam wide zhao luo d=6 h=2.6
> 栈桥头横着一道绳子,打的是他自己那种结。 | A rope had been strung across the head of the jetty, tied with his own knot.
@cam auto
vera: 那就不上湖。我在岸上也能量。 | Then we stay off it. I can measure from the shore.
zhao: 塔又看不见。 | You can’t see the tower from the shore.
vera(point): 水里看得见。水里的东西也有方位。找两个高处,各拉一条线,两条线交在哪儿,门就在哪儿。 | You can see it in the water, and anything in the water has a bearing. Two high places, one line from each. Where they cross, that’s the door.
zhao: 彩盐田的山头。还有芦荡里头那个旧台子。 | The hill above the Pans. And the old platform out in the Reeds.
vera(smile): 你都不用想。 | You didn’t have to think.
zhao(sad): 以前有人这么量过。 | Somebody did it that way before.
@quest main 8
@set out
`,fields_in:`
@cam at 41,2.6,-36 10,2.2,0 fov=46
@wait 1.4
zhao: 彩盐田。哪格熟了,哪格变色。 | The Colour Pans. They turn as they ripen.
vera: 粉的是藻,赭的是铁。绿的呢? | Pink is algae. Rust is iron. What’s the green?
zhao: 绿的是没熟。 | The green’s not ripe.
@cam auto
> 往常这时候满田都是人。今天木耙都竖在水里。 | Any other day the terraces would be full of people. The rakes stood in the water by themselves.
vera: 山头在最上面。三道过水的地方。 | The hill’s right at the top. I can see three places that are under water.
zhao: 水是闸里放出来的。把闸轮转回去就退。 | That’s from the sluices. Turn the wheels back and it drains.
`,wheel_fail:`
> 闸轮滑了一下,又转回原处。 | The wheel slipped and ran back to where it started.
zhao(angry): 三下要一口气。 | Three pulls. All in one go.
`,wheel_ok:`
@sfx wade
@shake .06 .6
> 水从过道上退下去,露出一条白印子。 | The water drew back off the path and left a white line behind it.
`,wheel2a:`
> 闸轮上画着个箭头,朝右。 | There was an arrow painted on the wheel, pointing right.
? 顺着箭头转 | Turn it the way it points. -> r
? 反着转 | Turn it the other way. -> l
# r
@sfx wade
> 水又涨了半寸。 | The water rose another half an inch.
vera(angry): 箭头画反了。 | That arrow’s backwards.
zhao(surprise): 谁画的? | Who painted it?
@set wheel2_wrong
@end
# l
@set wheel2_ok
`,worker1a:`
worker1: 我师傅教了我三年。他走那天我没去送。我说我肚子疼。 | He taught me for three years. The day he left, I didn’t go to see him off. I said I had a stomach ache.
zhao(smile): 肚子疼不疼? | Did you?
worker1: 不疼。 | No.
@if !hob_ask z
@if hob_known z
zhao: 葛大天天收工晚走,你知道他去哪儿吗? | Hob hangs back every day after work. Do you know where he goes?
worker1: 风车底下。他说他去听风车响。 | Down by the windmill. He says he likes the noise it makes.
worker1: 那架风车坏了四年了。 | That windmill’s been broken for four years.
@set hob_known
# z
`,worker1b:`
worker1: 他后来写过信来。我没回。 | He did write, later on. I didn’t answer.
`,worker2a:`
worker2: 那年换闸轮,箭头是我画的。 | When they changed that wheel, I was the one who painted the arrow.
worker2: 画反了。淹了老邱家两格盐。我没吭声。 | I got it backwards. It drowned two of Hart’s pans. I never said.
vera: 哪个闸轮? | Which wheel?
worker2: ……还没人改过来? | …Has nobody fixed it yet?
@set arrow_known
`,worker2b:`
worker2: 老邱到现在还说是闹耗子。 | Hart still thinks it was rats.
`,mill:`
> 风车不转。轴底下有一块石板,边上磨得很光。 | The windmill wasn’t turning. Under the shaft was a flat stone, its edge worn smooth.
@if hob_known go
zhao(squat): 石头底下好像有东西。 | There’s something under that stone.
vera(angry): 别人的东西,先问清楚。 | It’s somebody’s. We ought to ask first.
@end
# go
@anim zhao Fixing_Kneeling
@wait .8
> 石板底下是个木匣子。一匣子铜钱,最上面压着一张当票。 | Under it was a wooden box. It was full of copper, and on top of the copper was a pawn ticket.
@anim zhao off
vera(note): 银镯一只。当了四百文,九年前。 | One silver bracelet. Four hundred, nine years ago.
> 她把钱数了一遍。 | She counted the coins.
vera(note): 三百九十七。 | Three hundred and ninety-seven.
zhao(sad): 差三文。 | Three short.
dee(sad): 他跟水说的是,没脸给她。 | What he told the water was, he couldn’t look her in the face.
@set hob_box
@quest hob 1
`,hobbox:`
zhao: 桂嫂。风车底下找着的。 | Gwen. This was under the windmill.
> 桂嫂打开匣子,先看见钱,再看见当票。 | Gwen opened the box. She saw the money, and then she saw the ticket.
qi: 我那镯子九年前让人偷了。我骂那个贼骂了九年。 | That bracelet was stolen nine years ago. I’ve been cursing the thief for nine years.
> 她转过头,看着葛大。 | She turned round and looked at Hob.
qi: 你早说啊! | You could have SAID!
qi: 九年!我换着花样骂的!你就在边上听着!你还给我递水! | Nine years! I made up new ones! And you stood there and listened! You brought me WATER!
> 葛大的肩膀动了一下。 | Hob’s shoulders moved.
fu: ……有两句骂得挺好的。 | …One or two of them were very good.
qi: 你—— | You—
@anim fu off
fu: 就差三文了。我想凑齐了再说。 | I was only three short. I wanted to have it all before I told you.
qi: 三文!阿照,你看看,三文! | Three! Edie, did you hear that, THREE!
> 葛大扶着井沿站起来了。她还在骂。 | Holding on to the edge of the well, Hob got to his feet. She was still shouting at him.
vera(surprise): 他站起来了。 | He’s standing up.
zhao(smile): 嗯。她也没停。 | Yep. She hasn’t stopped, either.
@set hob_up
@quest hob done
`,station_f:`
@put zhao -26.6,32.8,-2
@put vera st_v
@put dee -28.3,33.4,2.2
@if !toll_in t
@put toll -23.2,31.2,-.8
# t
@cam at -23,2.6,37.5 -34,-4,14 fov=48
@wait 1.4
vera: 高出湖面四十一尺。够了。 | Forty-one feet above the lake. That’ll do.
@cam auto
> 石头缝里已经有一根桩,桩头磨得发亮。 | There was already a peg in the rock, its head worn bright.
vera: 有人在这儿架过仪器。 | Somebody’s set up here before.
> 桩子侧面刻着一个字:周。 | On the side of it, two letters: J.T.
vera: 十一年前的。她量的是……阿照,她量的是同一条线。 | Eleven years old. And her bearing was… Edie, it’s the same line. She was taking the same line.
zhao: 那时候没有塔。 | There wasn’t a tower then.
dee: 有。没人低头看。 | There was. Nobody looked down.
dee: 她看了三个晚上,第四个晚上下去的。 | She looked for three nights. On the fourth she went down.
zhao: 你怎么不早说。 | Why didn’t you say so?
dee: 你没问过。 | You never asked.
> 方圆把脸贴在镜筒上,过了好一会儿才报数。 | Vera kept her eye to the glass, and it was some time before she gave a number.
vera: 二百四十九度十分。 | Two hundred and forty-nine degrees, ten minutes.
@set line_a
`,peg:`
> 桩子后面的石缝里塞着一小卷油布,包着三颗黄铜钉。还能用。 | Pushed into the crack behind the peg was a roll of oilcloth with three brass pins in it. They were still good.
vera(smile): 备用的。她总多带三颗。 | Spares. She always carried three extra.
@give iron 2
@set peg_seen
`,marsh_in:`
vera: 能见度十一步。 | Visibility, eleven paces.
zhao: 顺着灯桩走。桩子往哪边歪,哪边就深。 | Keep to the lamp posts. Whichever way they lean, that’s the deep side.
dee: 有人在敲钟。 | Somebody’s ringing a bell.
zhao: 没听见。 | I can’t hear one.
dee: 我也没听见。水在抖。 | Neither can I. The water’s shaking.
`,toll2:`
@put toll toll
@face toll 0,0
@anim toll TreeChopping_Loop
@put zhao 3.6,2.4,.8
@put vera 2.2,1.6,.8
@put dee 4.4,1,.6
@cam wide zhao toll d=5.5 h=1.6
> 三更站在芦苇当中,抡着钟槌,一下一下地敲。一点声音都没有。 | Toll stood in the middle of the reeds, swinging his mallet, stroke after stroke. It made no sound at all.
zhao(surprise): 更叔! | Toll!
@anim toll off
@face toll zhao
@cam auto
toll(sad): 阿照。你听得见吗? | Edie. Can you hear it?
zhao: 听不见。 | No.
toll(sad): 我也听不见。敲了一宿。我当是耳朵坏了,可我听得见芦苇。 | Nor can I. All night I’ve been at it. I thought my ears had gone, but I can hear the reeds.
dee: 你影子把声音带走了。 | Your reflection took the sound with it.
> 三更这才看见阿昭。钟槌掉进了水里。 | It was only then that Toll saw Dee. The mallet dropped into the water.
@sfx splash_s
toll(surprise): ……阿照,你小时候头发也没这么长。 | …Edie, your hair was never that long. Not even when you were little.
zhao: 她不是我。 | She isn’t me.
toll: 哦。 | Ah.
dee(smile): 我是。 | I am.
vera(note): 您没坐下。您跟水说过话吗? | You didn’t sit down. Have you ever told the water anything?
toll(smile): 我?我嘴碎,话都跟人说了,哪轮得到水。从前隔壁有个老太太,一天跟我说三遍她那只猫—— | Me? I’m a talker, there’s nothing left over for the water. There was an old girl next door used to tell me three times a day about her cat—
vera: 您换话题了。 | You’ve changed the subject.
toll(smile): 猫后来找着了。 | They did find the cat.
> 他弯腰在水里摸钟槌,摸了很久。 | He bent down and felt about in the water for the mallet. He took a long time over it.
toll(sad): 那晚我也在。 | I was there that night.
zhao(surprise): 哪晚? | Which night?
toll(sad): ……放灯那晚。敲到第三下,钟就不响了。 | …Lantern Night. I got to the third stroke, and the bell just wasn’t there.
vera(point): 我们要去里头那个旧台子。 | We need to get to the old platform, further in.
toll: 雾堵着。看荡人挂了三口钟,照次序敲,雾就让路。次序嘛,我得想想。 | Fog’s in the way. The reed-keepers hung three bells. Ring them in order and it lets you by. What order, now, that I’ll have to think about.
zhao(smile): 你敲了三十一年钟。 | You’ve been ringing bells for thirty-one years.
toll: 那口我熟。这三口不归我。 | One bell. These three were never mine.
dee(touch): 水里有灯。每口钟底下数目不一样。 | There are lamps in the water. A different number under each bell.
@join toll
@set toll_in
@lesson toll
`,bell_wrong:`
@sfx turn_away
> 雾往回涌了一截。 | The fog came rolling back in.
toll(sad): 不是这口。重来吧。 | Not that one. Start again.
dee(touch): 你们看水里呀。 | Look in the water.
`,bell_1:`
> 雾里有什么东西松了一下。 | Somewhere in the fog, something let go.
`,bell_2:`
> 芦苇朝两边歪过去。还差一口。 | The reeds leaned apart. One more.
`,bell_3:`
@shake .08 .8
> 雾从中间分开,露出一条木板路。 | The fog split down the middle, and there was a boardwalk.
toll(smile): 我就说我想得起来。 | I knew it would come to me.
vera(smile): 是她数的灯。 | She counted the lamps.
toll(sad): 我是说我想得起来要数灯。 | It came to me to count the lamps.
`,bell_done:`
> 钟还在轻轻晃。路已经开了。 | The bell was still swinging a little. The way was open.
`,polepull:`
> 一根杆子直直地插在水里。上面一个刻度也没有。 | A pole stood dead straight in the water. There wasn’t a single mark on it.
@if pole_seen skip
vera(angry): 没有刻度的杆子没有用。 | A pole with no marks on it is no use.
zhao(smile): 直倒是直。 | It’s straight, though.
# skip
@if tie_met take
zhao: 不是咱们的。先放着。 | It isn’t ours. Leave it be.
@set pole_seen
@end
# take
@sfx splash_s
> 阿照把它拔了出来。沉,可是一上手就知道重心在哪儿。 | Edie pulled it free. It was heavy, but the moment she had hold of it she knew where the balance was.
@set pole_got
@quest pole 1
`,station_m:`
@put zhao 28.6,30.8,.4
@put vera 30,31.4,-2.4
@put dee 31.6,30.4,-2
@put toll 27,29.2,.6
vera: 就是这个台子。三条腿的印子还在。 | This is it. You can still see where the tripod stood.
toll: 她一来就站半宿。我路过还给她带过—— | She’d stand here half the night. I used to come by with a bit of—
zhao: 带过什么? | A bit of what?
toll: 蚊香。 | Something for the mosquitoes.
> 方圆转了转镜筒。雾底下,水面上倒着一条很细的黑线。 | Vera turned the glass. Below the fog, upside down on the water, was one thin black line.
vera: 一百四十一度四十分。 | A hundred and forty-one degrees, forty minutes.
@set line_b
`,camp:`
@fade 1 1.2
@put zhao camp_z
@put vera camp_v
@put dee camp_d
@put toll camp_t
@face zhao fire
@face vera fire
@face dee fire
@face toll fire
@anim zhao Crouch_Idle_Loop
@anim toll Crouch_Idle_Loop
@anim vera Crouch_Idle_Loop
@env festival_night
@music lake 2
@cam at 11.4,1.5,1.4 6.2,.8,5.4 fov=40
@fade 0 1.6
> 雾里不走夜路。三更从背后摸出一口小锅。 | You don’t walk the Reeds in fog after dark. Toll reached behind him and brought out a small pot.
toll(bell): 打更的饿,都是半夜饿。 | A watchman gets hungry when everyone else is asleep.
vera(smile): 我有干粮。三天的量,一直没人要。 | I have rations. Three days’ worth. Nobody ever wants any.
dee(smile): 我要。 | I do.
@cam auto
> 阿昭咬了一口,又拿出来看了看。 | Dee took a bite, then took it out again to look at it.
dee(arms): 这是木头。 | This is wood.
vera(angry): 是饼。 | It’s biscuit.
zhao(smile): 我说什么来着。 | What did I tell you.
toll(bell): 泡一泡。阿照她妈那时候也—— | Soak it a bit. Edie’s mum used to—
> 水开了。他把锅盖揭开,没有往下说。 | The water boiled. He took the lid off and didn’t finish.
zhao(surprise): 也什么? | Used to what?
toll(sad): 也说这儿蚊子多。 | Used to say there were a lot of mosquitoes.
@wait .8
dee: 阿照。你睡不着的时候想的那句,我能说吗? | Edie. That thing you think when you can’t sleep. Can I say it?
zhao(surprise): 哪句? | Which thing?
dee: 关于方圆的。 | The one about Vera.
vera(surprise): 关于我? | About me?
? 让她说 | Let her say it. | 阿昭替你说 | Dee says it for you -> tell
? 不许说 | Don’t you dare. | 自己留着 | Keep it to yourself -> hush
# tell
dee(smile): 头一天,她觉得你很烦。 | The first day, she thought you were a pain.
vera: 合理。 | Fair.
dee: 你说出她妈名字的时候,她想把你推湖里。推完再捞上来,问你还记得她什么。 | When you said her mother’s name she wanted to push you in the lake. Then fish you out and ask what else you remember about her.
> 火里有根湿柴响了一声。 | A wet stick cracked in the fire.
vera(smile): ……她爱吃酸的。上课嘴里也含着梅子,「四」和「十」分不清。 | …She liked sour things. She’d lecture with a plum in her cheek. You couldn’t tell her “fifteen” from her “fifty”.
vera(smile): 有一年全班的作业都错了十倍。 | One year the whole class was out by a factor of three.
zhao(sad): 你接着说。 | Go on.
@set dee_told_vera
@goto z
# hush
dee: 好。 | All right.
@wait 1
dee(sad): 憋着很难受。你们平时都这样? | It hurts, holding it in. Is this what you all do?
toll(smile): 习惯就好。 | You get used to it.
vera: 我没问。我不会问的。 | I didn’t ask. I’m not going to ask.
> 过了很久。 | A long time went by.
vera(surprise): 是好话还是坏话? | Was it a nice thing?
zhao(angry): 睡觉。 | Go to sleep.
# z
@fade 1 1.4
@anim zhao off
@anim vera off
@anim toll off
@env marsh_fog
@music marsh 2
@heal
@set camped
@put zhao 6.4,2.2,-1.5
@fade 0 1.4
zhao(pole): 天亮了。走。 | It’s light. Come on.
`,cross:`
> 方圆把两条线画在图上,拿尺子比了三遍。 | Vera drew both lines on the map and checked them with the ruler three times.
vera(note): 交上了。照湖西边,离岸一里。 | They cross. West side of the lake, a third of a mile out.
zhao: 那边水浅得能看见盐花。什么都没有。 | It’s so shallow there you can see the salt. There’s nothing in it.
vera: 上面没有。 | Not on top.
toll: 老罗的绳子还拦着呢。 | Rowe’s rope’s still up.
zhao(pole): 拦的是栈桥。田里、荡里都能下湖。 | That’s across the jetty. You can get onto the lake from the Pans, or from here.
toll(sad): 他会骂的。 | He’ll shout.
zhao(smile): 他听得见才怪。 | He’d have to hear us first.
vera(smile): 你说他耳朵很好。 | You said his hearing was excellent.
@quest main 9
@set two_lines
`,lakeclosed:`
zhao(squat): 绳子上打的是罗爷爷的结。解了他一眼就看得出来。 | That’s Mr Rowe’s knot. If we undo it, he’ll know with one look.
`,lakeclosed2:`
zhao(pole): 湖上先不去。线还没拉齐,上去也是瞎转。 | Not yet. Without both lines we’d just be wandering about out there.
`,tower_door:`
@put zhao tower_z
@put vera tower_v
@put toll tower_t
@put dee tower_d
@cam wide zhao vera d=7 h=2
vera: 就是这儿。误差十一步。 | This is it. Give or take eleven paces.
zhao: 什么都没有。 | There’s nothing here.
dee: 你低头。 | Look down.
@cam at -61,2.4,-43 -66,-3,-49 fov=52 sec=1.8
@wait 2
> 脚底下是一扇门。倒着的,门环朝上。 | Under their feet was a door. It was upside down, with the knocker at the top.
@cam auto
toll: 要敲门吗? | Do we knock?
@sfx fish_dive
zhao: 都别动。有鱼。 | Nobody move. There’s a fish.
vera: 水才到脚踝,能有多大的鱼? | It’s ankle deep. How big can it be?
> 一片鳍从他们中间划过去,没有一巴掌高。 | A fin went by between them, not as high as your hand.
zhao: 别看鳍。看水里。 | Never mind the fin. Look in the water.
@cam at -59,1.6,-39 -66,-1.4,-48 fov=56 sec=.8
@sfx fish_dive
@shake .2 1.2
@wait 1.2
> 水里那条鱼,比栈桥还长。 | The fish in the water was longer than the jetty.
@cam auto
zhao: 老翻。 | Old Turnover.
toll: 那不是哄小孩的吗? | I thought that was just to scare children.
zhao: 我也以为。 | So did I.
@fight fan boss=1
@put zhao tower_z
@put vera tower_v
@put toll tower_t
@put dee tower_d
> 老翻沉下去,水面晃了很久。 | Old Turnover went down, and the water took a long time to settle.
vera: 门怎么开? | How do we open it?
dee: 从那边看,它是正的。 | From the other side, it’s the right way up.
toll: 我敲一下试试。没声音也敲。 | Let me give it a knock. Sound or no sound.
@anim toll TreeChopping_Loop
@wait .5
@anim toll off
@sfx toll_slow
@shake .2 1
> 这一下,水听见了。 | This time, the water heard.
@call turnover
@set tower_in
@quest main 10
@set t1_first
@go t1 default
@call t1in
`,fight_fan:`
# start
zhao(angry): 它不翻过来,打到的都是鳍。 | Until it’s turned over, all you’re hitting is fin.
# topple
vera(surprise): 是它没动,我们翻过来了! | It never moved. It’s us that have gone over!
dee(smile): 左手是右手。挡和闪换着来。 | Left is right down here. Swap block and dodge.
dee: 你们站不稳,我站得稳。我来。 | You lot can’t keep your feet. I can. Leave it to me.
@learn d_under
# flip
vera(note): 出来了。总长二十六步! | There it is. Twenty-six paces end to end!
# phase
toll(surprise): 它急了。 | Now it’s cross.
# win
zhao(smile): 别追,让它走。它也住这儿。 | Let it go. It lives here too.
`,fight_sit1:`
# start
vera(surprise): 那是个人? | Is that a person?
dee(sad): 是一句话。坐得太久,长成人了。 | It’s something somebody said. It’s been sitting there so long it’s grown a body.
dee: 它坐稳了,上头推不动。我从水里拽。 | Once it’s settled you can’t shift it from up here. I’ll pull it from the water.
@learn d_pull
`,fight_reed3:`
# start
zhao(squat): 芦苇里有影子在走,上头没人。 | There are reflections walking in those reeds, and nobody on top of them.
vera(surprise): 三个。越晃越使劲。 | Three. And every swing’s harder than the last.
toll: 我敲宵禁。钟敲重了,压得住风。 | I’ll ring the curfew. A heavy bell holds the wind down.
@learn t_quiet
`,fight_reed1:`
# start
zhao(squat): 芦苇里有个影子在走,上头没人。 | There’s a reflection walking in those reeds, and nobody on top of it.
`};export{e as default};
