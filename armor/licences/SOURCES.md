# 素材来源和许可 / Sources and licences

游戏里用到的外来贴图、采样、字体和代码都列在这份文件里,没列的是自己做的。2026-12-22 逐条打开过下面的网址:页面都在,许可和表里写的一致。坦克模型另见 `ASSETS-LICENCES.md`。

Every outside texture, sample, font and library in the game is listed here; anything not listed was made for this project. On 2026-12-22 each link below was opened and its licence matched the table. The tank models are covered in `ASSETS-LICENCES.md`.

- Textures and skies: Poly Haven and ambientCG, all CC0.
- Instrument samples: VSCO 2 Community Edition, CC0.
- Skeleton and some infantry animations: Quaternius Universal Animation Library, CC0.
- Fonts: Glow Sans, Zhuque Fangsong and Routed Gothic, all SIL OFL 1.1. Full text in `assets/ui/fonts/OFL.txt`.
- Code: three.js r188, MIT. Full text in `vendor/LICENSE-three.txt`.

## 天空、地面、植被(ENV)
| 文件 | 网址 | 许可 |
|---|---|---|
| assets/env/sky/evening.{bin,webp}, _s.webp | https://polyhaven.com/a/table_mountain_1_puresky | CC0 |
| assets/env/sky/overcast.{bin,webp}, _s.webp | https://polyhaven.com/a/kloofendal_overcast_puresky | CC0 |
| assets/env/sky/storm.{bin,webp}, _s.webp | https://polyhaven.com/a/overcast_soil_puresky | CC0 |
| assets/env/sky/snow.{bin,webp}, _s.webp | https://polyhaven.com/a/snow_field_puresky | CC0 |
| assets/env/sky/desert.{bin,webp}, _s.webp | https://polyhaven.com/a/rustig_koppie_puresky | CC0 |
| assets/env/sky/clear.{bin,webp}, _s.webp | https://polyhaven.com/a/syferfontein_18d_clear_puresky | CC0 |
| assets/env/sky/dusk.{bin,webp}, _s.webp | https://polyhaven.com/a/belfast_sunset_puresky | CC0 |
| assets/env/sky/night.{bin,webp}, _s.webp | https://polyhaven.com/a/qwantani_moonrise_puresky | CC0 |
| assets/env/sky/mist.{bin,webp}, _s.webp | https://polyhaven.com/a/kloofendal_28d_misty_puresky | CC0 |
| assets/env/sky/summer.{bin,webp}, _s.webp | https://polyhaven.com/a/sunflowers_puresky | CC0 |
| assets/env/ground/grass_{c,n}.webp | https://polyhaven.com/a/leafy_grass | CC0 |
| assets/env/ground/field_{c,n}.webp | https://polyhaven.com/a/dry_mud_field_001 | CC0 |
| assets/env/ground/dirt_{c,n}.webp | https://polyhaven.com/a/dirt_floor | CC0 |
| assets/env/ground/mud_{c,n}.webp | https://polyhaven.com/a/brown_mud_03 | CC0 |
| assets/env/ground/sand_{c,n}.webp | https://polyhaven.com/a/sand_03 | CC0 |
| assets/env/ground/snow_{c,n}.webp | https://polyhaven.com/a/snow_02 | CC0 |
| assets/env/ground/forest_{c,n}.webp | https://polyhaven.com/a/forrest_ground_01 | CC0 |
| assets/env/ground/gravel_{c,n}.webp | https://polyhaven.com/a/rocky_trail | CC0 |
| assets/env/ground/straw_{c,n}.webp | https://polyhaven.com/a/withered_grass | CC0 |
| assets/env/ground/burnt_{c,n}.webp | https://polyhaven.com/a/burned_ground_01 | CC0 |
| assets/env/ground/cobble_{c,n}.webp | https://polyhaven.com/a/cobblestone_floor_08 | CC0 |
| assets/env/ground/rubble_{c,n}.webp | https://polyhaven.com/a/concrete_debris | CC0 |
| assets/env/ground/desert_{c,n}.webp | https://polyhaven.com/a/dry_ground_rocks | CC0 |
| assets/env/ground/hardpan_{c,n}.webp | https://polyhaven.com/a/gravel_ground_01 | CC0 |
| assets/env/ground/bark_oak_{c,n}.webp | https://polyhaven.com/a/bark_willow_02 | CC0 |
| assets/env/ground/bark_pine_{c,n}.webp | https://polyhaven.com/a/pine_bark | CC0 |

打包脚本:tools/env/pack_sky.py、pack_tex.py。树叶图集 assets/env/plants/leaves.webp 用 ambientCG LeafSet004/013/014/016/019(CC0),松针自画;plants.webp、plants_hi.webp、canopy.webp 全部自画(脚本 tools/env/make_plants.py、make_leaves.py)。

## 坦克(主线)
- 外形和车内模型:自家程序化建模(ww2-cinematic/engines/tactical-blender/assets/tanks/),导出脚本 tools/blend/export_ext.py、pack_ext.py。底图是用这些模型自己烘的。
- assets/tanks/grunge.webp:由 ambientCG 的 PaintedMetal004、Rust009、Ground049A、Ground068(均 CC0 1.0)处理而成,脚本 tools/blend/detail.py。
- 铸钢/轧钢法线、迷彩噪声:程序现算。

