import{G as t,wait as n}from"../../core/g.js";import*as h from"../../play/levels.js";import{learn as _}from"../../play/learn.js";import{feat as y}from"../../play/feats.js";import{openWeir as d,closeWeir as v,weir as r,part as g,openGate as T,setBack as k}from"../../play/sides.js";import{AT as l}from"../../play/sides_rules.js";import{ON as w}from"../flow.js";const f=(e,o)=>({zh:e,en:o}),z=e=>e.l5_on&&!e.tower_in&&!e.dawn,b=e=>e.l5_a?e.l5_b?e.l5_c?null:"c":"b":"a",I={x:-63,z:-66,yaw:-2.5,r:11},c={x:-57.2,z:-51.6,yaw:-.9};let u=null;const p=async(e,o)=>{!o.two_lines||o.tower_in||o.dawn||o.l5_on||(await t.ui.fade(1,.4),e.set("strider_seen"),e.set("deep_seen"),t.field.clear("f_moth2"),d(),t.field.put(l.start.x,l.start.z,l.start.yaw),t.field.snap(),e.set("l5_on"),h.begin("l5"),e.begin(),r().seat({x:-98.5,z:20.6,yaw:Math.PI/2}),await e.play("l5_in"),e.endScene(),t.ui.place(f("两条线","Two Lines"),f("水底下那一面","The side underneath")))},m=async(e,o)=>{const a=r();if(a&&(a.seat(c),t.field.lead.twin.visible(!1)),await e.play("tower_door"),await h.finish("l5"),t.save.replay)return t.toTitle();await w["fn:turnover"](e,o),e.set("tower_in"),e.quest("main",10),e.set("t1_first"),v(),await e.go("t1","default")},S=async e=>{for(;e.on;)await n(.05)},x={a:async e=>{await e.play("l5_gate"),e.set("l5_a")},b:async e=>{await e.play("l5_dock"),e.set("l5_b"),y("under"),await t.ui.fade(1,.35)},c:async e=>{e.set("l5_c")}},L=async(e,o)=>{r()?.m!==t.map&&k(o);const a=t.map,i=g(o);o==="c"&&n(.12).then(()=>t.ui.fade(0,.5)),!(!await i||t.map!==a)&&(await S(e),t.map===a&&(await e.guard(()=>x[o](e)),o==="c"&&t.map===a&&await e.guard(()=>m(e,e.f))))};let s=0;t.on("frame",()=>{if(s||t.map?.id!=="lake"||t.mode!=="field"||t.play||t.ui?.busy||t.field.lock)return;const e=t.story,o=t.save?.flags;if(!e||e.on||!o||!z(o))return;const a=b(o);if(!a){if(r()?.m!==t.map){const i=d();i.W.lift(1),i.seat(c)}return}s=1,L(e,a).catch(i=>{console.error(i),(t.errors||=[]).push(String(i?.stack||i)),t.play=null,t.field&&(t.field.lock=t.field.held=0)}).finally(()=>{s=0})});var H={ON:{"lake:enter":p,"fn:l5":p,"fn:l5_lift":async()=>{u=T(),await n(t.fast?.2:2.2)},"fn:l5_in":async()=>{const e=r();e&&(e.hurry=3),await u},"fn:l5_fan":async e=>{if((await e.fight("fan",{boss:1,arena:I,more:{topple:()=>_(e,"d_under")}})).over==="lose")throw new Error("left the fight");t.mode="scene",t.field.held=1,t.field.lock=1},"lake:l_tower":async(e,o)=>{if(!o.two_lines)return e.play("> 水很浅。底下是天。 | The water’s shallow. Under it there’s sky.");if(o.dawn)return e.play("> 塔没了。水里只有天。 | The tower’s gone. There’s only sky in the water.");if(o.tower_in)return await w["fn:turnover"](e,o),e.go("t1","default");if(o.l5_c)return m(e,o)}},NPCS:{},EXITS:{},BARKS:{},SCENES:{l5_in:`
@cam at -113,5.2,1.5 -86,.2,10 fov=50
@fade 0 1.2
@wait .8
> 西边的水退了一截,露出一大片旧鱼簖。 | The water had gone down along the west side. An old fish weir stood out of it, acres of it.
vera(point): 两条线交在簖的最里头。 | The lines cross at the far end of it.
toll: 外头的沟到闸门就断了。船得从里头过。 | The ditch out here stops at the gate. The boat will have to go through the middle.
zhao(pole): 绞盘在里面。我去开。 | The winch is on the inside. I’ll go and open it.
vera(surprise): 桩子插得比篦子还密,你怎么过? | Those stakes are closer than the teeth of a comb. How?
dee(smile): 桩子没插到我这边。 | They don’t come through on my side.
zhao(smile): 那我从你那边走。 | Then I’ll go by your side.
dee: 憋气。十一下。 | Hold your breath. You’ve got eleven.
@cam auto
`,l5_gate:`
@put zhao -50,14.1,0
@cam at -57.5,3.4,3.6 -44.5,.7,9.8 fov=48 sec=.9
@anim zhao Push_Loop
@call l5_lift
toll(smile): 门起来了。进! | Gate’s up. In we go!
@anim zhao off
vera(angry): 桨下去全是沙,划不动。 | There’s nothing but sand under the oars. I can’t row.
dee(touch): 船底在我这边。能推。 | The bottom of the boat’s on my side. You can push it from there.
@call l5_in
zhao(smile): 你们坐稳。 | Sit tight, you two.
@cam auto
`,l5_dock:`
vera(point): 前头的桩太密,船过不去。 | The stakes are too close from here. She won’t fit.
toll: 沙嘴那边,外头的沟又通了。 | The ditch starts again on the other side of this spit.
vera(note): 沟太浅。船上最多坐两个人。 | It’s very shallow. She’ll float two of us, not three.
zhao(pole): 那我走。塔跟前见。 | I’ll walk, then. See you at the tower.
dee(touch): 前头全是深水。拿块船板。 | It’s deep all the way. Bring a plank.
dee(smile): 你踩这面,我踩那面。 | You stand on your side of it and I’ll stand on mine.
zhao(surprise): 然后呢? | And then?
dee(smile): 我走。 | I walk.
`,tower_door:`
@put zhao tower_z
@put vera tower_v
@put toll tower_t
@put dee tower_d
@cam wide zhao vera d=7 h=2
vera(note): 就是这儿。误差十一步。 | This is it. Give or take eleven paces.
zhao: 什么都没有。 | There’s nothing here.
dee(touch): 你低头。 | Look down.
@cam at -61,2.4,-43 -66,-3,-49 fov=52 sec=1.8
@wait 2
> 脚底下是一扇门。倒着的,门环朝上。 | Under their feet was a door. It was upside down, with the knocker at the top.
@cam at -64.6,1.55,-47.2 -59.9,1.2,-42.2 fov=37
toll: 要敲门吗? | Do we knock?
@sfx fish_dive
zhao(surprise): 都别动。那条鱼。 | Nobody move. It’s that fish.
vera: 水才到脚踝,能有多大? | It’s ankle deep here. How big can it be?
> 一片鳍从他们中间划过去,没有一巴掌高。 | A fin went by between them, not as high as your hand.
zhao(squat): 别看鳍。看水里。 | Never mind the fin. Look in the water.
@cam at -59,1.6,-39 -66,-1.4,-48 fov=56 sec=.8
@sfx fish_dive
@shake .2 1.2
@wait 1.2
> 水里那条鱼,比栈桥还长。 | The fish in the water was longer than the jetty.
@cam at -63.5,1.25,-45.7 -60.1,1.35,-42.2 fov=38
zhao(squat): 老翻。 | Old Turnover.
toll(surprise): 那不是哄小孩的吗? | I thought that was just to scare children.
zhao: 我也以为。 | So did I.
@call l5_fan
@put zhao tower_z
@put vera tower_v
@put toll tower_t
@put dee tower_d
> 老翻沉下去,水面晃了很久。 | Old Turnover went down, and the water took a long time to settle.
vera(surprise): 门怎么开? | How do we open it?
dee(smile): 从那边看,它是正的。 | From the other side, it’s the right way up.
toll(smile): 我敲一下试试。没声音也敲。 | Let me give it a knock. Sound or no sound.
@anim toll TreeChopping_Loop
@wait .5
@anim toll off
@sfx toll_slow
@shake .2 1
> 这一下,水听见了。 | This time, the water heard.
`}};export{H as default};
