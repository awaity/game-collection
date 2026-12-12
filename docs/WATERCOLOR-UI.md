# 开局游戏 · 山谷水彩 UI 交付说明

本次范围是大厅和 40 款游戏的界面。保留游戏原有场景、人物、规则、操作方式、存档和关卡数据。没有引入动画电影角色、截图、原画或音频。场景内容与界面分层：局内仍可见游戏原有像素画、3D 或插画；部分原有玩法包含战斗，界面换肤不等于变更整款游戏的内容评级。

## 用法

在仓库根目录安装锁定的 pnpm 依赖。`pnpm dev:portal` 预览 Vue 3、Tailwind CSS 和 TypeScript 大厅；`pnpm build` 后 `pnpm preview` 可在 `/game-collection/` 子路径预览整站。完整构建须具备本仓库指定的 Cocos Creator 3.8.8，发布前执行 `pnpm check`。离线文件版是独立目标：`pnpm build:portable` 后打开 `dist/portable/index.html`，仅含可离线运行的 30 款街机游戏。

`pnpm export:ui` 使用 Playwright Chromium 执行游戏中的实际画笔，独立生成 `dist/ui-kit/`。不需要启动游戏服务器。内容为透明 PNG 单图、`atlas.png`、`sprites.json`、三张独立 WebP，不含字体和游戏世界素材。整理为 ZIP 可运行 `python3 -m zipfile -c dist/valley-ui.zip dist/ui-kit docs/WATERCOLOR-UI.md`。

## 画布与约束

| 项目 | 约定 |
| --- | --- |
| 基准 | 750 × 1334 设计像素 = 375 × 667 CSS 逻辑像素，倍率 2。运行时按设备尺寸和 DPR 绘制；不缩放物理点击目标。 |
| 触控 | 按钮至少 44 × 44 CSS 像素，即基准 88 × 88；视觉图标可较小，命中框另算。棋盘、场景点选、拖动区域不是 UI 按钮。 |
| 安全区 | Web 用四边 `env(safe-area-inset-*)`，小游戏读取宿主安全区与胶囊底边。布局前先扣除遮挡，再分配 HUD、场景和操作区；浏览器回厅链接在战斗时隐藏。 |
| 排布 | 街机竖屏顶部 HUD 54 至 66，暂停按钮 60 × 44，底部操作区每人 102 至 166。宽横屏分到左右两翼；原竖版游戏居中。弹窗遮罩暖青灰半透明，底图不带字。 |
| 文字 | 标题和正文独立。常用正文 14 至 17，主按钮 17 至 21；Canvas `maxWidth` 留出横向内边距，Creator `Label.Overflow.SHRINK` 与换行配合。繁长译文优先断行。界面以中文为主，保留英文排版空间，不包含整套英文翻译。 |
| 色板 | 纸 `#faf6e8`，面板 `#fffbed`，字 `#274a40`，叶 `#456e56`，线 `#a4b49a`，浅蓝 `#c6e1e2`，选中 `#efd092`，提示 `#ae5738`。机器可读值见 `sprites.json`。 |

## 节点与绘制顺序

```text
Web portal (apps/portal/src/App.vue)
  SiteHeader / BrandMark / Navigation
  Intro / Valley(background) / Airship(img) / Title(text)
  Games / Search / Filters / Cover / Labels / Actions

Game
  World                           游戏自身的场景层，原输入坐标系
  HUD                             Canvas 2D 或 Cocos Canvas / UI_2D
    Panel / Track / Fill          背景、空槽、进度独立；填充从左向右裁切
    Icon / Label                  图形与动态文字分离
    Button / Label                触摸由命中框处理，不以文字边界判断
    Veil / Sheet / Labels / Keys  暂停、结果、物品或成长面板
    Toast                         短时奖励，常驻资源数字不随提示隐藏
  Browser controls                语义按钮镜像、返回大厅；原生不创建 DOM
  Entrance                        初始化期间位于最上方，就绪后退出
```

