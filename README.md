# 🍁 Antigravity × Obsidian 暖棕棱镜美化套件 (`antigravity-maple-theme`)

> 专为 **Google Antigravity 2.x** 与 **Obsidian** 打造的高对比暖棕磨砂视觉套件。集成了双端一致色板、GPU 合成层交互特效、输入栏顶部实时任务/上下文状态条、3 只像素伴读宠物、一键皮肤热切，以及面向 300px 窄侧栏设计的 **Workspace Hub** 知识库看板插件。

---

## 📸 界面效果展示（Screenshots）

> 💡 **截图说明**：以下界面均由本仓库实际构建产物（`dist/claude-warm-frosted.css`、`src/maple-custom.js`、`obsidian/snippets/*.css` 与 `plugins/workspace-hub`）在无头浏览器中使用**虚构示例数据与预设状态**渲染截取，已排除任何真实个人对话与私有笔记信息。

### 1. Antigravity 暖棕深色首页（`claude-warm`）
> 展示左栏小枫叶伴读立绘、主画布羽化秋枫枝蔓与暖灯氛围、输入区双色棱镜流光框、顶部实时上下文药水瓶/缓存状态条、以及停驻在输入框上方的新建像素三宠彩蛋。

![Antigravity 暖棕深色首页](docs/images/antigravity-welcome-dark.png)

### 2. 对话排版、Prism 棱镜卡片与顶部动态进度带
> 展示高对比 Callout 引用框、代码块暖调着色、对话步骤芯片联动（`.ag-maple-step-bar`），以及生成中的 14 圆点呼吸进度、子 Agent 计数与 `⚛ 元素表` 入口。

![对话排版与状态条](docs/images/antigravity-chat-prism.png)

### 3. 羊皮纸浅色预设（`absolutely`）与模型元素周期表弹窗
> 左：适合白天高亮度环境的一键暖白羊皮纸模式；右：点击状态条 `⚛ 元素表` 后呼出的交互式模型能力元素周期表浮窗。

![浅色模式与模型元素周期表](docs/images/antigravity-light-and-ptable.png)

### 4. Workspace Hub 嵌入式侧栏插件三视图
> 原生嵌入 Antigravity 右侧 Sidecar 窄栏，提供 Obsidian 知识库 5 视图（含双链局部星图与全文搜索）、当前对话交付物自动追踪，以及「外观/特效」主窗实时联动控制台。

![Workspace Hub 嵌入式侧栏](docs/images/workspace-hub-sidecar.png)

### 5. Obsidian 双端同款片段效果
> 启用 `obsidian/snippets/` 下的三份 CSS 片段并导入 Style Settings 预设后，Obsidian 侧栏文件夹彩色边框、Callout 玻璃边栏、表格高对比色与右下角暖秋底图与 Antigravity 保持完全一致。

![Obsidian 同款暖棕片段效果](docs/images/obsidian-maple-preview.png)

---

## 🎯 这套工具能解决什么问题？

1. **缓解长时编程与阅读眼疲劳**：将高反差冷白/纯黑底色替换为低饱和可可暖黑（`#110c0a` / `#0b0807`）与暖羊皮纸浅色，正文采用高对比暖奶油色，重点强调使用陶土橙与琥珀金。
2. **双工具视觉割裂**：让主力写笔记软件（Obsidian）与主力 AI IDE（Antigravity）共享同一套色板、Callout 语义高亮和角色氛围，不再频繁经历视觉色差跳变。
3. **补充状态可见性与工作台效率**：在消息输入栏正上方常驻单行紧凑状态条，直观查看上下文占用水位、提示词缓存命中率、模型推荐元素周期表；并在右侧嵌入式 Sidecar 中直接预览 Obsidian 笔记图片与对话产出物，不必反复切窗口。
4. **安全可逆、支持素颜模式**：不修改 Antigravity 核心安装包的 `app.asar`；如果不喜欢人物立绘，可用 `--no-assets` 编译为极简纯色光学磨砂版（体积仅 ~97 KB）。

---

## 🧩 前置依赖（请先安装上游底座）

本仓库遵循「**零侵入外挂热重载**」原则，仅包含主题定制、交互脚本与 Sidecar 插件源码；使用前请按需安装以下上游开源项目（详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)）：

