import{G as a,wait as h}from"../../core/g.js";import{beatLen as I}from"../../core/clock.js";import{setPage as y}from"../../actors/foes.js";import{writeSlot as L}from"../../core/save.js";import*as c from"../../play/levels.js";import{learn as E}from"../../play/learn.js";import{feat as O}from"../../play/feats.js";import{desk as g,nameIt as x,preload as G}from"../../play/letters.js";import{page as M}from"../../play/letters_rules.js";import{FOLK as z,LETTERS as A,SEEN as _}from"../letters_text.js";const o=(e,t)=>({zh:e,en:t}),N=[1,2,3],W={1:"e_plum",2:"e_spell",3:"e_date"},b=e=>a.lang==="en"?e.en:e.zh,v=(e,t)=>{e.f[t]||(e.set(t),a.audio.sfx("ui_ok",{vol:.5}),a.ui.toast(o("记下了:"+_[t].t.zh,"Noted: "+_[t].t.en),"item",{s:3.6}))},f=e=>async(t,n)=>{if(n["hole_"+e])return t.play("hole_again");await t.play("hole"+e),e===1&&await t.play("l7_plum"),t.set("hole_"+e),v(t,W[e]),N.every(l=>n["hole_"+l])&&t.set("desk_ok")},w=e=>async t=>{t.f[e]||(await t.play("l7_"+e),v(t,e))},U={weak:.5,avg:.72,good:.9,ace:1},H=()=>{const e=new Set,t=A.map(l=>l.id),n=()=>a.save.run||{};return{async start(l){l.bs.duet&&(a.ui.battle.say(o("方圆：我念完，换个人打弱点。头一下能撕开它。","Vera: After I read, have someone else strike its weak spot. The first hit tears through.")),await h(3.7)),a.ui.battle.say(o("它拆开的时候,认出那一页是谁写的","When it slits itself open, say who wrote the page")),await h(1.7),a.ui.battle.say(o("方圆:三种折痕,三种打法。我认得出来。","Vera: Three ways to fold it, three ways to hit. I can tell which.")),await h(2),await E(a.story,"v_read")},async charge(l){const s=l.bs.units.find(i=>i.ref==="returned"&&i.alive),r=M(t,e);if(!s||!r)return;{const i=b(r.l.text),m=Math.max(0,i.indexOf(b(r.q)));y({text:i.slice(m,m+(a.lang==="en"?90:44)),sign:""})}await h(a.bot?.2:.55);const d=n();d.asked=(d.asked||0)+1;const u=await x(r,Math.max(I()*4,5.4)*(a.settings.timing||1),a.bot?Math.random()<(U[a.params.bot]??.72):void 0),p=z[r.l.from].name;u===1?(d.named=(d.named||0)+1,s.charge=0,s.line=s.lineMax,s.flipped=1,s.deny=0,l.bs.linkGauge=Math.min(100,l.bs.linkGauge+25),l.bs.flips++,a.ui.battle.say(o(`是${p.zh}写的。它念不下去了`,`${p.en} wrote that. It can’t read on`)),await l.flip([s.id])):(a.ui.battle.say(u?o("没人答得上来。它要念了","Nobody could say. It’s going to read it out"):o("认错了。它要念了","Wrong name. It’s going to read it out")),await h(.9))}}},k=e=>{if(e.t2_g1)return o("后面的门开了,往下走","The way down is open. Go on");if(e.l7_mail)return o("桌上那堆退信还没完,再去一次","The returned mail isn’t finished with. Go back to the desk");const t=[1,3].filter(l=>!e["hole_"+l]).length,n=e.hole_2?0:1;return t||n?t&&n?t===2?o("上街那面亮着两格,下街那面一格。去看看","Two slots are lit on the Upper Street wall and one on the Lower. Go and look"):o("上街和下街,各有一格还亮着灯","One slot is still lit on the Upper Street wall, and one on the Lower"):t?t===2?o("上街那面还有两格亮着灯","Two slots are still lit on the Upper Street wall"):o("上街那面还有一格亮着灯","One slot is still lit on the Upper Street wall"):o("下街那面还有一格亮着灯","One slot is still lit on the Lower Street wall"):o("去长桌那儿,把剩下的信配上","Go to the long table and match the rest of the letters")};(a.goals||={}).t2=k,a.on("frame",()=>{a.map?.id!=="t2"||a.mode!=="field"||a.story?.on||a.ui?.busy||a.play||a.save.run?.id!=="l7"||a.save.run.done||!a.save.flags.t2_seen||a.ui.objective(k(a.save.flags))});const T=async(e,t)=>{!a.save.replay&&a.save.flags.l7_mail&&L(0);let n;try{n=await e.fight("returned",{boss:1,hooks:H()})}finally{y()}n?.over==="win"&&(e.set("l7_beat"),await S(e,t))},S=async e=>{await e.play("desk"),e.set("t2_g1")};var $={ON:{"t2:enter":async(e,t)=>{e.once("t2_seen")&&(c.begin("l7"),G(),await e.play("t2_in"),await g({lesson:1,stop:1}),await e.play("l7_first"))},"t2:hole1":f(1),"t2:hole2":f(2),"t2:hole3":f(3),"t2:e_salt":w("e_salt"),"t2:e_coal":w("e_coal"),"t2:e_ship":w("e_ship"),"t2:desk":async(e,t)=>{if(!t.desk_ok)return e.play("desk_shut");if(t.t2_g1)return e.play("> 桌上只剩一盏灯。 | There was only the lamp left on the desk.");if(t.l7_beat)return S(e);if(t.l7_mail)return T(e,t);if(e.once("l7_sat")&&await e.play("l7_sit"),await g()!=="done")return;const n=a.save.l7||{};!n.hints&&!n.off&&O("mail"),e.set("l7_mail"),await e.play("l7_heap"),await T(e,t)},"t2:l7_end":async e=>{if(e.once("l7_out")){if(await c.finish("l7"),a.save.replay)return a.toTitle();await e.go("t3","default")}}},NPCS:{},EXITS:{},BARKS:{},SCENES:{t2_in:`
@put zhao 0,-26.6,0
@put vera 1.5,-27.4,0
@put dee -1.4,-27.2,0
@put toll .3,-28.8,0
@cam at -4,1.1,-31 2,5,-6 fov=54
@place
@wait 1.2
> 一格一格的信,从水面一直排到头顶看不见的地方。有些信像鸟一样停在格子边上。 | Letters, slot upon slot, from the water up to where you couldn’t see. Some of them perched on the edges like birds.
@cam auto
vera(surprise): 邮局。 | A post office.
dee: 写了没寄的。写了一半的。想写没写的。 | Written and never sent. Half written. Meant to be written.
toll(surprise): 没写的也算? | Even the ones nobody wrote?
dee(sad): 那种最多。 | Those most of all.
@sfx turn_away
> 四封信从上头掉下来,落在他们脚边。 | Four letters dropped out of the dark and landed at their feet.
dee(touch): 它们想让人认出来。谁写的,写给谁。 | They want somebody to know them. Who from, and who for.
`,l7_first:`
toll(lamp): 折起来就飞了。飞哪儿去? | They just folded up and went. Went where?
dee(smile): 本来该去的地方。 | Where they should have gone before.
vera(point): 一面墙一条街,牌子上写着。 | Every wall’s a street. It says so on the boards.
vera(note): 有三格亮着灯。先看那三格。 | There are three slots with a light in them. Let’s start there.
`,hole_again:`
> 灯暗下去了。信都看过了。 | The light had gone down. They’d read these.
`,l7_plum:`
> 格子最里头还有一只空梅子罐,罐底写着「米」。 | Right at the back of the slot was an empty plum jar. “Mills”, it said on the bottom.
zhao(surprise): 米婆婆腌的。她给周准的? | One of Granny Mills’s. She gave it to Joan?
vera(smile): 一年一罐。她上课含的就是这个。 | One every year. So that’s what she had in her cheek.
`,l7_e_salt:`
> 格子边上粘着一张黄草纸,包过盐的。 | A sheet of yellow straw paper was stuck to the edge of a slot. It had been round a packet of salt.
zhao(smile): 盐贩子的。价钱写在纸上。 | That’s Pinch’s. He writes the price on the paper.
toll(sad): 他给我打的借条也是这种纸。 | He gave me an IOU on that same stuff.
`,l7_e_coal:`
> 一块木板,上头拿炭划了一排一排的道道。 | A board, with row after row of strokes on it in charcoal.
vera(note): 四十一道。 | Forty-one.
toll(smile): 铁铺的板子。他记账懒得写字。 | That’s off the wall of the forge. He won’t waste words on his accounts.
`,l7_e_ship:`
> 墙根画着一条船。画得很矮,得蹲下来看。 | Somebody had drawn a ship on the wall, so low down that you had to crouch.
dee(smile): 桅杆是把勺子。 | The mast is a spoon.
zhao(squat): 小满跟豆子。为了谁当船长,吵了两天。 | Pip and Bean. They fought for two days over who’d be captain.
`,l7_sit:`
> 桌上的信揭得起来了。那三格的灯也灭了。 | The letters on the table would lift now. The three lights had gone out.
vera(note): 刚才看见的,都用得上。 | Everything we’ve just seen is going to help.
`,l7_heap:`
> 十四封都飞走了。桌上剩下的,没写地址。 | All fourteen had gone. What was left on the table had no address on it.
@sfx turn_away
@shake .08 .7
> 它们自己叠了起来,越叠越高,站住了。 | It began folding itself together, higher and higher, until it was standing up.
toll(surprise): 这个又是写给谁的? | And who’s that one for?
dee(sad): 退回来的。没人收。 | It’s all been sent back. Nobody would take it.
vera(smile): 它肚子里那些信,我们都念过。 | It’s full of letters, and we’ve read them.
`}};export{$ as default};
