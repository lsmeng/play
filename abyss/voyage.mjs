// Each cast has its own bearing, instrument, and sampling condition.
// Numbers in the itinerary refer to permanent gear, 7+ are field casts.
export const passages=[]
function leg(id,order,names,english,...casts){
 const zh=names.split('|'),en=english.split('|')
 passages[id]={order:order.split(' ').map(Number),casts:casts.map(([x,z,kind,h=7],i)=>({x,z,kind,h,name:[zh[i],en[i]]}))}
}
leg(0,'0 7 1 8 9 3 10 11 4 12','红扇谷|浪涌温标|叶面回波|落潮礁|海草床|北碇航门','Fan valley|Surge float|Frond return|Ebb reef|Grass beds|Anchorage pass',
 [-76,253,'sluice'],[-255,-138,'layer',16],[14,-260,'trace',3],[256,96,'survey'],[-64,18,'core',3],[-117,-242,'pass',12])
export const timed={sluice:.18,pass:.23}
export function condition(g,p,n,v){
 if(p.kind==='pass'||p.kind==='sluice'){
  if(Math.hypot(n.x,n.z)>3.9)return 'out'
  if(Math.abs(n.y)>3)return 'level'
  return v>1?'hold':'thrust'
 }
}
leg(1,'0 7 8 1 9 10 3 11 4 12','冰隙侧听|浮冰龙骨|换气冰眼|冰脊回水|尾鳍余音|裂隙出口','Ice crack|Ice keel|Breathing lead|Lee eddy|Tail echo|Outer floe',
 [-185,225,'dark'],[-86,-66,'sluice',15],[93,-264,'hydro',8],[-210,-179,'drift',8],[-147,152,'follow',14],[229,-147,'pass',12])
leg(2,'0 7 8 1 9 3 10 11 4 12','断崖上升流|西壁测深|深海散射点|脊顶对时|崖脚样管|暮光航门','Upwelling|West sounding|Deep scatter|Synchronize|Foot sample|Twilight',
 [257,390,'rise',25],[-186,295,'trace',7],[182,94,'layer',19],[-213,-124,'hydro'],[128,-268,'sample',4],[-203,-426,'pass',16])
leg(3,'0 7 1 8 9 3 10 11 4 12','散射层顶|溪谷暗点|中层回声|跃层标|午夜浮标|锈海边界','Canopy|Dark hollow|Midwater|Thermocline|Midnight|Rust boundary',
 [255,42,'layer',27],[20,262,'dark',12],[-218,-58,'range'],[241,-213,'rise',28],[49,-78,'layer',24],[-260,57,'pass',22])
leg(4,'0 7 8 9 1 3 10 11 4 12','拖网船|断桅灯号|主舱引灯|后甲板出口|沉没驳船|西峡闸口','Trawler|Lost mast|Pilot lights|Afterdeck|Capsized barge|Gorge',
 [-235,148,'trace'],[156,224,'orbit',11],[0,79,'sluice',6],[0,-140,'sluice',6],[-212,-116,'dock'],[252,103,'pass',16])
leg(5,'0 7 8 1 9 10 3 11 4 12','落水峡|断层涡|逆流口|管水母侧听|内波边界|斜坡出口','Cascade|Fault eddy|Race|Siphonophore|Internal wave|Slope',
 [-241,360,'drift'],[173,300,'dark'],[-218,55,'sluice',17],[48,-101,'hydro'],[208,-315,'layer',20],[204,-488,'pass',11])
leg(6,'0 7 1 8 9 3 10 11 4 12','钩腕逆光|残光带|回放浮标|诱饵鱼|熄灯哨|冷泉入口','Hooked arm|Afterglow|Repeater|Lure|Black watch|Seep',
 [238,116,'dark'],[-41,277,'rise',22],[-183,6,'trace'],[197,-205,'photo',14],[-23,-202,'dark'],[-178,196,'pass',9])
leg(7,'0 7 1 8 9 3 10 11 4 12','浅色菌席|渗漏听音|气泡云|泥火山|贝壳坝|缆沟口','Microbial mat|Seep clicks|Bubble cloud|Mud cone|Clam bank|Cable trench',
 [261,22,'orbit',4],[-179,173,'hydro'],[93,208,'layer',18],[-188,-16,'core',4],[168,-146,'sample',4],[143,29,'pass'])
leg(8,'0 7 8 1 9 3 10 11 4 12','东支回线|浮标灯链|断崖分线盒|北岸中继|暗线|火山口','Loopback|Pendant|Splice|Relay|Dark fibre|Caldera',
 [267,349,'trace'],[-211,167,'dark'],[203,-48,'station'],[-210,-225,'trace'],[215,-284,'hydro'],[-172,-511,'pass',8])
leg(9,'0 7 1 8 9 3 10 11 4 12','破火山口|黑烟速率|硫化物样管|新生熔岩|管虫带|烟林入口','Caldera|Jet rate|Sulphide|Fresh basalt|Worm belt|Spire gate',
 [-176,232,'rise',24],[258,-116,'hydro',12],[68,-242,'sample',4],[-263,-142,'dark'],[40,98,'survey'],[176,-209,'pass',13])
