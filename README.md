# Tangram.me

在 src/data.js 更新三语经历和技能，在 src/postcards.js 更新纪念卡。地图及表情在 src/world.js，界面逻辑在 src/main.js，夜间样式在 src/night.css。

使用 Node 22，依次运行 npm ci、npm run build、npm test。打开 play/index.html 预览。

首次切换到 Actions 时，在 Settings → Pages → Source 选择 GitHub Actions。随后 main 推送会自动构建、测试和部署 play。根目录 index.html 是迁移时的静态快照。回退请 revert 对应提交。
