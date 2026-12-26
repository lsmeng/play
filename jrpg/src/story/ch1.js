var e={pier:`
@put zhao pier_a
@put vera pier_b
@walk zhao 4.6,-30.6 2 &
@walk vera 3.6,-32 2
@face zhao yan
@face vera yan
yan: 阿照!后头那位谁啊? | Edie! Who’s that behind you?
zhao(smile): 水务司的。 | Water Board.
yan: 查税的? | Taxes?
vera(smile): 量水的。 | Water levels.
yan: 那没事。姑娘,买双靴子吧,你那双漏。 | Oh, that’s all right then. Boots, miss? Yours leak.
vera(angry): 没漏。 | They don’t leak.
yan: 现在没漏。 | Not yet.
zhao: 先上坡见罗湖正。外人进镇要报到。 | Up the hill first. Strangers report to Warden Rowe.
vera: 罗胡正? | Warden Row?
zhao(smile): 罗是姓,湖正是管湖的。八十八了,耳朵比我好。 | Rowe’s the name, warden’s the job. He’s eighty-eight and hears better than I do.
@quest main 1
`,luo1:`
@put vera luo_v
luo: 从哪边来的? | Which way did you come?
vera: 京里水务司,方圆。来量湖。 | Vera Plumb, the Water Board, from the capital. I’m here to survey the lake.
luo: 我问你走哪边来的。走堤,还是走湖? | I asked which way you came. By the dyke, or across the lake?
vera: 走湖。 | Across the lake.
@sfx step_wood
> 罗湖正手里的竹篙在石板上顿了一下。 | The Warden’s pole came down once on the flagstones.
luo(angry): 谁带的路? | Who brought you?
zhao: 我。 | Me.
luo(angry): 哪里深,都告诉她了? | You told her where it was deep?
zhao: 告诉了。 | I told her.
luo(angry): 一处一处说的? | Every place?
zhao(smile): 罗爷爷,这活儿我干六年了。 | I’ve been doing this six years, Mr Rowe.
luo(sad): 说了就好。 | As long as you told her.
vera(note): 湖从上月初九开始,每天少三毫米。一天五十七万方。 | Since the ninth of last month the lake has dropped three millimetres a day. That’s half a million tonnes, every day.
luo: 天旱。 | Dry spell.
vera(note): 上个月下了六场雨。 | It rained six times last month.
luo: 那是雨小。 | Not very hard.
vera: 我还有一份公文,要当面—— | I also have a letter, to be delivered in per—
luo(angry): 明天。今天放灯,湖上不许动仪器。 | Tomorrow. It’s Lantern Night. No instruments on the lake.
@walk luo 0,41 1.2 &
@wait 1
vera(surprise): 他没接。 | He wouldn’t take it.
zhao: 什么公文? | What letter?
vera: 封着的,我也没看过。司里每十年给他寄一封,这是第八封。 | It’s sealed. I haven’t read it either. The Board writes to him once every ten years. This is number eight.
zhao: 前七封呢? | And the other seven?
vera: 没有回信。 | No reply.
zhao(smile): 他眼神不好。 | His eyes aren’t good.
vera: 你刚说他八十八了,身体很好。 | You just told me how well he was.
zhao(smile): 耳朵好。走吧,天黑还早,我还有三件活儿没干。你要不要先歇着? | His ears are good. Come on, there’s hours of light and I’ve three jobs to do. You can rest if you like.
vera(smile): 我跟着。我想看看这个镇。 | I’ll come. I want to see the place.
@quest main 2
@quest spoon 0
@quest lamp 0
@quest couple 0
`,mian1:`
mian(sad): 阿照你来得正好你看见我那把长柄勺没有? | Edie there you are have you seen my long spoon?
zhao: 没有。 | No.
mian(sad): 三天了!没有那勺我得把整条胳膊伸进锅里,你看看我这胳膊,你看看。 | Three days! Without that spoon I’m in the pot up to here. Look at this arm. Look at it.
vera(surprise): 二级烫伤。 | That’s a second-degree burn.
mian(smile): 这姑娘谁?瘦成这样。坐,坐下,先吃。 | Who’s this? Thin as a rail. Sit, sit down, eat first.
zhao(smile): 我去帮你找。 | I’ll find it for you.
mian(sad): 肯定是那两个小的。我不骂他们。我就问问他们良心呢。 | It’ll be those two. I won’t shout. I’ll just ask them where their hearts are.
`,mian1b:`
mian(sad): 勺子呢?没找着?没事不急。我就是一天要念它八十遍。 | The spoon? No? No hurry. I only think about it eighty times a day.
@shop noodle
`,kids1:`
zhao(squat): 老板娘的勺子,你们拿没拿? | Madge’s spoon. Did you take it?
kid_a: 没拿。 | No.
kid_b: 没拿勺子。 | We never took a spoon.
zhao(smile): 我没说长柄的。 | I haven’t said it was a long one.
kid_b: 我们也没说。 | Nor did we.
kid_a: ……它现在是桅杆。 | …It’s a mast now.
vera(surprise): 什么船? | What sort of ship?
kid_a: 上街那条。你要拿走,得赢我。 | The one in the upper street. You want it, you have to beat me.
zhao(smile): 赢什么? | At what?
kid_a: 打水漂!我最多打三个。 | Skipping stones! My best is three.
@quest spoon 1
@goto end
# end
`,kids1b:`
kid_a: 去码头边上打。三个,少一个都不算。 | Down by the quay. Three. Two doesn’t count.
`,skipwin:`
@if skip_first again
kid_a: 你以前打过! | You’ve done this before!
zhao(pole): 就你手里那块,是我七岁那年挑剩的。 | That stone you’re holding is one I threw back when I was seven.
kid_b: 船归你了。船员不归。 | You can have the ship. Not the crew.
@set skip_first
@quest spoon 1
@end
# again
kid_a: 再来! | Again!
`,spoon:`
> 一只倒扣的食槽,一条床单,一根桅杆。桅杆的头上还沾着面汤。 | An upturned trough, a bed sheet, and a mast. The top of the mast still has soup on it.
@if !skip_first no
@give spoon
@quest spoon 2
vera(smile): 他们用绳结固定的。这个结很标准。 | They’ve lashed it with a proper knot. That’s very good work.
zhao: 别夸,他们听得见。 | Don’t. They can hear you.
@end
# no
kid_b: 不许动桅杆!还没比呢! | Hands off the mast! We haven’t had the match!
`,mian2:`
@take spoon
mian: 哎哟!这上头怎么有个绳印子? | Oh! What’s this rope mark?
zhao(smile): 出过海。 | It’s been to sea.
mian(smile): 出过海好,出过海的勺捞面香。 | Good. A travelled spoon makes better soup.
vera(surprise): 您一直这么大声说话吗? | Do you always talk this loudly?
mian: 有话不说憋着,憋出病来谁给我熬汤?我早说了,这人哪—— | If I bottled it up and got ill, who’d make the broth? I’ve always said, people—
zhao: 走了。 | We’re off.
mian: 我还没说完呢! | I hadn’t finished!
@word told
@quest spoon done
`,deng1:`
deng: 阿照,你跟他说,纸没了。 | Edie. Tell him we’re out of paper.
tu: 你跟他说,我知道纸没了。 | Tell him I know we’re out of paper.
zhao: 你们俩隔着一张桌子。 | There’s one table between you.
deng: 你跟他说,知道没了不去买。 | Tell him, if he knows, why hasn’t he gone.
tu: 你跟他说,钱在他兜里。 | Tell him the money’s in his pocket.
> 白师傅把手伸进兜里,停了一会儿,掏出一把铜钱放在桌子正中间。 | Master Wick put a hand in his pocket, waited a while, and set some coins down in the exact middle of the table.
zhao: 我去吧。 | I’ll go.
vera(surprise): 他们一直这样? | Are they always like this?
zhao(sad): 上个月还好好的。 | They were fine last month.
@quest lamp 1
`,yanpaper:`
yan: 灯坊的纸?留着呢。给。你问问他俩和好没有,我这纸都包好五天了。 | Lamp paper? Got it here. Have those two made up yet? It’s been wrapped for five days.
@give lamp_paper
@quest lamp 2
vera(note): 五天前就订了? | It was ordered five days ago?
yan: 小的来订的,大的来付的钱,谁也没拿走。 | The young one ordered it, the old one paid for it, and neither of them picked it up.
`,deng2:`
@take lamp_paper
deng: 跟他说,纸来了。 | Tell him the paper’s here.
tu: 我看见了。 | I can see that.
> 说完两个人都愣了一下。这句没有让人带。 | Both of them stopped. Nobody had passed that one on.
zhao(angry): 灯晚上还放不放? | Are there going to be lamps tonight or not?
deng: 放。做了三百六十盏,他画的。 | There are. Three hundred and sixty. He painted them.
tu: 他糊的。 | He built them.
zhao(smile): 跟我说干什么。走了。 | Don’t tell me. I’m going.
@quest lamp done
`,couple1:`
qi: 我说的是把闸关上! | I said shut the gate!
fu: 你说的是把闸看上! | You said watch the gate!
qi: 我让你看着它干什么?它好看哪? | Why would I tell you to watch it? Is it pretty?
fu: 阿照你来评评理。盐池子跑了半池水,谁的错? | Edie, you decide. Half a pan of brine gone. Whose fault?
? 葛大听岔了 | Hob misheard. -> a
? 桂嫂没说清 | Gwen wasn’t clear. -> b
? 闸的错 | It’s the gate’s fault. -> c
# a
qi: 你听听! | You hear that?
fu: 你怎么说话呢,他一早上就喝了半碗粥他能听清吗? | Watch your mouth. He’s had half a bowl of porridge since dawn, how’s he meant to hear?
zhao(smile): 这是你自己,葛叔。 | You’re talking about yourself, Hob.
qi: 对,他就喝了半碗粥!阿照你别欺负他。 | That’s right, half a bowl! Don’t you pick on him, Edie.
@goto z
# b
fu: 看见没有,看见没有。 | See? You see?
qi: 我没说清? | I wasn’t clear?
fu: ……你说得挺清楚的。她小孩子懂什么。 | …You were quite clear. What does a girl her age know.
@goto z
# c
fu: 对!那闸是她表弟修的。 | Right! Her cousin built that gate.
qi: 我表弟修的闸用了九年!你修的板凳呢? | It’s stood nine years! Where’s that stool you built?
@goto z
# z
vera(note): 他们吵了多久? | How long have they been at it?
zhao: 从我记事起。 | As long as I can remember.
vera(note): 有没有打过? | Do they ever come to blows?
zhao(smile): 打什么?你没看他给她打着伞。 | What for? He’s been holding the sunshade over her this whole time.
@quest couple done
`,jobsdone:`
vera(note): 三件都办完了。用了一小时五十分。 | All three done. One hour and fifty minutes.
zhao(surprise): 你还记时间。 | You timed it.
vera(note): 习惯。你收了多少钱? | Habit. What do you charge?
zhao(smile): 这种不收钱。饿不饿?我爸应该做饭了。 | Not for this sort of thing. Hungry? Dad should have supper on.
vera(smile): 我带了干粮。 | I’ve brought rations.
zhao(smile): 你那个能打螃蟹。走吧。 | You could kill a crab with those. Come on.
@quest main 3
`,supper:`
@put zhao 0,-1.4,0
@put vera 1,-1.7,0
@put shidun stove
@anim shidun Idle_Loop
@face shidun zhao
shidun: 面在锅里。 | Noodles in the pot.
zhao: 你吃了? | Have you eaten?
shidun: 吃了。 | Yes.
> 锅里是三个人的量。桌上摆着三副碗筷。 | There’s enough in the pot for three. There are three bowls on the table.
vera(surprise): 您知道我要来? | You knew I was coming?
shidun: 不知道。 | No.
zhao(smile): 坐吧。爸,这是方圆,量湖的。 | Sit down. Dad, this is Vera. She measures lakes.
> 石墩手里的漏勺停在锅沿上,汤滴了三下。 | The ladle stopped on the rim of the pot and dripped three times.
shidun(smile): 多吃点。 | Eat up.
@put zhao seat_z
@put vera seat_d
@anim zhao Sitting_Idle_Loop
@anim vera Sitting_Idle_Loop
vera: 墙上那件外套,是水务司的旧款。十年前就不发了。 | That coat on the wall. It’s an old Water Board issue. They stopped making those ten years ago.
zhao: 旧货摊上淘的。 | Second-hand stall.
vera: 肩章还在。 | The badge is still on it.
zhao: 面要坨了。 | Your noodles are going soft.
> 三个人吃面。只有石墩站着。 | They ate. Only Dad stayed standing.
shidun(sad): 晚上冷。 | Cold tonight.
zhao(smile): 知道了,我带外套。 | I know. I’ll take a coat.
> 出门的时候,方圆看见他又盛了一碗,放在灶台边上,没有动筷子。 | On the way out Vera saw him fill one more bowl and set it by the stove, and not pick up his chopsticks.
@fade 1 .8
@anim zhao off
@anim vera off
@set night
@quest main 4
@go baiting home
@fade 0 1
@place
`,shore:`
@put zhao 0,-31.5,3.14
@put vera 1.5,-31.3,3.14
@cam at 5,2.4,-27 -3,1,-44 fov=44
@wait 1
vera(smile): 三百六十盏。 | Three hundred and sixty.
zhao(smile): 你数了? | You counted?
vera(smile): 灯坊的师傅说的。我数到二百一十。 | The lamp man told me. I got to two hundred and ten.
@cam auto
vera(point): 岸边蹲着的那些人在干什么? | Those people crouching at the edge. What are they doing?
zhao: 说给水听。 | Telling it to the water.
vera: 说什么? | Telling it what?
zhao: 难受的事。平时半夜偷偷来,今天算明着来。说完就轻了,第二天就不想了。 | Whatever hurts. Most nights they sneak down after dark. Tonight they needn’t sneak. You say it, it gets lighter, and next day you don’t think about it.
vera: 说给水听,水放在哪儿? | They tell it to the water. Where does the water put it?
zhao(surprise): 什么放在哪儿? | Put what?
vera: 总得有个地方放。 | It must go somewhere.
> 阿照没答。有人在岸边说完了,站起来拍拍膝盖,脸上松快了一大截。 | Edie didn’t answer. Someone at the edge finished, stood up, dusted off their knees, and looked ten years better.
zhao: 我去跟更叔打个招呼。你要量水就去栈桥头,那边人少。别让罗爷爷看见。 | I’m going to say hello to Toll. If you want to measure, try the end of the jetty. It’s quiet. Don’t let Mr Rowe see.
@hide vera
@set shore_seen
@quest main 4
`,toll1:`
toll(lamp): 阿照。 | Edie.
zhao(smile): 更叔。今天还打更? | Toll. You’re on the bell tonight as well?
toll(smile): 今天才要打。人多,容易忘了时辰。你桂嫂前年就忘了,在水边蹲到天亮,起来膝盖不会打弯,葛大背回去的,一路背一路骂。 | Tonight most of all. Big crowd, people lose track. Gwen did, two years back. Crouched there till sunup, knees wouldn’t bend. Hob carried her home and swore the whole way.
zhao(smile): 你怎么什么都知道。 | You know everything, don’t you.
toll(smile): 谁半夜去湖边,去几回,说多久,我都晓得。说什么我不晓得。 | Who goes down to the lake at night, how often, how long they talk. That I know. What they say, I don’t.
> 他把灯笼换了一只手。 | He moved the lantern to his other hand.
toll(sad): 大部分不晓得。 | Mostly I don’t.
zhao: 我爸来不来? | Does my dad ever come?
toll(sad): 你爸……你爸的事你问你爸。那个量湖的姑娘在栈桥头,站了有两刻钟了。你去看看她。 | Your dad… you ask your dad about your dad. That surveyor’s been out on the end of the jetty for half an hour. Go and see to her.
@quest main 5
@set toll_met
`,edge:`
@cam at 3.2,1.6,-52.5 -1,1,-66 fov=42
@put vera -.6,-58.6,3.14
@put zhao .8,-55,3.14
@walk zhao .75,-58.4,3.14 1.4
zhao: 量出来没有? | Any luck?
vera(note): 又少了三毫米。 | Three millimetres down again.
zhao(smile): 灯沉下去占地方,你算了吗? | The lamps sink. Did you allow for that?
vera(note): 那应该是涨。 | That would make it go up.
@cam auto
vera(sad): 阿照,我来还有一件私事。我找一个人。 | Edie, I came for something else as well. I’m looking for someone.
vera: 我的老师。十一年前来量这个湖,没有回去。她叫周准。 | My teacher. She came to survey this lake eleven years ago and never went back. Her name is Joan True.
> 水面上的灯一盏接一盏地从栈桥底下漂过去。 | One after another the lamps slid out from under the jetty.
zhao: 淹死了。 | She drowned.
vera(surprise): ……在这湖里? | …In this lake?
zhao: 嗯。你跟镇上人一个表情。 | Yes. That’s the face they all make.
vera(surprise): 水只到脚踝。 | It comes up to your ankles.
zhao(angry): 那你说是什么?靴子在,人不在。镇上没别的词,就说淹死了。 | You find a word for it, then. The boots were there and she wasn’t. Nobody had another word, so they said drowned.
vera: 靴子。早上那双? | The boots. This morning?
zhao(sad): 嗯。 | Yes.
vera: 你认识她。 | You knew her.
zhao(sad): 认识。 | Yes.
@wait .8
zhao(sad): 她是我妈。 | She was my mum.
@walk zhao 0,-60 1 
> 方圆张了张嘴。她一个数字也没说出来。 | Vera opened her mouth. For once there wasn’t a number in it.
@face zhao 0,-70
@say_off
@wait 1
@call turning
`,turning2:`
@cam close zhao - d=1.5
zhao(surprise): 方圆,你看看你底下。 | Vera. Look down.
vera: 怎么? | Why?
zhao(surprise): 你看我底下。 | Look under me.
@cam at .2,1.9,-58.8 0,-.6,-60.6 fov=50 sec=1.6
@wait 1.6
> 水里的阿照没有低头。她在看镇子的方向。 | The Edie in the water wasn’t looking down. She was looking at the town.
`,turning3:`
who: 我的影子呢? | Where’s my reflection?
who: 娘,你坐地上干什么? | Mum? Why are you sitting on the ground?
@sfx toll_slow
@wait .8
toll(surprise): 都别靠水!往后退! | Away from the water! Get back, all of you!
@sfx toll_slow
> 钟只响了两声。灯开始往下沉,一盏,一盏,后来是一片。 | The bell rang only twice. The lamps began to go under. One, then one more, then all of them.
@face zhao 0,-64
@cam at 1.8,.5,-56.8 -.1,.5,-61.2 fov=38 sec=1.4
@shake .2 .6
@splash 0,-61.3 1.4
@put dee 0,-61.4,0
@anim dee Crouch_Idle_Loop
@wait 1.2
@cam close dee zhao d=2.1
@anim dee off
> 一只手扒住栈桥的边。爬上来的人浑身是水,头发拖到小腿。 | A hand took hold of the jetty. The person who climbed out was streaming with water, with hair down to her calves.
> 她长着阿照的脸。 | She had Edie’s face.
dee(sad): 她没死。 | She isn’t dead.
zhao(surprise): 你是谁? | Who are you?
dee(angry): 她在下面。她没死,她在下面。我跟你说了十一年了,你一次都没听见。 | She’s down there. She isn’t dead, she’s down there. I’ve been telling you for eleven years and you never once heard me.
vera(point): 岸上的灯。 | The lamps. On shore.
@cam at 2.6,1.7,-61 -.4,3,-30 fov=44
@call town_dark
@wait 2.4
> 灯从坡顶往下灭,一排接一排,灭到水边停住了。 | They went out from the top of the slope down, row after row, and stopped at the water.
@cam auto
dee: 说给水的话回来了,先吃灯。灯吃完了吃人。 | Everything they told the water is coming back. It eats the lamps first. Then it starts on the people.
vera(point): 栈桥外头还亮着十二盏。 | There are twelve still lit, past the end of the jetty.
zhao: 一盏是一个人放的。 | One lamp, one person.
toll(angry): 钟该响三下!我只敲了两下!我回去敲! | That bell wants three! I only gave it two! I’m going back up!
vera: 从这儿跑到钟楼,两分半。 | It’s two and a half minutes to the bell tower. Running.
zhao(angry): 那就守两分半。 | Then we hold for two and a half minutes.
@join dee
@fade 1 .5
@put zhao .2,-71.8,3.14
@put vera 1.8,-74.8,3.14
@put dee -1.7,-74.5,3.14
@cam auto
@fade 0 .6
`,guard_few:`
> 灯灭了大半。水上一块亮一块黑,蛾子还没走。 | Most of the lamps were out. The water was more dark than light, and the moths had not gone.
`,guard_none:`
@fade 1 .4
> 十二盏全灭了。 | All twelve went out.
@fade 0 .5
`,turning3b:`
vera(surprise): 钟响了。它们不找灯了,找咱们。 | There’s the bell. They’re done with lamps. Now it’s us.
zhao(angry): 喊了一晚上,嗓子哑了。我吹哨。 | I’ve been shouting all night and my voice is gone. I’ll whistle.
vera(note): 行。你吹谁,谁先上。 | All right. Whoever you whistle for goes first.
@learn z_whistle
@call moths
`,fight_moth3:`
# start
dee(arms): 你打一下,我照着打一下。我一直都是这么活的。 | You do something, I do it back. That’s how I’ve always lived.
`,turning4:`
@put zhao .4,-57,0
@put dee -.9,-57.4,.4
@put vera 1.8,-56.4,-.5
vera(sad): 岸上没有声音了。 | It’s gone quiet back there.
@cam at 2.6,1.7,-61 -.4,3,-30 fov=44
@wait 1.6
@call dark_line
dee(sad): 他们说过的话都回来了。 | Everything they ever said has come back.
@fade 1 1.6
@music off 2
@set dark
@go baiting pier
@call morning
`,morning:`
@put zhao -1,-44,0
@put dee -.4,-46.6,.2
@put vera 1.6,-44.4,-.4
@cam at -5,1.5,-49 1,2.4,-34 fov=42
@fade 0 2
@place
@wait 1
> 天亮了。湖上多了一座塔。 | Morning. There is a tower in the lake.
> 岸上看不见,只有水里有。倒着的。 | You can’t see it from the shore. Only in the water. It’s upside down.
@cam auto
@call sat_line
vera(note): 能喘气,能眨眼。叫他们,他们看你一眼,又回去想自己的。 | They breathe, they blink. You call them, they look at you, and then they go back to whatever it is.
zhao(sad): 病了? | Are they ill?
dee: 没病。想起来了。 | No. They’ve remembered.
zhao(sad): 想起什么? | Remembered what?
dee: 说给水听的那些。全还给他们了,一次还的。换你你也站不住。 | Everything they told the water. They got it all back in one go. You wouldn’t stay standing either.
> 阿照看了看自己脚下。水里只有天。 | Edie looked down at her feet. There was only sky.
vera: 我想问一个问题。她是什么? | May I ask something? What is she?
dee(arms): 我是她。 | I’m her.
zhao(angry): 她不是。 | She is not.
dee(arms): 你左手拿筷子,我右手。你十二岁剪的头发丢进湖里,我留着。你说“没事”的时候,我说的是“有事”。 | You hold your chopsticks in your left hand, I hold mine in my right. You cut your hair off at twelve and threw it in the lake. I kept it. When you say “I’m fine”, I say “I’m not”.
vera: 名字呢?总得有个称呼。 | What do we call you?
dee(smile): 阿昭。照字底下四点是水。我出来了,水就没了。 | Dee. Write EDIE on paper and stand it on the lake. It reads the same underneath. EDIE.
zhao: 那四点是火。 | So you’re Edie as well.
dee(surprise): ……是火? | No. There’s one letter in it I can’t use.
vera(smile): 是火。 | Which one?
dee(sad): 那也没了。 | I.
zhao: 先干活。看看还有谁站着。 | Right. Work. Let’s see who’s still on their feet.
@quest main 6
`};export{e as default};