## UI(界面、声音)
| 文件 | 来源 | 许可 |
|---|---|---|
| assets/ui/fonts/ui-m.woff2 ui-b.woff2 | 未来荧黑 Glow Sans https://github.com/welai/glow-sans | OFL 1.1 |
| assets/ui/fonts/draft.woff2 | 朱雀仿宋 https://github.com/TrionesType/zhuque | OFL 1.1 |
| assets/ui/fonts/rout.woff2 rout-n.woff2 | Routed Gothic https://webonastick.com/fonts/routed-gothic/ | OFL 1.1 |
| assets/audio/mu_*.bin 的乐器采样,sfx.bin 里少量打击采样 | VSCO 2 Community Edition https://github.com/sgossner/VSCO-2-CE | CC0 |

字体只留用到的字并改了内部名字,许可全文和版权行在 assets/ui/fonts/OFL.txt,发布时要一起带上。曲子是原创,其余音效全部自己合成(tools/ui/audio/)。assets/ui/veh/ 的车辆线图由本作坦克模型渲染后描线(tools/ui/lineart.py、lineart_trace.py);assets/ui/map/ 由地图数据画出(tools/ui/mapbake.mjs)。assets/ui/key/ 的五张任务图(m01、m05、m06、m08、m12)是本作自己的游戏画面(dev/spec/key.py、key2.py)。没有用现成的图标和图片。

## FX(烟火、贴花、房屋物件、步兵)
| 文件 | 网址 | 许可 |
|---|---|---|
| assets/props/plank_{c,n}.webp | https://polyhaven.com/a/brown_planks_03 | CC0 |
| assets/props/plankb_{c,n}.webp | https://polyhaven.com/a/weathered_brown_planks | CC0 |
| assets/props/plankd_{c,n}.webp | https://polyhaven.com/a/weathered_planks | CC0 |
| assets/props/log_{c,n}.webp | https://ambientcg.com/view?id=Wood066 | CC0 |
| assets/props/logwall_{c,n}.webp | https://polyhaven.com/a/weathered_plank_siding | CC0 |
| assets/props/{thatch,hay}_{c,n}.webp | https://ambientcg.com/view?id=ThatchedRoof001A | CC0 |
| assets/props/shingle_{c,n}.webp | https://polyhaven.com/a/roof_slates_02 | CC0 |
| assets/props/tin_{c,n}.webp | https://polyhaven.com/a/corrugated_iron_02 | CC0 |
| assets/props/tinrust_{c,n}.webp | https://polyhaven.com/a/rusty_corrugated_iron | CC0 |
| assets/props/brick_{c,n}.webp | https://polyhaven.com/a/medieval_red_brick | CC0 |
| assets/props/white_{c,n}.webp | https://polyhaven.com/a/white_rough_plaster | CC0 |
| assets/props/clay_{c,n}.webp | https://polyhaven.com/a/clay_plaster | CC0 |
| assets/props/plaster_{c,n}.webp | https://polyhaven.com/a/damaged_plaster | CC0 |
| assets/props/ballast_{c,n}.webp | https://ambientcg.com/view?id=Gravel023 | CC0 |
| assets/props/steel_{c,n}.webp | https://polyhaven.com/a/rusty_metal_02 | CC0 |
| assets/props/char_{c,n}.webp | https://ambientcg.com/view?id=PaintedWood005 | CC0 |
| assets/props/bark_{c,n}.webp | https://polyhaven.com/a/pine_bark | CC0 |
| assets/props/rubble_{c,n}.webp | https://polyhaven.com/a/rubble | CC0 |
| assets/props/stone_{c,n}.webp | https://polyhaven.com/a/rustic_stone_wall_02 | CC0 |
| assets/props/paint_{c,n}.webp | https://polyhaven.com/a/distressed_painted_planks | CC0 |
| assets/props/tile_{c,n}.webp | https://polyhaven.com/a/clay_roof_tiles_02 | CC0 |
| assets/props/concrete_{c,n}.webp | https://polyhaven.com/a/concrete_wall_008 | CC0 |
| assets/props/inf.bin 的骨架和一部分动作 | Quaternius Universal Animation Library https://quaternius.com/packs/universalanimationlibrary.html | CC0 |

贴图都经过调色和转向(tools/fx/tex.py)。burlap、cloth、earth、end 四层是自己算的。步兵的身体、钢盔、枪和持枪动作自己建(tools/fx/soldier.mjs)。assets/fx/ 全部自己做:烟、尘、火、土柱的序列是自己写的流体计算(tools/fx/fluid2.py 和 game_refs_1221/kit/tools/bake),decal、hit_*、ice 贴花见 tools/fx/decals.py、ice.py。房屋和物件的形状全由代码生成。

下载了但没用进游戏的:Bark012、gravel_stones、large_red_bricks、reed_roof_03、thatch_roof_angled、wood_planks_grey、worn_plaster_wall(同样来自 Poly Haven / ambientCG,CC0,在 assets_src/fx/)。

## 代码(vendor)
| 文件 | 来源 | 许可 |
|---|---|---|
| vendor/three.module.js、three.core.js(打包后并进 js/app.js 和 js/worker.js) | three.js r188 https://github.com/mrdoob/three.js | MIT,全文在 vendor/LICENSE-three.txt |

打包工具 esbuild 只在开发时用,不随游戏发布。启动脚本和小服务器(tools/serve/)是自己写的。