leg(10,'0 7 1 8 9 3 10 11 4 12','回声巷|失联中继|三角引标|冷侧避风港|盲区电台|南航门','Echo lane|Lost relay|Triad|Cool refuge|Radio shadow|Lee passage',
 [156,213,'maze'],[-277,-61,'trace'],[123,-238,'maze'],[249,109,'dark'],[-73,-188,'hydro'],[-147,213,'pass',15])
leg(11,'0 7 8 1 9 3 10 11 4 12','喷口上方|浊度计|稀释层|远场流标|暗水样本|落鲸台阶','Over plume|Turbidity|Dilution|Far drift|Outer sample|Whale shelf',
 [-167,407,'rise',28],[164,268,'sample',8],[-94,87,'layer',30],[208,-147,'drift'],[-192,-334,'sample',7],[-213,-493,'pass',14])
leg(12,'0 1 7 8 9 3 10 11 4 12','黑色骨床|脂质晕|食腐者|鲸歌残响|平原对照|输电走廊','Bone bed|Lipid halo|Scavengers|Whale echo|Control|Feeder',
 [-261,92,'orbit',2],[117,-194,'sample',3],[-234,-166,'dark'],[94,172,'hydro'],[-125,-12,'core',3],[161,213,'pass',8])
leg(13,'0 7 1 8 3 9 10 11 4 12','备用线圈|手摇锁|熔丝架|蒸汽断路器|发电试载|底压台航门','Reserve coil|Lock|Fuses|Breaker|Load bank|BPR gate',
 [43,148,'dark',6],[-35,-55,'drift',9],[244,-111,'station'],[-121,-221,'trace'],[198,137,'crank'],[132,-239,'pass',12])
leg(14,'0 7 8 1 9 3 10 11 4 12','岸基钟|潮汐零位|慢波界面|应答链|底压丙|深槽缺口','Shore clock|Datum|Slow front|Uplink|BPR C|Notch',
 [168,394,'hydro'],[-204,283,'pressure'],[235,75,'layer',18],[225,-178,'trace'],[-216,-284,'pressure'],[245,-484,'pass',12])
leg(15,'0 7 8 9 10 11 1 3 4 12','警戒带|避险高度|泥样封存|求救水听器|最后充电|北侧余波','Cordon|Clearance|Sediment|Distress call|Final charge|Aftershock',
 [-257,130,'trace'],[91,-123,'rise',23],[-165,-109,'core',4],[-45,246,'hydro'],[241,-33,'station'],[238,124,'pass',19])
leg(16,'0 7 8 1 9 3 10 11 4 12','前震原声|时间基准|剪切波列|余震拾取|深源识别|地震仪链','Foreshock|Timebase|Shear onset|Aftershock|Deep focus|Telemetry',
 [135,222,'hydro'],[224,-116,'range'],[-221,-72,'trace'],[237,129,'hydro'],[-58,166,'dark'],[-207,-196,'pass',13])
leg(17,'0 7 1 8 9 3 10 11 12 4','关掉岸台|校准音|母亲的节奏|合轨闸|空白磁带|回传许可','Mute shore|Pilot tone|Her rhythm|Mixer|Blank reel|Transmit',
 [-118,216,'dark'],[-216,-140,'hydro'],[72,118,'rhythm'],[223,87,'sluice',14],[-122,-216,'dock'],[215,-95,'station'])

// Active waypoints only. Preserve indices of retained environmental props.
passages[0].order=[0,7,1,3,4]
Object.assign(passages[0].casts[0],{x:-49,z:162,h:9})
passages[1].order=[0,8,1,3,4]
Object.assign(passages[1].casts[1],{x:22,z:134,h:12})
passages[3].order=[0,1,9,3,4]
Object.assign(passages[3].casts[2],{x:-96,z:-5,h:13})
passages[4].order=[0,7,8,9,1,3,10,4]
Object.assign(passages[4].casts[0],{x:-112,z:188})
Object.assign(passages[4].casts[1],{x:81,z:142})
passages[6].order=[0,1,9,3,4]
Object.assign(passages[6].casts[2],{x:-147,z:48,h:9})
passages[8].order=[0,1,9,3,4]
Object.assign(passages[8].casts[2],{x:-62,z:108,h:9})
passages[9].order=[0,1,9,3,4]
Object.assign(passages[9].casts[2],{x:97,z:-162,h:5,kind:'core'})
passages[13].order=[0,1,3,9,4]
Object.assign(passages[13].casts[2],{x:-128,z:-74,kind:'trace',name:['旁路保险','Bypass fuse']})
passages[15].order=[0,8,11,1,3,4]
Object.assign(passages[15].casts[1],{x:-94,z:126})
Object.assign(passages[15].casts[4],{x:66,z:134})
passages[16].order=[0,1,3,4]
passages[17].order=[0,7,1,3,4]
