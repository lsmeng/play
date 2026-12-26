# 史实台账

由 `node tools/sim/facts.mjs` 从 `src/content/facts.js` 生成，要改就改那个文件。一共 121 条：有据 95 条，大致可信 26 条，待查 0 条（待查的不进游戏）。

确定程度：V = 查到政府、档案、志书或当时报道；P = 百科或通行说法，年份可信、细节可能有出入；U = 还没查实。

「用在哪里」：英文编号是「规划局」里的事件卡、考题和地标；第几关、归位、开场、每日老照片登记在 `tools/sim/facts_use.mjs`。写「没有用到」的只留作底稿。

链接：2026-12-23 把出处网页逐个打开对过一遍，打不开的当时就换成了别的来源；F27 没有网上出处，只有影片的落位表。一条写了几个来源的，链接只给其中一个。以后新加的条目要自己打开核对。

## 说法和出处

| 编号 | 年份 | 说法 | 出处 | 确定程度 | 用在哪里 |
|---|---|---|---|---|---|
| F01 | 1291–1292 | 1291 年农历七月（公历 8 月 19 日）批准设上海县，1292 年设县 | [上观新闻；上海概览](https://www.jfdaily.com/sgh/detail?id=1721472) | V 有据 | 没有用到 |
| F02 | 1216 | 静安寺 1216 年迁到今址 | [上海市民族和宗教事务局](https://mzj.sh.gov.cn/2023bsmz/20230611/e814f72c4fdf491b96df2228cd282046.html) | V 有据 | `dial_jingan` |
| F03 | 1391 | 洪武二十四年上海全县在籍 53.28 万人（全县，不是城里） | [《上海通志》](https://www.shanghai.gov.cn/shanghai/newshanghai/%E4%B8%8A%E6%B5%B7%E9%80%9A%E5%BF%97.pdf#page=60) | V 有据 | `q_1391` |
| F04 | 永乐年间 | 城隍庙由金山神祠改建（不写具体年份） | [上海城隍庙](https://www.meet-in-shanghai.net/cn/shanghai-cultural-relics-protection-unit/shanghai-city-gods-temple-620221/) | P 大致可信 | `n_temple` |
| F05 | 明清 | 上海一带植棉织布，布匹经码头外运（松江布） | [维基百科](https://zh.wikipedia.org/wiki/%E6%9D%BE%E6%B1%9F%E5%B8%83) | P 大致可信 | `d_cotton`、`q_wharf` |
| F06 | 1553 | 嘉靖三十二年农历十月到十二月筑城防倭 | [《南市区志》城墙章](https://web.archive.org/web/20160326121231/http://www.shtong.gov.cn/Newsite/node2/node4/node2249/nanshi/node43774/node43779/node43781/userobject1ai29510.html) | V 有据 | 第 2 关、开场倒拨、`d_wallfund`、`n_warn`、`raid1553`、`old_city_wall` |
| F07 | 1553 | 城墙初建有六座陆门、三座水门 | [《南市区志》城墙章](https://web.archive.org/web/20160326121231/http://www.shtong.gov.cn/Newsite/node2/node4/node2249/nanshi/node43774/node43779/node43781/userobject1ai29510.html) | V 有据 | 第 2 关、`q_gates` |
| F08 | 1553 | 城墙周长九里，约 4.8 公里 | [上海市地方志办公室](https://touch.shio.gov.cn/jsp/jrsh_detail_en.jsp?id=77) | V 有据 | 第 2 关 |
| F09 | 1557、1598 | 1557 年补敌楼，1598 年加高并开第四座水门 | [《南市区志》城墙章](https://web.archive.org/web/20160326121233/http://www.shtong.gov.cn/Newsite/node2/node4/node2249/nanshi/node43774/node43779/node43781/userobject1ai29511.html) | V 有据 | 没有用到 |
| F10 | 1559 | 豫园 1559 年始建（不写哪年「建成」） | [上海市政府「城市漫步」](https://www.shanghai.gov.cn/citywalk/20260625/3a8ac74e088f4d468d9c3434b0b43d94.html) | V 有据 | 第 1 关后归位、每日老照片、`yu_garden` |
| F11 | — | 城墙旧址：北半圈是今人民路，南半圈是今中华路 | [上海市民族和宗教事务局](https://mzj.sh.gov.cn/lnb-wsws/20230511/6be6bda5b5d74c9e9e40bafc811d8505.html) | V 有据 | 第 2 关、`map_town` |
| F12 | 1912 | 拆城时大境阁一段城墙留了下来 | [《南市区志》城墙章](https://web.archive.org/web/20160326121236/http://www.shtong.gov.cn/Newsite/node2/node4/node2249/nanshi/node43774/node43779/node43781/userobject1ai29512.html) | V 有据 | 第 2 关、`map_dajing` |
| F13 | 1684–1685 | 1684 年开海禁，1685 年设江海关 | [维基百科](https://zh.wikipedia.org/wiki/%E6%B1%9F%E6%B5%B7%E5%85%B3) | P 大致可信 | `dial_customs` |
| F14 | 1784 | 布商集资重建湖心亭；1855 年起是茶楼 | [上海市档案局](https://www.shda.gov.cn/dawh/csjy/202509/t20250919_75917.html) | V 有据 | `q_huxin` |
| F15 | 1843 | 1843 年 11 月 17 日上海开埠 | [维基百科](https://zh.wikipedia.org/wiki/%E4%B8%8A%E6%B5%B7%E5%BC%80%E5%9F%A0) | P 大致可信 | `n_port` |
| F16 | 1845、1849 | 1845 年划英租界，1849 年划法租界 | [上海市文化和旅游局](https://cmp.whlyj.sh.gov.cn/CMP/sho_init.ac?type=3) | V 有据 | 开场倒拨、`d_lease`、`n_conc`、`dial_conc` |
| F17 | 1848、1863 | 1848 年美国人在虹口落脚，1863 年 6 月 25 日定界 | [《杨浦时报》](https://yptimes.shyp.gov.cn/html/2015-08/25/content_4_2.htm) | V 有据 | 没有用到 |
| F18 | 1863 | 英美租界合并，后称公共租界 | [中国国家博物馆](https://www.chnmuseum.cn/zp/zpml/201812/t20181218_25812.shtml) | V 有据 | `q_merge` |
| F19 | 1853 | 小刀会起义占领县城，指挥所在豫园点春堂 | [中共一大纪念馆资料](https://www.ccphistory.org.cn/shds/shhm/content/1eb54a30-289a-4b0b-975f-ebf638541f6e.html) | V 有据 | 没有用到 |
| F20 | 1853–1855 | 小刀会 1853 年 9 月占领县城，1855 年 2 月突围撤出；这期间大批华人避入租界 | [维基百科](https://zh.wikipedia.org/wiki/%E4%B8%8A%E6%B5%B7%E5%B0%8F%E5%88%80%E4%BC%9A%E8%B5%B7%E4%B9%89) | P 大致可信 | `d_refugee` |
| F21 | 1865 | 公共租界 92,884 人，法租界 55,925 人 | [Virtual Shanghai 人口资料](https://www.virtualshanghai.net/texts/articles?ID=80) | V 有据 | `q_1865` |
| F22 | 1856、1873 | 1856 年韦尔斯木桥跨苏州河口，1873 年换成花园木桥 | [上海市档案局](https://www.shda.gov.cn/archives/gdxw/202601/t20260120_76430.html) | V 有据 | `d_wills`、`map_mouth` |
| F23 | 1860 年代初 | 城北缺口处新开「障川门」，俗称新北门（页上没写开门的年份，1866 年重修） | [《南市区志》城墙章](https://web.archive.org/web/20160326121233/http://www.shtong.gov.cn/Newsite/node2/node4/node2249/nanshi/node43774/node43779/node43781/userobject1ai29511.html) | P 大致可信 | `d_gate` |
| F24 | 1862 | 跑马厅迁到今天的人民广场一带 | [维基百科](https://zh.wikipedia.org/wiki/%E5%8D%97%E4%BA%AC%E8%A5%BF%E8%B7%AF_(%E4%B8%8A%E6%B5%B7%E5%B8%82)) | P 大致可信 | 第 6 关、`map_race`、`racecourse` |
| F25 | 1862 | 旗昌洋行在十六铺设金利源码头 | [搜狐转载报道](https://news.sohu.com/20041202/n223284679.shtml) | P 大致可信 | `map_jinli` |
| F26 | 1865、1923 | 汇丰银行 1865 年在上海开业，1923 年外滩新楼落成 | [汇丰中国](https://www.about.hsbc.com.cn/zh-cn) | V 有据 | 第 6 关、第 4 关后归位、每日老照片、`dial_hsbc`、`hsbc_bund` |
| F27 | 约 1856 | 外滩边的早期洋行商栈（位置据影片落位，没有网上出处） | 影片落位表（没有链接） | P 大致可信 | 第 2 关后归位、`bund_godowns` |
| F28 | 1870 年代起 | 石库门里弄大量建造（最早有记载的兴仁里在 1872 年） | [维基百科](https://zh.wikipedia.org/wiki/%E7%9F%B3%E5%BA%93%E9%97%A8) | P 大致可信 | 第 8 关、`q_shiku`、`shikumen_block` |
| F29 | 1907、2008–2009 | 外白渡桥钢桥 1907 年建成；2008 年整体移到厂里大修，2009 年装回 | [上海市档案局](https://www.shda.gov.cn/archives/gdxw/202601/t20260120_76430.html) | V 有据 | 第 6 关、第 7 关、第 3 关后归位、每日老照片、`d_wbd`、`q_wbd`、`waibaidu_bridge` |
| F30 | 1908、1913 | 1908 年租界通有轨电车，1913 年 8 月华商电车通车 | [人民网上海频道](http://sh.people.com.cn/n2/2021/0929/c134768-34938063.html) | V 有据 | 第 5 关、`d_tram`、`dial_tram` |
| F31 | 1909–1914 | 1909 年添三门共十座城门；1912 年 1 月 19 日开拆；原址后来筑成民国路和中华路 | [《南市区志》城墙章](https://web.archive.org/web/20160326121236/http://www.shtong.gov.cn/Newsite/node2/node4/node2249/nanshi/node43774/node43779/node43781/userobject1ai29512.html) | V 有据 | 第 2 关、第 5 关、`d_wall`、`dial_wall` |
| F32 | 1911–1913 | 方浜填平筑路（1911、1913 两说） | [《新民晚报》](https://news.xinmin.cn/2023/03/19/32341911.html) | P 大致可信 | `d_fang` |
| F33 | 1913 | 杨树浦电厂 1913 年 4 月 12 日开始送电 | [《杨浦时报》](https://yptimes.shyp.gov.cn/html/2021-03/23/content_9403_13162693.htm) | V 有据 | `n_power` |
| F34 | 1924 | 四川路桥北的邮政总局 1924 年 12 月 1 日启用 | [虹口区政府](https://www.shhk.gov.cn/xwzx/002008/002008040/20221012/541527b2-9ca9-4182-83ac-9b1d39763351.html) | V 有据 | 第 6 关、每日老照片、`general_post_office` |
| F35 | 1927 | 江海关大楼 1927 年 12 月落成，高 79.2 米 | [新华网](https://www.xinhuanet.com/politics/2017-12/23/c_1122156734.htm) | V 有据 | 第 6 关、第 5 关后归位、开场倒拨、每日老照片、零点、`custom_house` |
| F36 | 1923、1927 | 汇丰大楼和海关大楼都由公和洋行设计 | [维基百科](https://en.wikipedia.org/wiki/Custom_House,_Shanghai) | V 有据 | `q_palmer` |
| F37 | 1929 | 沙逊大厦（今和平饭店北楼）1929 年落成，约 77 米 | [上海市国资委](https://www.gzw.sh.gov.cn/shgzw_zxzx_gqdt/20231201/6378815e44444373a1cc37f70ff88c34.html) | V 有据 | 第 6 关、每日老照片、`peace_hotel_north` |
| F38 | 1934 | 国际饭店 1934 年落成，高 83.8 米，地上 22 层 | [上海市国资委](https://www.gzw.sh.gov.cn/shgzw_zxzx_gqdt/20231208/b8e95f2a8268440ea78cb67b0f8fd668.html) | V 有据 | 第 6 关、第 6 关后归位、每日老照片、`park_hotel` |
| F39 | 1934 | 国际饭店由邬达克设计 | [维基百科](https://en.wikipedia.org/wiki/Park_Hotel_Shanghai) | V 有据 | `q_hudec` |
| F40 | 1935 | 百老汇大厦（今上海大厦）1935 年 5 月竣工 | [上海市规划资源局](https://ghzyj.sh.gov.cn/gzdt/20240517/cbd52398e2ba44379a76ba12e813e8dc.html) | V 有据 | 第 6 关、第 7 关后归位、每日老照片、`shanghai_mansions` |
| F41 | 1937 | 外滩中国银行大楼 1937 年建成 | [中国银行](https://www.bankofchina.com/aboutboc/ab7/200809/t20080926_6924.html) | V 有据 | 第 6 关、每日老照片、`bank_of_china_bund` |
| F42 | 1924–1927 | 城隍庙大殿 1924 年烧毁，1926 到 1927 年重建 | [澎湃新闻](https://www.thepaper.cn/newsDetail_forward_31034094) | V 有据 | 每日老照片、`d_temple`、`city_god_temple` |
| F43 | 1930 | 1930 年全市 314.48 万人 | [《上海通志》](https://www.shanghai.gov.cn/shanghai/newshanghai/%E4%B8%8A%E6%B5%B7%E9%80%9A%E5%BF%97.pdf#page=60) | V 有据 | 没有用到 |
| F44 | 1937 | 1937 年 8 月 13 日淞沪会战爆发，闸北等区遭严重战火 | [《上海通志》](https://www.shanghai.gov.cn/shanghai/newshanghai/%E4%B8%8A%E6%B5%B7%E9%80%9A%E5%BF%97.pdf) | V 有据 | 第 7 关、开场倒拨、`n_1937` |
| F45 | 1949 | 1949 年 5 月 27 日上海解放；年末全市户籍 502.92 万人 | [《上海通志》](https://www.shanghai.gov.cn/shanghai/newshanghai/%E4%B8%8A%E6%B5%B7%E9%80%9A%E5%BF%97.pdf#page=61) | V 有据 | 没有用到 |
| F46 | 1951–1952 | 跑马厅改建成人民广场（1951 年 9 月）和人民公园（1952 年 10 月开放） | [上海市档案局](https://www.shda.gov.cn/archives/gdxw/202601/t20260119_76428.html) | V 有据 | `d_race`、`dial_park` |
| F47 | 1951–1952 | 曹杨新村 1951 年开工、1952 年 5 月首期竣工，是新中国成立后上海第一个工人新村 | [澎湃新闻](https://m.thepaper.cn/newsDetail_forward_13251802) | V 有据 | `d_estate`、`q_caoyang` |
| F48 | 1954 起 | 肇嘉浜西段 1954 年起填浜筑路，前后约三年 | [维基百科](https://zh.wikipedia.org/wiki/%E8%82%87%E5%98%89%E6%B5%9C) | P 大致可信 | `d_zhaojia` |
| F49 | 1956–1961 | 豫园修复 | [中共一大纪念馆资料](https://www.ccphistory.org.cn/shds/shhm/content/1eb54a30-289a-4b0b-975f-ebf638541f6e.html) | V 有据 | `d_yu` |
| F50 | 1950 | 1950 年 2 月 6 日杨树浦电厂被炸，42 小时 5 分后恢复送电 | [《杨浦时报》](https://yptimes.shyp.gov.cn/html/2021-03/23/content_9403_13162693.htm) | V 有据 | `n_bomb` |
| F51 | 1970 年代—1998 | 南京西路上的上海电视塔，高 210 米，建成年份有 1972、1974 两说，1998 年 7 月拆除 | [上海市档案局](https://www.shda.gov.cn/dawh/csjy/202509/t20250919_75918.html) | V 有据 | 每日老照片、`n_tv`、`d_tvdown` |
| F52 | 1982 | 1982 年普查上海 1185.97 万人 | [《上海通志》](https://www.shanghai.gov.cn/shanghai/newshanghai/%E4%B8%8A%E6%B5%B7%E9%80%9A%E5%BF%97.pdf) | V 有据 | `q_1982` |
| F53 | 1979、1982 | 十六铺 1979 年拆旧仓库，1982 年新客运站启用（口述） | [新浪转载口述](https://news.sina.cn/sa/2005-01-26/detail-ikknscsi5638503.d.html?vt=4) | P 大致可信 | `d_ship` |
| F54 | 1990 | 1990 年 4 月 18 日宣布开发开放浦东 | [上海市政府](https://service.shanghai.gov.cn/sheninfo/specialdetail.aspx?Id=3c5474c8-f8b4-4606-b26a-46fe96d623e7) | V 有据 | `n_pudong`、`map_pearl`、`dial_pudong` |
| F55 | 1988–1991 | 南浦大桥 1988 年 12 月 15 日开工，1991 年 12 月 1 日通车，主跨 423 米 | [上海市商务委](https://kab.sww.sh.gov.cn/gzzt/002009/002009001/20160302/76ecfe6e-da73-4ec0-9d4d-8a28af2209b9.html) | V 有据 | 第 9 关、第 9 关后归位、开场倒拨、每日老照片、`q_nanpu`、`nanpu_bridge` |
| F56 | 1993 | 杨浦大桥 1993 年 10 月 23 日通车，主跨 602 米 | [维基百科](https://zh.wikipedia.org/wiki/%E6%9D%A8%E6%B5%A6%E5%A4%A7%E6%A1%A5) | P 大致可信 | 每日老照片 |
| F57 | 1993、1995 | 地铁 1 号线 1993 年 5 月 28 日南段通车，1995 年 4 月 10 日全线通车 | [上观新闻](https://www.jfdaily.com/wx/detail.do?id=44450) | V 有据 | `d_metro1`、`dial_metro` |
| F58 | 1991–1995 | 东方明珠 1991 年 7 月 30 日开工，1994 年建成，1995 年 5 月 1 日开始发射，高 468 米 | [上海市档案局](https://www.shda.gov.cn/dawh/csjy/202509/t20250919_75918.html) | V 有据 | 第 10 关后归位、开场倒拨、每日老照片、`q_pearl`、`oriental_pearl` |
| F59 | 1996 | 上海博物馆人民广场馆 1996 年 10 月 12 日全面开放 | [上海博物馆](https://www.shanghaimuseum.net/mu/frontend/pg/article/id/I00004092) | V 有据 | 第 8 关后归位、每日老照片、`shanghai_museum` |
| F60 | 1998 | 上海大剧院 1998 年 8 月 27 日开幕 | [乐游上海](https://www.meet-in-shanghai.net/cn/huangpu-district/shanghai-grand-theatre-191294/) | V 有据 | 第 11 关后归位、每日老照片、`grand_theatre` |
| F61 | 1999 | 金茂大厦 1999 年落成，420.5 米 | [SOM 建筑设计事务所](https://www.som.com/news/som-and-jin-mao-tower-part-1/) | V 有据 | 开场倒拨、每日老照片、`jin_mao` |
| F62 | 2008 | 上海环球金融中心 2008 年落成，492 米 | [KPF 建筑事务所；维基百科](https://www.kpf.com/project/shanghai-world-financial-center) | V 有据 | 开场倒拨、每日老照片、`swfc` |
| F63 | 约 2010 | 为世博会做的外滩滨水区综合改造 | [上海市政府](https://www.shanghai.gov.cn/nw9822/20200906/0001-9822_361953.html) | V 有据 | `d_bund` |
| F64 | 2010 | 世博会 2010 年 5 月 1 日到 10 月 31 日 | [国际展览局](https://web.archive.org/web/2023/https://www.bie-paris.org/site/en/2010-shanghai) | V 有据 | 每日老照片、`n_expo`、`dial_expo` |
| F65 | 2010、2019 | 杨树浦电厂 2010 年底停机，2019 年改成遗迹公园 | [ArchDaily；《杨浦时报》](https://www.archdaily.com/zh/947629/shang-hai-yang-shu-pu-dian-han-yi-ji-gong-yuan-tong-ji-yuan-zu) | V 有据 | `d_plant` |
| F66 | 2011 | 石库门里弄建筑营造技艺列入第三批国家级非物质文化遗产名录（序号 1190，上海市黄浦区） | [国务院公报](https://www.gov.cn/gongbao/content/2011/content_1884885.htm) | V 有据 | `d_shiku` |
| F67 | 2008–2016 | 上海中心大厦 632 米，2008 年 11 月 29 日开工，2015 年竣工（也有写 2014 年的），2016 年 4 月起分步启用 | [上海中心大厦](https://www.shanghaitower.com/news_2/12.html) | V 有据 | 第 12 关、第 12 关后归位、开场倒拨、每日老照片、`q_632`、`shanghai_tower` |
| F68 | 2025 | 2025 年末上海地铁 21 条线、906 公里、523 站（运营方口径） | [上海市档案局](https://www.shda.gov.cn/daxw/zxsd/202606/t20260611_76557.html) | V 有据 | `q_906` |
| F69 | 2025 | 2025 年末常住人口 2485.41 万 | [上海市统计局](https://tjj.sh.gov.cn/tjgb/20260330/e0772941e8e041eaaad2df850b44ef98.html) | V 有据 | 没有用到 |
| F70 | — | 肇嘉浜旧城一段就是今天的复兴东路 | [《新民晚报》](https://news.xinmin.cn/2023/03/19/32341911.html) | V 有据 | `q_zhaojia` |
| F71 | 1930、1989 | 步高里 1930 年建，1989 年列为保护建筑 | [乐游上海](https://www.meet-in-shanghai.net/cn/shanghai-cultural-relics-protection-unit/bugaori-039569/) | V 有据 | `q_bugaoli` |
| F72 | 1990、2000 | 普查：2000 年全市 1673.77 万人，比 1990 年多 339.58 万，倒推 1990 年是 1334.19 万人 | [国家统计局：第五次人口普查公报——上海](https://www.stats.gov.cn/sj/tjgb/rkpcgb/dfrkpcgb/202302/t20230206_1902033.html) | V 有据 | `q_2000` |
| F73 | 1403–1404 | 永乐初年夏原吉主持疏浚范家浜，引黄浦水向北会合吴淞江入海（1403、1404 两说） | [澎湃新闻](https://www.thepaper.cn/newsDetail_forward_14776444) | P 大致可信 | 第 1 关、`d_river` |
| F74 | 1876–1877 | 吴淞铁路 1876 年 7 月 3 日上海到江湾段营业；1877 年 10 月以 28.5 万两赎回，12 月路轨全部拆除 | [澎湃新闻](https://m.thepaper.cn/newsDetail_forward_3744526) | V 有据 | `d_rail` |
| F75 | 1883 | 杨树浦水厂 1883 年 8 月 1 日放水，中国第一座现代化水厂 | [上海市规划和自然资源局](https://ghzyj.sh.gov.cn/yp/20241219/01c36f97c4304aa598966c69cec8680f.html) | V 有据 | `d_water` |
| F76 | 1914 | 洋泾浜 1914 年填浜筑成爱多亚路，今延安东路（完工年份说法不一，不写） | [澎湃新闻](https://m.thepaper.cn/newsDetail_forward_22435849) | P 大致可信 | `d_yang` |
| F77 | 1971 | 打浦路隧道 1971 年 6 月通车，中国第一条越江隧道 | [澎湃新闻](https://m.thepaper.cn/newsDetail_forward_29836206) | V 有据 | `d_tunnel`、`q_tunnel` |
| F78 | 1989、1996 | 延安东路隧道 1989 年 5 月 1 日通车，1996 年建成第二条管子 | [《新民周刊》](https://m.xinminweekly.com.cn/content/14055.html) | V 有据 | `d_yanan2` |
| F79 | 1978 | 宝钢 1978 年 12 月 23 日在宝山动工 | [看看新闻](https://www.kankanews.com/detail/xey0kxLJk2J) | P 大致可信 | `d_steel` |
| F80 | 1992–2000 | 1992 年提出改造 365 万平方米危棚简屋，2000 年完成 | [《人民日报》2022 年 11 月 3 日](http://paper.people.com.cn/rmrbwap/html/2022-11/03/nw.D110000renmrb_20221103_4-15.htm) | V 有据 | `d_365` |
| F81 | 2022 | 2022 年 7 月，上海中心城区成片二级旧里以下房屋改造收官 | [新华网](http://csj.news.cn/2022-07/25/c_1310645526.htm) | V 有据 | `d_last` |
| F82 | 2000 | 地铁 2 号线一期 2000 年 6 月 11 日通车，中山公园到龙阳路，从江底穿过 | [新浪转《解放日报》](https://news.sina.com.cn/china/2000-06-10/96410.html) | P 大致可信 | `n_line2` |
| F83 | 2001 | 新天地 2001 年 6 月开张，石库门外墙照旧，内部新建 | [中共一大纪念馆](https://www.ccphistory.org.cn/shds/ksshggkfxl/content/56c30ad2-d1ec-4059-a425-ffbda9221e17.html) | V 有据 | `d_xtd` |
| F84 | 宋代 | 宋代这里已是港镇，江边有码头（建镇年份有争议，不写） | [上海市统计局](https://tjj.sh.gov.cn/lsyg/20180819/0014-216893.html) | P 大致可信 | `map_wharf` |
| F85 | 1895–1897 | 《马关条约》后外商可在口岸设厂；怡和纱厂 1896 年开办，1897 年 5 月在杨树浦投产 | [《杨浦时报》](https://yptimes.shyp.gov.cn/html/2015-12/31/content_8_2.htm) | V 有据 | `d_mills` |
| F86 | 2003–2010 | 越江隧道通车：大连路 2003 年 9 月，复兴东路 2004 年 9 月，人民路 2010 年 2 月 6 日，新建路 2010 年 3 月 26 日 | [澎湃新闻](https://m.thepaper.cn/newsDetail_forward_29836206) | V 有据 | `d_cross` |
| F87 | 1403–1404 | 夏原吉的办法：吴淞江下游淤成平地，难以施工；改浚旁边的范家浜，上接大黄浦，下到南仓浦口入海。松江大黄浦、赤雁浦、范家浜一共挖了一万二千丈 | [《明史》卷八十八 河渠六](https://zh.wikisource.org/zh-hans/%E6%98%8E%E5%8F%B2/%E5%8D%B788) | V 有据 | 第 1 关、开场倒拨 |
| F88 | 1403–1404 | 役使十余万人。夏原吉布衣徒步，日夜经画，大暑天不打伞，说「民劳，吾何忍独适」；第二年九月完工，苏州、松江农田大利 | [《明史》卷一百四十九 夏原吉传](https://zh.wikisource.org/zh-hans/%E6%98%8E%E5%8F%B2/%E5%8D%B7149) | V 有据 | 第 1 关 |
| F89 | 1403–1404 | 主意是华亭秀才叶宗行出的；范家浜大约是今天外白渡桥到复兴岛一段；明以前黄浦只有三十来丈宽，约 100 米 | [澎湃新闻](https://www.thepaper.cn/newsDetail_forward_8155780) | P 大致可信 | 第 1 关 |
| F90 | 1845–1860 年代 | 早年大船停在江心，货靠驳船和舢板转运；1845 年起外商沿外滩陆续建驳船码头 | [《开埠初期的上海港与上海城市发展》（黄婷）；《外滩：图像里的历史》（安克强）](https://www.virtualshanghai.net/texts/articles?ID=34) | P 大致可信 | 第 3 关 |
| F91 | 1868–1900 | 1868 年上海港的引水员里中国人还有 15 名，1889 年 4 名，1896 年 2 名，1900 年只剩 1 名 | [《开埠初期的上海港与上海城市发展》（黄婷）；中国社会科学院近代史研究所](https://www.sohu.com/a/206445008_494912) | V 有据 | 第 3 关 |
| F92 | 1884 | 外滩信号台 1884 年 9 月 1 日起用，在洋泾浜入江口，当时是一根木杆，按徐家汇天文台的消息给江上的船挂信号 | [徐家汇源；维基百科](http://www.xujiahuiyuan.com/zouJin/jingQuXunLiInner?id=c2743745c068abcb30a9e7d807327350) | V 有据 | 第 3 关 |
| F93 | 1865 | 1865 年 12 月 18 日，南京路上点亮 10 盏煤气路灯，一直到外滩 | [上海市档案局](https://web.archive.org/web/2018/http://www.archives.sh.cn/shjy/scbq/201703/t20170328_43197.html) | V 有据 | 第 3 关 |
| F94 | 1872 | 轮船招商局的第一艘船「伊敦」（英文船名 Aden）：1856 年造，812 吨，长约 78.5 米，单螺旋桨；1872 年 11 月买下，11 月 30 日从上海开往汕头 | [招商局轮船；维基百科](https://zh.wikipedia.org/wiki/%E4%BC%8A%E6%95%A6%E8%BD%AE) | V 有据 | 第 3 关 |
| F95 | 1882 | 1882 年 7 月 26 日晚上 7 点，外滩和南京路一带点亮弧光电灯，供电的上海电气公司是当年刚开的 | [《中国能源报》；The China Project](https://thechinaproject.com/2022/07/27/the-first-days-of-electric-shanghai/) | V 有据 | 第 4 关、开场倒拨 |
| F96 | 1883 | 1883 年上海闹金融风潮，钱庄一家接一家倒；12 月 1 日，胡雪岩的阜康钱庄在上海和杭州同时关门 | [杭州网；佐治亚大学博士论文《1883 年上海恐慌》（B. Kelson）](https://hznews.hangzhou.com.cn/wenti/content/2025-12/29/content_9152490_2.htm) | V 有据 | 第 4 关 |
| F97 | 1908 | 1908 年 3 月 5 日，上海第一条有轨电车通车，英商经营，从静安寺经南京路到外滩，约 6 公里 | [澎湃新闻；新浪财经](https://m.thepaper.cn/baijiahao_11841250) | V 有据 | 第 4 关、第 5 关、开场倒拨 |
| F98 | 1910 | 1910 年 7 月橡皮股票风潮：兰格志等股票暴跌，正元、谦余、兆康几家钱庄先倒，跟着倒了一大片 | [《世纪》杂志（澎湃新闻转载）；维基百科](https://m.thepaper.cn/newsDetail_forward_28542150) | V 有据 | 第 4 关 |
| F99 | 1917–1936 | 南京路四大百货公司开张：先施 1917 年 10 月 20 日，永安 1918 年 9 月 5 日，新新 1926 年 1 月 23 日，大新 1936 年 1 月 10 日 | [赢商网；澎湃新闻](https://m.winshang.com/news676319.html) | V 有据 | 没有用到 |
| F100 | 1926 | 上海第一块霓虹灯是 1926 年南京路伊文思图书公司橱窗里的「皇家牌」打字机招牌。起初叫「年红灯」 | [《新民晚报》](https://img1.xinmin.cn/xmwb/2026-04-16/80416.pdf) | V 有据 | 第 4 关 |
| F101 | 1908 | 1908 年 5 月 6 日，法商电车电灯公司的第一条有轨电车线开始营业，从十六铺到善钟路；7 月底延到徐家汇 | [新浪财经](https://finance.sina.cn/2021-01-23/detail-ikftpnny0852304.d.html) | P 大致可信 | 第 5 关 |
| F102 | 1923 | 外滩汇丰银行新楼 1923 年 6 月 23 日启用（第 6 关第二张照片） | [汇丰历史档案](https://history.hsbc.com/collections/snapshots/housing-the-bank/a-shanghai-landmark) | V 有据 | 第 6 关 |
| F103 | 1934 | 跑马总会大楼（今上海市历史博物馆东楼）1934 年落成，北头有钟楼（第 6 关第六张照片） | [澎湃新闻](https://m.thepaper.cn/newsDetail_forward_14255407) | P 大致可信 | 第 6 关 |
| F104 | 1870 年代—1907 | 1907 年的钢桥以前，苏州河口是一座木头的花园桥（开通年份有 1873、1876 两说）；1907 年换成钢桥（第 6 关第五张照片） | [澎湃新闻；维基百科](https://m.thepaper.cn/baijiahao_18333045) | P 大致可信 | 第 6 关 |
| F105 | 1990—1993 | 地铁一号线 1990 年 1 月 19 日开工，南段 1993 年 5 月 28 日开通（第 10 关第一段写 1992 年，在两者之间） | [澎湃新闻](https://m.thepaper.cn/baijiahao_4630645) | P 大致可信 | 第 10 关 |
| F106 | 1995—2000 | 地铁二号线一期 1995 年 12 月 28 日开工，2000 年 6 月 11 日开通，过黄浦江（第 10 关第二、三段写 1996、1998 年，在两者之间） | [维基百科；《解放日报》（新浪转载）](https://zh.wikipedia.org/wiki/%E4%B8%8A%E6%B5%B7%E8%BD%A8%E9%81%93%E4%BA%A4%E9%80%9A2%E5%8F%B7%E7%BA%BF) | P 大致可信 | 第 10 关 |
| F107 | 2003-07-01 | 2003 年 7 月 1 日清晨，在建的四号线过江隧道联络通道漏水涌沙，地面大幅沉降，旁边一幢八层楼的裙房部分倒塌 | [新闻晨报（中新网转载）；解放日报（中新网转载）](https://www.chinanews.com/n/2003-07-03/26/320325.html) | V 有据 | 第 10 关 |
| F108 | 2003-07-01 | 这次事故因报警及时，楼里的人提前撤出，没有人员伤亡 | [新闻晨报（中新网转载）；维基百科「上海轨道交通4号线」](https://www.chinanews.com/n/2003-07-03/26/320325.html) | V 有据 | 第 10 关 |
| F109 | 2003-07 | 抢险时封住隧道口，往里灌水，让隧道里外的水土压力重新平衡 | [解放日报（中新网转载）；维基百科「上海轨道交通4号线」](https://www.chinanews.com/n/2003-07-06/26/321315.html) | V 有据 | 第 10 关 |
| F110 | 2007 | 出事的这一段在原来的位置修复；2007 年 12 月 29 日四号线成环运营 | [新浪新闻；中国岩石力学与工程学会](https://news.sina.com.cn/s/2007-09-22/034612615467s.shtml) | V 有据 | 第 10 关 |
| F111 | 2010-03 | 上海中心主楼底板 2010 年 3 月底连续浇筑 60 个小时，混凝土约 6.1 万立方米，底板直径 121 米、厚 6 米 | [中国新闻网](https://www.chinanews.com.cn/expo/news/2010/03-29/2194887.shtml) | V 有据 | 第 12 关 |
| F112 | 2008—2015 | 上海中心外形从下到上扭转 120 度，风洞试验得出风荷载比不扭转的方案少约 24% | [《建筑实录》](https://www.architecturalrecord.com/articles/10084-shanghai-tower) | V 有据 | 第 12 关 |
| F113 | 2015-07-11 | 台风灿鸿 2015 年 7 月 11 日 16 时 40 分前后在浙江舟山登陆，上海当天受风雨影响（第 12 关台风夜按这一场写，只写 2015 年 7 月） | [CBS 新闻；维基百科](https://www.cbsnews.com/amp/news/1-1-million-evacuated-as-typhoon-pounds-china) | V 有据 | 第 12 关 |
| F114 | 2015 | 上海中心塔顶的阻尼器重约 1000 吨，用钢缆吊着，靠磁铁和铜板耗掉晃动；第 12 关有人推它是编的，结算页写明 | [Gizmodo](https://gizmodo.com/how-a-121-storey-building-uses-a-giant-magnet-to-preven-1692540759) | V 有据 | 第 12 关 |
| F115 | 1930-03-26 | 上海音乐厅原来是南京大戏院，1930 年 3 月 26 日开业，范文照和赵深设计 | [第一财经](https://www.yicai.com/news/102229680.html) | V 有据 | 第 11 关 |
| F116 | 2003-04-15 | 上海音乐厅整体平移 66.46 米、分两次一共顶升 3.38 米，2003 年 4 月 15 日到位，全楼约 5650 吨（第 11 关的六台千斤顶和窗台上的水杯是编的，结算页写明） | [第一财经；中国日报](https://www.yicai.com/news/102229680.html) | V 有据 | 第 11 关 |
| F117 | 1999-09-15 | 延安高架路 1999 年 9 月 15 日全线通车（第 11 关前五局的街区和房子是编的） | [腾讯新闻](https://news.qq.com/rain/a/20210314A04CWC00) | V 有据 | 第 11 关 |
| F118 | 1937-11-09 | 1937 年 11 月，法国神父饶家驹促成的南市难民区设立（第 7 关收尾字幕；提灯领人过桥这一夜是编的） | [澎湃新闻；上海市政府网](https://www.thepaper.cn/newsDetail_forward_1368245) | V 有据 | 第 7 关 |
| F119 | 1988–1991 | 南浦大桥：主跨 423 米，主塔高 154 米，桥下通航净高 46 米；1988 年 12 月 15 日开工，1991 年 12 月 1 日通车 | [澎湃新闻；上海市商务委](https://m.thepaper.cn/newsDetail_forward_15681180) | V 有据 | 第 9 关 |
| F120 | 2013、2015 | 上海中心大厦 2013 年 8 月 3 日封顶，核心筒这年春天已过五百米；第 125 层挂着约 1000 吨的阻尼器，外形从下到上拧 120 度 | [新华网；维基百科](https://www.news.cn/tech/20260813/dba4118fb88a4ba7ae5953671da66102/c.html) | V 有据 | 第 12 关 |
| F121 | 1553 | 老城六座陆门：老北门（晏海）、小东门（宝带）、大东门（朝宗）、小南门（朝阳）、大南门（跨龙）、老西门（仪凤）；三座水门：方浜一座，肇嘉浜东西各一座 | [维基百科；澎湃新闻](https://www.thepaper.cn/newsDetail_forward_29671087) | V 有据 | 第 2 关 |

## 每张卡、每座地标对应哪一条

| 章 | 种类 | 编号 | 标题 | 史实 |
|---|---|---|---|---|
| 0 | 地标 | `old_city_wall` | 老城墙大境阁 | F06 |
| 0 | 地标 | `shikumen_block` | 石库门里弄 | F28 |
| 0 | 地标 | `hsbc_bund` | 汇丰银行大楼 | F26 |
| 0 | 地标 | `general_post_office` | 邮政总局 | F34 |
| 0 | 地标 | `city_god_temple` | 城隍庙大殿（现楼） | F42 |
| 0 | 地标 | `peace_hotel_north` | 沙逊大厦（和平饭店） | F37 |
| 0 | 地标 | `shanghai_mansions` | 百老汇大厦（上海大厦） | F40 |
| 0 | 地标 | `bank_of_china_bund` | 中国银行大楼 | F41 |
| 0 | 地标 | `shanghai_museum` | 上海博物馆 | F59 |
| 0 | 地标 | `grand_theatre` | 上海大剧院 | F60 |
| 1 | 事件 | `n_temple` | 城里有了城隍庙 | F04 |
| 1 | 事件 | `d_cotton` | 棉布卖得好，田里种什么？ | F05 |
| 1 | 事件 | `d_river` | 江里淤了，要不要出钱挖河？ | F73 |
| 1 | 事件 | `d_wallfund` | 县城一直没有墙，先备砖吗？ | F06 |
| 1 | 事件 | `n_warn` | 还有五格，倭寇就来了 | F06 |
| 1 | 事件 | `raid1553` | 1553 年，倭寇来犯 | F06 |
| 1 | 考题 | `map_town` | 老县城在哪里？ | F11 |
| 1 | 考题 | `dial_jingan` | 静安寺哪一年搬到今天的地方？ | F02 |
| 1 | 考题 | `map_wharf` | 船在哪里靠岸？ | F84 |
| 1 | 考题 | `q_1391` | 1391 年，上海全县登记了多少人？ | F03 |
| 1 | 考题 | `q_zhaojia` | 穿过老县城的肇嘉浜，今天是哪条路？ | F70 |
| 1 | 考题 | `q_wharf` | 松江布是用什么织的？ | F05 |
| 1 | 地标 | `yu_garden` | 豫园 | F10 |
| 2 | 事件 | `n_port` | 上海开埠 | F15 |
| 2 | 事件 | `d_lease` | 城北江边那块地，给谁用？ | F16 |
| 2 | 事件 | `n_conc` | 城北划出两块租界 | F16 |
| 2 | 事件 | `d_refugee` | 县城被占，人都往北逃 | F20 |
| 2 | 事件 | `d_wills` | 苏州河口，桥让谁来架？ | F22 |
| 2 | 事件 | `d_gate` | 城墙要不要再开一道门？ | F23 |
| 2 | 考题 | `q_gates` | 1553 年的城墙，开了几座陆门？ | F07 |
| 2 | 考题 | `dial_customs` | 江海关是哪一年设的？ | F13 |
| 2 | 考题 | `q_huxin` | 豫园外的湖心亭，1784 年是谁出钱重建的？ | F14 |
| 2 | 考题 | `q_merge` | 公共租界是哪两块合起来的？ | F18 |
| 2 | 考题 | `q_1865` | 1865 年，公共租界里住了多少人？ | F21 |
| 2 | 考题 | `dial_conc` | 英租界是哪一年划出来的？ | F16 |
| 2 | 地标 | `bund_godowns` | 早年的洋行商栈 | F27 |
| 2 | 地标 | `racecourse` | 跑马厅 | F24 |
| 3 | 事件 | `d_rail` | 洋商修了条铁路，怎么办？ | F74 |
| 3 | 事件 | `d_water` | 自来水通了，水管先接到哪里？ | F75 |
| 3 | 事件 | `d_mills` | 外商要在江边开纱厂，准不准？ | F85 |
| 3 | 事件 | `d_tram` | 电车要不要开上大街？ | F30 |
| 3 | 事件 | `d_wall` | 城墙，拆还是留？ | F31 |
| 3 | 事件 | `n_power` | 杨树浦电厂开始送电 | F33 |
| 3 | 事件 | `d_yang` | 两个租界中间那条洋泾浜，填不填？ | F76 |
| 3 | 事件 | `d_fang` | 方浜填不填？ | F32 |
| 3 | 事件 | `d_temple` | 城隍庙大殿烧了 | F42 |
| 3 | 事件 | `n_1937` | 1937 年 8 月 13 日 | F44 |
| 3 | 考题 | `map_mouth` | 苏州河在哪里流进黄浦江？ | F22 |
| 3 | 考题 | `dial_hsbc` | 汇丰银行哪一年在上海开业？ | F26 |
| 3 | 考题 | `q_shiku` | 石库门里弄从什么时候开始成片地盖？ | F28 |
| 3 | 考题 | `map_jinli` | 旗昌洋行的金利源码头在哪里？ | F25 |
| 3 | 考题 | `dial_tram` | 上海第一条有轨电车哪一年通车？ | F30 |
| 3 | 考题 | `q_palmer` | 汇丰大楼和海关大楼，是哪家洋行设计的？ | F36 |
| 3 | 考题 | `q_hudec` | 国际饭店是谁设计的？ | F39 |
| 3 | 地标 | `waibaidu_bridge` | 外白渡桥 | F29 |
| 3 | 地标 | `custom_house` | 江海关大楼 | F35 |
| 3 | 地标 | `park_hotel` | 国际饭店 | F38 |
| 4 | 事件 | `n_bomb` | 杨树浦电厂被炸 | F50 |
| 4 | 事件 | `d_race` | 跑马厅空出来了，做什么？ | F46 |
| 4 | 事件 | `d_estate` | 工人新村，盖好一点还是盖多一点？ | F47 |
| 4 | 事件 | `d_zhaojia` | 肇嘉浜，填还是留？ | F48 |
| 4 | 事件 | `d_yu` | 豫园破败了，修不修？ | F49 |
| 4 | 事件 | `d_tunnel` | 要不要在江底挖一条隧道？ | F77 |
| 4 | 事件 | `d_steel` | 新的大钢厂，放在哪里？ | F79 |
| 4 | 事件 | `n_tv` | 电视塔竖起来了 | F51 |
| 4 | 事件 | `d_ship` | 十六铺的老仓库怎么办？ | F53 |
| 4 | 考题 | `q_caoyang` | 新中国成立后，上海第一个工人新村叫什么？ | F47 |
| 4 | 考题 | `dial_park` | 人民公园哪一年开放？ | F46 |
| 4 | 考题 | `map_race` | 当年的跑马厅在哪里？ | F24 |
| 4 | 考题 | `q_1982` | 1982 年普查，上海有多少人？ | F52 |
| 4 | 考题 | `dial_wall` | 老城墙哪一年开始拆？ | F31 |
| 5 | 事件 | `n_pudong` | 浦东开发开放 | F54 |
| 5 | 事件 | `d_metro1` | 地铁 1 号线，先开一段还是等全线？ | F57 |
| 5 | 事件 | `d_365` | 成片的危房要拆，人搬到哪里？ | F80 |
| 5 | 事件 | `d_yanan2` | 江底隧道天天堵，再挖一条？ | F78 |
| 5 | 事件 | `n_line2` | 地铁 2 号线通车 | F82 |
| 5 | 事件 | `d_tvdown` | 旧电视塔还要不要？ | F51 |
| 5 | 考题 | `q_tunnel` | 上海第一条越江隧道是哪一条？ | F77 |
| 5 | 考题 | `q_nanpu` | 南浦大桥的主跨有多长？ | F55 |
| 5 | 考题 | `q_pearl` | 东方明珠有多高？ | F58 |
| 5 | 考题 | `dial_metro` | 上海地铁哪一年开始载客？ | F57 |
| 5 | 考题 | `map_pearl` | 陆家嘴在哪里？ | F54 |
| 5 | 考题 | `q_2000` | 2000 年普查，上海有多少人？ | F72 |
| 5 | 地标 | `nanpu_bridge` | 南浦大桥 | F55 |
| 5 | 地标 | `oriental_pearl` | 东方明珠 | F58 |
| 5 | 地标 | `jin_mao` | 金茂大厦 | F61 |
| 6 | 事件 | `d_xtd` | 这片石库门，拆、改，还是留？ | F83 |
| 6 | 事件 | `d_cross` | 江底又要挖隧道，先通哪一条？ | F86 |
| 6 | 事件 | `d_last` | 最后一批老房子搬空了，怎么办？ | F81 |
| 6 | 事件 | `d_wbd` | 外白渡桥一百岁了，怎么修？ | F29 |
| 6 | 事件 | `d_bund` | 外滩的地面，给车还是给人？ | F63 |
| 6 | 事件 | `n_expo` | 世博会开幕 | F64 |
| 6 | 事件 | `d_shiku` | 石库门的手艺进了非遗名录 | F66 |
| 6 | 事件 | `d_plant` | 停机的老电厂，做什么？ | F65 |
| 6 | 考题 | `dial_pudong` | 浦东开发开放是哪一年宣布的？ | F54 |
| 6 | 考题 | `map_dajing` | 老城墙留下来的那一小段在哪里？ | F12 |
| 6 | 考题 | `q_632` | 上海中心大厦有多高？ | F67 |
| 6 | 考题 | `dial_expo` | 上海世博会是哪一年办的？ | F64 |
| 6 | 考题 | `q_wbd` | 2008 年大修，外白渡桥去了哪里？ | F29 |
| 6 | 考题 | `q_bugaoli` | 步高里是哪一年盖的？ | F71 |
| 6 | 考题 | `q_906` | 2025 年末，上海地铁有多长？ | F68 |
| 6 | 地标 | `swfc` | 环球金融中心 | F62 |
| 6 | 地标 | `shanghai_tower` | 上海中心大厦 | F67 |

## 编的情节，写在哪里

| 哪里 | 编的是什么 | 玩家在哪里看到说明 |
|---|---|---|
| 第 1 关「开河」 | 沟的走法、几个村子、哪天拆坝 | 这一关的结算页 |
| 第 2 关「筑城」 | 三更的经过：把几次来犯合写成一夜 | 这一关的结算页 |
| 第 3 关「引水」 | 哪天的潮、那夜的风、船上的瓷器；几条船里只有「伊敦」是真船 | 这一关的结算页 |
| 第 4 关「十里洋场」 | 哪块地哪年盖了什么、失没失火；店号全是编的 | 这一关的结算页 |
| 第 5 关「叮当车」 | 路口、单轨桥、末班车那一夜 | 这一关的结算页 |
| 第 6 关「老照片」 | 照片和照片背面的字 | 这一关的结算页 |
| 第 7 关「过桥」 | 守铁门、牵绳子、提灯领人的外婆 | 这一关的结算页 |
| 第 8 关「七十二家房客」 | 这幢楼和这几家人 | 这一关的结算页 |
| 第 9 关「南浦大桥」 | 只调十二根索（真桥 180 根）、听音拧索、合龙那一夜的经过 | 这一关的结算页 |
| 第 10 关「盾构」 | 前三段的深浅、头顶的楼、桩和管片 | 这一关的结算页 |
| 第 11 关「搬房子」 | 前五局的街区、六台千斤顶、两次各抬多高、窗台上那杯水 | 这一关的结算页 |
| 第 12 关「上海中心」 | 台风夜有人推阻尼器 | 这一关的结算页 |
| 贯穿全片 | 那盏灯和沈家 | 零点的滚动名单 |

## 不写进游戏的说法

城隍庙建于 1403 年、豫园 1577 年建成、龙华塔建于 977 年、国际饭店「全国最高到 1983 年」、连成一条线的历代人口数。这几样各处说法不一。

## 只是示意的部分

每个片区哪一年是什么用途（`src/content/history.js`）、资金、每格收入、岗位和人口的换算，都是游戏里的估计，不是统计数字。
