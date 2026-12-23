// Optional time-critical rescues share the same pressure, vehicle and grid as the station.
const reports=[
 ['运输船的冷藏舱还在耗电','Cold storage on the wreck is still drawing power'],
 ['车队掉了一只医疗箱','A medical crate fell from the convoy'],
 ['野外台站的防寒套破了','The field station lost insulation'],
 ['观测员被困在背阴坡','A surveyor is stuck in shadow'],
 ['打井队从塌坑发来坐标','Drillers call from a sinkhole'],
 ['迷路的货车只有应急灯','A lost truck has one beacon left'],
 ['冰样必须在回暖前回收','Recover the ice before it warms'],
 ['山地巡检队氧瓶见底','The ridge crew is out of oxygen'],
 ['转发器断了供电','Repeater offline'],
 ['救生舱请求额外气瓶','The shelters need more air'],
 ['坡下的取样器即将被埋','A sample pod is about to be buried'],
 ['发射架旁还有人没上车','A technician missed the evacuation']
]
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function dispatch(s,note){
 let f=s.t-s.begin,t=s.stage%3
 if(f>=[106,78,132][t]&&s.sent!==s.stage){
 s.sent=s.stage
 let a=2.41*s.l+.88+s.stage*1.62,r=61+t*15
 s.call={x:Math.cos(a)*r,z:Math.sin(a)*r,until:s.t+(s.mode==1?45:64),kind:(s.l+t)%3===2&&s.water>=100?0:(s.l+t)%3,back:false}
 note(s,'短波求援，打开左下角电台','Shortwave SOS. Open the radio.','alarm')
 }
 let h=s.call;if(!h)return
 if(s.t>h.until){s.call=null;s.missed=(s.missed||0)+1;note(s,'信号移交轨道救援队','Handed off to orbital support','bad');return}
 if(distance(h,s.car)<7&&!h.back){h.back=true;h.until+=15;note(s,'人员上车，返回着陆舱','Passenger aboard. Return to base.','loot')}
 if(h.back&&distance(s.nodes[0],s.car)<10)resolve(s,note,true)
}
function resolve(s,note,byCar){
 let k=s.call.kind
 if(k==0)s.spare++
 if(k==1)s.mat+=16
 if(k==2)s.water=Math.min(120,s.water+36)
 s.saved=(s.saved||0)+1;s.call=null;s.hp=Math.min(100,s.hp+10)
 s.work+=byCar?25:12
 note(s,'接应成功　装载 +'+(byCar?25:12),'Rescue confirmed　Load +'+(byCar?25:12),'loot')
 return true
}
export function beam(s,note){
 if(!s.call||s.call.back)return false
 if(s.charge<310||s.nodes[0].p<70||s.mat<6)return note(s,'资源不足，可开车接应','Low reserves. Use the rover.','bad')
 s.charge-=310;s.mat-=6
 for(let n of s.nodes)if(n.live)n.p=Math.max(0,n.p-12)
 return resolve(s,note,false)
}
export function radio(s,t,b,open){
 let h=s.call
 if(!h)return ''
 let message=[reports[s.l],[
 ['氧瓶组请求接驳','Tank crew requests pickup'],['检修员带着备件被困','Technician stranded with spares'],['化冰组的回程车抛锚了','Melt team lost their rover']][h.kind],[
 ['医护组带伤员等车','Medics are evacuating a patient'],['末班车漏接两名技师','Last shuttle missed two mechanics'],['水罐车翻进沟里，车手求援','Water truck overturned. Driver needs help']][h.kind]][s.stage%3]
 let reward=[t('应急瓶 +1','Reserve +1'),t('零件 +16','Parts +16'),t('水 +36（上限120）','Water +36 (cap 120)')][h.kind]
 return b('radio',(h.back?t('送回站内','Return crew'):'SOS')+'　'+Math.ceil(h.until-s.t)+'s　'+(open?'−':'+'),'alert')+(open?'<div>'+t(...message)+'<br>'+t('回报　','Reward　')+reward+'<br>'+b('evac',h.back?t('返航','Return'):t('出车 +25','Drive +25'))+(h.back?'':b('beam',t('发救援机 +12','Drone +12'))+'<br><small>'+t('需70压；救援机消耗12压、310电、6件','Need 70 kPa. Drone uses 12 kPa, 310 charge and 6 parts')+'</small>')+'</div>':'')
}
