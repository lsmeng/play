var e={rise:`
@music off 1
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
> 天快亮了。罗湖正站在湖西边,水到膝盖。 | It was nearly light. The Warden stood out on the west side with the water at his knees.
> 这一带的水,本来只到脚踝。 | It’s only ankle deep there.
zhao: 罗爷爷! | Mr Rowe!
luo: 别过来。这边空的。 | Stay there. There’s nothing under it here.
zhao: 我知道哪儿空。 | I know where there’s nothing.
luo: 我也知道。八十年了,一直知道。 | So do I. I’ve known for eighty years.
vera: 他在往下沉。 | He’s sinking.
toll: 老爷子!水凉! | Warden! The water’s cold!
luo: 你就会这一句。 | Is that all you ever say?
toll: 这回我是真拦你。 | This time I’m actually trying to stop you.
zhao: 我妈说了,别让你也下去。 | Mum says you’re not to go down there as well.
luo: 你妈是替别人下去的。我得自己去。 | Your mother went down for other people. This one I have to do myself.
luo: 一百一十二个人,我得当面说。 | There are a hundred and twelve of them. It has to be said to their faces.
@cam at -64.6,.55,-44.6 -69.6,.9,-50.6 fov=38 sec=1.4
@wait .9
> 他往前迈了一步。他的影子没动。 | He took a step. His reflection didn’t.
> 影子拄着篙,站得笔直,挡在他前面。 | It stood in front of him, very straight, leaning on its pole.
vera: 它不让他过去。 | It won’t let him through.
dee: 没说的那个,拦着想说的这个。 | That’s the one who didn’t say. It’s holding back the one who wants to.
zhao: 罗爷爷,你往后站。 | Mr Rowe, get behind me.
@walk zhao -66.4,-47.8 2.6
@fight luo boss=1
@put zhao -66.6,-47.6,-2.4
@put luo -68.8,-49.9,.8
@put vera tower_v
@put toll tower_t
@put dee -64.8,-49.4,-1.7
@cam at -63.2,1.5,-51.4 -69.2,.8,-48.8 fov=42
@sfx ice_crack
@shake .5 .9
> 影子手里的篙断了。裂口底下,水往上鼓。 | The pole broke in the reflection’s hands. Under the crack the water was swelling upward.
luo: 它上来了。 | It’s coming up.
mum: 阿照,我压不住了。 | Edie, I can’t hold it.
@music off .6
@shake .25 2.4
all: 我就拿了他家一根葱。 | It was only the one spring onion.
all: 板凳是我坐塌的。 | I was the one who broke the stool.
all: 没脸给她。 | I couldn’t look her in the face.
all: 水凉。我就说了一句水凉。 | It’s cold. That’s all I said to her. It’s cold.
all: 我看见了。我没说。 | I saw. I didn’t say.
vera: 一百……两百……数不过来。 | A hundred… two hundred… I can’t keep count.
toll: 那就别数了! | Then don’t!
@heal
@fight voices boss=1
@put zhao -66.6,-47.6,-2.4
@put luo -68.4,-49.6,.8
@put vera -64,-45.8,-2.3
@put toll -65.8,-45.4,-2.5
@put dee -65,-49.2,-1.7
@env final_dawn 1
@cam at -58.6,2.6,-52 -69,.6,-46 fov=46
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
@play dawn
`,fight_luo:`
# start
luo(sad): 他站的那个地方,我站过。 | Where he’s standing. I’ve stood there.
# foe
dee(arms): 他挡着呢。你越打他越不说。 | He’s got his guard up. Hitting him won’t make him talk.
# flip
vera(surprise): 他手松了! | His grip’s going!
# phase
luo(angry): 别问了!我没看见! | Stop asking! I didn’t see anything!
dee(angry): 你看见了。 | You did.
# win
luo(sad): ……对。我看见了。 | …Yes. I saw.
`,fight_voices:`
# start
toll: 四百来口子一块儿说话,过年都没这么吵。 | Four hundred people talking at once. New Year’s never this loud.
# foe
zhao: 别挨个听!跟着更点走! | Don’t try to listen to them all! Go with the bell!
# flip
mum: 右边那摞是老账,打散了就好。 | The heap on the right is old debts. Break it up and it’ll settle.
# phase
vera: 它们在往回缩,都往一句上靠。 | They’re closing in. They’re all leaning on one of them.
dee: 最早那句。 | The first one.
# win
mum: 好了。这下轻了。 | There. That’s lighter.
`,end_a:`
@set end_a
@fade 1 .9
@go baiting pier
@put toll .2,-54.6,0
@put zhao 1.3,-51.8,.2
@put vera -1.3,-51,.1
@put dee .4,-49.4,0
@put luo -.9,-46.8,0
@put mian 3.4,-34.4,3.14
@put qi -3.2,-34.2,3.14
@put kid_a 1,-35,3.14
@put kid_b 2,-34.5,3.14
@put old_a -1.4,-34.4,3.14
@put man_a 5.4,-34,3.14
@put woman_a -5.2,-34,3.14
@put tie 7.2,-33.8,3.14
@cam at 4.4,3,-59.4 -.4,1.3,-41 fov=44
@fade 0 1
@wait .8
> 三更站在栈桥上,从头打五更。 | Toll stood on the jetty and rang the fifth watch, right from the first stroke.
@anim toll Sword_Regular_A
@sfx toll_slow
@wait 1.3
@anim toll Sword_Regular_A
@sfx toll_slow
@shake .12 1
@wait 1.3
@anim toll off
> 四百零六个人,同时听见了。 | Four hundred and six people heard it at the same moment.
all: 板凳是我坐塌的。没有猫。 | I broke the stool. There weren’t any cats.
@cam at 1.6,1.7,-41 -.4,1.3,-33.6 fov=46
woman_a: 两只猫?! | TWO cats?!
toll(surprise): 我学了一宿的猫叫! | I was out there miaowing till dawn!
all: 那双鞋小。穿了二十年,一直小。 | Those shoes are too small. Twenty years, and they’ve never fitted.
qi: 老邬,你早说啊! | Burr! You could have SAID!
tie: ……撑大了点。 | …They’ve given a bit.
@if hob_up h
all: 镯子是我当的。没脸给她。 | I pawned the bracelet. I couldn’t look her in the face.
qi: 镯子是你当的?! | YOU pawned it?!
fu: 就差三文了! | I’m only three short!
@set hob_up
@goto y
# h
all: 镯子是我当的。没脸给她。 | I pawned the bracelet. I couldn’t look her in the face.
qi: 这句我听过了。下一句。 | Heard that one. Next.
# y
@if !cold_toll x
all: 我看见她下去了。我就说了句水凉。 | I saw her go down. All I said was, it’s cold.
@cam over zhao toll
> 三更的槌子停在半空。 | Toll’s mallet stopped in mid-air.
zhao(smile): 接着打。还差两下呢,更叔。 | Go on, Toll. You’ve two more to ring.
toll(sad): ……哎。 | …Right you are.
@set forgave_toll
@anim toll Sword_Regular_A
@sfx toll_slow
@wait 1
@anim toll off
# x
@say_off
@wait 1.4
first: 我看见了。 | I saw.
first: 我没说。 | I didn’t say.
@wait 1.4
@cam at 1.6,1.7,-41 -.4,1.3,-33.6 fov=42
> 岸上没人笑了。 | Nobody on the quay was laughing now.
kid_a: 这谁家小孩啊? | Whose little boy is that?
@wait 1
@cam close luo
luo: 是我。 | That was me.
luo(sad): 那年我八岁。 | I was eight.
luo(sad): 来了一百一十二个人,要从湖上过。我知道哪儿空。我没说。 | A hundred and twelve people came to cross the lake. I knew where there was nothing underneath. I didn’t say.
@say_off
@wait 1.8
@cam close old_a
old_a: ……我奶奶走之前,也说过这个。 | …My gran said the same thing, before she went.
man_a: 我爹也说过。 | So did my dad.
woman_a: 我当就我们家知道。 | I thought it was only us.
tie: 我家也是。 | Ours too.
@cam over luo old_a
> 罗湖正一个一个看过去。看到谁,谁就点一下头。 | The Warden looked at them one by one. Whoever he looked at, nodded.
luo: 八十年。你们都知道。 | Eighty years. And you all knew.
old_a: 都以为就自己知道。 | We each thought it was just us.
old_a: 你上来吧。鞋都湿了。 | Come up out of there. Your feet are wet.
@word drop
@wait .6
`,end_b:`
@set end_b
@cam at -61.4,1.9,-51.6 -65.6,1.2,-45.6 fov=42
@anim toll Sword_Regular_A
@sfx toll_slow
@ripple toll 1
@wait 1.2
> 三更敲一下,就有一句话贴着水面往岸上走。 | Each time Toll struck, one of them went off across the water toward the shore.
@cam auto
dee(touch): 葱。东头第三家。 | Spring onion. East end, third house.
vera(note): 板凳。灯坊隔壁。 | Stool. Next door to the lamp shop.
@sfx toll_slow .6
zhao(smile): 这句谁的?「没人的时候我也唱两句。」 | Whose is this? “I sing a bit, when there’s nobody in.”
dee(smile): 老邬。 | Burr’s.
zhao(surprise): 老邬?! | BURR?
toll(smile): 我听过。唱得还行。 | I’ve heard him. He’s not bad.
@if !cold_toll x
@sfx toll_slow .6
> 有一句绕着三更转了一圈,停在他脚边。 | One of them went once round Toll and settled at his feet.
dee: 这句是你的。 | That one’s yours.
toll(sad): 我知道。我自己拿着。 | I know. I’ll carry it.
zhao(smile): 分我一半。我也听了十一年你打更。 | Give me half. I’ve been listening to that bell for eleven years.
@set forgave_toll
# x
@fade 1 .8
@wait .6
@fade 0 1
@cam at -64.2,1.3,-52.6 -68.4,1,-48.8 fov=38
> 天亮的时候,水面上就剩一句没走。 | By the time it was light there was only one left on the water.
first: 我看见了。我没说。 | I saw. I didn’t say.
luo: 这句是我的。 | This one’s mine.
@if writ_given w
> 方圆把公文掏出来,递给阿照。阿照递给了他。 | Vera got out the letter and passed it to Edie. Edie passed it to him.
@take writ
@set writ_given
@goto r
# w
> 他从怀里掏出那封公文。他一直带着。 | He took the letter out from inside his coat. He’d been carrying it all along.
# r
@cam close luo
> 他的手抖,拆了三次才拆开。 | His hands shook. It took him three tries to get it open.
luo: 「请问湖上最后看见他们是在何处。盼指一地,以便祭扫。」 | “Kindly tell us where on the lake they were last seen. We ask only for a place, so that we may bring flowers.”
@wait .8
luo(sad): 前七封我都回了。没寄。 | I answered the other seven. I never posted them.
vera(sad): 后头还有一页。 | There’s another page.
luo(sad): 是名字。 | It’s the names.
@say_off
@wait 1.4
luo: 陈有田。 | Thomas Field.
@sfx toll_fast .5
luo: 陈有田家的。 | Thomas Field’s wife.
@sfx toll_fast .5
luo(sad): 陈小二。 | Little Tom.
@sfx toll_fast .5
@cam wide luo zhao
> 他念一个,三更就轻轻敲一下。 | For each one, Toll touched the bell.
luo(sad): 一百一十二个。我念得慢。 | A hundred and twelve. I read slowly.
zhao(sad): 念吧。天还早。 | Go on. It’s early yet.
@if cold_toll s
@word sorry
@goto z
# s
@salt 12
# z
@wait 1
`,end_c:`
@set end_c
@cam auto
zhao: 罗爷爷,我替你说。你听着对不对。 | Mr Rowe, I’ll say it for you. You tell me if I’ve got it right.
> 他没点头,也没摇头。 | He didn’t nod. He didn’t shake his head.
zhao: 那年湖干了,来了一百一十二个人,要从湖上过。 | The lake was dry that year. A hundred and twelve people came, and they wanted to cross.
zhao: 你知道哪儿空。 | You knew where there was nothing under it.
luo: 知道。 | I did.
zhao(sad): 大人说,别告诉他们。 | The grown-ups told you not to tell.
luo(sad): 是我娘。她说,锅里就那么点。 | My mother. She said there was only so much in the pot.
zhao(sad): 你跟到湖边,看见了。没说。 | You followed them down to the shore, and you saw. You didn’t say.
luo(sad): 对。 | That’s right.
zhao(smile): 你后来见谁都问,哪里深,说了没有。 | And ever since, you’ve asked everybody. Did you tell them where it’s deep?
luo: 你六年没漏过一个。 | Six years, and you never missed one.
zhao(smile): 你问得我烦死了。 | You drove me up the wall.
> 他笑了一声,没笑完。 | He began to laugh, and didn’t get to the end of it.
@if !cold_toll x
toll(sad): 阿照,那我那句…… | Edie, about mine…
zhao: 你自己说过了。我听见了,更叔。 | You’ve said yours. I heard you, Toll.
@set forgave_toll
# x
@cam close luo
luo: 还有一句。 | There’s one more.
luo(sad): 有个小孩,跟我一般大。他问我,那边好不好走。 | There was a boy about my age. He asked me, is it safe that way?
@say_off
@wait 1.8
luo(sad): 我说,好走。 | I said, it’s safe.
@say_off
@wait 1.8
@cam at -65.4,1.1,-46.4 -71.4,1.2,-52.4 fov=36 sec=2.4
@face luo -2.4
> 三更没有敲钟。罗湖正转过身,脸朝着湖。 | Toll didn’t strike the bell. The Warden turned to face the lake.
luo: 好走。 | Safe home.
@say_off
@wait 1.4
@sfx steps_under
@ripple -72,-54 1
@wait .6
@ripple -76,-58 1
> 水底下有许多人的脚步声,慢慢往对岸去了。 | Under the water there was the sound of a great many feet, going slowly away toward the far shore.
@wait 1
@word safe
`,dawn:`
@fade 1 1.4
@music off 2
@set twins_back
@set dawn
@set t5_done
@quest main 12
@go baiting pier
@put zhao .2,-47,0
@put vera 1.6,-47.8,-.1
@put toll -1.4,-48,.1
@put dee .5,-49.6,0
@cam at -4.6,1.7,-52 1,2.2,-36 fov=44
@fade 0 2
@place
@wait 1.4
> 天亮了。水里的塔没了。 | Morning. The tower was gone from the water.
@cam auto
vera(smile): 倒影回来了。都在动。 | The reflections are back. They’re all moving.
dee(arms): 他们动他们的。我还没动呢。 | They can move. I haven’t moved yet.
zhao(surprise): 你不回去? | Aren’t you going back?
dee(smile): 等会儿。我想看看从上头看是什么样。 | In a bit. I want to see what it looks like from up here.
@if end_a a
@if end_b b
toll(bell): 大伙儿的话还在水边搁着呢。慢慢来认。 | Everybody’s words are still down by the water. They can come and claim them when they’re ready.
@goto z
# a
toll(smile): 你听听。全镇都在吵架。 | Listen to that. The whole town’s having a row.
zhao(smile): 好多年没这么吵了。 | It hasn’t been this loud in years.
@goto z
# b
toll(smile): 各家的都送到了。关着门呢,都在里头说话。 | They’ve all been delivered. Every door’s shut and they’re all in there talking.
# z
zhao: 我先回家一趟。 | I’m going home first.
toll: 你爸不在家。刚才端着碗出去了,往栈桥那头。 | Your dad’s not in. He went out just now with a bowl in each hand. Down to the end of the jetty.
@if end_a s
@if end_b s
@goto e
# s
toll(surprise): 他跟水说话呢。我头一回看见。 | He’s talking to the water. I’ve never seen that before.
# e
@save
`,coda:`
@music ending 2
@put shidun -.5,-58.7,3.14
@anim shidun Sitting_Idle_Loop
@put zhao .3,-50.6,3.14
@put vera 1.2,-48.6,3.14
@put dee -.8,-48.8,3.14
@cam at 2.6,1.5,-53.4 -.8,.7,-60.4 fov=40
@wait 1
> 石墩坐在栈桥头,脚悬在水面上。旁边搁着两碗面。 | Dad was sitting at the end of the jetty with his feet over the water. There were two bowls of noodles beside him.
@if skip_seven v
shidun(smile): 后来阿照学会打水漂了。打了四个。 | Then Edie learned to skip stones. She got four.
@goto w
# v
shidun(smile): 后来阿照学会打水漂了。打了七个。 | Then Edie learned to skip stones. She got seven.
# w
shidun: 那年冬天冷,缸冻裂了。我拿铁丝箍的,现在还漏。 | It was cold that winter and the water jar cracked. I put wire round it. It still leaks.
> 阿照站住了。 | Edie stopped where she was.
@cam over vera zhao
vera(note): 四百二十句了。 | That’s four hundred and twenty sentences.
zhao: 他一天说不了十句。 | He doesn’t say ten in a day.
vera(note): 我从他出门开始数的。 | I’ve been counting since he left the house.
@cam at 1.5,.75,-60.6 -.6,.95,-58.4 fov=34
shidun: 灶台那块砖我换了。你老磕脚。 | I changed that brick by the stove. You were always stubbing your toe on it.
@ripple -.5,-60.4 .7
@sfx bubble
@wait 1.2
> 水里冒了一串泡。 | A string of bubbles came up.
mum(smile): 换得好。 | About time.
@sfx splash_s
> 石墩的筷子掉进了水里。 | Dad’s chopsticks fell in the water.
@say_off
@wait 1.8
shidun(sad): 面在—— | There’s noodles in—
mum(sad): 在锅里。我知道。 | In the pot. I know.
@say_off
@wait 1
@walk zhao .6,-57.6,-2.6 1.2
@face shidun zhao
shidun(smile): 冷不冷? | Cold?
@cam close zhao shidun
zhao: 没事。 | I’m fine.
@say_off
@wait 1.2
zhao(sad): ……有事。 | …I’m not, actually.
> 石墩往旁边挪了挪,把另一碗推过来。 | Dad shifted over, and pushed the other bowl toward her.
@put zhao .5,-58.7,3.14
@anim zhao Sitting_Idle_Loop
@cam at 1.6,1.2,-62.4 -.1,.85,-57.6 fov=40
dee(arms): 那是我的词。 | That was my line.
zhao: 我用一下。 | I’m borrowing it.
@walk dee -1.1,-57.3,3.14 1.1
dee(smile): 那我下去了。水里头总得有个人。 | I’ll go down, then. There ought to be somebody in the water.
zhao(sad): 你什么时候上来? | When are you coming up?
dee(smile): 你喊一声。小声也行,我听得见。 | Shout. Or don’t shout. I’ll hear it.
@splash -1.1,-60 .8
@hide dee
@wait 1.4
> 阿照低头看。水里那个人正抬头看她,这次没有抢先动。 | Edie looked down. The one in the water was looking up at her. This time she didn’t move first.
zhao(squat): 妈,你什么时候上来? | Mum, when are you coming up?
mum(smile): 归置完就上来。现在少多了。 | When I’ve tidied up. There’s a lot less of it now.
mum: 方圆在吗?今天降了多少? | Is Vera there? How much did it drop today?
@walk vera 1.1,-57.2,3.14 1.6
@anim vera Crouch_Idle_Loop
@cam at 3,.9,-60.8 .8,.7,-57.6 fov=36
@wait 1.4
vera(surprise): 零。 | Zero.
@say_off
@wait 1.2
vera(smile): ……零毫米。 | …Zero millimetres.
@say_off
@wait 1.4
mum: 那就怪了。 | That’s odd.
mum: 下面还有一层。 | There’s another floor below this one.
@say_off
@cam at 4.4,3.6,-54 -2,-1,-72 fov=48 sec=4
@wait 3.2
@anim vera off
@anim zhao off
@anim shidun off
@set done
@quest main done
@logo
@call credits
`};export{e as default};
