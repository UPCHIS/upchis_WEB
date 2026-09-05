# UPCHIS · 工作室官网（技术文档）

私有仓库 · 仅作开发/维护用途。面向本项目协作者，内容偏实现细节而非对外介绍。

## 项目形态

- **静态站**：Astro 7，`output: "static"`，构建产物在 `dist/`。
- **无 UI 框架 / 无 Tailwind**：全部样式为原生 CSS，集中于 `src/styles/global.css` 的设计 token 与组件类。
- **动效**：GSAP 3 + ScrollTrigger；首屏 hero 的"字标进胶囊"为手写逐帧线性驱动（不经过 GSAP 平滑），保证滚动跟手。

## 运行

```bash
npm install          # 沙箱/受限环境加 --ignore-scripts 亦可（无 postinstall）
npm run dev          # http://localhost:4321
npm run build        # → dist/
npm run preview
```

## 目录与职责

```
src/
├─ layouts/Base.astro        # <html> 骨架：meta、favicon、字体、全局 CSS 引入；
│                            #   注入 html.js 标记（渐进增强开关）；插入 .kraft-grain 噪点层
├─ pages/index.astro        # 首页组装 + 页级 GSAP 脚本：
│                            #   ① section 标题组遮罩入场 ② [data-reveal] 各自进场
│                            #   ③ 统计数字计数 ④ [data-parallax] 视差
├─ components/
│  ├─ MorphHeader.astro     # ① 语言切换（按钮 + localStorage + meta 同步）
│  │                        # ② 首屏 opening（GSAP，仅动效允许时）
│  │                        # ③ hero→胶囊 morph（scrollY 线性直读）
│  ├─ About.astro           # 关于区块：slogan/文案/统计/能力词条
│  ├─ Contact.astro         # 联系区块（邮箱为占位常量）
│  └─ Footer.astro          # 页脚
└─ styles/global.css        # 全部设计 token 与样式（唯一的样式文件）
public/translate-you.svg    # 语言切换按钮图标（SVG 翻译图标；原始源文件已并入此处）
docs/reference/             # 设计参考截图（仅内部查阅，不入构建）
```

## 双语文案系统（中/EN）

切换按钮在胶囊导航内（`.lang-switch`，仅 SVG 图标）。

**模式状态存在 `<html>` 上：**

| 模式 | `html` 状态 | 显示内容 |
| --- | --- | --- |
| 中文（默认） | 无 `data-lang` | `.zh` 为主文案，`.en` 作小字/标签并置 |
| 英文 | `lang="en" data-lang="en"` | `.zh` 全部隐藏，`.en` 转正为主排版 |

**内容标注约定（写文案时遵守）：**

- `.zh`：中文正文/主文案。英文模式被隐藏。
- `.en`：英文点缀或标签（导航、eyebrow、词条、slogan 行），中文模式以小字出现，英文模式转正。
- `.t-zh` / `.t-en`：区块大标题二选一（`h2.display` 内，同容器不同语言版本）。
- `data-en-only`：仅在英文模式展示的整段英文正文；中文模式隐藏，避免与中文段重复堆叠。
- 切换逻辑：`src/components/MorphHeader.astro` 顶部 `applyLang()`，记忆键 `upchis-lang`。
- 语言切换后需重测 morph 落点（中英文导航宽度不同），已通过 `morphRefresh()` 双 rAF 兜底处理。

## 首屏 morph（hero 大字 → 胶囊 logo）

位于 `MorphHeader.astro`，**不依赖 GSAP 滚动插值**：

- `measure()` 计算：巨型字初始中心 `S`、胶囊品牌字中心 `E`（读 `getBoundingClientRect`）、缩放比 `scaleMin = brandFontSize / megaFontSize`。
- `anchorMega()` 把 h1 锚定为 `fixed`，中心落在 `S`，消除 CSS `translate(-50%,-50%)` 影响。
- `render(scrollY)`：`p = clamp(scrollY / range)`（range ≈ hero 高度），`dx/dy/scale` 全部是 `p` 的线性函数；滚动多少、字标走多少。
- 字标本身即最终 logo，无第二个文字元素替换；胶囊内占位品牌字在 JS morph 模式下 `opacity:0`（保留宽度参与布局测量）。
- opening 期间 `introActive=true` 会令 `render()` 跳过 mega，避免 GSAP 与手写驱动互相覆盖；完成后交还。
- 刷新于页面中部时跳过 opening，直接进入 morph 状态。

**可调参数**（`MorphHeader.astro`）：

| 参数 | 作用 |
| --- | --- |
| `range`（`measure()` 内） | 完整 morph 所需滚动距离；调小则字标更快到位 |
| `(p - 0.04) / 0.5` | 胶囊开始下滑时机/速度 |
| `(p - 0.62) / 0.28` | 导航链接渐显窗口 |
| `buildIntro()` 中各 `duration/ease` | 首屏开场节奏 |

## 滚动动效（`index.astro`）

- 每个 `section.block`：眉题 → 标题组（`clipPath` 揭开 + `yPercent` 大幅入场）→ 其余 `[data-reveal]` 元素各自以自身为 trigger 进场（因 About 内嵌多组内容，子项不绑定父节 timeline，避免"未滚到先播完"）。
- `[data-count-to="N"]`：滚动到视口后从 0 计数至 N（`stats-row` 中的 10+ / 5 人）。
- `[data-parallax]`：轻视差（当前未用于实际图片，属预留钩子）。
- 全部分支受 `prefers-reduced-motion` 保护；无 JS 时内容保持可见（隐藏态由 JS 动态写入，非 CSS 固定）。

## 视觉系统（global.css）

- 设计 token 集中在 `:root`：`--paper`（牛皮纸底）、`--ink`、`--ink-soft`、`--ink-faint`、`--line`、`--accent`（强调色）、字体栈、间距节奏。
- 牛皮纸质感 = body 多层渐变底色 + `.kraft-grain`（内联 SVG turbulence 噪点，`opacity:0.05`，滚动时随 `scrollY * -0.12` 位移）。噪点层 `z-index:0`；`#main/.site-foot` 等 `z-index:1`，胶囊 `100`，mega `120`。
- 图标禁止手写 SVG（沿用既有 PNG/库图标或项目内 SVG 资源）；本项目图标仅 `public/translate-you.svg` 与 favicon。

## 修改清单（高频）

| 想改 | 位置 |
| --- | --- |
| 合作邮箱 | `Contact.astro` 顶部 `const email`（占位） |
| 统计数字 / 词条 / slogan | `About.astro`：`data-count-to`、`caps` 数组、`.t-zh/.t-en` |
| 全站配色 | `global.css` `:root` |
| 区块文案 | 各组件 `.zh/.en` 文本（双语同处，注意 `data-en-only` 结构） |
| 语言图标 | `public/translate-you.svg` |
| 页脚年份 | `Footer.astro` 自动取当前年份 |

## 已知约定/坑

- `h2.display .en-line` 是中文标题下的英文小注，英文模式（`data-lang=en`）会被隐藏（避免与 `.t-en` 重复）。
- 调整 `About` 内文案层次时，保持"词条/数据"与"段落文案"结构分离，避免又退回"与能力列表内容重复"的旧问题。
- 页面无真实作品/图片资源，`[data-parallax]` 暂未使用；若加入大图注意补 `loading="lazy"` 与 alt。
