import"../../play/sluice.js";import{G as a}from"../../core/g.js";import{learn as i}from"../../play/learn.js";import*as n from"../../play/levels.js";import{feat as s}from"../../play/feats.js";import{WORDS as l}from"../../battle/data.js";import{OPS as h}from"../../play/sluice.js";Object.assign(l.slow,{from:{zh:"盐工的师傅",en:"a saltman’s old master"}});const w=async(e,t)=>{t.line_a&&t.line_b&&!t.two_lines&&(await e.play("cross"),e.set("two_lines"),e.quest("main",9))},r={"fields:enter":async(e,t)=>{t.line_a||t.dawn||(n.begin("l3"),e.once("fields_seen")&&await e.play("fields_in"),t.l3_water==null&&e.set("l3_water","0000"))},"talk:worker1":async(e,t)=>!t.worker1_a||t.hob_ask&&!t.hob_known&&!t.worker1_h?(e.set("worker1_a"),t.hob_ask&&e.set("worker1_h"),e.play("worker1a")):e.once("worker1_c")?(await e.play("worker1b"),e.word("slow")):!1,"talk:worker2":async(e,t)=>{if(e.once("worker2_a")){await e.play("worker2a"),e.set("wheel2_ok");return}return e.once("worker2_c")?e.play("worker2b"):!1},"fields:mill":async(e,t)=>{if(t.hob_box)return e.play("> 石板底下空了。 | There’s nothing under the stone now.");await e.play("mill")},"fields:peg":async e=>{e.once("peg_done")?await e.play("peg"):await e.play("> 桩头磨得发亮。 | The head of the peg was worn bright.")},"fields:dry":async(e,t)=>e.play(t.dry_done?"> 裂缝里有水了,一指宽。 | There’s water in the cracks now. A finger wide.":"dry1"),"fields:station":async(e,t)=>{if(t.line_a)return e.play("vera: 这边量完了。 | This one’s done.");await e.play("station_f"),e.set("line_a");const o=t.l3_ops||0;if(delete t.l3_water,a.map.onState?.(t),o&&o<=h&&s("pans"),a.save.chars.dee?.skills.includes("d_pull")||await i(e,"d_pull"),await n.finish("l3"),a.save.replay)return a.toTitle();if(t.line_b)return w(e,t);await e.play("fields_out"),t.l3_go&&(delete t.l3_go,await e.go("marsh","town"))}},d={fields_in:`
@cam at 41,2.6,-36 10,2.2,0 fov=46
@wait 1.2
zhao(pole): 彩盐田。哪格熟了,哪格变色。 | The Colour Pans. They turn as they ripen.
vera(note): 粉的是藻,赭的是铁。绿的呢? | Pink is algae. Rust is iron. What’s the green?
zhao(smile): 绿的是没熟。 | The green’s not ripe.
@cam auto
> 往常这时候满田都是人。今天木耙都竖在水里。 | Any other day the terraces would be full of people. The rakes stood in the water by themselves.
vera(point): 山头在最上面。中间横着三条渠,没有桥。 | The hill’s right at the top. Three canals in between, and no bridges.
zhao(squat): 有盐排。渠里有水,排就浮起来。 | There are salt rafts. Put water in the canal and they float.
zhao(squat): 整面坡就三份水。放到这儿,那儿就干了。 | There are only three shares of water on this whole hill. Send it here and it’s dry over there.
`,worker1b:`
worker1: 他后来写过信来。我没回。 | He did write, later on. I didn’t answer.
zhao(sad): 信上写的什么? | What did it say?
worker1: 三个字。慢慢来。 | Three words. Take your time.
`,worker2a:`
worker2: 那年换闸轮,箭头是我画的。 | When they changed that wheel, I was the one who painted the arrow.
worker2: 画反了。淹了老邱家两格盐。我没吭声。 | I got it backwards. It drowned two of Hart’s pans. I never said.
vera(note): 哪个闸轮? | Which wheel?
worker2: 就上头那个。……还没人改过来? | That one, just up there. …Has nobody fixed it yet?
@set arrow_known
`,station_f:`
@put zhao -26.6,32.8,-2
@put vera st_v
@put dee -28.3,33.4,2.2
@if !toll_in t
@put toll -23.2,31.2,-.8
# t
@cam at -20,10.6,41 -27,9.6,33 fov=46
@wait 1
vera(note): 高出湖面四十一尺。够了。 | Forty-one feet above the lake. That’ll do.
> 石头缝里已经有一根桩,桩头磨得发亮。 | There was already a peg in the rock, its head worn bright.
@cam auto
> 桩子侧面刻着一个字:周。 | On the side of it, two letters: J.T.
vera(surprise): 十一年前的。她量的是……阿照,她量的是同一条线。 | Eleven years old. And her bearing was… Edie, it’s the same line. She was taking the same line.
zhao: 那时候没有塔。 | There wasn’t a tower then.
dee(touch): 有。没人低头看。 | There was. Nobody looked down.
dee(sad): 她看了三个晚上,第四个晚上下去的。 | She looked for three nights. On the fourth she went down.
zhao(angry): 你怎么不早说。 | Why didn’t you say so?
dee(arms): 你没问过。 | You never asked.
> 方圆把脸贴在镜筒上,过了好一会儿才报数。 | Vera kept her eye to the glass, and it was some time before she gave a number.
vera(note): 二百四十九度十分。 | Two hundred and forty-nine degrees, ten minutes.
`,fields_out:`
vera(note): 这是一条线。另一条要去芦荡量。 | That’s one line. The other has to be taken from the Reeds.
? 现在就去 | Go now -> go
? 再转转 | Look round here first -> z
# go
@set l3_go
# z
`},u={worker1:{any:[`
worker1: 长脚不爱下泥地。腿细,陷进去就拔不出来。 | Longshanks keep off the mud. Legs like that go in and don’t come out.
`,`
worker1: 上头那口长池子,水一放就是一池烂泥。 | That long pool up top is nothing but mud once you drain it.
`]},worker2:{any:[`
worker2: 我就坐一会儿。 | I’m just sitting for a minute.
`]}};r["fn:l3"]=r["fields:enter"];var _={ON:r,NPCS:{},EXITS:{},SCENES:d,BARKS:u};export{_ as default};
