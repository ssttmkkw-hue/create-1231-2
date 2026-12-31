# 多米诺 · 你好 2027

一个给手机竖屏做的新年小玩具：滑一下，推倒第一块骨牌，然后看着它一路倒下去。
真实的三维物理，没有播放键、没有调速、没有回退，推一遍就是一遍。

A two-level 3D domino toy for portrait phones. Swipe once to push the first domino and watch the chain run.
Real physics, no transport controls: one push, one run.

## 两关 · The two levels

1. **新年好** — 一条线画成的一朵花（花茎、两片叶子、五瓣花头）。每一块带音的骨牌敲出《新年好》，整首歌唱两遍，约 30 秒。结束后自动进入第二关。
2. **你好 2027** — 约一分钟的长关卡，在家里一路推进：
   书房书桌上的骨牌 → 弹珠沿轨道滚到地板 → 越来越大的书 → 玩具炮把球打过门口 → 落进漏斗 → 小火车开过年夜饭的餐桌 →
   摆锤 → 绕过礼物盒（气球飞出来）→ 礼花筒小巷 → 客厅圆地毯上的双螺旋 → 两路骨牌沿两侧跑到尽头 →
   整块骨牌面板从远处向你倒下，拼出 **2027 新年快乐**，最后放烟花。全程伴着《友谊地久天长》。

镜头不再绕场景旋转：它只跟着正在倒下的那一段平移，骨牌一直从屏幕下方往上方推进。

## 玩法 · How to play

- 在屏幕任意位置滑一下（或点一下）就开始。
- 右上角只有一个声音开关。
- 第二关结束后出现分享卡片和「再玩一次」。

## 目录 · Layout

```
index.html  style.css  share.jpg     the page, its styles and the share thumbnail
js/main.js                           boot, main loop, level flow
js/camera.js                         the tracking camera (slides with the chain front, never turns)
js/scenes/newyear.js                 the two levels
js/scenes/home.js                    the house around level 2 (floors, walls, furniture, couplets, lanterns)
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
