# 小枫叶视觉素材说明 (`maple-assets/`)

- 本目录包含 8 张轻量化 WebP 透明图（4 张角色半身立绘 + 4 张静物装饰元素）。
- **角色声明**：「小枫叶」为作者个人创作并由 AI 辅助生成的原创拟人角色形象，**非 Anthropic / Google 官方角色或商标**。
- **自定义替换 / 无立绘模式**：
  - 如只想使用纯粹的「高对比暖棕 × 光学磨砂」主题与动态特效、不需要人物立绘，构建时加上 `--no-assets` 即可：
    ```bash
    npm run build:no-assets
    ```
  - 如想换成你自己的角色或极简贴图，按 `maple-theme.config.json` 中 `assets` 的键名替换对应 `.webp` 文件后重新执行 `npm run build` 即可。
