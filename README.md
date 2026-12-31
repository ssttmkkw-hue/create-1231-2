# 多米诺 · 你好 2027

一个给手机竖屏做的新年小玩具：滑一下，推倒第一块骨牌，然后看着它一路倒下去。
真实的三维物理，没有播放键、没有调速、没有回退，推一遍就是一遍。

A 3D domino toy (one flower, then one of four second levels) for portrait phones. Swipe once to push the first domino and watch the chain run.
Real physics, no transport controls: one push, one run.

## 两关 · The two levels

1. **新年好** — 一条线画成的一朵花（花茎、两片叶子、五瓣花头）。每一块带音的骨牌敲出《新年好》，整首歌唱两遍，约 30 秒。结束后自动进入第二关。
2. **跨年夜**（原第二关） — 一分钟出头的长关卡，在一户普通人家里拐两个弯走一圈（书房 → 餐厅 → 厨房 → 过道 → 客厅）：
   书房书桌上的骨牌 → 弹珠沿轨道滚到地板 → 越来越大的书 → 小球从发射筒里弹出，在三面玩具鼓上一级一级弹上餐桌 →
   骨牌在餐桌上绕过盘子 → 桌边的橘子滚进篮子 → 小火车沿弯轨开过厨房（镜头慢慢转 90°）→
   三块大骨牌、钻过小板凳 → 摆锤 → 绕过礼物盒（气球飞出来）→ 跨年水晶球沿绳子滑进客厅（镜头再转 90°）→
   **扑克牌**：一条翻牌的丝带，接着一整片牌从中线向两边翻开，拼出一面指向 11:55 的时钟 → 礼花筒小巷 →
   两路骨牌沿两侧跑到尽头 → 整块骨牌面板倒下，最后才揭晓 **2027**，放烟花。全程伴着《友谊地久天长》。

这是元旦（跨年）而不是春节，所以整体偏跨年夜的气质：倒数的时钟、夜空和城市灯火、气球彩旗、香槟金与深蓝；
春节元素只留一点（门上的福字、几盏红灯笼、年夜饭的餐桌、图案角上的一枚「元」字印章）。

镜头跟着正在倒下的那一段平移，只在拐角处慢慢转 90°。最后一段故意把悬念留到最后：镜头先贴着左路骨牌跑，
到尽头转 90° 从露台一侧侧看面板翻倒，等最后几排倒下时才转回来、升到正上方，定格在完整的图案上。

最后的图案是非对称的：午夜蓝渐变到晨曦的天空，「20」和「27」上下错开，三朵烟花、几颗星、一排城市屋顶。

扑克牌用的是简化模型：每张牌按到达时间依次翻面（不是刚体碰撞），所以图案每次都能完整翻出来；骨牌、弹珠、小球、摆锤、
气球和火车仍是真实物理。

## 四个第二关，怎么选 · Four second levels

第二关现在有三个版本，供比较。三个都发生在一户普通人家里，路线、机关和终章各不相同。

| 按钮 | 是什么 | 路上的机关 | 终章 | 直达 |
| --- | --- | --- | --- | --- |
| **原第二关** 跨年夜 | 之前的版本，原样保留作对照 | 弹珠、玩具鼓、小火车、水晶球、扑克牌时钟等 | 夜空下错开的 2027（图案里没有「新年快乐」四个字，由页面文字显示） | `?level=2` |
| **方案 A** 一桌年夜饭 | 镜头缩到桌面大小，从厨房案板一路走到长餐桌尽头。春节风格：红、金、青花、木头 | 擀面杖滚下案板 → 饺子滑进锅，蒸汽吹动风车 → 筷子敲响八只碗 → 茶壶连倒五杯茶 → 转盘上菜，长勺推倒下一块 → 麻将双螺旋 | 红纸卷轴从右向左展开：**新年 / 2027 / 快乐** | `?level=a` |
| **方案 B** 点亮全家 | 家里关着灯等零点，骨牌把光从孩子的床上一路送到阳台。现代夜景风格：深蓝和灯光，没有春节元素 | 床边梯柜 → 发光钢琴毯 → 手电光经三面镜子和棱镜 → 七色彩虹骨牌 → 猫坐扫地机器人 → 音乐灯柱、窗帘 → 一罐萤火虫 | 一整面黑着的灯墙，最后合上电闸才逐字亮起：**2027 / 新年快乐** | `?level=b` |
| **方案 C** 零点（现在的默认） | 方案 B 的夜色和灯光 + 原第二关的小球机关，约 46 秒到揭晓。元旦风格，没有春节元素 | 床边梯柜 → 发光钢琴毯 → 小球弹出、跳上三只玩具鼓、落到矮柜 → 弹珠沿轨道一路叮咚滚下 → 彩虹骨牌拐弯 → 摆锤 → 礼盒打开飞出气球 → 水晶球沿钢索滑下 → 跳动的音柱 → 礼花筒 → 拉开窗帘 | 《友谊地久天长》整首播完，最后一个音落在图案前的最后一块骨牌上；阳台上一整片骨牌从远端倒回来，拼出分两行的 20 / 27 和一颗小爱心，没有任何文字。骨牌一分叉镜头就升到正上方等着，揭晓时不转镜头；倒完后亮灯，画框的灯泡、喷泉烟花和礼花一起亮起来 | `?level=c` |

