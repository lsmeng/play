# 来源和许可

没有用第三方的模型、贴图、照片、录音。城市、船、桥、人、树由代码搭，贴图和全部声音由代码当场算。

## 装进游戏里的别人的东西

| 是什么 | 用在哪里 | 许可 |
|---|---|---|
| OpenStreetMap 的街道、水岸、用地、楼的轮廓、地铁线 | 2026 年的城市底图：`public/data/`；江河中线 `src/arch/river.json`；片区边界图 `src/world/border.png`、远处楼的底图 `src/world/outer_lo.png` 由同一批数据算出 | ODbL 1.0；片尾名单和「规划局」界面写了「OpenStreetMap 贡献者」 |
| Overture Maps 的部分楼轮廓 | `public/data/` 里的楼 | ODbL、CDLA Permissive 2.0；片尾名单写了 |
| 3D-GloBFP 的楼高 | 同上 | CC BY 4.0；片尾名单写了 |
| three.js r188 | 三维画面，`vendor/three_build/` | MIT，全文在 `vendor/three_build/LICENSE` |
| 得意黑 2.0.1（atelierAnchor） | 标题和按钮，`public/fonts/smiley.woff2` | SIL OFL 1.1；裁过字，内部名字按许可改成 SH700S |
| 朱雀仿宋 0.212（JadeFoci） | 正文和字幕，`public/fonts/zhuque.woff2` | 同上，内部名字改成 SH700Z |
| WDXL Lubrifont SC 2.001（The WDXL Lubrifont Project Authors，含站酷庆科黄油体） | 第 4 关的招牌，`src/hours/h04/sign.woff2`，裁到 152 个字形 | SIL OFL 1.1；没有写保留名，内部名字没改 |

三种字体的版权行和 OFL 全文都在 `public/fonts/OFL.txt`；数据的许可说明在 `public/data/LICENSE_DATA.txt`。`vendor/three_addons/` 只留在项目里，源码没有引用，打包时也不带。

## 自己的东西

- `src/world/lm.bin`、`lm.json`：二十几座地标的形状，从我们自己的影片工程《上海千年》搬来，再减面压缩。东方明珠、金茂、环球金融中心、上海中心四座另由 `src/world/towers.js` 重搭。影片工程用到的底图也是上面那几份数据。
- `public/data/h01.bin`（第 1 关的底图）由 `water.png` 和 `wtype.png` 算出。
- `src/ui/paper.json` 是界面纸张的参数。

老城的城墙圈、早年的河浜和房屋是照史料示意画的，不是测绘数据，「规划局」界面里写了「示意」。普通楼的年份多数是推定。

## 只在制作时看、没有装进游戏的

- 参考图：`work/ref/` 里的图由 ChatGPT 生成，只用来看比例和颜色，没有贴到模型上。
- 史实：每条说法的年份、出处和确定程度都在 `FACTS.md`。出处以《上海通志》、市区两级政府网站、上海市档案局、澎湃新闻和《杨浦时报》等报道为主。只查到维基百科或通行说法的，标成「大致可信」。

## 声音

- 配乐、钟声、弦声、街声都由网页音频当场合成，没有采样。主旋律是为这个游戏写的 G 宫五声旋律，没有用海关大钟的报时曲。
