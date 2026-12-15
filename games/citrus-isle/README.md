# 橘帆小岛

一款单人 3D 小岛经营游戏。开场点击「播种」会走到第一块地，六秒后可以收获。去码头交第一根萝卜，再去橘树摘果。渡船按六张订单循环靠岸，喂鸡、收蛋、熬果酱都需要等待。赚到的金币可用于滴灌、增加产量或修复灯塔。游戏里三分钟过一天，暂停和离线不推进时间。

## 读代码和调整玩法

1. `assets/scripts/core.ts` 管理世界坐标、移动、订单、种植、背包、建设、昼夜与存档。`Farm.step` 每次前进 1/60 秒，`go` 记录目的地，走到后调用 `use`。先试着修改 `orders` 的需求和报酬，再运行 `pnpm --filter citrus-isle test`。
2. `assets/scripts/mesh.ts` 将椭球、圆台、盒子合并成顶点带色的网格。`art.ts` 用这些几何体搭建小岛和角色，渲染时改变材质色调与物体变换。`ground` 将正交镜头内的触点还原到地面。
3. `hud.ts` 负责上沿时钟与订单、左下摇杆、右下动作键、背包与建设弹窗。`Isle.ts` 处理 Creator 生命周期、触摸、键盘、按固定时间步推进、音效，以及每次交易和每五秒自动保存。存档键为 `citrus-isle.save.v1`。
4. `tests/core.test.ts` 通过实际操作完成六张订单。`tests/flows.mjs` 验证真实导出的按钮、暂停、交货、背包、升级和镜头。在根目录配置 Creator 3.8.8 后运行 `pnpm --filter citrus-isle build`、`pnpm --filter citrus-isle build:mini` 和 `node scripts/verify-cocos-game.mjs citrus-isle all`。生成封面用 `node scripts/capture-isle-cover.mjs`。

## 参考和素材

2026 年 12 月 15 日北京时间 12 时 47 分至 13 时 01 分，以 390 × 844、触摸、DPR 1 访问 [风铃湾 · 牧场日记](https://windbell-bay.pages.dev/)。看到了蓝天、手绘海岛、绿色奶油边标题、斜纹进度条和资源中断重试页。同日北京时间 15 时 16 分至 15 时 21 分以相同视口再次访问，进度至 52% 后提示下载中断。多次重试仍未进入牧场，未核实原站的局内机制、布局和经济数值。以相同视口验收本项目入场、经营、背包、码头状态。

查阅了 [eric-thy/windbell-bay 的项目说明](https://github.com/eric-thy/windbell-bay/blob/1c216cd9ebe8c0d2ed95db5fc0ce9349c40951bb/README.md)。说明展示的是可切换机位和昼夜的 Three.js 云上小镇，演示地址与上面的牧场不同。其第三方声明提及 Three.js MIT，未找到覆盖整体工程和美术的复用许可。借鉴了程序化造景、机位与光照联动的思路。

这里的农夫、地形、房屋、种植逻辑、订单、世界模型、UI 和 3D 渲染由项目自行实现。没有打包上述两站的代码、截图、模型或音频。音效由 `python3 games/citrus-isle/tone.py` 合成。沿用合集 Cocos 服务、材质和品牌，字体说明见 [UI 交付说明](../../docs/WATERCOLOR-UI.md)。