- **怎么切换**：开始前和播完后，屏幕上有一排按钮「第一关 / 原第二关 / 方案 A / 方案 B / 方案 C」，点哪个就去哪个；播放途中不显示。
- **怎么选**：想要热闹、团圆、一眼就是过年，选 A；想要安静一点、有悬念、最后一下全亮，选 B。
- 第一关播完默认接「方案 C」；点过哪个方案，之后从第一关开始就接哪个。选定后，把 `js/levels.js` 里的 `SECOND_DEFAULT` 改成对应编号即可。
- A 的配乐是《茉莉花》，B 是《小星星》，C 和原第二关一样是《友谊地久天长》，都是传统曲调。两个方案里，茶壶、转盘、光束、扫地机器人等由程序带动，骨牌、擀面杖和饺子是真实物理。

## 玩法 · How to play

- 在屏幕任意位置滑一下（或点一下）就开始。
- 右上角只有一个声音开关。
- 第二关结束后出现分享卡片和「再玩一次」。
- 第一次触摸后页面会申请全屏（安卓微信和安卓浏览器支持；iPhone 不支持网页全屏，会保持原样），并在播放期间保持屏幕常亮
  （Screen Wake Lock，不支持时改用一段静音的小视频兜底），最后一关结束一分钟后恢复正常息屏。

## 目录 · Layout

```
index.html  style.css  share.jpg     the page, its styles and the share thumbnail
js/main.js                           boot, main loop, level flow
js/camera.js                         the tracking camera (slides with the chain front, two slow quarter turns)
js/awake.js                          keeps the screen on while a level plays; full screen on the first touch
js/levels.js                         the list of levels and which second level is the default
js/scenes/newyear.js                 the flower and the current second level
js/scenes/dinner.js                  second level, plan A
js/scenes/lights.js                  second level, plan B
js/scenes/kit.js glyphs.js           shared by plans A and B: layout helpers, pixel lettering
js/scenes/picture.js                 the closing picture (one pixel per domino)
js/scenes/home.js                    the house around level 2 (rooms, walls, furniture, couplets, lanterns)
js/scenes/cards.js                   the playing-card cascade (ribbon and mosaic)
js/fx.js                             particles: sparks, confetti, smoke, glitter, firework shells
js/engine.js build.js gadgets.js …   physics world, builders and the gadgets
docs/                                the built site (what GitHub Pages serves)
```

Everything is procedural: geometry, textures and sound are generated in the browser. There are no network requests at
run time, no fonts to download, no accounts and no external services. The tunes are traditional.

## 构建 · Build

```bash
npm install
```

```bash
npm run build
```

This bundles the game into `docs/` (one script, one stylesheet, one page, one image). Open `docs/index.html` through any
static server to play.

## 发布 · Publish

GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / `/docs`**. The page is then served at
`https://ssttmkkw-hue.github.io/create-1231-2/`.

Useful while developing: `?level=2`, `?level=a`, `?level=b` and `?level=c` start on a second level, `?seed=3` changes the random seed.

Built with [three.js](https://threejs.org) and [Rapier](https://rapier.rs).
