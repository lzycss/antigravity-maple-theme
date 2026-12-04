# Workspace Hub Sidecar Plugin (`workspace-hub`)

为 **Google Antigravity 2.x** 右侧嵌入式 Sidecar 面板（适配 ~300px 窄栏宽度）打造的本地工作台看板：让你无需切出 IDE 即可检索 **Obsidian 知识库**、追踪**当前对话交付物**并实时操控**暖棕主题与交互特效**。

![Workspace Hub 嵌入式侧栏三视图](../../docs/images/workspace-hub-sidecar.png)
*注：上图使用真实 Sidecar 前端页面（`sidecars/workspace_hub/index.html`）配合本地 Mock 接口与虚构示例库渲染。*

## ✨ 核心模块

1. **📚 Obsidian 知识库浏览器**
   - 5 种视图：**层级树 / 卡片列表 / 双链局部星图 / 标签云 / 健康体检**（断链、孤立笔记、标注「需复核」条目与薄弱短笔记）。
   - 支持全文正文搜索、折叠查看章节大纲并点击「读这节」直接把单节内容发给 AI、点击内嵌 `![[图片]]` 或 Markdown 图片直接在窄栏内弹窗预览。
   - 内置隐私目录过滤（默认跳过 `.obsidian` 与配置中指定的私有前缀目录）。
2. **📂 工作区与对话产出追踪**
   - 自动关联当前对话（及最近历史对话）期间写入/发出的交付文件、工程配置与引用笔记。
   - 按 `交付物 / 对话产物 / 工程配置 / 知识笔记` 分类过滤，支持图片缩略图速览、一键「访达定位」或「引用」发送到输入框。
   - 内置安全目录体检，所有清理操作仅调用 `trash` 移入废纸篓，不直接永久删除。
3. **🎨 主题与视觉控制中心**
   - 一键切换 `claude-warm` / `absolutely` / `gruvbox` / `nord` / `tokyo-night` 等预设与暖炭磨砂开关。
   - 与主窗口实时双向通信，独立控制状态栏、氛围粒子、鼠标拖尾、像素三宠、模型元素微标与冬季雪花效果。

## 🚀 安装与配置

1. 将本插件目录复制到本地 Antigravity 插件目录：
   ```bash
   cp -R plugins/workspace-hub ~/.gemini/config/plugins/workspace-hub
   ```
2. **设置知识库与工作区路径**（三选一即可）：
   - **自动识别**：如果 iCloud（`~/Library/Mobile Documents/iCloud~md~obsidian/Documents/`）下只有一个 Obsidian Vault，Sidecar 会自动识别，**无需额外配置**。
   - **配置文件**：复制 [`config.example.json`](config.example.json) 为 `config.json`（已被 `.gitignore` 忽略，避免泄露本地路径），填入 `vaultPath`、`vaultName`、`workspaceRoot`、`privatePrefix`。
   - **环境变量**：设置 `WORKSPACE_HUB_VAULT`、`WORKSPACE_HUB_ROOT`、`WORKSPACE_HUB_PRIVATE_PREFIX`。
3. （可选）如需在看板标题栏左上角叠加小枫叶专属徽章与微透明底图水印，回到仓库根目录执行：
   ```bash
   node src/build-maple-theme.mjs --install-sidecar
   ```
