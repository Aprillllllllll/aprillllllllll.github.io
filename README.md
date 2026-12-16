# Tangram.me

在 src/data.js 更新三语经历和技能，在 src/postcards.js 更新纪念卡。地图及角色在 src/world.js，界面逻辑在 src/main.js。

颜色设计令牌在 src/theme.css：日间采用苔绿与暖米色，夜间采用薄荷绿、陶土色和炭黑。配色参考 [Grabient · Cream, Olive, and Moss](https://grabient.com/kW-whLepI---XwBEC0F36xBA?style=linearSwatches&steps=5) 与 [Grabient · Black, Mint, and Terracotta](https://grabient.com/kWPgzB8wSuWaQRbXpDIN5g0Y)。真实月相与夜空在 src/moon.js、src/night.js。Insta360 经历的有序主线放在 src/data.js 的 locations[5].points；independent 保存 AI Infra 与仿真/图像处理等独立工作方向，避免把它们误画成串行阶段。

使用 Node 22，依次运行 npm ci、npm run build、npm test。打开 play/index.html 预览。

首次切换到 Actions 时，在 Settings → Pages → Source 选择 GitHub Actions。随后 main 推送会自动构建、测试和部署 play。根目录 index.html 是迁移时的静态快照。回退请 revert 对应提交。
