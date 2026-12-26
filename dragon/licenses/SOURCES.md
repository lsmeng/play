# 素材来源和许可

游戏里的模型、贴图、音乐、文字、关卡都是本项目自己做的,音效一部分用了公有领域的真实录音。下面单列用到别人东西的地方。全部可以商用。

## 程序库
| 名字 | 用途 | 许可 |
|---|---|---|
| Three.js | 三维渲染 | MIT(`vendor/LICENSE-three.txt`,打包后在 `licenses/three.txt`) |

## 字体
| 名字 | 用途 | 许可 |
|---|---|---|
| 朱雀仿宋 Zhuque Fangsong | 中文 | SIL OFL 1.1 |
| League Gothic | 数字、英文标题 | SIL OFL 1.1 |

两个字体都只取了用到的字,转成 woff2 放在 `assets/ui/`。

## Poly Haven(CC0,不要求署名)
素材页地址都是 `https://polyhaven.com/a/<名字>`。
- **地面和岩壁贴图**(`tools/bake/terrain_tex.py`):cliff_side、marble_cliff_03、marble_cliff_05、rock_face_03、gray_rocks、ganges_river_pebbles、leafy_grass、rocky_terrain_02、withered_grass、forrest_ground_01、farm_soil、snow_02、aerial_beach_01、mossy_rock、aerial_grass_rock、brown_mud_02
- **岩石模型,减面后用**(`tools/bake/terrain_rocks.py`):namaqualand_cliff_01、namaqualand_cliff_02、mountainside、rock_face_01、rock_face_02、boulder_01、namaqualand_boulder_02 / 03 / 04 / 05
- **树,烘成贴片用**(`tools/bake/terrain_trees.py`):fir_tree_01、pine_tree_01、tree_small_02、jacaranda_tree、island_tree_01、searsia_lucida
- **城里砖、木、瓦、布的底子**(`tools/bake/city_tex.py`,上面的花纹、磨损、瓦垄是自己画的):brown_planks_09、castle_wall_slates、hessian_230、red_brick_03、rocky_trail、rough_wood、rust_coarse_01、sandstone_blocks_05、stone_tiles_02、weathered_planks、white_plaster_02、wood_planks_grey、worn_rock_natural_01

## 自己做的
- **龙、骑手、敌龙、小龙、海蛇**:形体、骨骼、动作、鳞片和翼膜贴图都由 `tools/bake/xi3/`(12-23 起)和 `tools/bake/dragon/` 的脚本生成,没有用现成模型。
- **地形**:高度图由 `tools/bake/terrain.py` 生成;城、桥、塔、船在 `src/city`、`src/world` 里用代码建。
- **水、云、天空、火、烟、雨雪**:着色器现算,没有外部贴图。
- **音乐**:全部由 `tools/audio/` 的脚本合成,没有采样。
- **音效**:103 个以真实录音为主体(见下面「音效用到的录音」),由 `tools/audio/sfx3.py` 剪切、变速、叠加,低频冲击和变调用合成补;其余 40 个(界面声、鼓、铃、螺号、小龙叫声、烽火、雾和灯的声音等)全部由脚本合成。
- **界面**:漆面、纹样、图标开机时现画;标题两个字的轮廓取自朱雀仿宋。

## 音效用到的录音(157 段,CC0 或公有领域)
都不要求署名,这里照记作者。2026-12-23 到 24 日下载,下载当天在每个原页面核过许可。许可没写在 CC0 / 公有领域之内的一律没用。原文件不在包里,只在制作用的机器上;包里的是剪好、混好的成品(`assets/audio/s_*.mp3`)。

