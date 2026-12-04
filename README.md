# Antigravity × Obsidian 暖棕棱镜美化套件 (`antigravity-maple-theme`)

> **High-contrast Warm Brown & Optical Frosted Glass theme suite for Google Antigravity 2.x and Obsidian**, featuring dynamic SVG/Canvas interactions, 3 pixel companion pets, skin hot-switching, and a 300px workspace/Obsidian Sidecar dashboard.

## ✨ 核心特性

- **双端统一高对比色板**：极夜深棕（`#110c0a` / `#0b0807`）配暖奶油高对比正文，同时完整适配浅色书卷暖白模式（`absolutely` / `light`），缓解长时编程与写作视觉疲劳。
- **光学棱镜磨砂质感**：单层透光毛玻璃输入区与 Callout 卡片、暖琥珀金 × 冰青双色发光边框、512K 呼吸上下文进度槽，结合纯 GPU `transform` 合成层与脏矩形清屏（实测长对话高压场景可稳定 120 FPS）。
- **无侵入动态交互层（`src/maple-custom.js`）**：
  - `Welcome` SVG 笔顺星尘开场动画（按徽章实测中心 0px 对齐）
  - Catmull-Rom 零接缝光标拖尾丝带、代码复制星芒、打字极光涟漪（隐藏或关闭开关时自动休眠零占 CPU）
  - 消息栏上方常驻任务与子 Agent 进度带（`.ag-maple-composer-band`）+ 输入字数/Token 预估徽章
  - 像素三宠互动系统（Maple × 橘猫 × 红枫茶灵，支持贴贴、叠罗汉与 dock 随动；右键可呼出偏好控制面板）
  - 无侵入元素周期表浮窗与模型分级微标
- **Obsidian 协同美化（`obsidian/`）**：
  - `reading-display.css`：双模式六色板与表格/Callout 半透融底
  - `知识库美化.css`：高对比实色层次、彩色边框目录卡、星芒分隔线与磨砂浮层（兼容 `Blue Topaz` + `Style Settings`）
  - `小枫叶背景.css`：多视角/编辑态/空白页羽化融底背景（已通过变量去重优化体积；不想使用立绘时只需关闭此片段）
- **右侧「工作台看板」Sidecar 插件（`plugins/workspace-hub/`）**：
  - 面向 ~300px 窄栏设计的 Obsidian 全库索引（5 视图、全文检索、Markdown 内联图片预览）、本地交付物浏览器与皮肤热切换面板。

---

## 📦 前置依赖（请先安装上游开源底座）

本主题遵循「**不物理篡改 `app.asar`**」的安全原则，通过社区热重载层注入，请先安装对应上游组件（本仓库不包含上游完整源码，详见 [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)）：

1. **必需底座**：[`Anarcadia/chuanban-antigravity-theme-patch`](https://github.com/Anarcadia/chuanban-antigravity-theme-patch)（MIT）——提供 `~/.gemini/antigravity/theme-patch/user/` 热重载守护进程（约 2.5s 热生效）、字体与基础预设。
2. **可选底层汉化**：[`qqxpee/antigravity2-cn`](https://github.com/qqxpee/antigravity2-cn)（MIT）——提供系统菜单、托盘与原生弹窗中文汉化，与本主题完全兼容。
3. **可选多皮肤扩展**：[`AreSet01/antigravity-theme`](https://github.com/AreSet01/antigravity-theme)（MIT）——把 5 套风格化 CSS（`glass`/`matcha`/`phantom`/`doodle`/`pixel`）放入 `~/.gemini/antigravity/theme-patch/user/skins/` 后，即可用本仓库 `switch-skin.mjs` 无损热切。

---

## 🚀 快速开始

### 1. 构建 Antigravity 主题（仅本地编译 / 或直接热安装）

```bash
# 仅本地生成到 dist/（不改动系统目录）
npm run build

# 纯暖棕光学磨砂版（不含人物立绘背景）
npm run build:no-assets

# 构建并热安装到 ~/.gemini/antigravity/theme-patch/user/（约 2.5s 自动生效）
npm run install:theme

# 检查运行态文件与源码是否一致
npm run check
```

### 2. 一键切换主题与皮肤

```bash
node src/switch-skin.mjs status
node src/switch-skin.mjs chuanban claude-warm   # 暖棕深色 + 磨砂
node src/switch-skin.mjs chuanban absolutely    # 书卷暖白浅色
node src/switch-skin.mjs frosted off            # 仅用船板原生样式
node src/switch-skin.mjs glass                  # 切到 AreSet 液态玻璃等 5 套皮肤
```

### 3. 配置 Obsidian 主题与片段

1. 在 Obsidian 中安装社区主题 **Blue Topaz** 与插件 **Style Settings**。
2. 将 `obsidian/snippets/` 下的 CSS 片段复制到你的库 `.obsidian/snippets/`（或配置 `maple-theme.config.local.json` 后执行 `npm run install:obsidian`），按需开启：
   - 仅要高对比配色与排版：开启 `reading-display` + `知识库美化`
   - 需要人物/元素羽化背景：再开启 `小枫叶背景`
3. 在 Style Settings 中导入 `obsidian/style-settings/maple-warm-brown.json`。
4. 如需调整左侧栏顶层文件夹 Emoji，可修改 `obsidian/snippets/知识库美化.css` 第 70–96 行中的目录名称映射。

### 4. 安装工作台看板 Sidecar（可选）

参见 [`plugins/workspace-hub/README.md`](plugins/workspace-hub/README.md)。

---

## ⚠️ 素材与非官方声明

- `maple-assets/` 与 `小枫叶背景.css` 中的「小枫叶」立绘为作者个人创作的 AI 辅助生成原创角色，**与 Anthropic 或 Google 无任何官方隶属关系**。
- 如需无人物的纯界面风格，请使用 `npm run build:no-assets` 并在 Obsidian 中停用 `小枫叶背景.css`。

## 📄 License

本项目源码基于 [MIT License](LICENSE) 开源；兼容集成的第三方上游项目版权归各自原作者所有，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
