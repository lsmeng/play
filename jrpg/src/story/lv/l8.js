import{G as e,wait as m}from"../../core/g.js";import{writeSlot as S}from"../../core/save.js";import*as g from"../../play/levels.js";import{learn as W}from"../../play/learn.js";import{feat as x}from"../../play/feats.js";import{FOES as z}from"../../battle/data.js";import{onPass as H}from"../../play/night.js";import{h as M,W as N}from"../../ui/util.js";import{icon as u}from"../../ui/art.js";import O from"../ch3.js";const L=(t,a)=>({zh:t,en:a}),[B,D]=O.boss5.split(`@fight wugeng boss=1
`),w=z.wugeng,y=w.atks,A=t=>t<=0?"still":t<=2?"w1":t===3?"w2":t<=5?"w3":"w5",C=["一更","二更","三更","四更","五更"],G=["1st","2nd","3rd","4th","5th"],c=async(t,a,i)=>{e.ui.battle.say(L((t?t[0]+":":"")+a,(t?t[1]+": ":"")+i)),await m(e.fast?.1:1.1+a.length*.08)},d=["三更","Toll"],p=["阿昭","Dee"],v=["阿照","Edie"],Y=()=>{const t=(e.save.l8?.legs||[2,1,3,1,5]).slice(0,5);let a=-1,i=null,l={};const r=(s,o=a%5)=>Math.min(8,t[o]+(s.phase>1?2:0)),f=async(s,...o)=>{l[s]||(l[s]=1,await c(...o))},k=s=>{[...i.children].forEach((o,n)=>{o.classList.toggle("on",n===a%5);const h=r(s,n);o.querySelector("span").innerHTML=u("step",1).repeat(Math.max(1,h)),o.classList.toggle("none",!h)})};return{off(){w.atks=y,i?.remove(),i=null},async start(s){i=M("div","nigb",t.map((o,n)=>`<div><small>${N(C[n],G[n])}</small><span>${u("step",1).repeat(Math.max(1,Math.min(8,o)))}</span></div>`).join("")),e.ui.ly.battle.append(i),await c(d,"听不见声的。看他灯笼闪,看水里。","You won’t hear it coming. Watch his lantern. Watch the water."),s.bs.duet&&await c(d,"没声的时候，你们挡住一下，我就多一滴潮。","Block a silent attack and I gain 1 Tide.")},async turn(s,o){if(o?.side!=="foe")return;a++;const n=A(r(o)),h=y.find(I=>I.id===n),{phase:T,...E}=h;w.atks=[E],k(o),a===0?await c(v,"走一段,停一下……这是我昨晚走的路。","A few steps, and a stop… That’s the way I walked last night."):a===1&&await f("dee",p,"三更,你敲你的!你一敲就听得见了!","Toll, ring yours! When you ring, we can hear it!"),r(o)||await f("still",p,"他没迈步。前两下是虚的，挡最后一下！","No steps. Two feints. Block the last blow!")},async flip(){await f("flip",v,"他也背着口钟。跟你一样,背右边。","He’s got a bell on his back too. Same side as yours.")},async phase(s){await f("phase",d,"五更了。该天亮了。他要赶路了。","Fifth watch. It ought to be getting light. He’ll hurry now."),await f("five",p,"他等的是第五下。你一直没敲。","He’s waiting for the fifth stroke. You never rang it."),await f("owe",d,"……欠了三十年。我敲。","…I’ve owed it thirty years. I’ll ring it.");const o=s.bs.units.find(n=>n.ref==="toll"&&n.alive);o&&(o.watch=5,o.tide=Math.max(o.tide,3),s.sync?.()),await W(e.story,"t_dawn")}}},j=async(t,a)=>{!e.save.replay&&e.save.flags.l8_open&&S(0);const i=Y(),l=w.size;w.size=1.95;let r;try{r=await t.fight("wugeng",{boss:1,hooks:i})}finally{i.off(),w.size=l}r?.over==="win"&&(a.l8_beat=1,await b(t))},b=async t=>{if(await t.play("boss5b"),t.set("t3_g1"),await g.finish("l8"),e.save.replay)return e.toTitle();await t.go("t4","default")},_=async(t,a)=>{if(!a.t3_g1){if(a.l8_beat)return b(t);t.once("l8_met")&&await t.play("boss5a"),await j(t,a)}};H(t=>{const a=e.story;a.guard(async()=>{e.map.door("d7",!0),e.audio.sfx("door",{vol:.8}),t<=4&&x("night"),await a.play("l8_pass"),await _(a,a.f)})}),e.on("frame",()=>{const t=e.save?.flags,a=e.map;if(a?.id!=="t3"||!a.lift||!t?.l8_open||t.t3_g1||e.story.on||e.mode!=="field"||e.field?.map!==a)return;a.lifted()||a.lift(!0);const i=a.triggers.find(l=>l.id==="boss");i?.off&&Object.assign(i,{x:0,z:11,r:3.4,off:0}),e.ui.objective(e.goals.t3(t))});var J={ON:{"t3:enter":async(t,a)=>{t.once("t3_seen")&&(g.begin("l8"),await t.play("t3_in")),!a.t3_g1&&!a.l8_open&&t.set("l8_night")},"t3:boss":_,"fn:l8_lift":async()=>{e.map.lift(),e.gfx.shake?.(.05,2.5),e.audio.sfx("beam",{vol:.7,rate:.8}),await m(1.3),e.audio.sfx("beam",{vol:.6,rate:.7})}},NPCS:{},EXITS:{},BARKS:{},SCENES:{boss5a:B,boss5b:D,t3_in:`
@put zhao 0,-34,0
@put vera -1.7,-37.4,.3
@put dee -1.2,-35.4,0
@put toll 1.8,-37.8,-.3
@cam at 3.4,1.2,-39 -2.4,3.6,-22 fov=54
@place
@wait 1.2
toll(lamp): 这是咱们镇的夜里。 | This is our town at night.
zhao(surprise): 你怎么看出来的? | How can you tell?
toll: 看窗户。最后灭的就那几扇,我都认得。睡不着的那几家。 | The windows. It’s always the same few that go out last. The ones who can’t sleep.
@cam at 1.5,1.5,-31 -4,5.6,-23.4 fov=46 sec=1.6
@wait 1.2
> 墙头上有人提着灯笼在走。他手里的梆子落下去,没有声音。 | Someone was walking along the top of the wall with a lantern. His stick came down, and there was no sound.
toll(lamp): 他走到哪儿,哪儿的门就开。一更一扇。 | Where he goes, a door opens. One to a watch.
@walk vera -5.4,-37,.9 1.7 &
@walk toll 10.7,-38.3,-.9 1.7 &
@cam auto
vera(point): 我跟三更在这儿等。你们去看看。 | Toll and I will wait here. You two have a look round.
`,l8_pass:`
@cam at 1.6,1.5,9.8 -.2,2,15 fov=46
zhao: 水凉。 | Mind, it’s cold.
@wait .8
> 门开了。里头的人没问是谁,让到了一边。 | The door opened. Whoever was inside didn’t ask who it was. He stood aside.
@cam at .1,1.45,-39.6 0,2.9,-20 fov=52
@wait .5
@call l8_lift
@wait 1
@cam at .1,1.6,-38.6 0,3.6,-14 fov=46 sec=3.4
@wait 3.4
@put zhao .4,3.4,3.1
@put dee -.9,3.2,2.9
@put vera -1.5,.2,0
@put toll 1.3,-.4,0
@cam auto
vera(surprise): 墙呢?……你怎么跑到那头去了? | Where did the walls go? …And how did you get over there?
zhao(sad): 走了好几夜。 | It took a few nights.
toll(surprise): 什么好几夜?才打的一更。 | What nights? They’ve only just rung the first watch.
`}};export{J as default};