| 组件 | 作用 | 是否必需 |
| --- | --- | --- |
| [`Anarcadia/chuanban-antigravity-theme-patch`](https://github.com/Anarcadia/chuanban-antigravity-theme-patch) (MIT) | 提供 `~/.gemini/antigravity/theme-patch/user/` 热重载加载器（约 2.5s 自动生效）与基础预设变量 | **必需（核心底座）** |
| [`qqxpee/antigravity2-cn`](https://github.com/qqxpee/antigravity2-cn) (MIT) | 提供 Antigravity 顶栏菜单、快捷键面板与原生弹窗完整中文汉化 | 可选 |
| [`AreSet01/antigravity-theme`](https://github.com/AreSet01/antigravity-theme) (MIT) | 把社区 5 套风格化皮肤（`glass` / `matcha` / `phantom` / `doodle` / `pixel`）放入 `user/skins/` 后配合 `switch-skin.mjs` 无损热切 | 可选 |

---

## 🚀 快速安装与使用

需要 **Node.js >= 22**。

### 第一步：克隆并构建 Antigravity 主题

```bash
git clone https://github.com/lzycss/antigravity-maple-theme.git
cd antigravity-maple-theme

# 1）仅在本地 ./dist/ 试编译（不修改任何系统目录，推荐首次验证）
npm run build

# 2）纯界面版：剔除人物/装饰图片，只编译暖棕磨砂光效（CSS 仅 ~97 KB）
npm run build:no-assets

# 3）热安装到 ~/.gemini/antigravity/theme-patch/user/（约 2.5s 自动生效）
npm run install:theme

# 4）随时校验系统热载文件与仓库源码是否一致
npm run check
```

### 第二步：一键切换明暗预设与多皮肤

```bash
node src/switch-skin.mjs status                 # 查看当前激活预设
node src/switch-skin.mjs chuanban claude-warm   # 暖棕深色 + 光学磨砂
node src/switch-skin.mjs chuanban absolutely    # 书卷暖白浅色（白天护眼）
node src/switch-skin.mjs frosted off            # 暂时关闭磨砂与融合层，退回底座原样
node src/switch-skin.mjs glass                  # 切换第三方皮肤（glass/matcha/phantom/doodle/pixel）
```

> 💡 在界面中也可以直接点击输入框右上角的控制胶囊图标、**右键点击像素宠物**，或在 Sidecar 的「外观」标签页内独立开关氛围粒子、鼠标拖尾、像素三宠、元素微标、顶部状态栏与开场动画。

### 第三步：配置 Obsidian 同款样式（可选）

1. 在 Obsidian 社区主题市场安装 **Blue Topaz** 主题与 **Style Settings** 插件。
2. 将 [`obsidian/snippets/`](obsidian/snippets) 中的 3 个 CSS 文件复制到你知识库的 `.obsidian/snippets/` 目录下：
   - `reading-display.css`：高对比 H1–H6 标题阶梯、Callout 玻璃卡片、表格斑马纹与可读行宽。
   - `知识库美化.css`：实色工作区层次、左侧目录彩色边框与前置分类 Emoji。
   - `小枫叶背景.css`：内置去重优化后的 WebP 暖秋羽化底图（如不喜欢背景插画，不启用此片段即可）。
3. 或者复制 [`maple-theme.config.example.json`](maple-theme.config.example.json) 为 `maple-theme.config.local.json`，填入你的 Obsidian Vault 路径后直接运行：
   ```bash
   npm run install:obsidian
   ```
4. 在 Obsidian 设置 → 第三方插件 → **Style Settings** 中点击导入，选择 [`obsidian/style-settings/maple-warm-brown.json`](obsidian/style-settings/maple-warm-brown.json)。
5. 如需自定义左侧顶层目录的 Emoji，修改 `obsidian/snippets/知识库美化.css` 中文件夹名规则即可。

### 第四步：安装 Workspace Hub 嵌入式侧边栏（可选）

详见插件独立说明文档：[`plugins/workspace-hub/README.md`](plugins/workspace-hub/README.md)。

---

## 📁 目录结构一览

```text
antigravity-maple-theme/
├── maple-theme.config.json          # 统一色板、路径模板与素材映射配置
├── maple-theme.config.example.json  # 本地私有配置示例（可复制为 *.local.json）
├── maple-assets/                    # 8 张轻量化压缩 WebP 装饰与立绘素材
├── src/
│   ├── maple-common.mjs             # 公共配置读取与 Base64 资源编码工具
│   ├── build-maple-theme.mjs        # Antigravity 主主题编译与热安装脚本（支持 --no-assets / --install）
│   ├── build-obsidian-maple.mjs     # Obsidian 背景片段编译与变量去重脚本
│   ├── maple-custom.js              # 轻量无侵入交互层（状态条、像素三宠、拖尾、元素表）
│   ├── reinstall-antigravity-theme.mjs # 运行态一致性巡检与一键重装工具
│   └── switch-skin.mjs              # 深浅预设 / 磨砂开关 / 皮肤热切换命令行工具
├── obsidian/
│   ├── snippets/                    # Obsidian 3 份独立 CSS 片段
│   └── style-settings/              # Style Settings 暖棕一键导入 JSON
├── plugins/workspace-hub/           # 嵌入式 Sidecar 知识库/交付物/主题控制面板
└── docs/images/                     # README 示例截图
```

---

## 🛠️ 常见问题与自定义

- **问：如何完全去掉人物插画，只保留纯色磨砂与交互状态条？**
  使用 `npm run build:no-assets`（或热安装时 `node src/build-maple-theme.mjs --no-assets --install`），所有人物插画会自动替换为 1×1 透明占位，CSS 体积从 ~1.3 MB 降至 ~97 KB。
- **问：更新 Antigravity 后主题失效怎么办？**
  若更新覆盖了 `chuanban-antigravity-theme-patch` 入口，只需重新引导底座热重载器，再执行 `npm run install:theme` 或 `node src/reinstall-antigravity-theme.mjs` 即可秒级恢复。
- **问：像素宠物会一直占 CPU 吗？**
  `maple-custom.js` 采用事件驱动与节流循环，且滚动、隐藏标签页或切入省电模式时自动休眠；在「外观」面板关闭对应特效开关后会立即移除 DOM 与定时器。

---

## ⚠️ 形象素材与开源致谢

- `maple-assets/` 与 `obsidian/snippets/小枫叶背景.css` 中的角色插画均为作者使用 AI 辅助生成的原创伴读形象「小枫叶」，**与 Google 或 Anthropic 无任何官方关联**，请勿用于冒充官方品牌标识。
- 本仓库自有代码基于 [MIT License](LICENSE) 开源；引用的设计灵感来源与上游热重载底座版权均归原作者所有，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

**相关配套项目**：[claude-desktop-maple-mods](https://github.com/lzycss/claude-desktop-maple-mods) · [xiaofengye-pet](https://github.com/lzycss/xiaofengye-pet) · [obsidian-daily-widgets](https://github.com/lzycss/obsidian-daily-widgets)
