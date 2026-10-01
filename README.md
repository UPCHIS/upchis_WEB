# UPCHIS · 工作室官网（架构与技术文档）

私有仓库 · 面向本项目协作者 / 维护者。本文档说明**为什么要这么建**、**模块怎么分工**、**每种机制怎么工作**，以及**如何修改与发布**。

---

## 1. 项目定位与形态

UPCHIS 官网 = 一个**单页静态站**，定位是"新时代内容工作室"的品牌页：
为影像、网站与交互、AI 技术开发三个方向的工作室做介绍展示（中英双语，支持语言切换）。

**核心形态决策：**

- **Astro（`output: "static"`）**：无后端、无数据库、无动态路由。产出纯静态 HTML + CSS + JS，可放任何静态托管（Cloudflare Pages / Netlify / GitHub Pages / Vercel）。
- **零 UI 框架、零 CSS 框架**：样式全部手写原生 CSS，集中在唯一文件 `src/styles/global.css`。理由：页面自由度极高（牛皮纸质感、胶囊、遮罩入场），框架带来的收益很低。
- **GSAP + ScrollTrigger**：负责"锦上添花"的滚动动效（区块入场、标题遮罩、统计计数、视差钩子）。
- **hero 字标 → 胶囊导航的 morph 是手写线性驱动**，刻意不走 GSAP 插值，保证"滚多少、字标走多少"的跟手感。

**一句话构建思路：**

> 一个"品牌单页"：首屏靠大字 + 开场动画抓注意力；滚动时大字"飞进"顶部悬浮导航成为 logo；往下按「关于 → 数据 → 能力词条 → 项目 → 联系」递进展示；全程 CSS 变量驱动主题、`.zh/.en` 约定驱动双语文案；最后是牛皮纸 + 斜体字 + 高对比强调色的视觉识别。

---

## 2. 技术栈与版本

| 项 | 值 | 说明 |
| --- | --- | --- |
| 框架 | Astro 7.x | `output: "static"` |
| 动效 | gsap 3.15 | + ScrollTrigger 插件 |
| 字体 | Space Grotesk（正文拉丁）、得意黑 Smiley Sans Oblique（标题，自托管 OTF）、系统中文栈 | 全部自托管/本机，无外部字体请求 |
| 样式 | 原生 CSS（无 Tailwind） | 设计 token 集中在 `:root` |
| 构建输出 | `dist/` | 纯静态 |

### Node / npm 注意

- 开发机器走 npmmirror 镜像时可能把传递依赖锁到旧版（本项目出现过 `@emnapi/runtime` 锁成 1.11.1 而依赖要求 `^1.11.3`）。
- 若在 Cloudflare 等平台 `npm ci` 报 `Missing ... from lock file`，**用官方 registry 重新生成 lockfile** 再提交：
  ```bash
  npm install --registry=https://registry.npmjs.org
  ```

---

## 3. 目录结构与职责

```
upchis_WEB/
├─ astro.config.mjs             # Astro 配置（静态输出）
├─ wrangler.toml                # Cloudflare Workers/Pages 部署配置（assets = dist）
├─ package.json                 # 脚本与依赖
├─ public/
│  ├─ favicon.svg
│  ├─ translate-you.svg         # 语言切换按钮图标
│  └─ fonts/SmileySans-Oblique.otf   # 标题字体（得意黑）
├─ docs/reference/              # 设计参考截图（仅内部查阅）
└─ src/
   ├─ layouts/Base.astro        # HTML 骨架、meta、字体、全局样式、.kraft-grain 噪点层、html.js 标记
   ├─ pages/index.astro         # 页面组装 + 页级 GSAP（进场/计数/视差）
   ├─ components/
   │  ├─ MorphHeader.astro      # 首屏 hero + 胶囊导航 + 语言切换 + opening + morph（最复杂组件）
   │  ├─ About.astro            # 关于区：slogan、文案、数据统计、能力词条
   │  ├─ Projects.astro         # 项目区：「我们的项目」卡片（顶部 projects 数组驱动）
   │  ├─ Contact.astro          # 联系区（邮箱为常量）
   │  └─ Footer.astro           # 页脚
   └─ styles/global.css         # 全部设计 token 与样式（唯一样式文件）
```

