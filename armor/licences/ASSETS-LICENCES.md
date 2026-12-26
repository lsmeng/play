# 坦克、火炮和车辆模型的来源 / Where the vehicle models come from

`assets/tanks/` 里 40 个外形模型和 15 个车内模型都是自己做的,没有买来的、下载的模型,也没有用自动生成模型的工具。

- **怎么做的。** 每辆车由一份 Blender 脚本从零件搭起来。尺寸来自公开的数据、比例图和照片。照片只用来量尺寸,没有放进模型或贴图。
- **颜色和旧化。** 底色和明暗由模型自己的材质烘出来。划痕和锈迹共用一张 `grunge.webp`,由四张 ambientCG 的 CC0 贴图处理而成,编号见 `SOURCES.md`。
- **进游戏前改了什么。** 从 Blender 工程导出时拆成可以单独转动和打坏的部件,做成四档细节,再存成自己的压缩格式。车内的乘员在这一步重做成光滑的人偶。脚本是 `tools/blend/export_ext.py`、`export_int.py` 和 `pack_ext.py`。
- **权利。** 归本作作者。`tools/model/` 的六份脚本在本工程里,其余在作者的其他工程里,都不随游戏发布。
- **核对。** 2026-12-22 对照 `assets/tanks/` 的文件逐个查过,每个都找得到建模脚本。

All 40 exterior models and 15 interiors in `assets/tanks/` were made for this project and its sister projects. None were bought, downloaded or produced by a model generator.

- **How they were made.** A Blender script assembles each vehicle from parts, using published dimensions, scale drawings and photographs. The photographs were used for measuring only and are not in the models or textures.
- **Colour and wear.** Base colour and shading are baked from the models' own materials. Scratches and rust share one texture, `grunge.webp`, made from four ambientCG CC0 textures listed in `SOURCES.md`.
- **Changes for the game.** On export each vehicle is split into parts that can turn or break, reduced to four levels of detail and saved in our own compressed format. The crew figures inside are rebuilt as smooth mannequins at the same step.
- **Rights.** Held by the author of this game. Six of the scripts (`tools/model/`) belong to this project and the rest to the author's other projects. None are shipped.
- **Check.** On 2026-12-22 every file in `assets/tanks/` was matched to its modelling script.

