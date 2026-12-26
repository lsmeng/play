import{G as a}from"../../core/g.js";import*as b from"../../play/levels.js";import{feat as E}from"../../play/feats.js";import{carry as S,down as F}from"../../play/bowl.js";import{PICK as d,END as k}from"../../play/bowl_rules.js";import{makeProp as I}from"../../actors/props.js";import*as i from"three";import{unlit as g}from"../../gfx/materials.js";const h=(t,l)=>({zh:t,en:l});(a.goals||={}).t4=t=>t.t4_last?h("空位过去就是下去的口子","The way down is just past the empty place"):t.l9_carry?h("把这碗端到最里头那个空位上，别洒","Carry the bowl to the empty place at the far end. Don’t spill it"):h("有一碗还是热的，去端起来","One of the bowls is still hot. Pick it up");let y=null;const z=async(t,l,o=.12)=>{const e=a.field?.crew?.find(s=>s.id==="zhao"),p=t==null;if(y?.removeFromParent(),y=null,!p){const s=await I("pole"),r=new i.Group;s.rotation.x=Math.PI/2,r.add(s),r.position.set(t,.035,l),r.rotation.y=o,_()&&((a.map.group||a.map.root).add(r),y=r)}e?.puppets.forEach(s=>{s.held?.back&&(s.held.back.visible=p)})},n={on:0,t:0,m:"",at:new i.Vector3,up:new i.Vector3,side:new i.Vector3,foot:new i.Vector3,a:new i.Vector3,b:new i.Vector3},x={dee:["Idle_Loop",1.05,.14,0],vera:["Idle_Loop",1.32,.11,1.7],toll:["Idle_FoldArms_Loop",.8,.17,3.1]},m={o:null,st:null,nd:null,t:0,h:new i.Vector3,m:new i.Vector3,d:new i.Vector3,y:new i.Vector3(0,1,0)},v=t=>{if(m.o?.removeFromParent(),m.o=null,!t||!_())return;const l=new i.Group,o=new i.Group,e=new i.Group,p={transparent:!1,depthWrite:!0},s=g({color:10115636,...p}),r=g({color:15782801,...p}),u=(c,f,w)=>new i.Vector3(c,f,w);for(const c of[-1,1]){const f=new i.Mesh(new i.CylinderGeometry(.003,.0046,.25,6),s);f.position.set(c*.008,-.125,0),f.rotation.z=c*.032,o.add(f)}for(let c=0;c<5;c++){const f=.11+.03*(c*7%4),w=(c-2)*.007;e.add(new i.Mesh(new i.TubeGeometry(new i.CatmullRomCurve3([u(0,.008,0),u(w,-f*.5,c%2?.007:-.007),u(w*1.6,-f,0)]),8,.0036,5),r))}l.add(o,e),(a.map.group||a.map.root).add(l),Object.assign(m,{o:l,st:o,nd:e,t:0})},L=(t,l)=>{const o=m;o.t+=l,t.bonePos("hand_l",o.h),t.bonePos("hand_r",o.d),o.d.y>o.h.y&&o.h.copy(o.d),t.bonePos("Head",o.m),o.m.y+=.05,o.m.z+=.11;const e=Math.min(1,Math.max(0,(o.h.y-o.m.y+.42)/.26));o.m.lerp(n.at,1-e),o.d.copy(o.m).sub(o.h);const p=o.d.length()||1;o.d.divideScalar(p),o.h.addScaledVector(o.d,Math.min(p,.19)),o.st.position.copy(o.h),o.st.quaternion.setFromUnitVectors(o.y,o.d),o.nd.position.copy(o.h),o.nd.scale.y=Math.max(.001,Math.min(1,(1.25-o.t)/.35)),o.nd.visible=o.t<1.24},P=t=>{const l=a.field?.crew||[];if(n.on=t?1:0,t||v(0),n.t=0,!t){for(const o of l)o.lookAt(null),o.gaitN=null,o.puppets.forEach(e=>{e.leanF=e.lean=0});return}for(const o of l){const e=x[o.id];e&&o.play(e[0],{loop:!0,fade:.01,at:e[3]})}},A=t=>{n.m=t;const l=a.field?.crew||[];for(const o of l)o.lookAt(o.id==="zhao"?t==="far"?n.up:n.at:o.id==="dee"?n.at:o.id==="vera"?t==="far"?n.at:n.side:t==="far"?n.up:n.foot)};a.on("frame",t=>{if(!n.on)return;if(!_()||!a.story.on)return P(0);n.t+=t;const l=a.field.crew.find(s=>s.id==="zhao");if(!l)return;const o=n.t;a.map.hotAt==null?(l.bonePos("hand_l",n.a),l.bonePos("hand_r",n.b),n.at.copy(n.a).add(n.b).multiplyScalar(.5),n.at.y-=.12):n.at.set(...a.map.hotAt?[k[0],.16,k[1]]:[d[0],.16,d[1]]),m.o&&L(l,t),n.up.set(l.pos.x+.4,1.75,l.pos.z+9);const e=a.field.crew.find(s=>s.id==="vera"),p=a.field.crew.find(s=>s.id==="toll");e&&n.side.set(e.pos.x+5,1.1+.5*Math.sin(o*.5),e.pos.z+1.5-1.2*Math.sin(o*.35)),p&&n.foot.set(p.pos.x+.5,0,p.pos.z+1.3);for(const s of a.field.crew){const r=x[s.id];r&&s.puppets.forEach(u=>{u.leanF=r[2]*Math.sin(o*r[1]*1.5+r[3]),u.lean=r[2]*.5*Math.sin(o*r[1]*.42+r[3]*2)})}});const _=()=>a.map?.id==="t4"&&a.map.place&&a.field?.map===a.map,V={id:"pick",plan:()=>({x:d[0],z:d[1]-.6}),keys:()=>[]};a.on("frame",()=>{const t=a.save?.flags,l=_()&&!t.l9_over;a.ui?.root?.classList?.toggle?.("bwl-on",!!l);const o=l&&!t.l9_carry&&!t.t4_last;if(o&&!a.play?a.play=V:!o&&a.play===V&&(a.play=null),!o||a.mode!=="field"||a.story.on||a.ui.busy)return;const e=a.field.pos;Math.hypot(e.x-d[0],e.z-d[1])<1.25&&a.story.guard(p=>(p||a.story).play("t4_pick"))});const M=`
@put zhao 0,121.75,0
@put dee -.89,120.4,.12
@put vera -1.48,119.6,.2
@put toll -1.71,118.2,.08
@call l9_alive on
@call l9_look bowl
@cam at 2.25,1.25,124.15 -.3,.95,122.56 fov=40
@walk zhao 0,122.85,0 .75 &
@walk dee -.89,121.18,.12 .6 &
@wait 2.3
@anim zhao Crouch_Idle_Loop loop .5
@wait .45
@call l9_pole -.5 122.55 .16
@cam at 1.75,.78,124.05 -.1,.5,122.95 fov=44
@wait 1
@call l9_put
@wait .5
@call l9_kneel
@wait 2.2
`,C=`
@call l9_look far
@wait .9
@call l9_eat off
@cam at 1.95,1.2,124.15 -.25,1.02,122.5 fov=42
@wait .5
@anim zhao off
@wait 2.4
@call l9_pole up
@cam at .35,1.95,116.8 -.1,1.3,123 fov=50
@wait .8
@call l9_alive off
@heal
`;var R={ON:{"t4:enter":async t=>{t.once("t4_seen")&&(b.begin("l9"),await t.play("t4_in"))},"t4:bowls":async(t,l)=>{l.l9_carry&&t.once("t4_bowls")&&await t.play("t4_bowls")},"t4:bowl":async(t,l)=>{if(!l.l9_carry||l.t4_last)return;const o=S()?.B,e=o?o.soup:a.save.run?.soup??2;if(l.l9_soup=e,await t.play(e?"t4_last":"t4_last0"),t.set("t4_last"),t.goal(),await b.finish("l9"),t.set("l9_over"),e===3&&E("bowl"),a.save.replay)return a.toTitle()},"fn:l9_alive":async(t,l,o)=>{P(o!=="off")},"fn:l9_look":async(t,l,o)=>{A(o)},"fn:l9_pole":async(t,l,...o)=>{await(o[0]==="up"?z():z(+o[0],+o[1],+o[2]))},"fn:l9_eat":async(t,l,o)=>{if(o==="off")return v(0);v(1),a.field.lead.upper("Consume",{fade:.4,loop:!1,speed:.72,w:.74})},"fn:l9_kneel":async()=>{const t=a.field.lead;t.pose="Fixing_Kneeling",t.play("Fixing_Kneeling",{at:.8,end:4.3,speed:.52,loop:!1,fade:.5})},"fn:l9_lift":async(t,l)=>{l.l9_carry=1,a.audio.sfx("step_water",{vol:.25,rate:.8}),a.gfx.ripple?.(d[0],d[1],.8)},"fn:l9_put":async(t,l)=>{F(),l.l9_put=1,a.map.place(1),l.l9_soup||a.map.empty?.(),a.gfx.ripple?.(0,123.6,1),a.audio.sfx("step_water",{vol:.2,rate:.7})}},NPCS:{},EXITS:{},BARKS:{},SCENES:{t4_in:`
@music off 2.5
@put zhao 0,-61.5,0
@put vera 1.5,-63,0
@put dee -1.5,-62.8,0
@put toll .3,-64.6,0
@cam at 2.6,.8,-66.4 -.8,1.9,-36 fov=46
@wait 2.8
`,t4_pick:`
@put zhao 0,-57.72,0
@put vera 4.4,-61.4,0
@put dee -4.6,-62.2,0
@put toll 6.4,-63.4,0
@call l9_alive on
@call l9_look bowl
@cam at 1.5,.72,-55.5 -.1,.55,-57.6 fov=38
@call l9_pole -.52 -57.9 .14
@wait .7
@anim zhao Crouch_Idle_Loop
@wait 1.3
@call l9_lift
@wait .9
@anim zhao off
@wait .5
@call l9_pole up
@cam at 1.5,1.2,-55.3 -.08,1.1,-57.6 fov=38
@wait 1.7
@call l9_alive off
@cam auto
`,t4_bowls:`
@put zhao 0,75.4,0
@cam at 3.4,1.3,73.6 -.6,.5,89 fov=46
@wait 1.6
@cam pan 4.4,5.8,75 -.4,0,111 fov=50 sec=5
@wait 5.4
@cam auto
`,t4_last:M+`
@cam at 1.15,.62,124.3 -.02,.55,122.95 fov=46
@wait .4
@call l9_eat
@wait 3
`+C,t4_last0:M+`
@cam at .8,1.05,122.9 .02,.06,123.6 fov=30
@wait 3.2
@cam at 1.2,.95,123.8 .02,.72,122.98 fov=42
@wait 2
`+C}};export{R as default};