- 30 款街机：`packages/arcade/src/display.ts`、`icons.ts` 和 `cabinet.ts`。按状态切换菜单、场景、双人操作、暂停和结算；状态栏数据取自各游戏 `status()`。只有真实存在的生命、弹药、目标或波次才显示，自动射击不虚构弹匣。
- 三款 Canvas 游戏 `plane-battle`、`garden-guard`、`zombie-lane`：分别在 `src/render` 绘制；`src/app.ts` 将布局单位换算为触控尺寸。`volley-run` 的 Web 版是 Three.js 场景加 `src/ui/style.css`，小游戏版在 `src/mini.js` 画 HUD。
- 六款 Creator 游戏 `final-door`、`surge-squad`、`zombie-fire`、`shanhai-run`、`frost-trail`、`endless-night`：`packages/cocos-runtime/src/runtime.ts` 的 `GameView` 复用节点。`World Camera` 和正交 `UI Camera` 分离。`HUD/panel:<id>` 使用 Graphics；`HUD/<button-id>` 使用 UITransform + Graphics，子节点 Label。面板上的文字是独立 Label。画布中心为原点、Y 向上，左上角坐标 `(x,y)` 转为 `(x-width/2,height/2-y)`。原生触区和 Web 可访问按钮共享对应位置。资源图集用于替换程序化底图，不要求引擎运行时读取浏览器 PNG。

## 图集与素材

`sprites.json` 记录 1024 × 1024 图集的左上角像素 `x,y,width,height`。图间隔 4 px，不旋转、不裁透明边。`inset` 是源图每边的九宫格保护宽度（像素）；图标为 0，进度只沿水平方向拉伸。Unity 以左下为原点时使用 `1024-y-height`。使用双线性过滤，边缘按单图夹取；缩小打包时可自行扩边。场景和图标不附带任何按钮文案。

| 文件 / Sprite 基名 | 原图像素 | 作用 |
| --- | --- | --- |
| `valley.webp`, `paper.webp`, `airship.webp` | 2400 × 760、320 × 320、独立透明前景 | 原创山谷、可重复纸纹、飞艇，位于 `apps/portal/public/wash/` |
| `ui_sheet` | 312 × 248 | 米白弹窗框 |
| `ui_button_main`, `plain`, `warm`, `soft`, `off`（同前缀） | 320 × 104 | 主、次、暖色选中、次级浅绿、不可用 |
| `ui_slot_plain`, `ui_slot_warm` | 108 × 108 | 常规和选中物格 |
| `ui_meter_track` | 288 × 24 | 空槽 |
| `ui_meter_life`, `ui_meter_ammo`, `ui_meter_stage` | 280 × 16 | 独立填充，不含底框 |
| `ic_play`, `ic_pause`, `ic_heart`, `ic_ammo`, `ic_target`, `ic_left`, `ic_right`, `ic_up`, `ic_down` | 56 × 56 | 操作和 HUD 图标 |
| `ic_sprig` | 80 × 72 | 标题叶片，可水平翻转 |

### 动画参数

- 按压 120 ms，以中心为轴 `1 → 0.95 → 1`，CSS `ease-out` 或 `1-(1-t)^2`。压暗采用同色淡罩，触控区域不随按压缩小。
- 弹窗 200 ms，透明度从 0 到 1，向上约 6 至 8 逻辑像素，`ease-out` 或 `1-(1-t)^3`。遮罩单独绘制。
- 短提示柔和上浮后淡出；Creator 采用 1350 ms，位移 17，最后三分之一淡出；连续奖励重新开始。减少动态效果时跳过位移和缩放。游戏逻辑时钟与 UI 时钟分离。

### 生成与授权

`scripts/paint-valley.py` 使用固定种子、Pillow、NumPy、SciPy 生成三张风景素材，不联网、不使用外部原画。`shared/brand/mark.svg` 是仓库已有门形品牌标记的调色版。按钮、图标与进度条来自 `packages/platform/src/paper.ts` 和 `packages/arcade/src/icons.ts`。

站点字体 `Valley` 仅是 Web 样式别名。`valley.woff` 是 [LXGW WenKai Medium](https://github.com/lxgw/LxgwWenKai) 的网页子集，随站点保留原始 [SIL OFL 1.1 与附加许可](../apps/portal/public/wash/OFL.txt)。从原始 `fonts/TTF/LXGWWenKai-Medium.ttf` 运行 `python3 scripts/subset-valley.py <TTF 路径>`，需 fontTools；脚本核验上游 blob 标识。新增文案后重新生成。该子集仅用于网页字体交付，不作为可安装字体或原生引擎字体分发。小游戏优先使用系统可用字体；移植引擎使用系统无衬线或另外取得适当许可的字体。

### 验证边界

`pnpm check` 包含站点、三端构建、游戏测试、Web 浏览器和小游戏模拟宿主测试。`pnpm verify:portable:web` 独立检查离线入口。模拟宿主不等于开发者工具、真机、内容审核或商业发行授权；上线其他平台前仍需实机复核安全区、触摸、性能和字体回退。此处的素材说明仅针对本次新增 UI，既有各游戏内容来源见各项目说明。
