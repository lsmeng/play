import{G as t}from"../../core/g.js";import*as f from"../../play/levels.js";import{feat as $}from"../../play/feats.js";const m=()=>globalThis.__imp?__imp(()=>import("../../play/cross.js")):import("../../play/cross.js"),z=e=>["a","b","c","d"].find(a=>!e["l11_"+a]),j=e=>e.l11_on&&!e.dawn,p=()=>[...t.save.l11?.men||""].map(e=>e==="1"),u=e=>{t.save.l11={men:e.map(a=>a?1:0).join("")}},N=async e=>{t.map?.id!=="lake"?await e.go("lake","town"):await t.ui.fade(1,.8),u(Array(112).fill(!0)),e.set("l11_on"),f.begin("l11")},W=async(e,a,n,o)=>{const r=B(a,n,o.men);e.begin(),n.boy(1),n.pole(1),await e.play(r.on);const l=n.depart();await e.play(r.go),e.endScene(),l(),await n.roll(),o.men.every(Boolean)&&$("all");{const{id:i,t:s,n112:h,slips:d,pulled:w,gone:y,back:g,fam:v,shoved:b,cry:_,wet:I,perfects:T,parries:k,cues:x,lost:S}=t.save.run||{};console.info("[l11] "+JSON.stringify({t:Math.round(s),n112:h,slips:d,pulled:w,gone:y,back:g,fam:v,shoved:b,cry:_,wet:I,perfects:T,parries:k,cues:x,lost:S}))}if(await f.finish("l11"),o.leave(),t.save.replay)return t.toTitle();await e.play("dawn")},A=async(e,a)=>{const n=t.map,o=await m(),r=await o.lake(),l=z(a),i=()=>t.map===n&&o.here()===r;if(!r||(f.begin("l11"),r.men||(r.men=p().length===112?p():Array(112).fill(!0)),await o.coast(a),!i()))return;if(!l)return o.ashore(),t.ui.fade(0,.9),e.guard(()=>W(e,a,o,r));if(o.stand(l),t.ui.fade(0,.9),e.once("l11_s"+l)&&(o.boy("ad".includes(l)),await e.guard(()=>e.play(l==="a"?E(a):"l11_"+l+"0")),o.boy(0)),!i())return;if(l==="d"&&!a.l11_u){let d;if(await e.guard(async()=>{d=await o.boss(e)}),d?.over!=="win"||!i())return;e.set("l11_u"),u(r.men)}let s,h=0;l==="d"&&o.calls();do s=await o.part(l,h++);while(s==="again");s!==!0||!i()||(u(r.men),l==="a"&&await o.follow(),i()&&await e.guard(()=>{e.set("l11_"+l)}))};let c=0;t.on("frame",()=>{if(c||t.map?.id!=="lake"||t.mode!=="field"||t.play||t.ui?.busy||t.field.lock||t.field.map!==t.map)return;const e=t.story,a=t.save?.flags;!e||e.on||!a||!j(a)||(c=1,A(e,a).catch(n=>{console.error(n),(t.errors||=[]).push(String(n?.stack||n)),t.play=null,t.field&&(t.field.lock=t.field.held=0)}).finally(()=>{c=0}))});const E=e=>`
${e.end_a?"> 岸上的人都回去了。栈桥外头的水里还站着人。 | Everybody had gone home. There were still people standing in the water off the jetty.":e.end_b?"> 名字念完了。栈桥外头的水里,他们还站着。 | He had read out every name. They were still there, standing in the water off the jetty.":"> 脚步声没走远。栈桥外头的水里站着人。 | The footsteps hadn’t gone far. There were people standing in the water off the jetty."}
@cam at 2.4,2.2,96 -.4,.95,113 fov=42
@cam at 1.9,2.1,97.4 -.4,.95,113 fov=42 sec=16
vera: 一百一十二个。 | A hundred and twelve.
toll: 话都还回去了,怎么还不走? | Every word’s gone home. Why haven’t they?
dee: 没人告诉他们往哪儿走。 | Nobody’s told them the way.
@put xiaoer .7,105.1,.95
@cam at 1.5,1.35,101.5 1.1,.8,106 fov=40
xiaoer: 那边好不好走? | Is it safe that way?
? 不好走。跟着我。 | It isn’t. Follow me. -> z
? 底下有空的。我敲着走。 | There are holes. I’ll knock as I go. -> z
? 我走过。踩我的脚印。 | I’ve been across. Step where I step. -> z
# z
xiaoer: 那你喊,我往后传。 | Shout, then. I’ll pass it back.
`,O=(e,a,n,o)=>e.filter(r=>a[r.i]===n).slice(0,o),C=e=>e.map(a=>a.full.zh).join("、"),H=e=>e.map(a=>a.full.en).join(", ").replace(/, ([^,]*)$/," and $1"),B=(e,{MEN:a},n)=>{const o=n.filter(Boolean).length,r=a.filter(h=>!n[h.i]),l=112-o,i=e.end_a?`
> 镇上的人绕了大半夜的路,提着灯来的。 | The town had walked half the night to get round here, and brought lanterns.
qi: 湿鞋都脱了!过来,有姜汤。 | Wet shoes off, the lot of you! There’s ginger broth.`:e.end_b?`
luo: 陈小二。 | Little Tom.
xiaoer: 到。 | Here.`:`
> 罗湖正走在最后。上了岸他才回头看。 | The Warden came out of the water last of all, and only then did he look round.
luo: 我头一回走到这边。 | I’ve never been on this side before.`,s=l?l<=4?`luo: 还差${C(r)}。明年水浅,我来领。 | ${H(r)} ${l>1?"are":"is"} still out there. I’ll come next year, when the water’s low.`:o>=70?`luo: 还有${l}个没过来。明年水浅,我来领。 | There are ${l} still out there. I’ll come for them next year, when the water’s low.`:`luo: 剩下${l}个。我一个一个领。 | That leaves ${l}. I’ll bring them over one at a time.`:e.end_b?"luo: 念完了。一个没少。 | That’s all of them. Nobody missing.":"toll: 数完了。一个没少。 | That’s the count. Nobody missing.";return{on:`
@cam at -5.6,2.7,-80.5 .3,1.0,-98 fov=40
@put luo -.75,-93.4,1.57
@put xiaoer .5,-93.4,-1.57
@put zhao 2.4,-94.6,-1.1
@put vera 3.5,-95.6,-1.1
@put toll 3.9,-94.0,-1.3
@put dee 5.0,-95.2,-1.3
@wait .8
${i}
@cam at -3.1,1.55,-88.9 .5,1.15,-94.2 fov=38
${s}
@anim luo Crouch_Idle_Loop
@cam at -.1,1.0,-90.3 -.12,.86,-93.4 fov=33
@wait .6
xiaoer: 给你留的。 | I kept this for you.
> 半块麦芽糖。 | It was half a lump of barley sugar.
luo: 甜不甜? | Is it nice?
@cam close xiaoer luo
xiaoer: 甜的。 | It’s sweet.
`,go:`
@hide xiaoer
@anim luo off
@put luo -.75,-93.4,3.14
@put zhao 2.4,-94.6,3.3
@cam at -2.5,1.8,-89.6 .7,1.2,-110 fov=38
@cam at -1.9,3.5,-87.6 .7,.7,-112 fov=38 sec=11
@wait 4
luo: 好走。 | Safe home.
@wait 4.5
`}};var F={ON:{"fn:l11":N,"fn:l11_up":async()=>(await m()).rise()},NPCS:{},EXITS:{},BARKS:{},SCENES:{l11_b0:`
vera: 中间全塌了。两边各剩一条。 | The middle’s gone. There’s a strip left on either side.
vera: 壳薄。一边过六十个,再多就塌。 | It’s thin. Sixty a side. Any more and it goes.
zhao: 那分两路。我先去左边踩一条脚印。 | Two lines, then. I’ll go round the left first and leave footprints.
vera: 踩完回来叫我。后一半我带。 | Come and get me when you’re done. I’ll take the back half.
`,l11_c0:`
toll: 水在涨。洞边一块一块往下掉。 | The water’s coming up. The edges are crumbling.
dee: 左边有浪。先听见一声闷响,再看见一道白。 | There are waves on the left. A thud first, then you see a white line.
zhao: 来了怎么办? | What do we do?
dee: 站住。它只推走着的人。 | Stand still. It only shifts people who are walking.
`,l11_d0:`
@call l11_up
@cam at 7.5,1.3,-49 3.0,2.5,-66 fov=42
> 对岸就在前头。水从中间站了起来。 | The far shore was just ahead. In between, the water stood up.
@cam at 6.2,1.2,-55.6 4.2,2.0,-66 fov=42
xiaoer: 那是谁? | Who’s that?
@cam at 3.0,1.4,-57 4.6,4.2,-67 fov=40
toll: 他嘴张着。没声。 | His mouth’s open. There’s nothing coming out.
@cam at 3.0,1.9,-58.6 4.3,-1.05,-66 fov=36
dee: 是那天没喊出来的那一声。 | It’s the shout nobody gave that day.
@put xiaoer 3.2,-60.2,3.14
@cam at 5.0,.85,-55.4 3.4,.6,-66 fov=46
xiaoer: 他能让一让吗?我们要过去。 | Could he move, please? We’re going across.
`,fight_unsaid:`
# start
dee: 他在吸气。八十年了,还在吸。 | He’s breathing in. Eighty years, and he’s still breathing in.
# phase
vera: 水到胸口了! | It’s up to my chest!
# win
xiaoer: 听见了。 | We heard you.
`}};export{F as default};
