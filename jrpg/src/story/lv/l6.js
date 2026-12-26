import{G as o,wait as h}from"../../core/g.js";import{PEOPLE as _}from"../book.js";import*as H from"../../play/levels.js";import{learn as O}from"../../play/learn.js";import{feat as L}from"../../play/feats.js";import{art as R}from"../../ui/art.js";import{fish as j,humFrom as F,pickWords as C}from"../../play/angle.js";import{loadActor as Y}from"../../actors/index.js";import{table as U}from"../../world/kit/wild.js";import{THREE as D,LAYER as V,hang as B,cord as K,twinOnly as Q}from"../../world/kit/tower.js";const r=(e,t)=>({zh:e,en:t}),v=(e,t,n,i)=>{_[e]={name:r(n,i),char:t}};v("s1","yan","盐贩子的倒影","Pinch’s Reflection"),v("s2","woman_a","街坊的倒影","A Neighbour’s Reflection"),v("s3","deng","白师傅的倒影","Master Wick’s Reflection"),_.tb={name:r("一桌嘴","A Tableful of Mouths"),voice:1};const y={s1:"q1",s2:"q2",s3:"q3"},b=["q1","q2","q3"],k=["h1","h2","h3","h4","h5","h6"],$=e=>b.filter(t=>e["w_"+t]&&!e["b_"+t]),g=(e,t,n,i)=>{h(.03).then(()=>j(t,n)).then(async a=>{for(;e.on;)await h(.1);a==="land"&&o.map?.id==="t1"&&await e.guard(()=>i(e,e.f))}).catch(a=>{console.error(a),(o.errors||=[]).push(String(a?.stack||a)),o.play=null,o.field&&(o.field.lock=o.field.held=0)})},T=(e,t,n,i={})=>async a=>g(a,e,i,async()=>{a.set(t),await a.play(n)}),I=e=>{k.every(t=>e["w_"+t])&&e.w_big&&b.every(t=>e["b_"+t])&&L("hooks")},M={h1:r("站吧。我又没睡。","Stand there, then. I wasn’t asleep."),h2:r("难怪你那晚起来六回。","So that’s why you got up six times."),h3:r("它还自己走进锅里了?","And walked into the pot by itself, did it?"),h4:r("一只。另一只是你。","One cat. The other one was you."),h5:r("收回就收回。粥给你留着。","All right. There’s porridge left for you."),h6:r("我说怎么烧到天亮。","I wondered why it burned till morning.")},X=e=>async t=>g(t,e,{},async(n,i)=>{n.set("w_"+e);const a=k.filter(s=>i["w_"+s]).length;o.audio.sfx("door",{vol:.4}),o.ui.aside(null,r(`楼上:${M[e].zh}`,`Upstairs: “${M[e].en}”`),3.6),o.ui.toast(r(`小话 ${a} / 6`,`Small words ${a} of 6`),"item"),I(i)}),x=(e,t)=>async n=>g(n,e,{lines:t},async(i,a)=>{i.set("w_"+e),i.once("l6_first")&&await i.play("l6_first")}),S=(e,t)=>async(n,i)=>{const a=`n${e}`;if(o.ui.aside(),i[a+"_ok"])return n.play(`n${e}d`);if(!i[t])return i[a+"_met"]?n.play(a+"b"):(n.set(a+"_met"),n.play(a+"a"));i[a+"_met"]||(n.set(a+"_met"),await n.play(a+"a")),await n.play(a+"c"),i.n1_ok&&i.n2_ok&&i.n3_ok&&n.once("t1_told")&&(await J(),await n.play("l6_words"),n.set("l6_w"))},W=S(1,"p_onion"),P=S(2,"p_stool"),E=S(3,"p_shoe"),G=[{id:"s1",char:"yan",when:e=>e.l6_w,at:{any:"s1"}},{id:"s2",char:"woman_a",when:e=>e.l6_w,at:{any:"s2"}},{id:"s3",char:"deng",when:e=>e.l6_w,at:{any:"s3"}}],J=async()=>{const e=o.field,t=o.map;for(const n of G){if(e.npcs.some(s=>s.id===n.id))continue;const i=t.spots[n.id],a=await e.addNpc({id:n.id,char:n.char,x:i.x,z:i.z,yaw:i.yaw});if(o.map!==t)return;a&&e.npcs.push(a)}},Z={s1:{q2:["我卖盐的。这话传出去,我还做不做生意?","I sell salt. If that gets about I’m finished."],q3:["我睡觉斯文得很。你问我娘。","I sleep like a gentleman. Ask my mother."]},s2:{q1:["我那把伞!等等,这谁说的?","My umbrella! Hang on, who said that?"],q3:["他是打呼噜。可我哪敢数。","He does snore. I never dared count."]},s3:{q1:["我出门从来不打伞。","I’ve never carried an umbrella in my life."],q2:["我这辈子没烧过汤。","I’ve never made soup in my life."]}},q=e=>async(t,n)=>{const i=y[e],a=$(n);if(o.ui.aside(),n["b_"+i])return t.play(e+"_done");if(!a.length)return t.play(e+"_hum");const s=await t.who(e),c=o.field.pos;s.faceTo(c.x,c.z,.3);const u=await C(_[e].name[o.lang==="en"?"en":"zh"],i,a);if(u){if(u!==i){const f=o.save.run;f&&(f.wrong=(f.wrong||0)+1),s.play("Idle_No_Loop",{fade:.2});const l=Z[e][u];return t.play(`${e}: ${l[0]} | ${l[1]}`)}o.audio.sfx("perfect"),t.set("b_"+i),s.play("Yes",{fade:.15,next:"Idle_Loop"}),await t.play(e+"_ok"),I(n)}},N=e=>{if(e.t1_g1)return r("街尾塌成楼梯了,往下走","The street’s end is a staircase now. Go down");if(e.l6_row)return r("街尾有一团大的,去下钩","There’s a big one at the end of the street. Cast for it");if(e.l6_w){const i=$(e).length,a=b.filter(s=>!e["w_"+s]).length;return i?r("谁哼的调子跟这句一样,就还给谁","Give the words to whoever hums the same tune"):a?r(`水里有字在游,还差 ${a} 句`,`There’s writing swimming about: ${a} to catch`):r("街中间吵起来了,去看看","There’s a row in the middle of the street")}if(!e.p_onion)return r("前头水里有团黑影,去下钩","There’s a dark shape in the water ahead. Cast for it");const t=!e.p_stool+!e.p_shoe;return(e.p_onion&&!e.n1_ok)+(e.p_stool&&!e.n2_ok)+(e.p_shoe&&!e.n3_ok)?r(t?"东西拿去还,水里还有别的":"把东西拿去还给街上的倒影",t?"Give it back to its owner. There’s more in the water":"Give the things back to the reflections in the street"):r(`水里还有 ${t} 样东西`,`${t} more thing${t>1?"s":""} in the water`)};(o.goals||={}).t1=e=>o.save.run?.id==="l6"&&!o.save.run.done?N(e):null;const ee=()=>o.map?.id==="t1"&&o.mode==="field"&&!o.story?.on&&!o.ui?.busy&&!o.play;let z=0,A="";o.on("frame",e=>{if(o.mode!==A&&(A=o.mode,A==="battle"&&o.map?.id==="t1"&&o.ui.aside()),!ee())return;const t=o.save.flags;if(o.save.run?.id!=="l6"||o.save.run.done||(o.ui.objective(N(t)),!t.l6_w||(z-=e)>0))return;z=.5;let n=null,i=9;for(const a of o.field.npcs)if(y[a.id]&&!t["b_"+y[a.id]]){const s=Math.hypot(a.a.pos.x-o.field.pos.x,a.a.pos.z-o.field.pos.z);s<i&&(i=s,n=a)}n&&(z=5,F(n.a,y[n.id],.16*(1-i/11)))});const te=()=>{const e=new Map;return{async start(t){for(const n of t.bs.units)n.side==="foe"&&e.set(n.id,{hp:n.hp,atk:n.atk,n:0});o.ui.battle.say(r("三桌一起吵。哪桌没人理,哪桌就更大声","Three tables at once. Ignore one and it only gets louder")),await h(1.6),o.ui.battle.say(r("阿照:话能钓,吵架的话也能钓。","Edie: If I can hook a word, I can hook a row.")),await h(1.9),t.bs.duet&&(o.ui.battle.say(r("方圆：钓住一桌，旁边两桌也会小声些。","Vera: Hush one table and the others quiet down too.")),await h(2.6)),await O(o.story,"z_hook")},async turn(t,n,i){const a=e.get(n?.id);if(!a||i||!n.alive)return;const s=a.n;a.n=n.loud||0,t.A(n.id)?.root?.scale?.setScalar(1+.09*a.n),a.n>s&&a.n>1?(o.audio.sfx("chatter",{vol:.35+.15*a.n,rate:1-.06*a.n}),o.gfx.shake?.(.05*a.n,.3),o.ui.battle.say(a.n>3?r("这桌在拍桌子了!","This table’s thumping its fists!"):r("没人理它,它更大声了","Nobody’s listening, so it gets louder")),await h(.7)):a.n<s&&(o.ui.battle.say(r("它嗓子小下去了","It’s gone quieter")),await h(.45))}}},oe=[[-3,5.55,5.2,.35],[.25,5,3.9,-.12],[3.3,5.8,5.6,-.5]],w={on:null},p={async up(){p.gone();const e=o.map,t=new D.Group,n=w.on={m:e,grp:t,t:[],f:null};t.name="rows",e.group.add(t);const i=Q(a=>{U(a,B(0,0,0,0),1.9,1.05,.74);for(const s of[-.85,.85])for(const c of[-.43,.43])K(a,s,c,0,14,.012)},41);i.traverse(a=>{a.layers.set(V.ALL),a.castShadow=!!a.isMesh});for(const[a,[s,c,u,f]]of oe.entries()){const l=a?i.clone():i;l.position.set(s,15,u),l.rotation.y=f,t.add(l);const d=await Y("chatter");if(w.on!==n){d.dispose();return}for(const m of d.puppets)m.root.scale.setScalar(1.22);d.yaw=Math.PI+f*.8,o.scene.add(d.root),o.actors.add(d),d.setPos(s,15-2.1,u),n.t.push({g:l,a:d,x:s,y:c,z:u,i:a,c:-1,h:0,fall:-1})}o.on("frame",n.f=a=>{if(o.map!==e)return p.gone();for(const s of n.t){s.c>=0&&(s.c+=a);const c=s.c<0?0:Math.min(1,s.c/1.15),u=1-(1-c)**3,f=s.c>1.15?Math.exp(-(s.c-1.15)*3)*Math.sin((s.c-1.15)*11)*.12:0,l=15+(s.y-15)*u-f,d=Math.sin(o.time*1.1+s.i*2)*.05;if(s.g.position.set(s.x+d,l,s.z),s.g.rotation.z=d*.6,s.fall>=0){s.fall+=a;const m=Math.min(1,s.fall/.42);m>=1&&!s.wet&&(s.wet=1,o.gfx.splash(s.x,s.z-1.2,1),o.gfx.ripple(s.x,s.z-1.2,4),o.audio.sfx("splash_s",{vol:.7,rate:.9+s.i*.1})),s.a.setPos(s.x,l-2.1+(1.15-l+2.1)*m*m,s.z-1.2*m)}else s.a.setPos(s.x+d,l-2.1,s.z)}})},async down(){const e=w.on;if(e)for(const t of e.t)t.c=0,o.audio.sfx("door",{vol:.35,rate:.8+t.i*.1}),o.audio.sfx("chatter",{vol:.3,rate:1.1-t.i*.12}),await h(.32)},shout(e){const t=w.on?.t[e];t&&(t.a.play("strike",{next:"idle"}),o.audio.sfx("chatter",{vol:.6,rate:1.12-e*.14}),o.gfx.shake?.(.06,.25))},async jump(){const e=w.on;if(e){for(const t of e.t)t.fall=0,await h(.09);await h(.45)}},gone(){const e=w.on;if(e){w.on=null,e.f&&o.off("frame",e.f);for(const t of e.t)o.actors.delete(t.a),t.a.dispose();e.grp.traverse(t=>{t.geometry?.dispose?.()}),e.grp.removeFromParent()}}},ae=async()=>{const e=o.field,t=await o.story.who("toll");o.audio.stopMusic?.(.25),o.audio.sfx("toll_slow",{vol:.25});for(const n of e.npcs)n.a.faceTo(t.pos.x,t.pos.z,.5);for(const n of e.crew)n!==t&&n.faceTo(t.pos.x,t.pos.z,.6);await h(2.1)};var fe={ON:{"t1:enter":async(e,t)=>{if(e.once("t1_seen")){H.begin("l6");for(const n of["man_a","old_a","tie","yan","woman_a","deng"])R.portrait(n+"_calm");await e.play("t1_in")}},"t1:p1":T("p1","p_onion","fish_onion",{teach:1}),"t1:p2":T("p2","p_stool","fish_stool",{teach:1}),"t1:p3":T("p3","p_shoe","fish_shoe"),...Object.fromEntries(k.map(e=>["t1:"+e,X(e)])),"t1:q1":x("q1",{hide:["dee",r("看见你的灯,它就沉底了。","It sees your lamp, and down it goes.")],limp:["toll",r("我站这么远,看得见吗?","Can you even see me from here?")]}),"t1:q2":x("q2",{hide:["vera",r("你一看它,它就沉。","It sinks whenever you look at it.")],peep:["dee",r("上来了。别回头。","It’s up. Don’t turn round.")],shied:["dee",r("你回头了。","You looked.")]}),"t1:q3":x("q3",{hide:["dee",r("这句又怕灯又怕人。","This one minds the lamp and your eyes.")],creep:["toll",r("……钓着没有?我就看一眼。","…Got it yet? I’ll just have a quick look.")]}),"t1:n1":W,"t1:n2":P,"t1:n3":E,"talk:r1":W,"talk:r2":P,"talk:r3":E,"talk:s1":q("s1"),"talk:s2":q("s2"),"talk:s3":q("s3"),"fn:rows_down":async()=>{p.down()},"fn:rows_shout":async(e,t,n)=>{p.shout(+n)},"fn:rows_jump":async()=>{await p.jump()},"t1:row":async(e,t)=>{await p.up(),await e.play("l6_rows"),h(.4).then(p.gone),(await e.fight("chat3",{hooks:te()}))?.over!=="lose"&&(e.set("l6_row"),await e.play("l6_after"))},"t1:big":async e=>g(e,"big",{lines:{hook:["toll",r("它骂谁呢?","Who’s it shouting at?")],breath:["vera",r("骂你。","You.")]}},async(t,n)=>{t.set("w_big"),await ae(),await t.play("l6_big"),await t.play("t1_open"),t.set("t1_g1"),I(n);const i=o.map.music;i&&o.audio.music(i,{fade:2})}),"t1:l6_end":async(e,t)=>{if(e.once("l6_out")){if(await H.finish("l6"),o.save.replay)return o.toTitle();await e.go("t2","default")}}},NPCS:{t1:[{id:"r1",char:"man_a",at:{any:"n1"}},{id:"r2",char:"old_a",at:{any:"n2"}},{id:"r3",char:"tie",at:{any:"n3"}},...G]},EXITS:{},BARKS:{},SCENES:{t1_in:`
@put zhao z
@put vera 1.5,-25.4,0
@put dee -1.4,-25.2,0
@put toll .3,-26.8,0
@cam at 3.4,.8,-28.5 -1,5.5,-4 fov=56
@fade 0 1.6
@place
@wait 1.2
> 天在脚底下。镇子在头顶上,倒着。 | The sky was under their feet. The town was over their heads, upside down.
@cam auto
vera(note): 重力没变。变的是别的。 | Gravity’s the same. It’s everything else that isn’t.
toll(smile): 这是咱们下街。老王家的招牌,他欠我两壶酒。 | That’s our own lower street. There’s Ward’s sign. He owes me two jugs.
dee: 这层放的是小事。谁拿了谁一根葱。 | This floor is the small stuff. Who took whose spring onion.
vera: 倒影能信吗?在上面是它先动。 | Can we trust the reflections? Up there, they move first.
dee(arms): 在这儿,水里的才是真的。上头那个是装的。 | Down here the one in the water is the real one. The one on top is only pretending.
> 三更解下一截线,绑在竹篙头上。 | Toll unwound a length of line and tied it to the end of the pole.
toll(lamp): 水里有东西。钓上来看看。 | There’s something down there. Let’s have it up.
`,fish_onion:`
> 一根葱。在水里泡了十四年,还挺绿。 | A spring onion. Fourteen years in the water, and still quite green.
toll(smile): 谁家的?问问去。 | Whose is it? Let’s go and ask.
`,fish_stool:`
> 一条板凳,少一条腿。凳面上有一个很清楚的屁股印。 | A stool, one leg missing. There was a very clear print of somebody’s behind on the seat.
`,fish_shoe:`
> 一只布鞋,针脚很密,没怎么穿过。 | One cloth shoe, finely stitched, hardly worn.
`,n1d:"> 他把葱举着看,没回头。 | He was holding the onion up to the light and didn’t look round.",n2d:"> 她坐得很稳当。 | She was sitting very steadily.",n3d:"> 他把鞋摆在水面上,脚尖朝外。 | He’d set the shoe down on the water, toe pointing out.",l6_words:`
r2: 东西齐了。话还漏着呢。 | That’s the things. The words are still leaking out.
> 水底下有字在游,一串一串的。 | There was writing under the water, swimming about in strings.
dee(touch): 说完就后悔的话。它们怕见人。 | Things people wished they hadn’t said. They’re shy.
toll(lamp): 怕我不? | Shy of me?
dee(smile): 怕你的灯。 | Of your lamp.
r1: 钓着了,街上谁哼一样的调子,就还给谁。 | When you’ve caught one, find who’s humming the same tune and give it back.
`,l6_first:`
zhao(surprise): 有调子。 | It’s got a tune.
dee: 词忘了,调子还记得。街上有人在哼。 | They’ve forgotten the words but not the tune. Someone out there’s humming it.
`,s1_hum:"> 他翻来覆去哼一个调子。词想不起来了。 | He kept humming the same tune. He couldn’t remember how the words went.",s2_hum:"> 她一边哼,一边拿手在膝盖上打拍子。 | She was humming, and patting the time on her knee.",s3_hum:"> 他哼两声,停一停,又从头哼起。 | He hummed a little, stopped, and started again from the beginning.",s1_ok:`
s1: 对!伞!在我灶台边上搁了二十年。 | Yes! The umbrella! It’s been by my stove for twenty years.
zhao(surprise): 你怎么不还? | Why didn’t you give it back?
s1: 天老不下雨啊。 | It never rained again.
`,s2_ok:`
s2: 他喝了三碗。一个字都没提。 | He had three bowls. He never said a word.
vera(smile): 他也许真觉得好喝。 | Perhaps he liked it.
s2: 你尝过没盐的汤吗? | Have you ever had soup with no salt?
`,s3_ok:`
s3: 三百下。是她数的。 | Three hundred. She’s the one who counted.
s3: 现在没人数了。我也不知道我还打不打。 | Nobody counts now. I couldn’t tell you if I still do it.
toll(smile): 打。隔两条街都听得见。 | You do. I can hear it two streets off.
s3: ……那就好。 | …That’s good.
`,s1_done:"s1: 等哪天下雨,我给她送去。 | First time it rains, I’m taking it round to her.",s2_done:"s2: 今晚我放盐。放两勺。 | I’m putting salt in tonight. Two spoons.",s3_done:"s3: 两条街啊。 | Two streets, eh?",l6_rows:`
@put zhao 0,-3.6,0
@put vera 1.5,-4.5,0
@put dee -1.5,-4.7,0
@put toll -2.9,-6.2,.2
@cam at .5,1.25,-4.3 .15,4.5,5 fov=50
@call rows_down
> 三张桌子从头顶上放下来半截,每张桌上都坐着一张嘴。 | Three tables came down halfway out of the ceiling. At each of them sat a mouth.
@cam at -1.1,2.3,.2 -2.9,3.9,5.2 fov=42
@call rows_shout 0
tb: 那根葱是我家的! | That onion was ours!
@cam at 1.5,2.0,-.9 .25,3.4,3.9 fov=42
@call rows_shout 1
tb: 伞也是我家的! | So was the umbrella!
@cam at 1.6,2.4,.4 3.2,4.1,5.6 fov=42
@call rows_shout 2
tb: 鸡呢?鸡怎么说! | And the chicken! What about the chicken!
@cam auto
vera(note): 谁没人理,谁就更大声。 | The one nobody listens to gets louder.
zhao(angry): 那先让最吵的闭嘴。 | Then we start with the loudest.
@cam at .5,1.5,-5.2 .1,2.6,4 fov=52
@call rows_jump
`,l6_after:`
toll(smile): 可算吵完了。 | Finished, at last.
> 街尾的水底下,有一团很大的东西翻了个身。 | At the end of the street, under the water, something very large turned over.
dee(touch): 这句没后悔。它还没骂够。 | That one isn’t sorry. It hasn’t finished shouting.
`,l6_big:`
> 整条街没有一点声音。 | There wasn’t a sound in the whole street.
toll(bell): ……敲。 | …I’ll ring it.
r2: 那就行。敲准点,我好起来骂。 | Good. And be on time. I get up specially to shout.
`}};export{fe as default};