## 外形 / Exteriors
| 文件 / File | 车或炮 / Vehicle or gun | 建模脚本 / Modelling script |
|---|---|---|
| b1bis | B1 bis / Char B1 bis | film/inside_charb1/modeling/scripts/ext/build_b1bis.py |
| bt7 | БТ-7 / BT-7 | tactical-blender/assets/tanks/build_bt7.py |
| cromwell4 | 克伦威尔 IV / Cromwell IV | tactical-blender/assets/tanks/build_cromwell.py |
| firefly_vc | 萤火虫 VC / Sherman VC Firefly | tactical-blender/assets/tanks/build_sherman.py |
| flak88 | 88 毫米 Flak 36 / 8.8 cm Flak 36 | tactical-blender/assets/tanks/build_flak88.py |
| grant | 格兰特 I / Grant I (M3 medium) | tactical-blender/assets/tanks/build_grant.py |
| is2_1944 | ИС-2(1944 年型) / IS-2 (Model 1944) | film/inside_is2/modeling/scripts/ext/build_is2.py |
| isu152 | ИСУ-152 / ISU-152 | tactical-blender/assets/tanks/build_isu152.py |
| jeep_mb | 威利斯 MB 吉普 / Willys MB jeep | tactical-blender/assets/tanks/build_jeep_mb.py |
| jgp_g1 | 猎豹 / Jagdpanther | film/inside_jagdpanther/modeling/scripts/ext/build_jagdpanther.py |
| kv1_41 | КВ-1(1941 年型) / KV-1 (Model 1941) | tactical-blender/assets/tanks/build_kv1_41.py |
| m14_41 | M14/41 / Carro Armato M14/41 | tactical-blender/assets/tanks/build_m14_41.py |
| m18 | M18 地狱猫 / M18 Hellcat | tactical-blender/assets/tanks/build_m18.py |
| m5_ht | M5 半履带车 / M5 half-track | tactical-blender/assets/tanks/build_halftrack.py |
| mgnest | 机枪组 / Machine-gun team | tools/model/build_mgnest.py |
| mgus | 机枪组 / Machine-gun team | tools/model/build_mgus.py |
| opel | 欧宝闪电卡车 / Opel Blitz truck | tools/model/build_opel.py |
| pak36 | 37 毫米 Pak 36 / 3.7 cm Pak 36 | tactical-blender/assets/tanks/build_pak36.py |
| pak38 | 50 毫米 Pak 38 / 5 cm Pak 38 | tactical-blender/assets/tanks/build_pak38.py |
| pak40 | 75 毫米 Pak 40 / 7.5 cm Pak 40 | tools/model/build_pak40.py |
| panther | 黑豹 / Panther | tactical-blender/assets/tanks/build_panther.py |
| pdr6 | 57 毫米 M1 反坦克炮 / 57 mm M1 anti-tank gun | tactical-blender/assets/tanks/build_6pdr.py |
| pershing | M26 潘兴 / M26 Pershing | tactical-blender/assets/tanks/build_pershing.py |
| pz3l | 三号 L 型 / Panzer III Ausf. L;游戏里也当三号 F 型用 / also used as Panzer III Ausf. F | tactical-blender/assets/tanks/build_pz3l.py |
| pz4f2 | 四号 F2 型 / Panzer IV Ausf. F2;游戏里当四号 E 型用 / used as Panzer IV Ausf. E | tactical-blender/assets/tanks/build_pz4f2.py |
| pz4h | 四号 H 型 / Panzer IV Ausf. H | tactical-blender/assets/tanks/build_pz4h.py |
| sdkfz251 | Sd.Kfz. 251 半履带车 / Sd.Kfz. 251 half-track | tools/model/build_sdkfz251.py |
| sdkfz7 | Sd.Kfz. 7 牵引车 / Sd.Kfz. 7 half-track | tactical-blender/assets/tanks/build_sdkfz7.py |
| semovente7518 | 75/18 自行火炮 / Semovente da 75/18 | tactical-blender/assets/tanks/build_m14_41.py |
| sherman_m4 | 谢尔曼 M4 / Sherman M4 | tactical-blender/assets/tanks/build_sherman_m4.py |
| stuart | 斯图亚特 I / Stuart I (M3) | tactical-blender/assets/tanks/build_stuart.py |
| stug3g_fi | 三号突击炮 G 型 / StuG III Ausf. G | tactical-blender/assets/tanks/build_stug3g.py |
| t34_41 | T-34(1941 年型) / T-34 (Model 1941) | tactical-blender/assets/tanks/build_t34_41.py |
| t34_43 | T-34(1943 年型) / T-34 (Model 1943) | tactical-blender/assets/tanks/build_t34_43.py |
| t34_85 | T-34-85 / T-34-85 | tactical-blender/assets/tanks/build_t34.py |
| tiger1 | 虎式(后期型) / Tiger I (late) | tactical-blender/assets/tanks/build_tiger.py |
| tiger1_early | 虎 I 早期型 / Tiger I (early) | tactical-blender/assets/tanks/build_tiger1_early.py |
| tiger2 | 虎王 / Tiger II | tactical-blender/assets/tanks/build_tiger2.py |
| zis3 | 76 毫米 ЗиС-3 / 76 mm ZiS-3 | tactical-blender/assets/tanks/build_e3props.py |
| zis5 | ЗиС-5 卡车 / ZiS-5 truck | tools/model/build_zis5.py |

## 车内 / Interiors
| 文件 / File | 工程 / Project |
|---|---|
| b1bis_in | film/inside_charb1/ |
| grant_in | film/inside_grant/ |
| is2_1944_in | film/inside_is2/ |
| jgp_g1_in | film/inside_jagdpanther/ |
| m13_40_in | film/inside_m13_40/ |
| m18_in | film/inside_m18/ |
| m3l_in | film/inside_m3stuart/ |
| panther_in | film/inside_panther/ |
| pershing_in | film/inside_pershing/ |
| pz3j_in | film/inside_panzer3/ |
| pz4h_in | film/inside_panzer4/ |
| stug3g_fi_in | film/inside_stug/ |
| t34_43_in | film/inside_series/ |
| tiger1_early_in | film/inside_series/ |
| tiger2_in | film/inside_series/ |
