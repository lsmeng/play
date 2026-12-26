import{ringAt as w}from"../../play/wind.js";import{G as l}from"../../core/g.js";import{learn as g}from"../../play/learn.js";import*as d from"../../play/levels.js";import{feat as _}from"../../play/feats.js";const p=async(e,t)=>{t.line_a&&t.line_b&&!t.two_lines&&(await e.play("cross"),e.set("two_lines"),e.quest("main",9))},m=["bell3","bell1","bell2"],b={bell1:[-5.4,17.6],bell2:[10.4,21.6],bell3:[19.6,8.8]},a=e=>async(t,i)=>{const[s,r]=b[e],h=()=>w(s,r);l.audio.sfx("toll_slow"),l.gfx.ripple(s,r,3),l.gfx.shake?.(.05,.5);const o=i.bell_n||0;if(i.marsh_g1||o&&m[o-1]===e)return h();if(m[o]!==e)return t.set("bell_n",0),t.play("bell_wrong");t.set("bell_n",o+1),await t.play("bell_"+(o+1)),o===2&&(await t.play("bell_done"),t.set("marsh_g1")),h()},n={"marsh:enter":async(e,t)=>{t.line_b||t.dawn||(d.begin("l4"),e.set("l4_wind"),e.once("marsh_seen")&&await e.play("marsh_in"))},"marsh:m_toll":async(e,t)=>{t.toll_in||(await e.play("toll2"),e.set("toll_in"))},"marsh:bell1":a("bell1"),"marsh:bell2":a("bell2"),"marsh:bell3":a("bell3"),"marsh:ring_a":async()=>{},"marsh:ring_b":async()=>{},"marsh:ring_c":async()=>{},"marsh:station":async(e,t)=>{if(t.line_b)return e.play("vera: 这边量完了。 | This one’s done.");if(t.toll_in||(await e.play("toll2"),e.set("toll_in")),(t.l4_lines||0)>=6&&e.set("l4_told"),await e.play("station_m"),e.set("line_b"),t.l4_stood||_("reeds"),l.save.chars.toll?.skills.includes("t_quiet")||await g(e,"t_quiet"),await d.finish("l4"),l.save.replay)return l.toTitle();if(e.once("camped")&&await e.play("camp"),t.line_a)return p(e,t);await e.play("marsh_out"),t.l4_go&&(delete t.l4_go,await e.go("fields","default"))}},u={marsh_in:`
@cam at -44,2.4,-6.4 -30,1.4,-3 fov=46
@wait 1
vera(note): 能见度十一步。 | Visibility, eleven paces.
zhao(squat): 顺着灯桩走。 | Keep to the lamp posts.
dee(surprise): 芦苇里有人。站着的。 | There are people in the reeds. Standing.
zhao(squat): 那是芦苇人。它们不看,只听。 | Reed folk. They don’t look. They listen.
vera: 那怎么过去? | Then how do we get past?
zhao(pole): 起风再走。芦苇一响,什么都盖住了。 | Go when the wind’s up. Once the reeds get going they cover everything.
@cam auto
dee: 有人在敲钟。 | Somebody’s ringing a bell.
zhao: 没听见。 | I can’t hear one.
dee(touch): 我也没听见。水在抖。 | Neither can I. The water’s shaking.
`,bell_1:`
> 雾里有什么东西松了一下。钟声推着一圈风出去了。 | Somewhere in the fog, something let go. The bell sent a ring of wind out ahead of it.
`,bell_done:`
> 雾散了,风也停了。芦苇一根都不动。 | The fog was gone and so was the wind. Not a reed was moving.
vera(surprise): 没有风怎么走? | How do we go anywhere with no wind?
toll(lamp): 看荡人在路上挂了小钟。敲一口,走一段。 | The keepers hung little bells along the way. Ring one, walk a bit.
`,station_m:`
@put zhao 28.6,30.8,.4
@put vera 30,31.4,-2.4
@put dee 31.6,30.4,-2
@put toll 27,29.2,.6
vera(smile): 就是这个台子。三条腿的印子还在。 | This is it. You can still see where the tripod stood.
@if l4_told told
toll(smile): 她一来就站半宿。我路过还给她带过—— | She’d stand here half the night. I used to come by with a bit of—
zhao(surprise): 带过什么? | A bit of what?
toll(sad): 蚊香。 | Something for the mosquitoes.
@goto z
# told
toll(sad): 她就站这儿。蚊香搁那块石头上。 | She stood right here. The mosquito coil went on that stone.
> 石头上有一圈烟熏的黑印。 | There was a ring of soot on the stone.
# z
> 方圆转了转镜筒。雾底下,水面上倒着一条很细的黑线。 | Vera turned the glass. Below the fog, upside down on the water, was one thin black line.
vera(note): 一百四十一度四十分。 | A hundred and forty-one degrees, forty minutes.
@set line_b
`,marsh_out:`
vera(note): 这是一条线。另一条要去彩盐田量。 | That’s one line. The other has to be taken from the Colour Pans.
? 现在就去 | Go now -> go
? 再转转 | Look round here first -> z
# go
@set l4_go
# z
`};n["fn:l4"]=n["marsh:enter"];var v={ON:n,NPCS:{},EXITS:{},SCENES:u,BARKS:{}};export{v as default};
