# 多米诺 · 你好 2027

一个给手机竖屏做的新年小玩具：滑一下，推倒第一块骨牌，然后看着它一路倒下去。
真实的三维物理，没有播放键、没有调速、没有回退，推一遍就是一遍。

A two-level 3D domino toy for portrait phones. Swipe once to push the first domino and watch the chain run.
Real physics, no transport controls: one push, one run.

## 两关 · The two levels

1. **新年好** — 一条线画成的一朵花（花茎、两片叶子、五瓣花头）。每一块带音的骨牌敲出《新年好》，整首歌唱两遍，约 30 秒。结束后自动进入第二关。
2. **跨年夜** — 一分钟出头的长关卡，在一户普通人家里拐两个弯走一圈（书房 → 餐厅 → 厨房 → 过道 → 客厅）：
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
js/scenes/newyear.js                 the two levels
js/scenes/picture.js                 the closing picture (one pixel per domino)
js/scenes/home.js                    the house around level 2 (rooms, walls, furniture, couplets, lanterns)
js/scenes/cards.js                   the playing-card cascade (ribbon and mosaic)
js/fx.js                             particles: sparks, confetti, smoke, glitter, firework shells
js/engine.js build.js gadgets.js …   physics world, builders and the gadgets
docs/                                the built site (what GitHub Pages serves)
```

Everything is procedural: geometry, textures and sound are generated in the browser. There are no network requests at
run time, no fonts to download, no accounts and no external services. The two tunes are traditional.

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

Useful while developing: `?level=2` starts on the second level, `?seed=3` changes the random seed.

Built with [three.js](https://threejs.org) and [Rapier](https://rapier.rs).