---

## 4. 页面区块构成（从上到下）

| 区块 | 内容 | 归属文件 |
| --- | --- | --- |
| Hero 首屏 | 巨型 UPCHIS 大字（得意黑）+ slogan「为新时代创造」+ 开场动画 | MorphHeader |
| 悬浮胶囊导航 | logo（大字 morph 而来）+ 导航链接 + 语言切换按钮 | MorphHeader |
| 关于 | slogan 大标题、介绍文案（双语）、GitHub Star 统计、核心团队 3 人、能力词条（影像 / 网站与交互 / AI Vibe Coding 与 AIGC） | About |
| 项目 | 眉题 + 标题 + 项目卡列表（整卡外链：BiuBox → https://biubox.upchis.work） | Projects |
| 联系 | 眉题 + CTA + 邮箱按钮 + 说明 | Contact |
| 页脚 | 品牌字、年份、导航 | Footer |

数据来源说明：GitHub Star 统计为前端直连 GitHub 公开 API 求和（该组织全部公开仓库 star），支持手动偏移 `data-star-adjust`；无后端。

---

## 5. 视觉系统（global.css）

设计 token 集中在 `:root`：

| token | 作用 |
| --- | --- |
| `--paper` | 牛皮纸底（暖沙色） |
| `--ink` / `--ink-soft` / `--ink-faint` | 主文字 / 次级文字 / 弱文字 |
| `--line` | 分隔线 |
| `--accent` | 强调色（酸绿） |
| `--font-display` | 标题字体（得意黑 → Space Grotesk → 中文兜底） |
| `--font-latin` / `--font-zh` | 正文西文 / 中文栈 |

**牛皮纸质感 = 两层：**

1. `body` 多层渐变底色（暖沙、带明暗）；
2. `.kraft-grain` 固定噪点层（内联 SVG turbulence，`opacity:0.05`），滚动时 JS 给轻微位移（视差），制造纸张移动感。

**层叠约定（z-index）：** grain `0` → `#main/.site-foot` `1` → 胶囊 `100` → mega 大字 `120` → 返回顶部按钮 `90`。

---

## 6. 首屏 Opening 与字标 Morph（MorphHeader.astro）

这是页面核心交互，分两阶段：

### 6.1 Opening（加载后播放一次）

- GSAP 时间线：大字以 `clip-path` 自下而上揭开 + 轻微 scale/位移归位；slogan 稍后揭开入场。
- 受 `prefers-reduced-motion` 保护；刷新时已在页面中部 → 跳过 opening。
- `introActive=true` 期间 morph 的 `render()` 跳过 mega，避免两套驱动互相覆盖。

### 6.2 Morph（滚动 → 字标飞入胶囊）

实现要点（手写、非 GSAP 平滑）：

- `measure()`：记录大字初始中心 `S` 与胶囊品牌字中心 `E`（`getBoundingClientRect`），算出 `scaleMin = 胶囊字号 / 大字字号`。
- `anchorMega()`：把 h1 转成 `position: fixed` 并锚在 `S`，消除 CSS 居中 translate 的干扰。
- `render(scrollY)`：`p = scrollY / range`（range ≈ 一屏），位移与缩放均为 `p` 的**线性函数**，滚动多少字标走多少。
- 字标就是最终 logo；dock 期间胶囊内占位品牌字 `opacity: 0`（保留布局宽度参与测量），避免两个 UPCHIS 叠影。
- 中文/英文切换后胶囊宽度变化 → `morphRefresh()` 双 rAF 后重测 `E`，保证落点跟随。

**可调参数**见文件内注释；常用：`range`、胶囊滑入窗口、链接渐显窗口、opening 各段 duration/ease。

---

## 7. 双语文案系统（中 / EN）

- 切换按钮位于胶囊导航 `.lang-switch`（仅 SVG 图标），点击切换语言并写入 `localStorage`（键 `upchis-lang`）。
- 状态存在 `<html>`：
  - 中文模式：无 `data-lang`；`.zh` 为主文案，`.en` 作标签/小字点缀。
  - 英文模式：`lang="en" data-lang="en"`；所有 `.zh` 隐藏，`.en` 转正。
