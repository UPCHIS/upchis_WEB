# UPCHIS · 新时代内容工作室官网

UPCHIS 是面向"新时代内容"的独立工作室网站：动效、影像、视觉与平面、网站与交互、AI 技术开发。
本仓库是它的完整前端源码，基于 Astro 构建，静态输出，可直接部署到任意静态托管平台。

## 亮点

- **英雄区滚动 morph**：首屏巨型 UPCHIS 字标在滚动时线性上移、收缩，最终停驻进一枚悬浮的椭圆玻璃胶囊，成为导航 logo。全程单一文字元素、逐帧直读 `scrollY` 驱动，滚动多少字标走多少，无平滑库滞后。
- **首屏 opening**：加载后标题以遮罩揭开 + 位移 + 压缩归位的方式进场（GSAP），牛皮纸噪点背景随滚动轻微视差移动。
- **模块级动效**：进入每个区块时，眉题与大标题强势入场（clip-path 揭开 + 大位移），内容子项依次 stagger；均尊重 `prefers-reduced-motion`。
- **中 / EN 双语切换**：顶部导航内的单个按钮（指定翻译 SVG 图标）切换全站语言，选择写入 `localStorage`。
  - 中文模式：中文为主、英文作标签点缀；
  - 英文模式：纯英文排版（英文标题与正文转正）。
- **关于区块**：slogan「我们想为新时代创造！」+ 团队背景文案 + `10+ 年经验 / 5 人核心团队`统计（滚动计数）+ 能力词条。
- **牛皮纸视觉系统**：暖沙色纸面 + 内联 SVG 噪点层，单一酸绿强调色，无外部图片资源。

## 技术栈

- [Astro](https://astro.build/) v7 · 静态输出
- [GSAP](https://gsap.com/) + ScrollTrigger（首屏开场与滚动动效）
- 原生 CSS 设计系统（设计 token 集中于 `src/styles/global.css`），无 UI 框架
- 字体：Space Grotesk Variable（自托管，`@fontsource`），中文走系统字体栈

## 本地运行

```bash
npm install          # 首次安装依赖
npm run dev          # 开发服务器 → http://localhost:4321
npm run build        # 构建静态产物 → dist/
npm run preview      # 本地预览构建结果
```

> 若你的网络环境禁止 npm 生命周期脚本，可加 `--ignore-scripts` 安装（本项目无需 postinstall）。

## 目录结构

```
upchis_WEB/
├─ astro.config.mjs
├─ package.json
├─ public/                      # 静态资源（favicon、语言图标 SVG）
│  ├─ favicon.svg
│  └─ translate-you.svg         # 语言切换按钮使用的图标（翻译 SVG）
├─ src/
│  ├─ layouts/Base.astro        # HTML 骨架、meta、字体与全局样式入口
│  ├─ pages/index.astro         # 首页组装 + 滚动动效脚本
│  ├─ components/
│  │  ├─ MorphHeader.astro      # 首屏 hero + 胶囊导航 + 字标 morph + 语言切换
│  │  ├─ About.astro            # 关于区块（slogan / 文案 / 统计 / 能力词条）
│  │  ├─ Contact.astro          # 联系区块
│  │  └─ Footer.astro           # 页脚
│  └─ styles/global.css         # 设计 token 与全部样式
└─ translate-you-svgrepo-com.svg  # 语言图标源文件（随仓库保留）
```

## 部署

Astro 静态站可以部署到任意平台。构建产物在 `dist/`。

- **GitHub Pages**：构建后把 `dist/` 作为站点目录推送（Astro 需在 `astro.config.mjs` 设置 `site` 并处理相对路径）。
- **Vercel / Netlify / Cloudflare Pages**：直接接入仓库，构建命令 `npm run build`，输出目录 `dist`。

## 自定义

| 想改什么 | 去哪改 |
| --- | --- |
| 合作邮箱 | `src/components/Contact.astro` 中的 `email` 常量（当前为占位 `hello@upchis.com`） |
| 统计数字（年数 / 团队人数） | `src/components/About.astro` 中 `data-count-to`（当前 `10` / `5`）与对应文案 |
| 能力词条 | `src/components/About.astro` 顶部 `caps` 数组 |
| 全站色彩 | `src/styles/global.css` `:root` tokens（`--paper` 牛皮纸色、`--accent` 强调色等） |
| Slogan 与各区块文案 | 各区块组件的 `.zh` / `.en` 文本节点（双语同处维护） |
| 首屏 opening 节奏 | `src/components/MorphHeader.astro` 中 `buildIntro` 的 GSAP 时间线 |
| 语言切换图标 | `public/translate-you.svg`（要求保留为该翻译图标，可自行替换内容） |

## 无障碍与降级

- 无 JS / `prefers-reduced-motion`：动画跳过，内容直接可见；
- 语言切换尊重系统减少动态设置；
- 键盘可聚焦、语义化标题与导航。

## License

[MIT](./LICENSE)