### USC 电影音效库(archive.org,CC0)
| 录音 | 作者 | 许可 | 用在哪些音 |
|---|---|---|---|
| [G12-01-Alligator Growl](https://archive.org/details/GOLD_TAPE_12_Animals) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | die_e、die_p、echo_roar、f_breath、fire_on、hurt_e、hurt_p、lock、roar_a、roar_ace、roar_b、roar_e、roar_p、roar_y、roarhit、serpent_breach、serpent_roar、wyrm_strike |
| [G12-47-Lions Roaring](https://archive.org/details/GOLD_TAPE_12_Animals) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | roar_e |
| [G16-07-Crickets Near and Far](https://archive.org/details/GOLD_TAPE_16_17_18_Ambience) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_night |
| [G16-12-Marketplace Ambience](https://archive.org/details/GOLD_TAPE_16_17_18_Ambience) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_city |
| [G17-09-Chinese Street Many Voices](https://archive.org/details/GOLD_TAPE_16_17_18_Ambience) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_city |
| [G18-12-Horses on Cobblestones](https://archive.org/details/GOLD_TAPE_16_17_18_Ambience) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_city |
| [G24-02-Body Fall on Dirt](https://archive.org/details/GOLD_TAPE_24_Body_Falls) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bodyfall、claw_hit、hit_scale、kick、lock、release |
| [G24-05-Object falling with Cloth Rustling](https://archive.org/details/GOLD_TAPE_24_Body_Falls) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | dodge |
| [G26-04-Bricks Fall](https://archive.org/details/GOLD_TAPE_26_Crashes) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | crash_rock、stalactite |
| [G26-13-Buildings Falling](https://archive.org/details/GOLD_TAPE_26_Crashes) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | hull |
| [G26-24-Tree Crashes](https://archive.org/details/GOLD_TAPE_26_Crashes) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | hull |
| [G27-04-Wood Pulley Creak](https://archive.org/details/GOLD_TAPE_27_Creaks) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | creak、windup_h |
| [G27-11-Ship Creaks](https://archive.org/details/GOLD_TAPE_27_Creaks) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | gate_chain、windup_h、windup_l |
| [G30-73-Ethnic Shouts on Soundstage](https://archive.org/details/GOLD_TAPE_28_29_30_Crowds) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | city_one |
| [G39-19-Parachute Swish Snap](https://archive.org/details/GOLD_TAPE_39_Miscellaneous) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | beat、claw_hit、release、roarhit |
| [G43-02-Thunderous Rockslide](https://archive.org/details/GOLD_TAPE_43_Seismic_Effects) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | avalanche、snow_slam |
| [G43-04-AvalancheRockslide](https://archive.org/details/GOLD_TAPE_43_Seismic_Effects) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | avalanche |
| [G43-08-Large Rock Rolls Down Hill](https://archive.org/details/GOLD_TAPE_43_Seismic_Effects) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | avalanche |
| [G43-09-Low Muffled Rumble](https://archive.org/details/GOLD_TAPE_43_Seismic_Effects) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | avalanche |
| [G46-09-Steady Rain and Thunder](https://archive.org/details/GOLD_TAPE_46_Thunderstorm_Rain) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | thunder3 |
| [G46-11-Rolling Thunder](https://archive.org/details/GOLD_TAPE_46_Thunderstorm_Rain) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | thunder2 |
| [G53-04-Wave Hits](https://archive.org/details/GOLD_TAPE_53_54_Water) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | splash_big |
| [G53-05-Heavy Wave Hits](https://archive.org/details/GOLD_TAPE_53_54_Water) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | serpent_breach |
| [G53-20-River Running](https://archive.org/details/GOLD_TAPE_53_54_Water) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | serpent_breach、splash、splash_big |
| [G53-23-Big River Rapids](https://archive.org/details/GOLD_TAPE_53_54_Water) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_river |
| [G54-29-Light Splashing on Bow](https://archive.org/details/GOLD_TAPE_53_54_Water) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | w_water |
| [G55-09-Weather-Wind](https://archive.org/details/GOLD_TAPE_55_56_Weather-Wind) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_night、amb_snow |
| [G56-16-White Noise Wind](https://archive.org/details/GOLD_TAPE_55_56_Weather-Wind) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_snow |
| [G56-25-Low Wind](https://archive.org/details/GOLD_TAPE_55_56_Weather-Wind) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | w_cloud |
| [R19-12-Fantasy Animal Roars](https://archive.org/details/Red_Library_Animals_Misc) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | roar_b、roar_e、roar_p |
| [R19-13-Bear Roaring](https://archive.org/details/Red_Library_Animals_Misc) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | die_e、die_p、hurt_e |
| [R17-18-Sliding Objects on Wood Surface](https://archive.org/details/Red_Library_Creaks) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | scrape |
| [R17-38-Wood Clattering](https://archive.org/details/Red_Library_Creaks) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | clatter |
| [R27-16-Wood Splinters and Creaks](https://archive.org/details/Red_Library_Creaks) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | crash_wood、hull |
| [R28-29-Large Crowd Quiet, Then Big Reaction](https://archive.org/details/Red_Library_Crowds_Outdoor) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | city_one |
| [R28-30-Attack on Foreign Village](https://archive.org/details/Red_Library_Crowds_Outdoor) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | city_one |
| [R09-48-Huge Explosion with Wood and Sand Debris](https://archive.org/details/Red_Library_Explosions) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | boom_far |
| [R30-07-Big Explosions Some Debris](https://archive.org/details/Red_Library_Explosions) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | boom、boom_far、boom_mid |
| [R27-25-Large Fire Burning](https://archive.org/details/Red_Library_Fire) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | flame_low |
| [R27-33-Torch Pulled Back and Forth](https://archive.org/details/Red_Library_Fire) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | ball_by、flame_out、lamp_blow、roof_by |
| [R30-09-Fires Burns Wood and Metal Crackling](https://archive.org/details/Red_Library_Fire) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | f_breath、f_burn |
| [R22-44-Tree Falls and Hits Ground](https://archive.org/details/Red_Library_Nature_Rain) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | hull、snow_slam |
| [R27-29-Good Heavy Rumble](https://archive.org/details/Red_Library_Nature_Rain) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | avalanche、f_breath |
| [R30-24-Rain on Roof and Concrete](https://archive.org/details/Red_Library_Nature_Rain) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_rain |
| [R30-25a-Steady Heavy Rain](https://archive.org/details/Red_Library_Nature_Rain) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_rain |
| [R22-14-Classic Whistling Wind](https://archive.org/details/Red_Library_Nature_Wind) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_snow、w_spin |
| [R23-21-Thunderous Waves](https://archive.org/details/Red_Library_Water_1) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | hull、serpent_breach |
| [R23-45-Jumping Into Water](https://archive.org/details/Red_Library_Water_2) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | serpent_breach、splash、splash_big |
| [R25-03-Four Big Ocean Waves](https://archive.org/details/Red_Library_Water_2) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | serpent_breach、splash_big |
| [R27-12-Heavy Splashing in Water](https://archive.org/details/Red_Library_Water_2) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | serpent_breach、shipsink、splash、splash_big、wave_wall |
| [R01-04-Catapult Launch](https://archive.org/details/Red_Library_Weapons_Misc) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bow |
| [ANMLHors_Classic horse whinny_CS_USC](https://archive.org/details/SSE_Library_ANIMALS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | city_one |
| [ANMLHors_Int horse whinny; some distortion_CS_USC](https://archive.org/details/SSE_Library_ANIMALS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | city_one |
| [ANMLWcat_Lion growl & snarl_CS_USC](https://archive.org/details/SSE_Library_ANIMALS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | grabwarn |
| [ANMLWcat_Lion roars & snarls 1_CS_USC](https://archive.org/details/SSE_Library_ANIMALS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | die_e、hurt_e、hurt_p、roarhit |
| [ANMLWcat_Lion snarls & roars 2_CS_USC](https://archive.org/details/SSE_Library_ANIMALS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | die_e、hurt_e、hurt_p、lock、roar_a、roar_b、roar_p、roarhit、wyrm_strike |
| [ANMLWcat_Lion snarls & roars 3_CS_USC](https://archive.org/details/SSE_Library_ANIMALS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | hurt_p、roar_e、roar_y |
| [ANMLWcat_Short lion roars_CS_USC](https://archive.org/details/SSE_Library_ANIMALS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | ball、fire_on |
| [ANMLWcat_Two lions roaring; medium distance_CS_USC](https://archive.org/details/SSE_Library_ANIMALS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | die_p、echo_roar、roar_a、roar_ace、roar_b、roar_p、roar_y、serpent_roar |
| [BIRDMisc-WINGS_Goose wing flaps indoors; or indoor fight_CS_USC](https://archive.org/details/SSE_Library_BIRDS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | beat |
| [BOATMisc-CREAKS_Boat creaking; moving against dock_CS_USC](https://archive.org/details/SSE_Library_BOATS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | creak、nail_pull |
| [BOATMisc-CREAKS_Creak and roll of old sailing boat; closer;_CS_USC](https://archive.org/details/SSE_Library_BOATS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | beat |
| [CREAAvian_Creature scream (parrot_)_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | die_p、echo_roar、hurt_p、roar_ace、roar_p、roar_y、wyrm_strike |
| [CREAAvian_Giant fantasy bird wings flapping_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | beat、flyby、release |
| [CREADino_Large alligator growls; dinosaur or monster_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | roar_e |
| [CREADino_Large alligator hiss; twice_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | die_e、die_p、echo_roar、empty、fire_on、hurt_e、hurt_p、inhale、lamp_blow、lock、roar_a、roar_ace、roar_b、roar_e、roar_p、roar_y、roarhit、serpent_roar、swallow、wyrm_strike |
| [CREADino_Mastodon growls; dinosaur_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | roar_a、roar_b、roar_e、swallow、wyrm_strike |
| [CREADino_Prehistoric alligator growl in distance;_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | wyrm_listen |
| [CREADrgn_Dragon screams (slowed horses_)_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | serpent_roar |
| [CREAMisc-TREE_Giant tree groans_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | colossus_moan、hull、shipsink |
| [CREAMnstr_Deep throated growls of a big cat slowed_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | grabwarn、inhale、serpent_breach、wyrm_listen |
| [CREAMnstr_Elephant grunt and squeal slowed down to_CS_USC](https://archive.org/details/SSE_Library_CREATURES) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | colossus_moan、roar_b、serpent_breach、serpent_roar |
| [DESTRClpse_Wooden building collapses quickly_CS_USC](https://archive.org/details/SSE_Library_DESTRUCTION) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | crash_wood |
| [DESTRCrsh_Crash inside building; debris and water spraying_CS_USC](https://archive.org/details/SSE_Library_DESTRUCTION) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | shipsink |
| [DESTRCrsh_Crash inside building_CS_USC](https://archive.org/details/SSE_Library_DESTRUCTION) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | crash_wood |
| [DESTRCrsh_Wood and glass crash_CS_USC](https://archive.org/details/SSE_Library_DESTRUCTION) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | crash_wood |
| [ELECArc_Electrical arcing and sparking_CS_USC](https://archive.org/details/SSE_Library_ELECTRICITY) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bolt、bolt_chain、charge1、charge2、charge3、struck |
| [ELECArc_Electrical arcs; arcing; metallic squeals_CS_USC](https://archive.org/details/SSE_Library_ELECTRICITY) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | charge1、charge2、charge3 |
| [ELECSprk_Huge hissing electric sparks nearby_CS_USC](https://archive.org/details/SSE_Library_ELECTRICITY) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bolt、bolt_chain、struck、thunder1 |
| [EXPLReal_Depth charge with water sounds_CS_USC](https://archive.org/details/SSE_Library_EXPLOSIONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | serpent_breach、splash_big |
| [EXPLReal_Dynamite explosion_CS_USC](https://archive.org/details/SSE_Library_EXPLOSIONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | boom、boom_mid |
| [EXPLReal_Explosion; good_CS_USC](https://archive.org/details/SSE_Library_EXPLOSIONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | boom |
| [EXPLReal_Large explosion with debris_CS_USC](https://archive.org/details/SSE_Library_EXPLOSIONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | boom |
| [EXPLReal_Napalm bomb explosion_CS_USC](https://archive.org/details/SSE_Library_EXPLOSIONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | ball、boom |
| [EXPLReal_Nitrate vault explode with roaring fire_CS_USC](https://archive.org/details/SSE_Library_EXPLOSIONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | f_breath |
| [EXPLReal_Several large buildings exploding_CS_USC](https://archive.org/details/SSE_Library_EXPLOSIONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | boom、boom_mid、iron_gate、stomp |
| [EXPLReal_Violent explosion and debris; 2 takes_CHS_USC](https://archive.org/details/SSE_Library_EXPLOSIONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | boom |
| [FIREBrst_Flame thrower_CS_USC](https://archive.org/details/SSE_Library_FIRE) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | f_breath、fire_off、fire_on |
| [FIREBurn_Fire burning with rumble; without crackle_CS_USC](https://archive.org/details/SSE_Library_FIRE) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | f_breath、fire_on |
| [FIREGas_Igniting gas jets; trike and gas flame_CS_USC](https://archive.org/details/SSE_Library_FIRE) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | ball、fire_off、fire_on、flame_catch、ignite、swallow |
| [FIREWhsh_Flare whoosh_CS_USC](https://archive.org/details/SSE_Library_FIRE) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | ball、flame_catch |
| [ICECrsh_Cement slab falling onto ice; ice crash;_CS_USC](https://archive.org/details/SSE_Library_ICE) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | snow_slam、stalactite |
| [ICECrsh_Dropping large piece of ice onto cement;_CS_USC](https://archive.org/details/SSE_Library_ICE) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | snow_slam |
| [METLCrsh_Heavy metal objets crashing on stone floor;_CS_USC](https://archive.org/details/SSE_Library_METAL) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | cage_open、clatter、iron_gate、nail_pull |
| [METLFric_Sliding metal scrapes_CS_USC](https://archive.org/details/SSE_Library_METAL) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | claw_hit、lock |
| [METLImpt_Blacksmith hitting anvil with hammer; two_CS_USC](https://archive.org/details/SSE_Library_METAL) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_city、city_one |
| [METLMvmt-GIRDERS_Steel girders wrench and tear; creaking metal_CS_USC](https://archive.org/details/SSE_Library_METAL) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | cage_open、clatter、gate_chain、nail_pull |
| [NATDAval_Boulders crashing down mountain [two speeds]_CS_USC](https://archive.org/details/SSE_Library_NATURAL_DISASTER) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bodyfall、crash_rock、stomp |
| [NATDAval_Ice avalanche sliding & breaking up; weird_CS_USC](https://archive.org/details/SSE_Library_NATURAL_DISASTER) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | avalanche |
| [NATDAval_Landslide_CS_USC](https://archive.org/details/SSE_Library_NATURAL_DISASTER) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | avalanche |
| [ROCKCrsh_Heavy stone falling onto stone_CS_USC](https://archive.org/details/SSE_Library_ROCKS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bodyfall、claw_hit、crash_rock、hit_scale、kick、lock、stalactite、stomp、wyrm_strike |
| [SNOWImpt_Body falls in hard snow_CS_USC](https://archive.org/details/SSE_Library_SNOW) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | snow_slam |
| [WATRFlow_Mountain stream gurgling and splashing_CS_USC](https://archive.org/details/SSE_Library_WATER) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_river、w_water |
| [WATRFlow_River rapids_CS_USC](https://archive.org/details/SSE_Library_WATER) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | amb_river |
| [WATRStm_Large burst of steam_CS_USC](https://archive.org/details/SSE_Library_WATER) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | ball、ball_by、f_breath、fire_off、flame_out、ignite、steam |
| [WEAPArro_Arrow being shot into hard wood_CS_USC](https://archive.org/details/SSE_Library_WEAPONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bolt_hit |
| [WEAPArro_Five arrows whoosh by_CS_USC](https://archive.org/details/SSE_Library_WEAPONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | beat、bolt_by、bow、bow_l、brush、claw_sw、dodge、flyby、stalactite |
| [WEAPBow_Cross bow load and shot_CS_USC](https://archive.org/details/SSE_Library_WEAPONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bow_l、windup_h、windup_l |
| [WEAPSwrd_Hitting large object with sword_CS_USC](https://archive.org/details/SSE_Library_WEAPONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | cage_open、deflect、hit_scale |
| [WEAPSwrd_Machete hits door and vibrates_CS_USC](https://archive.org/details/SSE_Library_WEAPONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | deflect |
| [WEAPWhip_Whip swishes; several_CS_USC](https://archive.org/details/SSE_Library_WEAPONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | claw_sw |
| [WEAPWhip_Whip whoosh_CS_USC](https://archive.org/details/SSE_Library_WEAPONS) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | cloud_breach、deflect、dodge、gust、release |
| [WIND_Steady wind_CS_USC](https://archive.org/details/SSE_Library_WIND) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | w_cloud |
| [WOODImpt_Battering ram bangs against heavy door_CS_USC](https://archive.org/details/SSE_Library_WOOD) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bolt_hit、bow、bow_l、crash_wood、deflect、iron_gate、nail_pull、shipsink、windup_h |
| [WOODImpt_Gallows trap being sprung 2_CS_USC](https://archive.org/details/SSE_Library_WOOD) | USC Hugh M. Hefner Moving Image Archive | CC0 1.0 | bow、snap |

### Radio Aporee 和其他 archive.org 录音
| 录音 | 作者 | 许可 | 用在哪些音 |
|---|---|---|---|
| [The Sound of Thunder](https://archive.org/details/TheSoundOfThunder) | National Weather Service | 公有领域(美国政府作品) | bolt、struck、thunder1 |
| [Thunder](https://archive.org/details/Thunder_835) | National Oceanic and Atmospheric Administration | 公有领域(美国政府作品) | bolt、thunder1 |
| [Thunder Storm - Vancouver BC September 5 2013](https://archive.org/details/Vancouver_Thunder_September-5-2013) | Lee Rosevere | CC0 1.0 | thunder2、thunder3 |
| [Kennedys Bush, Christchurch 7672, New Zealand - Dawn chorus at Sign of the Bellbird](https://archive.org/details/aporee_19801_23000) | Reuben Derrick | 公有领域(Public Domain Mark 1.0) | amb_bird |
| [Carrer de la Soledat, Vic, Spain - Medieval market in Vic](https://archive.org/details/aporee_26864_30975) | RorySmith | 公有领域(Public Domain Mark 1.0) | amb_city |
| [Troon, Camborne, Cornwall TR14, UK - Howling Wind](https://archive.org/details/aporee_30717_35328) | djake@live... | 公有领域(Public Domain Mark 1.0) | w_mid |
| [48600 Gökbel/Ortaca/Muğla, Turkey - Waves breaking on the rocks](https://archive.org/details/aporee_32849_37749) | RorySmith | 公有领域(Public Domain Mark 1.0) | amb_sea |
| [Sharjah - United Arab Emirates - Very large flag in the wind and rain](https://archive.org/details/aporee_35740_41014) | Chris Weaver | 公有领域(Public Domain Mark 1.0) | beat、bodyfall、brush、cloud_breach、grabwarn、thermal、w_flut |
| [Paraporti Beach, Andros, Greece - Paraporte beach on a windy day with high surf](https://archive.org/details/aporee_45109_51249) | Tim Ward | 公有领域(Public Domain Mark 1.0) | amb_sea、wave_wall |
| [Thunder (twice) on neighbourhood, Kraków, Polska - (646 AB 18cm) KRAKOW, July stormy weather](https://archive.org/details/aporee_50432_57522) | Piotrek Zyla | 公有领域(Public Domain Mark 1.0) | thunder1、thunder2、thunder3 |
| [Dekerta 2, Kraków, Poland - (834 AB) Night crickets only](https://archive.org/details/aporee_51783_62256) | Piotrek Zyla | 公有领域(Public Domain Mark 1.0) | amb_night |
| [Burning Laurel Leaves, Bredenbury, Herefordshire, UK - Bonfire](https://archive.org/details/aporee_52843_60375) | david.j.pitt | 公有领域(Public Domain Mark 1.0) | bolt、boom、f_breath、f_burn、flame_catch、flame_low、struck、thunder1 |
| [Windy Weather, North Atlantic Ocean - Wind](https://archive.org/details/aporee_53343_60951) | david.j.pitt | 公有领域(Public Domain Mark 1.0) | w_low |
| [Buryanek State Recreation Area - Camp Fire](https://archive.org/details/aporee_57170_65434) | Matt Todd | 公有领域(Public Domain Mark 1.0) | f_burn、ignite |
| [5HJW+QW Valdivia, Chili - AMB_LANCOYEN_OCEAN_WAVES_ROCKS_CLOSE_2_MS MKH MATRICED](https://archive.org/details/aporee_58002_66467) | henry.yohann | 公有领域(Public Domain Mark 1.0) | serpent_breach |
| [3PRV+GM Laveissière, France - Vent fort - Strong Wind](https://archive.org/details/aporee_58770_67430) | Aurélien Lebourg | 公有领域(Public Domain Mark 1.0) | beat、cloud_breach、flyby、gust、roof_by、w_high、w_mid |
| [Utena, Lithuania, strong wind](https://archive.org/details/aporee_59185_67914) | alas23/sala | 公有领域(Public Domain Mark 1.0) | w_high |
| [Grybeliai, Lithuania, in the blizzard](https://archive.org/details/aporee_59354_68115) | alas23/sala | 公有领域(Public Domain Mark 1.0) | thermal |
| [Swindale - Waterfall (two close mics)](https://archive.org/details/aporee_64815_74846) | Justin Bennett | 公有领域(Public Domain Mark 1.0) | avalanche、snow_slam、waterfall |
| [Pic du Canigou, France - Sound of Wind on top of the Canigou Mountain](https://archive.org/details/aporee_65562_75723) | David Lagarde | 公有领域(Public Domain Mark 1.0) | beat、cloud_breach、gust、w_low |
| [86GP+M2P, Saqichmon ko'chasi, Тоshkent, Toshkent, Uzbekistan - Buying tea at the Eski Juva Bazaar in Tashkent](https://archive.org/details/aporee_65639_75810) | nula.cc | 公有领域(Public Domain Mark 1.0) | amb_city |
| [Glen Einich, 3643+9F Kingussie, UK - Waterfall at Coire Odhar](https://archive.org/details/aporee_66287_76643) | stuartfisher60 | 公有领域(Public Domain Mark 1.0) | waterfall |
| [medium_thunder](https://archive.org/details/medium_thunder) | Alprod | 公有领域(Public Domain Mark 1.0) | bolt、bolt_chain、thunder1 |

### OpenGameArt(CC0)
| 录音 | 作者 | 许可 | 用在哪些音 |
|---|---|---|---|
| [100 CC0 metal and wood SFX(metal_falling_01)](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) | rubberduck | CC0 | clatter |
| [100 CC0 metal and wood SFX(metal_falling_02)](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) | rubberduck | CC0 | clatter |
| [35 wooden cracks/hits/destructions(crack01.mp3)](https://opengameart.org/content/35-wooden-crackshitsdestructions) | Independent.nu | CC0 | crash_wood、hull、shipsink |
| [35 wooden cracks/hits/destructions(crack02.mp3)](https://opengameart.org/content/35-wooden-crackshitsdestructions) | Independent.nu | CC0 | crash_wood、hull、shipsink |
| [35 wooden cracks/hits/destructions(crack03.mp3)](https://opengameart.org/content/35-wooden-crackshitsdestructions) | Independent.nu | CC0 | crash_wood、hull、shipsink |
| [35 wooden cracks/hits/destructions(crack04.mp3)](https://opengameart.org/content/35-wooden-crackshitsdestructions) | Independent.nu | CC0 | nail_pull、shipsink |
| [35 wooden cracks/hits/destructions(crack05.mp3)](https://opengameart.org/content/35-wooden-crackshitsdestructions) | Independent.nu | CC0 | hull、snap |
| [35 wooden cracks/hits/destructions(crack06.mp3)](https://opengameart.org/content/35-wooden-crackshitsdestructions) | Independent.nu | CC0 | bolt_hit、hull、snap、stalactite |
| [35 wooden cracks/hits/destructions(crack07.mp3)](https://opengameart.org/content/35-wooden-crackshitsdestructions) | Independent.nu | CC0 | hull、snap |
| [35 wooden cracks/hits/destructions(crack08.mp3)](https://opengameart.org/content/35-wooden-crackshitsdestructions) | Independent.nu | CC0 | bolt_hit、clatter、hull、snap、stalactite |
| [40 CC0 water / splash / slime SFX(loop_rain)](https://opengameart.org/content/40-cc0-water-splash-slime-sfx) | rubberduck | CC0 | amb_rain |
| [80 CC0 creature SFX(barking_01)](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | city_one |
| [80 CC0 creature SFX(barking_02)](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | city_one |
| [80 CC0 creature SFX(breath)](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | fire_on |
| [Flare ignition](https://opengameart.org/content/flare-ignition) | qubodup | CC0 | empty |
| [Tree Creaking](https://opengameart.org/content/tree-creaking) | AntumDeluge | CC0 | creak |

### 美国国家公园管理局
| 录音 | 作者 | 许可 | 用在哪些音 |
|---|---|---|---|
| [Dawn Chorus](https://www.nps.gov/yell/learn/photosmultimedia/sounds-dawnchorus.htm) | National Park Service / Jennifer Jerrett | 公有领域(美国国家公园管理局) | amb_bird |
| [Dragon's Mouth Spring](https://www.nps.gov/yell/learn/photosmultimedia/sounds-dragonsmouth.htm) | National Park Service / David Restivo | 公有领域(美国国家公园管理局) | colossus_moan |
| [Raven](https://www.nps.gov/yell/learn/photosmultimedia/sounds-raven.htm) | National Park Service / David Restivo | 公有领域(美国国家公园管理局) | caw |
