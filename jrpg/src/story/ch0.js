var e={new:`
@fade 1 0
@put zhao open_z
@put vera open_v
@cam at 7,1.1,-95 -2,1.5,-80 fov=36
@cam pan 3.4,.7,-91 -1.5,1.35,-83 fov=34 sec=9
@fade 0 1.6
> 照湖很浅。几十里地,水只到脚踝。 | Mirror Lake is shallow. Thirty miles of it, and it comes up to your ankles.
> 没风的时候,天上有什么,水里就有什么。 | On a still day, whatever is in the sky is in the water as well.
@place
vera: 水才到脚踝。 | It’s barely over my ankles.
zhao(pole): 嗯。 | Yep.
@cam at -1.5,1.32,-81.9 .75,1.2,-87.2 fov=33
vera: 你确定这是湖? | You’re sure this is a lake?
zhao(pole): 确定。别踩那边,那边没腰。 | Sure. Don’t step over there. Over there it’s up to your waist.
@cam at 2.5,1.5,-89.3 .1,1.22,-84.6 fov=34
vera(note): 图上没标。 | That isn’t on the map.
@cam at -1.5,1.32,-81.9 .75,1.2,-87.2 fov=33
zhao: 走吧。踩我踩过的地方。 | Come on. Step where I step.
vera: 水上没有脚印。 | You can’t leave footprints in water.
zhao(smile): 那就跟紧点。 | Then keep close.
`,year:`
> 方圆翻过图的背面看了看日期,又翻回来。 | Vera turned the map over, looked at the date, and turned it back.
vera: 八十一年。 | Eighty-one.
`,deep:`
@walk zhao 6,-42.2 2
@face zhao 6,-31.2
@cam at 7.7,1.55,-46.6 5.5,.75,-37.2 fov=38
zhao: 停。 | Stop.
vera(surprise): 怎么了? | What is it?
zhao(squat): 前头那片,水色暗一点。看见没有? | That patch ahead. The water’s a shade darker. See it?
vera: 没看出来。 | I don’t, no.
@cam at 6.9,1.25,-42.8 5.4,-.35,-35.7 fov=40 sec=1.4
zhao(squat): 别看水,看水里的云。云发黑的地方,底下是空的。 | Don’t look at the water. Look at the clouds in it. Where they go dark, there’s nothing underneath.
@cam at 4.3,1.3,-37.6 6.5,1.12,-43 fov=33
vera: 空的。多深? | Nothing. How deep is nothing?
zhao: 掉下去过一头驴。 | A donkey went in once.
vera(note): 后来呢? | What happened?
zhao(smile): 就剩条绳子。 | We kept the rope.
> 方圆在图上画了一个圈,旁边写:驴。 | Vera drew a circle on the map and wrote beside it: donkey.
@if yr_on year
@goto on
# year
zhao(pole): 图是旱年画的。 | The map was drawn in a dry year.
vera(note): 哪个旱年? | Which dry year?
zhao: 八十年前那个。 | The one eighty years ago.
# on
`,fight_tut:`
# start
vera(point): 那块石头在动。 | That rock is moving.
zhao: 盐壳蟹。盯着水里,影子比它先动。 | Salt crab. Watch the water. The reflection moves before it does.
# flip
zhao(angry): 翻了。趁现在。 | It’s on its back. Now, quick.
# win
vera(surprise): 你们这儿的螃蟹都这么大? | Are all your crabs this size?
zhao(pole): 这只还没长大。 | That one’s not grown yet.
`,strider:`
zhao: 别动。 | Don’t move.
@sfx strider
@shake .12 .8
vera: 又是螃蟹? | Another crab?
zhao: 往上看。 | Look up.
@cam at 2,.5,-14 -30,16,60 fov=52
@wait 1.4
@sfx strider
@shake .16 .8
vera(surprise): 那是腿。 | That’s a leg.
zhao: 嗯。另一条在后头。 | Yep. The other one’s behind it.
@cam auto
vera(surprise): 膝盖离水面有二十米。 | The knee is twenty metres off the water.
zhao(squat): 它不看人,看影子。影子不动它就当你是根桩。 | It doesn’t look at people, it looks at reflections. Keep yours still and it takes you for a post.
vera(surprise): 我怎么让影子不动? | How do I keep my reflection still?
zhao: 你别动。 | Don’t move.
vera: 对。 | Right.
`,boots:`
vera(point): 那边有双靴子。 | There’s a pair of boots out there.
@walk zhao 25,6.4 2 &
@walk vera 27.4,6.2 2
@face vera boots
@face zhao boots
vera: 就这么立在水面上? | Just standing on the water?
zhao: 底下盐壳高一块。 | The crust’s higher there.
vera(note): 靴头朝湖心,摆得很齐。谁的? | Toes to the middle, neatly side by side. Whose are they?
zhao: 以前一个量湖的。 | Somebody who used to measure the lake.
vera: 量湖的?叫什么? | Measure the lake? What was the name?
@anim zhao Fixing_Kneeling
> 阿照蹲下去,把左边那只往里挪了半寸。 | Edie crouched and moved the left one half an inch in.
@anim zhao off
vera: 你每次路过都摆? | Do you do that every time?
zhao(squat): 风会吹歪。 | The wind knocks them.
vera: 今天没风。 | There’s no wind today.
zhao: 前天有。走了,中午前要到。 | There was the day before yesterday. Come on. I want to be in by noon.
`,town:`
@walk zhao town_view 2 &
@walk vera 1.7,72.6 2
@cam at 3.4,1.5,69 -1,5,140 fov=46
@wait 1.2
vera(point): 那就是白汀? | Is that Whitebank?
zhao(pole): 上面那个是。 | The top one is.
vera: 上面那个。 | The top one.
zhao(pole): 底下那个是水里的。门牌一样,住的人不一样。 | The bottom one’s in the water. Same house numbers, different people.
vera: 谁跟你说的? | Who told you that?
zhao: 小时候听来的。 | Something I heard when I was small.
@cam pan 3.9,.5,78.5 -2,6.4,150 fov=40 sec=7
@say_off
@wait 1.4
@logo
@wait .6
@cam auto
vera(smile): 今天是什么日子?全镇都在挂灯。 | What day is it? They’re hanging lamps all over the place.
zhao(smile): 放灯节。你赶上了。 | Lantern Night. You’ve timed it well.
vera(smile): 我算过潮期,没算过这个。 | I checked the water tables. I didn’t check for that.
`,fight_stilts:`
# start
zhao(squat): 看它脚底下那片水,别看腿。 | Watch the water under it. Never mind the legs.
`,tut_meet:`
vera: 那块石头刚才在那儿吗? | Was that rock there a minute ago?
zhao: 不在。 | No.
@fight tut
`,fight_millstone:`
# start
vera(surprise): 它背着半座房子。 | It’s got half a house on its back.
zhao: 别打房子。看水里,肚子底下有块亮的。 | Leave the house alone. Look in the water. There’s a bright patch under the belly.
# charge
zhao(angry): 它在推磨。等磨盘转起来就晚了。 | It’s turning the mill. Once that stone’s up to speed it’s too late.
vera(angry): 三根桩都立着呢。引光照它。 | All three stakes are up. Bring the light round.
# jam
vera(smile): 停了。 | It’s stopped.
zhao(angry): 嗯。打。 | Yep. Hit it.
# phase
zhao(surprise): 它要掀房子。头一下是假的,别抢。 | It’s going to lift the roof. The first one’s a feint. Wait for it.
`,mill_meet:`
@fade 1 .3
@put zhao -.6,38,.2
@put vera .9,37.1,.1
@cam at 1.9,1.5,34.2 3.2,2,55 fov=34
@fade 0 .5
vera(point): 那边有座盐屋。灯还亮着。 | There’s a salt house over there. The lamp’s on.
zhao(surprise): 昨天那儿没有房子。 | There was no house there yesterday.
@call mill_stir
> 屋顶动了一下。 | The roof moved.
@cam auto
zhao: 老磨盘。旱年丢了半座盐屋,叫它背走了。 | Old Millstone. Half a salt house went missing in the dry year. That’s where it went.
vera: 八十一年,灯还没灭? | Eighty-one years, and the lamp’s still lit?
zhao: 有人给它添油。 | Somebody tops it up.
vera: 谁? | Who?
zhao(smile): 我。 | Me.
vera(smile): 那它认得你。 | So it knows you.
zhao: 它拿白的那只眼对着我呢。 | That’s its blind side I’m on.
vera: 桩子还剩三根。 | I’ve got three stakes left.
zhao: 磨一转起来,桩子拦不住它。 | Once that mill gets going, stakes won’t hold it.
vera: 三根够了。三个角,光就有地方落。 | Three’s enough. Give the light three corners and it’s got somewhere to land.
@learn v_tri
@fight millstone boss=1 lv=3
`,mill_after:`
@fade 1 .2
@put zhao 5.1,53.7,-.5
@put vera 3.5,52.8,.2
@cam at 1.3,1.3,50.2 4.1,1.8,55 fov=36
@fade 0 .5
> 老蟹翻过身,晃了晃背上的屋子,听它响。 | The old crab righted itself, gave the house on its back a shake, and listened to it rattle.
vera(note): 门框上有刻度。 | There are notches on the door frame.
> 一道一道,从膝盖刻到屋檐底下,旁边写着日子。 | One above another, knee height to the eaves, a date beside each.
vera(smile): 量水的。跟我一个量法。 | Water marks. Measured the way I measure.
zhao: 嗯。 | Yep.
vera: 最后一道是十一年前的。 | The last one’s eleven years old.
> 阿照踮起脚,把灯添满。 | Edie went up on her toes and filled the lamp.
vera: 后来没人量了? | And nobody’s measured since?
zhao(smile): 你不是来了。 | Well. You’re here.
> 方圆掏出小刀,刻了一道新的。比十一年前那道高出一掌。 | Vera got out a pocket knife and cut a new one. It came a hand’s width above the last.
`,m_a:`
vera(note): 等一下,我得量一个。 | Hold on. I need a reading.
zhao(pole): 水就在这儿,看一眼不就知道了。 | The water’s right here. Just look at it.
vera: 看一眼是看一眼。 | Looking is looking.
`,m_a_ok:`
vera(note): 三寸二。图上写三寸。 | Three and a quarter. The map says three.
zhao(surprise): 差两分也算差? | You’re counting a quarter inch?
vera: 算。还得再量两处。 | I am. And I want two more.
`,m_b_ok:`
vera(note): 三寸五。 | Three and a half.
vera: 图上还是三寸。 | The map still says three.
`,m_c_ok:`
vera(surprise): 三寸九。 | Nearly four.
`,gauge_again:`
vera: 手晃了。再来。 | My hand slipped. Again.
`,gauge_all:`
vera(note): 三处都比图上深。 | Deeper than the map, all three.
zhao(pole): 你尺子歪了。 | Your rod’s crooked.
vera(angry): 尺子不歪。是水涨了。 | The rod’s fine. The water’s come up.
`,flush:`
> 水底下窸窸窣窣响成一片。 | Something scuttled under the water. Then a good many somethings.
zhao(squat): 它一走,底下的就往上跑。 | When it walks, everything underneath comes up.
vera(surprise): 往上跑到哪儿? | Up to where?
@fight crab2
`,walk_on:`
vera(point): 这条线是从前量水的人拉的。一个浮标一个数。 | The old surveyors strung this line. One float, one number.
vera(note): 我得低着头记,脚底下就跟着它走。 | I’ll be writing the whole way. My feet just follow the line.
zhao(squat): 线是直的,底下不是。 | The line’s fine. It’s the bottom that isn’t.
> 阿照从背后抽出五根桩子。 | Edie pulled five stakes off her back.
zhao(pole): 你看本子。有坑的地方,我把线别到外头去。 | You mind the notebook. Where there’s a hole, I’ll peg the line around it.
vera(smile): 那我可真不抬头了。 | Then I’m really not going to look up.
`,walk_dry:`
vera(note): 到头了? | Is that the end of it?
zhao: 到了。 | That’s it.
> 方圆抬起头,回头看来的路。水面上什么也没有,就几根歪歪扭扭的桩子。 | Vera looked up, and back the way they had come. Nothing on the water but a few crooked stakes.
vera(smile): 一个坑也没有嘛。 | Not a hole anywhere.
zhao(smile): ……嗯。真平。 | …Mm. Flat as anything.
`,walk_wet:`
> 方圆坐在水里拧袜子。 | Vera sat down in the water and wrung out her socks.
vera(angry): 我掉进去的地方,都得标上。 | Every place I went in goes on the map.
@if wet_many many
zhao(smile): 就一处。 | It’s just the one.
@goto on
# many
zhao(smile): 那得标不少。 | That’s a fair few marks.
# on
vera(note): 图上写:此处有坑。 | “Hole here.” There.
@salt 2
`,knock1:`
zhao(squat): 拿杆子敲一下。底下空的地方,水会发黑。 | Give the water a knock with the pole. Where it’s hollow underneath, it goes dark.
`,fell1:`
> 阿照一脚踩空,水没到腰。 | Edie’s foot went through and the water came up to her waist.
vera(angry): 你不是说这儿你熟? | I thought you knew the way.
zhao(surprise): 上个月还没这个坑。 | That wasn’t here last month.
zhao: 走慢点。先敲,再踩。 | We’ll go slower. Knock first, then step.
`};export{e as default};
