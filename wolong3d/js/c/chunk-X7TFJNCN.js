var a=n=>n.trim().split(/\s*\n\s*/).map(i=>{let[o,u,h,s]=i.split(/\s+/);return{id:o,actor:u,weapon:h,stage:s}});var g=[{normal:a(`yellow_turban_rabble huangjin dao changban/yellow
    mountain_bandit huangjin axe changban/mist
    strongman lishi mace changban/yellow
    crossbow_conscript nushou crossbow changban/yellow
    corrupt_clerk moushi sword changban/mist
    shaman_acolyte yaodao staff changban/yellow
    huangjin_yaodao yaodao talisman changban/yellow
    liukou_daoke huangjin dao changban/mist
    huangjin_daofu huangjin axe changban/yellow
    liukou_gongshou nushou bow changban/mist
    yt_swordshield huangjin shield changban/yellow
    taiping_cultist yaodao staff changban/yellow
    refugee_archer nushou bow changban/yellow
    em_plague_chanter yaodao talisman changban/mist
    huangjin_lishi_brute lishi mace changban/yellow
    zei_shou huangjin glaive changban/mist
    dongzhuo_weishi jiashi spear hulao/dusk`),elite:a(`shanzhong_dawang lishi axe changban/mist
    bandit_chief jiangjun glaive changban/mist
    turban_general jiangjun spear changban/yellow
    zhang_mancheng jiangjun glaive changban/yellow
    bocai_elite jiangjun dao changban/yellow
    guanhai lishi glaive changban/yellow
    bianxi jiangjun mace hulao/dusk`)},{normal:a(`feixiong_soldier jiashi spear hulao/nightfire
    dong_crossbow nushou crossbow hulao/dusk
    qiang_shaman yaodao staff hulao/dusk
    guo_si_spearman jiashi spear hulao/dusk
    xiliang_sanzu jiashi dao hulao/dusk
    nuzhen_sheshou nushou crossbow hulao/nightfire
    xiliang_jiashi jiashi shield hulao/dusk
    feixiong_qinbing jiashi halberd hulao/nightfire
    feixiong_guard jiashi shield hulao/nightfire
    dz_qinbing jiashi halberd hulao/nightfire
    em_dunjia_diviner yaodao talisman hulao/storm`),elite:a(`lu_bu_vanguard jiangjun halberd hulao/storm
    xu_huang jiangjun axe hulao/dusk
    gaoshun jiangjun shield hulao/storm
    lijue_elite jiangjun dao hulao/nightfire
    zhangji_elite jiangjun spear hulao/dusk
    jiaxu_elite moushi fan hulao/nightfire
    chengong_elite moushi sword hulao/storm
    dianwei_hushen lishi halberd hulao/dusk`)},{normal:a(`weiguo_ruishi jiashi dao wuchao/dawn
    jinjun_jingrui jiashi halberd wuchao/fire
    moushi_ke moushi fan wuchao/dawn
    hebei_armored jiashi shield wuchao/fire
    wuchao_guard jiashi spear wuchao/fire
    wuhuan_kongxian nushou bow wuchao/dawn
    lianhuan_zhongkai lishi mace wuchao/fire
    wei_wu_zu jiashi shield changban/mist
    xianzhen_jiang jiangjun shield wuchao/fire
    sili_jiaowei jiangjun sword changban/mist`),elite:a(`zhangliao_elite jiangjun glaive changban/mist
    xuchu_elite lishi glaive changban/mist
    guojia_elite moushi fan wuchao/dawn
    yanliang jiangjun glaive wuchao/dawn
    wenchou jiangjun spear wuchao/dawn
    zhanghe_elite jiangjun spear wuchao/fire
    yujin jiangjun dao changban/mist
    xiahouyuan_elite jiangjun bow changban/mist
    zuoci_elite yaodao staff wuchao/dawn`)},{normal:a(`chibi_shuijun jiashi dao chibi/night
    huogong_duwei jiangjun spear chibi/night
    shuijun_nu nushou crossbow chibi/mist
    loulan_qiang jiashi spear chibi/night
    jiangdong_shuibing jiashi shield chibi/mist
    loushuan_shuishou huangjin dao chibi/mist
    dongwu_shuishi nushou bow chibi/night
    wu_shuijun_jiangling jiangjun sword chibi/mist`),elite:a(`dongfeng_qixi jiangjun dao chibi/night
    lvmeng_elite jiangjun dao chibi/mist
    huangzhong_elite jiangjun bow changban/mist
    zhangliao_wuwei jiangjun glaive changban/mist
    caoren_act3 jiangjun shield chibi/night`)},{normal:a(`sanfeng_wei_jinwei jiashi halberd wuzhang/autumn
    sanfeng_shu_han jiashi spear wuzhang/autumn
    sanfeng_wu_sheshou nushou bow chibi/mist
    em_xichuan_crossbow nushou crossbow wuzhang/autumn
    hanzhong_shoujiang jiangjun shield wuzhang/autumn`),elite:a(`sanfeng_wei_hubin jiashi axe wuzhang/omen
    sanfeng_shu_wuhouying jiashi crossbow wuzhang/autumn
    sanfeng_wu_lingjiang jiangjun sword chibi/mist
    zhonghui_elite moushi sword wuzhang/omen
    wenyang jiangjun spear wuzhang/autumn
    wutugu manwang mace wuzhang/omen
    mulu_elite manwang staff wuzhang/omen
    em_shamoke_elite manwang mace changban/mist`)}],e=Object.fromEntries(a(`huaxiong huaxiong warblade hulao/dusk
  zhangbao yaodao staff changban/yellow
  lvbu lvbu halberd hulao/storm
  dongzhuo dongzhuo dao hulao/nightfire
  caocao caocao sword_gilt changban/mist
  yuanshao jiangjun sword_gilt wuchao/fire
  hanshi_qingtui hanling sword wuzhang/omen
  caocao_shuijun caocao sword_gilt chibi/night
  sima_zhaojin sima sword wuzhang/autumn
  liubei_hanzhong liubei sword wuzhang/autumn
  sunquan_jiangdong sunquan sword chibi/mist`).map(n=>[n.id,n]));function l(n){if(e[n?.id])return e[n.id];for(let o of g)for(let u of["normal","elite"]){let h=o[u].find(s=>s.id===n?.id);if(h)return h}let i=`${n?.name||""}`;return/弩|弓|箭|射/.test(i)?{actor:"nushou",weapon:"crossbow"}:/道|巫|符|方士|祭/.test(i)?{actor:"yaodao",weapon:"staff"}:/黄巾|贼|寇|流民/.test(i)?{actor:"huangjin",weapon:"dao"}:/力士|护法|蛮/.test(i)?{actor:"lishi",weapon:"mace"}:/将|帅|尉/.test(i)?{actor:"jiangjun",weapon:"spear"}:{actor:"jiashi",weapon:/盾|卫/.test(i)?"shield":"spear"}}export{g as a,e as b,l as c};
