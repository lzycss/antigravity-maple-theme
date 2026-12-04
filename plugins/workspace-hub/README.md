# Workspace Hub Sidecar Plugin (`workspace-hub`)

为 Antigravity 2.x 右侧 Sidecar（~300px 窄栏）打造的本地知识库看板与皮肤热切换面板。

## 核心能力
- **Obsidian 知识库 5 视图浏览**：层级树 / 列表 / 双链关系 / 标签 / 健康度整理（断链、孤立笔记、待复核），支持全文检索与窄栏内联图片预览。
- **工作区与对话交付浏览**：按项目、交付物类型浏览与访达定位、引用发给当前 AI 对话。
- **主题与皮肤热切换控制台**：联动 `switch-skin.mjs` 一键切换暖棕深色、书卷浅色或社区皮肤。

## 安装与配置
1. 将本目录复制到 `~/.gemini/config/plugins/workspace-hub`。
2. 复制 `config.example.json` 为 `config.json`（已忽略入库），填入你的 Obsidian Vault 路径与工作区目录（若 iCloud 中仅有一个 Obsidian Vault，可省略自动识别）。
3. 也可通过环境变量配置：`WORKSPACE_HUB_VAULT`、`WORKSPACE_HUB_ROOT`、`WORKSPACE_HUB_PRIVATE_PREFIX`。
4. 如需叠加小枫叶徽章与水印，在主项目目录执行 `node src/build-maple-theme.mjs --install-sidecar`。
