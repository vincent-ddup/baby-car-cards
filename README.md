# 宝宝汽车卡片大全 · 100辆世界名车 🚒

一个给宝宝的"100辆世界名车"卡片互动网页（PWA）：

- **🖼️ 大图看车** — 左右滑动 / 点箭头换车，带音效和语音播报
- **🎮 猜猜看** — 听音找车，答对点亮收藏，每 5 题一枚徽章
- **🏆 100车库** — 收藏图鉴 + 分类筛选，进度持久化在本地

## 安装到 iPhone（一键打开）

1. iPhone 上用 **Safari** 打开 <https://vincent-ddup.github.io/baby-car-cards/>
2. 点底部 **⬆ 分享** 按钮 → 下拉选 **「添加到主屏幕」**
3. 打开 **「以 Web 应用打开」** → 点「添加」
4. 主屏幕出现「宝宝汽车卡片」图标，**像 APP 一样全屏打开**，离线也能玩

Android / 桌面 Chrome：页面内会弹出安装横幅，点「安装应用」即可。

## 技术说明

- 纯静态前端（HTML/CSS/原生 JS，无构建步骤）
- PWA：`manifest.webmanifest` + `sw.js`（页面外壳预缓存 + 车辆图片运行时缓存，离线可用）
- 图片加载失败（离线且未缓存）自动回落到代码绘制的 SVG 车车
- 深链接：`#big` / `#game` / `#album` 直达对应模式
- 部署：GitHub Pages（本仓库 main 分支根目录）

## 本地运行

```bash
python3 -m http.server 4321
# 打开 http://127.0.0.1:4321/
```

## 目录结构

```
index.html          入口（PWA meta 标签）
styles.css          全部样式（含 mobile / landscape / safe-area 适配）
manifest.webmanifest Web App 清单
sw.js               Service Worker（离线缓存）
js/app.js           主逻辑（模式、渲染、事件、深链接、SW 注册）
js/cars.js          100 辆车数据
js/carSvg.js        代码绘制的 SVG 车车（离线兜底）
js/carAssets.js     图片/Logo 资源映射
js/sound.js         WebAudio 音效 + 语音播报
js/pwa.js           安装引导横幅 / 横屏提示 / 视口稳定
assets/cars/        100 张车辆照片
assets/logos/       品牌 Logo
```