- 标注约定：`.zh`（中文）、`.en`（英文点缀/标签）、`.t-zh/.t-en`（区块标题二选一）、`data-en-only`（仅英文模式展示的整段正文）。
- 切换也会同步 `<title>` 与 meta description。

---

## 8. 滚动动效（pages/index.astro）

1. 每个 `section.block`：眉题 → 标题组（clip 揭开 + 大位移）→ 其余 `[data-reveal]` 各自以自身为 trigger 进场（不绑定父节，避免"未滚到先播完"）。
2. `[data-count-to="N"]`：滚动到视口从 0 数到 N（核心团队 3 人）。
3. GitHub Star：前端拉组织全部仓库 star 求和（分页 + `type=source` 排除 fork），支持 `data-star-adjust` 手动偏移；失败显示偏移值兜底。
4. `[data-parallax]`：预留视差钩子（当前未用大图）。

全部受 `prefers-reduced-motion` 保护；无 JS 时内容保持可见（隐藏态由 JS 动态写入，而非 CSS 固定隐藏）。

---

## 9. 语言切换背后的注意点

- 切换会改 `<html>` 属性与胶囊宽度 → 必须重测 morph 落点（见 6.2 `morphRefresh`）。
- 文案必须同时维护 `.zh` 与 `.en` 版本，避免切英文模式出现空缺或重复。
- 能力清单/数据展示与段落文案分离，防止"关于"与"能力列表"重复内容的旧问题复现。

---

## 10. 修改清单（高频）

| 想改 | 位置 |
| --- | --- |
| 合作邮箱 | `Contact.astro` 顶部 `const email` |
| 团队人数 | `About.astro` 中 `data-count-to`（现为 3） |
| GitHub Star 偏移 | `About.astro` 中 `data-star-adjust`（现为 22） |
| 能力词条 | `About.astro` 顶部 `caps` 数组 |
| 项目卡片（名称 / 网址 / 介绍 / 标签） | `Projects.astro` 顶部 `projects` 数组（追加一项即多一张卡） |
| slogan / 区块文案 | 各组件 `.zh/.en` 文本 |
| 全站配色 | `global.css` `:root` |
| 语言图标 | `public/translate-you.svg` |
| 字体文件 | `public/fonts/SmileySans-Oblique.otf`（换字体时同步更新 `@font-face` 与 `--font-display`） |
| 页脚年份 | `Footer.astro`（自动取当前年份） |

---

## 11. 构建与发布

```bash
npm install              # 依赖（受限环境可加 --ignore-scripts）
npm run dev              # 本地开发 http://localhost:4321
npm run build            # 产出 dist/
npm run preview          # 本地预览构建产物
```

部署（任选其一）：

- **Cloudflare Pages**：仓库连接后 Build command = `npm run build`，输出目录 = `dist`。仓库含 `wrangler.toml`（声明 assets=dist），对 Pages 无害。
- **Vercel / Netlify**：识别 Astro，自动用 `npm run build`，输出 `dist`。
- 注意：若 Cloudflare `npm ci` 报 `Missing ... from lock file`，按第 2 节用官方 registry 重生成 lockfile。

---

## 12. 已知约定 / 坑

- `h2.display .en-line` 是中文标题下的英文小注，英文模式隐藏（避免与 `.t-en` 重复）。
- 得意黑（Smiley Sans Oblique）是**单字重斜体字体**：只建议用于标题/展示；斜体字形存在视觉重心偏差，属于字体现有特征，若明显不适可考虑替换为其他标题字体或按需调整。
- 页面暂无真实作品大图，`[data-parallax]` 暂未启用；未来加入图片时注意补 `loading="lazy"` 与 alt。
- 本项目为纯前端，所有"会变的数据"（人数、Star 偏移等）要么写死、要么存于 `data-*` 属性或代码常量；若未来需要后台可改 → 再引入 Serverless/数据库，届时在本文档补充部署说明。
