#!/usr/bin/env node
// 生成 Antigravity 用的 custom.css（素材内联 Base64）并同步 Sidecar 水印。
// 色板、素材清单与路径统一来自 maple-theme.config.json（见 maple-common.mjs）。
// 也可被 reinstall-antigravity-theme.mjs 引入，仅调用 buildUnifiedCss()（不碰 Sidecar）。
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { C, paths, rgba, assetDataUri } from './maple-common.mjs';

export function buildUnifiedCss() {
const HALO_MAIN_IMG = assetDataUri('hero');           // 主画布立绘
const LEFT_SIDEBAR_IMG = assetDataUri('sidebar');     // 左侧栏伴读立绘
const ELEM_CREST = assetDataUri('crest');             // 徽章
const ELEM_LANTERN = assetDataUri('lantern');         // 暖灯
const ELEM_BRANCH = assetDataUri('branch');           // 枝蔓
return `/* ============================================================================
 * user/custom.css — Obsidian「高对比暖棕」× 暖炭磨砂玻璃 × 小枫叶视觉融合层
 * 适配：船板暖纸深色 (claude-warm) 与 书卷暖白 (absolutely)
 * ============================================================================ */

/* ── 一、深色模式 (claude-warm)：全界面统一色板（覆盖 body.dark 高权重变量） ── */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]),
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) body,
html[data-ag-dark-preset="claude-warm"][data-ag-preset] body.dark,
html[data-ag-dark-preset="claude-warm"][data-ag-preset] body.theme-dark,
html[data-ag-dark-preset="claude-warm"][data-ag-preset] body[data-agy-theme].dark {
  --background: ${C.bg} !important;
  --body-background: ${C.bg} !important;
  --content: ${C.bg} !important;
  --shell: ${C.shell} !important;
  --sidebar: ${C.shell} !important;
  --vscode-sideBar-background: ${C.shell} !important;
  --card: ${C.card} !important;
  --card-border: ${C.border} !important;
  --card-edge: ${C.border} !important;
  --border: ${C.border} !important;
  --sidebar-border: ${C.borderSoft} !important;
  --foreground: ${C.fg} !important;
  --secondary-foreground: ${C.fgSecondary} !important;
  --muted-foreground: ${C.fgMuted} !important;
  --placeholder: ${C.placeholder} !important;
  --primary: ${C.primary} !important;
  --primary-foreground: ${C.onPrimary} !important;
  --cta: ${C.primary} !important;
  --link: ${C.primary} !important;
  --color-link: ${C.primary} !important;
  --code-foreground: ${C.codeFg} !important;

  --ag-composer-tray-bg: rgba(18, 13, 10, 0.34) !important;
  --ag-composer-card-bg: transparent !important;
  --ag-seal-chat-border: ${C.sealBorder} !important;
  --ag-seal-chat-hover-border: ${C.sealHoverBorder} !important;
  --ag-seal-chat-focus-border: ${C.primary} !important;
  --ag-send-btn-bg: ${C.primary} !important;
  --ag-send-btn-hover-bg: ${C.primaryHover} !important;
  --ag-sidebar-fg: ${C.fgSecondary} !important;
  --ag-sidebar-row-fg: ${C.fgSecondary} !important;
  --ag-sidebar-selected-fg: ${C.white} !important;
  --ag-sidebar-muted-fg: ${C.fgSidebarMuted} !important;
}

/* 强制统一外壳、顶栏、主画布与右栏背景色（彻底消除 #242320 / #1B1A18 残留色差，放行内置浏览器打孔区域） */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .agy-shell:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]):not([data-has-three-layer-browser-hole="true"]),
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .agy-inset-shell:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]):not([data-has-three-layer-browser-hole="true"]) {
  background-color: ${C.shell} !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane,
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.agy-home,
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .agy-inset-shell > div:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]):not([data-has-three-layer-browser-hole="true"]):not(.browser-hole-ancestor) {
  background-color: ${C.bg} !important;
}

/* 透出主画布小枫叶立绘：覆盖已有会话 (overview-panel-host) 与新建会话 (agy-home) 的内层背景 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane [data-testid="overview-panel-host"],
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane [data-testid="conversation-view"],
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-testid="aux-pane-split"] div.group\\/pane, div.agy-home) .bg-background:not([role="dialog"]):not([role="menu"]):not([role="listbox"]),
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-testid="aux-pane-split"] div.group\\/pane, div.agy-home) [class*="bg-background"]:not([role="dialog"]):not([role="menu"]):not([role="listbox"]) {
  background-color: transparent !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) body:not([data-has-browser-hole="true"]):not([data-has-drawer-browser-hole="true"]):not([data-has-three-layer-browser-hole="true"]) {
  background-color: ${C.bg} !important;
  background-image:
    radial-gradient(920px 440px at 62% -4%, ${rgba(C.primary, '0.08')}, transparent 72%),
    radial-gradient(740px 420px at 90% 98%, rgba(217, 83, 79, 0.04), transparent 70%) !important;
}

/* ── 二、主对话画布（同时作用于已有会话 group/pane 与新建会话 agy-home）：小枫叶立绘 + 秋枫枝蔓 + 琥珀提灯 ── */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane,
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.agy-home {
  position: relative !important;
  isolation: isolate !important;
  overflow: hidden !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane::before,
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.agy-home::before {
  content: "";
  position: absolute;
  top: auto;
  right: -14px;
  bottom: 0;
  width: clamp(340px, 38%, 540px);
  height: min(86%, 720px);
  pointer-events: none;
  z-index: 0;
  background-image: url("${HALO_MAIN_IMG}");
  background-repeat: no-repeat;
  background-position: right bottom;
  background-size: contain;
  opacity: 0.28;
  filter: contrast(1.04) brightness(1.02) saturate(1.05);
  -webkit-mask-image:
    linear-gradient(to left, black 46%, rgba(0, 0, 0, 0.82) 70%, rgba(0, 0, 0, 0.28) 90%, transparent 100%),
    linear-gradient(to bottom, transparent 0%, black 8%, black 94%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(to left, black 46%, rgba(0, 0, 0, 0.82) 70%, rgba(0, 0, 0, 0.28) 90%, transparent 100%),
    linear-gradient(to bottom, transparent 0%, black 8%, black 94%, transparent 100%);
  mask-composite: intersect;
  transform: translateZ(0);
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane::after,
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.agy-home::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    url("${ELEM_BRANCH}"),
    url("${ELEM_LANTERN}");
  background-repeat: no-repeat, no-repeat;
  background-position: 14px 14px, 22px calc(100% - 96px);
  background-size: 168px 224px, 122px 163px;
  opacity: 0.30;
  -webkit-mask-image:
    radial-gradient(240px 260px at 88px 110px, rgba(0, 0, 0, 0.92) 45%, transparent 98%),
    radial-gradient(200px 220px at 82px calc(100% - 172px), rgba(0, 0, 0, 0.96) 52%, transparent 98%);
  mask-image:
    radial-gradient(240px 260px at 88px 110px, rgba(0, 0, 0, 0.92) 45%, transparent 98%),
    radial-gradient(200px 220px at 82px calc(100% - 172px), rgba(0, 0, 0, 0.96) 52%, transparent 98%);
  transform-origin: left center;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane > :not(canvas.ag-maple-ambient-canvas):not(.ag-maple-sidebar-beam),
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.agy-home > :not(canvas.ag-maple-ambient-canvas):not(.ag-maple-sidebar-beam) {
  position: relative;
  z-index: 1;
}

/* ── 三、左侧边栏：极夜深棕 + 小枫叶伴读立绘 + 顶部红枫叶徽记 ── */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar {
  position: relative !important;
  isolation: isolate !important;
  overflow: hidden !important;
  background-color: ${C.shell} !important;
  border-color: ${C.borderSoft} !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar::before {
  content: "";
  position: absolute;
  top: 9px;
  right: 11px;
  width: 22px;
  height: 22px;
  pointer-events: none;
  z-index: 2;
  background-image: url("${ELEM_CREST}");
  background-size: contain;
  background-repeat: no-repeat;
  opacity: 0.92;
  animation: agMapleCrestSway 7s ease-in-out infinite;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 44px;
  height: min(40%, 280px);
  pointer-events: none;
  z-index: 0;
  background-image: url("${LEFT_SIDEBAR_IMG}");
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: contain;
  opacity: 0.30;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 16%, black 90%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 16%, black 90%, transparent 100%);
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar > :not(canvas.ag-maple-sidebar-canvas):not(.ag-maple-sidebar-beam) {
  position: relative;
  z-index: 1;
}

/* 透出左侧伴读小枫叶：清空内部滚动容器不透明底色，仅给吸顶分组头留微透深棕底 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar div.overflow-y-auto {
  background-color: transparent !important;
  background: transparent !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar div.overflow-y-auto .bg-sidebar,
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar [class*="section-header"] {
  background-color: ${rgba(C.shell, '0.92')} !important;
}

/* 左侧栏选中行：书签式暖琥珀高亮 + 悬停微滑流光 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .agy-sidebar-row {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background 0.22s ease, border-color 0.22s ease !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .agy-sidebar-row:hover {
  transform: translateX(3px);
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .agy-sidebar-row[data-selected="true"] {
  background: linear-gradient(90deg, ${rgba(C.primary, '0.22')}, ${rgba(C.primary, '0.05')} 92%) !important;
  border-left: 3px solid ${C.primary} !important;
  box-shadow: inset 0 1px 0 ${rgba(C.highlight, '0.10')}, 0 0 14px -6px ${rgba(C.primary, '0.35')} !important;
  color: ${C.white} !important;
}

/* ── 四、高对比排版与 Obsidian 四色标题系统 ── */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], [data-testid="user-message-content"], .prose, .markdown) {
  color: ${C.fg} !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], [data-testid="user-message-content"], .select-text, .prose, .markdown) :is(strong, b) {
  color: ${C.white} !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) h1 { color: ${C.gold} !important; }
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) h2 { color: ${C.h2} !important; }
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) h3 { color: ${C.h3} !important; }
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) h4 { color: ${C.h4} !important; }

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) a:not(.inline-pill) {
  color: ${C.primary} !important;
  text-decoration: none !important;
  border-bottom: 1px solid ${rgba(C.primary, '0.45')};
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) a:not(.inline-pill):hover {
  color: ${C.primaryHover} !important;
  border-bottom-color: ${C.primaryHover};
}

/* ❖ 菱形暖金分隔线 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) hr {
  position: relative;
  overflow: visible;
  border: 0 !important;
  height: 1px !important;
  margin-block: 1.8em !important;
  background: linear-gradient(90deg, transparent, ${rgba(C.gold, '0.55')}, transparent) !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) hr::after {
  content: "❖";
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 0 10px;
  font-size: 0.85em;
  line-height: 1;
  color: ${C.gold};
  background: ${C.bg};
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .select-text, .prose, .markdown) :not(pre) > code {
  background-color: ${C.codeBg} !important;
  border: 1px solid ${rgba(C.primary, '0.30')} !important;
  color: ${C.primary} !important;
}

/* 引用块、表格与分隔线精细阅读排版（对齐 Obsidian 暖金书房风格） */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) blockquote {
  border-left: 3px solid ${C.primary} !important;
  background: ${rgba(C.primary, '0.06')} !important;
  border-radius: 0 8px 8px 0 !important;
  padding: 8px 14px !important;
  color: ${C.fgSecondary} !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) table {
  border-collapse: collapse !important;
  border: 1px solid ${C.border} !important;
  border-radius: 8px !important;
  overflow: hidden !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) th {
  background: ${rgba(C.primary, '0.11')} !important;
  color: ${C.gold} !important;
  border-color: ${C.border} !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) td {
  border-color: ${C.borderSoft} !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) tr:nth-child(even) td {
  background: ${rgba(C.highlight, '0.022')} !important;
}

/* 左侧边栏按钮微光高光过渡 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar button:hover {
  border-color: ${rgba(C.primary, '0.35')} !important;
}

/* ── 五、统一磨砂卡片、输入台、浮层与暖金滚动条 ── */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) {
  background-color: rgba(26, 19, 15, 0.54) !important;
  backdrop-filter: blur(12px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(12px) saturate(140%) !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) > div,
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) .surface-composer-card,
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) > div.bg-card {
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) > div:is(.pointer-events-none, .absolute, [class*="inset-0"], .voice-glow-ring) {
  background: transparent !important;
  background-color: transparent !important;
  border-bottom: 0 solid transparent !important;
  box-shadow: none !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) > div:is(.pointer-events-none, .absolute, [class*="inset-0"], .voice-glow-ring) + .surface-composer-card {
  border-top-left-radius: calc(var(--nux-composer-frame-radius, 21px) - var(--ag-composer-bw, 2px)) !important;
  border-top-right-radius: calc(var(--nux-composer-frame-radius, 21px) - var(--ag-composer-bw, 2px)) !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) {
  box-shadow:
    inset 0 1px 0 ${rgba(C.highlight, '0.14')},
    0 14px 32px -12px rgba(0, 0, 0, 0.68) !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(
  [role="menu"]:not(:empty),
  [role="listbox"]:not(:empty),
  [role="dialog"],
  .settings-modal-container,
  .ag-metrics-popover,
  [data-radix-popper-content-wrapper] > div
) {
  background-color: rgba(28, 21, 18, 0.80) !important;
  backdrop-filter: blur(12px) saturate(135%) !important;
  -webkit-backdrop-filter: blur(12px) saturate(135%) !important;
  border: 1px solid ${C.popoverBorder} !important;
  box-shadow:
    inset 0 1px 0 ${rgba(C.highlight, '0.14')},
    0 18px 40px -12px rgba(0, 0, 0, 0.76) !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .agy-user-bubble {
  background: linear-gradient(155deg, rgba(40, 29, 23, 0.56), rgba(26, 19, 15, 0.50)) !important;
  border: 1px solid ${C.border} !important;
  color: ${C.fg} !important;
  contain: layout style;
  box-shadow:
    inset 0 1px 0 ${rgba(C.highlight, '0.10')},
    0 6px 18px -10px rgba(0, 0, 0, 0.50) !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(
  [class~="bg-card"]:not(.surface-composer-card):not(.agy-user-bubble),
  [data-markdown-root] pre,
  .prose pre
) {
  background-color: rgba(30, 22, 18, 0.64) !important;
  border-color: ${C.border} !important;
  box-shadow: inset 0 1px 0 ${rgba(C.highlight, '0.07')} !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) button[data-testid="send-button"] {
  background-color: ${C.primary} !important;
  color: ${C.onPrimary} !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) ::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) ::-webkit-scrollbar-thumb {
  background: ${rgba(C.fgSidebarMuted, '0.24')};
  border-radius: 999px;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) ::-webkit-scrollbar-thumb:hover {
  background: ${rgba(C.primary, '0.55')};
}

/* ── 六、浅色模式 (absolutely)：对齐 Obsidian 象牙白高对比 + 柔和融底小枫叶 ── */
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]),
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) body {
  --background: ${C.lightBg} !important;
  --body-background: ${C.lightBg} !important;
  --content: ${C.lightBg} !important;
  --shell: ${C.lightShell} !important;
  --sidebar: ${C.lightShell} !important;
  --foreground: ${C.onPrimary} !important;
  --muted-foreground: ${C.lightMuted} !important;
  --primary: ${C.lightPrimary} !important;
  --border: ${C.lightBorder} !important;
}

html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.agy-home {
  position: relative !important;
  isolation: isolate !important;
  overflow: hidden !important;
  background-color: ${C.lightBg} !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane [data-testid="overview-panel-host"],
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane [data-testid="conversation-view"],
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-testid="aux-pane-split"] div.group\\/pane, div.agy-home) .bg-background:not([role="dialog"]):not([role="menu"]):not([role="listbox"]),
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-testid="aux-pane-split"] div.group\\/pane, div.agy-home) [class*="bg-background"]:not([role="dialog"]):not([role="menu"]):not([role="listbox"]) {
  background-color: transparent !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane::before,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.agy-home::before {
  content: "";
  position: absolute;
  right: -14px;
  bottom: 0;
  width: clamp(340px, 38%, 540px);
  height: min(86%, 720px);
  pointer-events: none;
  z-index: 0;
  background-image: url("${HALO_MAIN_IMG}");
  background-repeat: no-repeat;
  background-position: right bottom;
  background-size: contain;
  opacity: 0.20;
  -webkit-mask-image:
    linear-gradient(to left, black 46%, rgba(0, 0, 0, 0.82) 70%, rgba(0, 0, 0, 0.28) 90%, transparent 100%),
    linear-gradient(to bottom, transparent 0%, black 8%, black 94%, transparent 100%);
  -webkit-mask-composite: source-in;
  mask-image:
    linear-gradient(to left, black 46%, rgba(0, 0, 0, 0.82) 70%, rgba(0, 0, 0, 0.28) 90%, transparent 100%),
    linear-gradient(to bottom, transparent 0%, black 8%, black 94%, transparent 100%);
  mask-composite: intersect;
  transform: translateZ(0);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane::after,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.agy-home::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    url("${ELEM_BRANCH}"),
    url("${ELEM_LANTERN}");
  background-repeat: no-repeat, no-repeat;
  background-position: 14px 14px, 22px calc(100% - 96px);
  background-size: 160px 214px, 114px 152px;
  opacity: 0.20;
  transform-origin: left center;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-testid="aux-pane-split"] div.group\\/pane > :not(canvas.ag-maple-ambient-canvas):not(.ag-maple-sidebar-beam),
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.agy-home > :not(canvas.ag-maple-ambient-canvas):not(.ag-maple-sidebar-beam) {
  position: relative;
  z-index: 1;
}

/* 浅色模式左侧边栏小枫叶徽记、伴读水印、侧栏流光、排版与滚动条对称补全 */
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar {
  position: relative !important;
  isolation: isolate !important;
  overflow: hidden !important;
  background-color: ${C.lightShell} !important;
  border-color: ${C.lightBorder} !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar::before {
  content: "";
  position: absolute;
  top: 9px;
  right: 11px;
  width: 22px;
  height: 22px;
  pointer-events: none;
  z-index: 2;
  background-image: url("${ELEM_CREST}");
  background-size: contain;
  background-repeat: no-repeat;
  opacity: 0.85;
  animation: agMapleCrestSway 7s ease-in-out infinite;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 44px;
  height: min(40%, 280px);
  pointer-events: none;
  z-index: 0;
  background-image: url("${LEFT_SIDEBAR_IMG}");
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: contain;
  opacity: 0.16;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 16%, black 90%, transparent 100%);
  mask-image: linear-gradient(to bottom, transparent 0%, black 16%, black 90%, transparent 100%);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar > :not(canvas.ag-maple-sidebar-canvas):not(.ag-maple-sidebar-beam) {
  position: relative;
  z-index: 1;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar div.overflow-y-auto {
  background-color: transparent !important;
  background: transparent !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .agy-sidebar-row {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), background 0.22s ease !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .agy-sidebar-row:hover {
  transform: translateX(3px);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .agy-sidebar-row[data-selected="true"] {
  background: linear-gradient(90deg, rgba(184, 89, 20, 0.14), rgba(184, 89, 20, 0.03) 92%) !important;
  border-left: 3px solid ${C.lightPrimary} !important;
  box-shadow: 0 0 12px -6px rgba(184, 89, 20, 0.28) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-sidebar-beam {
  background: linear-gradient(
    180deg,
    transparent 0%,
    rgba(184, 89, 20, 0.52) 26%,
    rgba(217, 119, 6, 0.72) 44%,
    rgba(14, 116, 144, 0.56) 68%,
    transparent 100%
  ) !important;
  will-change: transform, opacity;
}

html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) h1 { color: ${C.lightH1} !important; }
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) h2 { color: ${C.lightH2} !important; }
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) h3 { color: ${C.lightH3} !important; }
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) h4 { color: ${C.lightH4} !important; }
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) hr {
  position: relative;
  overflow: visible;
  border: 0 !important;
  height: 1px !important;
  margin-block: 1.6em !important;
  background: linear-gradient(90deg, transparent, rgba(184, 89, 20, 0.40), transparent) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) hr::after {
  content: "❖";
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 0 10px;
  font-size: 0.85em;
  line-height: 1;
  color: ${C.lightPrimary};
  background: ${C.lightBg};
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) blockquote {
  border-left: 3px solid ${C.lightPrimary} !important;
  background: rgba(184, 89, 20, 0.05) !important;
  border-radius: 0 8px 8px 0 !important;
  padding: 8px 14px !important;
  color: #4a3a2f !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([data-markdown-root], .prose, .markdown) th {
  background: rgba(184, 89, 20, 0.08) !important;
  color: #7c380b !important;
  border-color: ${C.lightBorder} !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) ::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) ::-webkit-scrollbar-thumb {
  background: rgba(139, 108, 84, 0.26);
  border-radius: 999px;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) ::-webkit-scrollbar-thumb:hover {
  background: rgba(184, 89, 20, 0.55);
}

html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) > div,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) .surface-composer-card,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) > div.bg-card {
  background-color: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) > div:is(.pointer-events-none, .absolute, [class*="inset-0"], .voice-glow-ring) {
  background: transparent !important;
  background-color: transparent !important;
  border-bottom: 0 solid transparent !important;
  box-shadow: none !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) > div:is(.pointer-events-none, .absolute, [class*="inset-0"], .voice-glow-ring) + .surface-composer-card {
  border-top-left-radius: calc(var(--nux-composer-frame-radius, 21px) - var(--ag-composer-bw, 2px)) !important;
  border-top-right-radius: calc(var(--nux-composer-frame-radius, 21px) - var(--ag-composer-bw, 2px)) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer),
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(
  [role="menu"]:not(:empty),
  [role="listbox"]:not(:empty),
  [role="dialog"]
) {
  background-color: ${rgba(C.lightBg, '0.90')} !important;
  backdrop-filter: blur(10px) saturate(125%) !important;
  -webkit-backdrop-filter: blur(10px) saturate(125%) !important;
  border-color: ${C.lightBorder} !important;
  box-shadow:
    inset 0 1px 0 ${rgba(C.white, '0.85')},
    0 12px 26px -12px ${rgba(C.onPrimary, '0.14')} !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .agy-user-bubble {
  background: linear-gradient(155deg, ${rgba(C.lightBg, '0.95')}, rgba(244, 237, 227, 0.92)) !important;
  border-color: ${C.lightBorder} !important;
  contain: layout style;
  box-shadow:
    inset 0 1px 0 ${rgba(C.white, '0.88')},
    0 6px 18px -10px ${rgba(C.onPrimary, '0.12')} !important;
}

/* ── 七、状态胶囊、消息栏与任务完成进度条精细化美化 ── */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) {
  transition: border-color 0.2s ease, box-shadow 0.22s ease !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):focus-within {
  border-color: ${rgba(C.primary, '0.52')} !important;
  box-shadow:
    inset 0 1px 0 ${rgba(C.white, '0.07')},
    0 0 0 1px ${rgba(C.primary, '0.22')},
    0 14px 36px -14px rgba(0, 0, 0, 0.72) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):focus-within {
  border-color: rgba(184, 89, 20, 0.45) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    0 0 0 1px rgba(184, 89, 20, 0.16),
    0 12px 30px -12px rgba(22, 14, 9, 0.18) !important;
}

/* 实时状态胶囊 (#ag-live-metrics-pill) 与悬浮详情框 (#ag-live-metrics-tooltip) */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#ag-live-metrics-pill, .ag-live-metrics-pill) {
  background: ${rgba(C.glass, '0.74')} !important;
  border: 1px solid ${rgba(C.primary, '0.22')} !important;
  border-radius: 999px !important;
  padding: 2px 8px !important;
  cursor: pointer !important;
  transition: border-color 0.16s ease, background-color 0.16s ease, transform 0.12s ease !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#ag-live-metrics-pill, .ag-live-metrics-pill):hover {
  background: ${rgba(C.primary, '0.14')} !important;
  border-color: ${rgba(C.primary, '0.48')} !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) #ag-live-metrics-tooltip {
  background-color: ${rgba(C.glass, '0.94')} !important;
  backdrop-filter: blur(10px) saturate(125%) !important;
  -webkit-backdrop-filter: blur(10px) saturate(125%) !important;
  border: 1px solid ${rgba(C.primary, '0.28')} !important;
  box-shadow: 0 16px 36px -12px rgba(0, 0, 0, 0.74) !important;
}

/* 消息栏发送按钮微光动效 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-testid="send-button"], .agy-send-button) {
  transition: transform 0.12s ease, filter 0.15s ease, box-shadow 0.18s ease !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([data-testid="send-button"], .agy-send-button):not(:disabled):hover {
  transform: translateY(-0.5px);
  box-shadow: 0 4px 12px -2px ${rgba(C.primary, '0.42')} !important;
}

/* 消息栏字数 / Token 预估徽章 */
.ag-maple-char-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  margin-right: 4px;
  border-radius: 999px;
  font-size: 10.5px;
  line-height: 1.5;
  font-variant-numeric: tabular-nums;
  color: ${C.fgMuted};
  background: rgba(127, 127, 127, 0.10);
  border: 1px solid rgba(127, 127, 127, 0.18);
  pointer-events: none;
  user-select: none;
  white-space: nowrap;
}
.ag-maple-char-badge[data-warn="1"] {
  color: #ffb040;
  border-color: rgba(255, 176, 64, 0.35);
  background: rgba(255, 176, 64, 0.10);
}

/* 任务完成进度条（渐变圆点矩阵，参考 status-band / savvy-progress） */
.ag-maple-step-bar {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: 8px;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(127, 127, 127, 0.08);
  border: 1px solid rgba(127, 127, 127, 0.18);
  vertical-align: middle;
  pointer-events: none;
  user-select: none;
}
.ag-maple-step-dots {
  display: inline-flex;
  align-items: center;
  gap: 2.5px;
}
.ag-maple-dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: rgba(127, 127, 127, 0.28);
  transition: background-color 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
}
.ag-maple-dot[data-state="active"] {
  width: 6.5px;
  height: 6.5px;
  animation: agMaplePulse 1.5s ease-in-out infinite;
}
.ag-maple-step-pct {
  margin-left: 3px;
  font-size: 10.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--muted-foreground, #b8a89a);
}
@keyframes agMaplePulse {
  0%, 100% { transform: scale(1); opacity: 0.85; }
  50% { transform: scale(1.22); opacity: 1; }
}

/* 任务清单步骤项美化 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="step-plan-item"] {
  border-radius: 8px !important;
  transition: background-color 0.15s ease !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="step-plan-item"]:hover {
  background-color: ${rgba(C.primary, '0.07')} !important;
}

/* ── 八、消息栏上方常驻任务与子 Agent 进度条 (.ag-maple-composer-band) ── */
.ag-maple-composer-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 0 6px 7px 6px;
  padding: 6px 11px;
  border-radius: 11px;
  background: linear-gradient(135deg, ${rgba(C.glass, '0.92')} 0%, ${rgba(C.shell, '0.88')} 100%);
  backdrop-filter: blur(10px) saturate(125%);
  -webkit-backdrop-filter: blur(10px) saturate(125%);
  contain: layout style paint;
  border: 1px solid ${rgba(C.primary, '0.24')};
  border-left: 2.5px solid #3ecf8e;
  box-shadow:
    inset 0 1px 0 ${rgba(C.primary, '0.12')},
    0 8px 22px -10px rgba(0, 0, 0, 0.65);
  font-size: 11.5px;
  line-height: 1.4;
  color: ${C.fgSecondary};
  min-width: 0;
  overflow: hidden;
  user-select: none;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}
.ag-maple-composer-band[data-state="run"] {
  border-left-color: ${C.primary};
  box-shadow:
    inset 0 1px 0 ${rgba(C.primary, '0.18')},
    0 8px 24px -10px ${rgba(C.primary, '0.18')};
}
.ag-maple-composer-band[data-state="warn"] {
  border-left-color: #ee5253;
  border-color: rgba(238, 82, 83, 0.35);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-composer-band {
  background: linear-gradient(135deg, ${rgba(C.lightBg, '0.92')} 0%, rgba(244, 237, 227, 0.88) 100%);
  border-color: ${C.lightBorder};
  border-left-width: 2.5px;
  color: ${C.onPrimary};
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 6px 18px -8px rgba(22, 14, 9, 0.16);
}
.ag-maple-band-left {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
  flex: 1 1 auto;
  cursor: pointer;
}
.ag-maple-band-status {
  font-size: 11.5px;
  font-weight: 700;
  color: #3ecf8e;
  flex-shrink: 0;
}
.ag-maple-band-status[data-state="warn"] { color: #ee5253; }
.ag-maple-band-status[data-state="run"] {
  color: ${C.primary};
  animation: agMaplePulse 1.5s ease-in-out infinite;
}
.ag-maple-band-dots {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex-shrink: 0;
}
.ag-maple-band-pct {
  font-size: 11px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: ${C.fg};
  flex-shrink: 0;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-band-pct {
  color: #160e09;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-band-title,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-band-close,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-step-pct {
  color: #5c4637;
}
.ag-maple-band-title {
  font-size: 11px;
  color: ${C.fgMuted};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.ag-maple-band-right {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
}
.ag-maple-metric-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 1.5px 6.5px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  background: rgba(127, 127, 127, 0.11);
  border: 1px solid rgba(127, 127, 127, 0.20);
  color: ${C.fgSecondary};
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}
.ag-maple-metric-chip:hover {
  background: rgba(127, 127, 127, 0.20);
  border-color: ${rgba(C.primary, '0.38')};
}
.ag-maple-metric-chip[data-tone="ok"] {
  color: #3ecf8e;
  background: rgba(62, 207, 142, 0.10);
  border-color: rgba(62, 207, 142, 0.26);
}
.ag-maple-metric-chip[data-tone="warn"] {
  color: #ffb040;
  background: rgba(255, 176, 64, 0.12);
  border-color: rgba(255, 176, 64, 0.34);
}
.ag-maple-metric-chip[data-tone="crit"] {
  color: #ee5253;
  background: rgba(238, 82, 83, 0.12);
  border-color: rgba(238, 82, 83, 0.36);
}
.ag-maple-metric-chip[data-tone="gold"] {
  color: ${C.primary};
  background: ${rgba(C.primary, '0.11')};
  border-color: ${rgba(C.primary, '0.28')};
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-metric-chip {
  color: #4a3a2f;
  background: rgba(22, 14, 9, 0.05);
  border-color: rgba(22, 14, 9, 0.12);
}
.ag-maple-subagent-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 1.5px 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  background: rgba(62, 207, 142, 0.12);
  border: 1px solid rgba(62, 207, 142, 0.30);
  color: #3ecf8e;
  white-space: nowrap;
}
.ag-maple-subagent-pill[data-running="1"] {
  background: ${rgba(C.primary, '0.14')};
  border-color: ${rgba(C.primary, '0.38')};
  color: ${C.primary};
}
.ag-maple-band-close {
  border: none;
  background: transparent;
  color: ${C.fgMuted};
  font-size: 12px;
  line-height: 1;
  padding: 2px 4px;
  border-radius: 5px;
  cursor: pointer;
}
.ag-maple-band-close:hover {
  color: ${C.fg};
  background: rgba(127, 127, 127, 0.16);
}

/* ── 九、Prism 光学玻璃、双色棱镜微光、呼吸上下文槽与阻尼弹簧动效 ── */
:is(.ag-maple-composer-band, #ag-live-metrics-pill, .ag-live-metrics-pill, #ag-live-metrics-tooltip, [role="dialog"], [role="menu"]) {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1) !important;
}

/* 进度条、消息栏、对话气泡与浮窗：通透暖棕玻璃 + 双色棱镜微光（零嵌套高消耗模糊） */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .ag-maple-composer-band {
  background: linear-gradient(135deg, rgba(32, 23, 19, 0.56) 0%, rgba(20, 15, 12, 0.50) 100%) !important;
  backdrop-filter: blur(10px) saturate(135%) !important;
  -webkit-backdrop-filter: blur(10px) saturate(125%) !important;
  border-width: 1.25px !important;
  border-top-color: rgba(255, 204, 136, 0.68) !important;
  border-right-color: rgba(103, 232, 249, 0.52) !important;
  border-bottom-color: rgba(103, 232, 249, 0.44) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 238, 206, 0.30),
    0 6px 20px -6px rgba(103, 232, 249, 0.22),
    0 10px 24px -10px rgba(0, 0, 0, 0.70) !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) {
  background-color: rgba(26, 19, 15, 0.54) !important;
  backdrop-filter: blur(12px) saturate(140%) !important;
  -webkit-backdrop-filter: blur(10px) saturate(125%) !important;
  border-top-color: rgba(255, 198, 128, 0.50) !important;
  border-right-color: rgba(103, 232, 249, 0.38) !important;
  border-bottom-color: rgba(103, 232, 249, 0.34) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 234, 196, 0.22),
    0 0 20px -6px rgba(103, 232, 249, 0.22) !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):focus-within {
  border-color: rgba(255, 194, 120, 0.78) !important;
  border-right-color: rgba(103, 232, 249, 0.62) !important;
  border-bottom-color: rgba(103, 232, 249, 0.56) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 238, 206, 0.32),
    0 0 22px -4px rgba(255, 173, 92, 0.32),
    0 4px 26px -4px rgba(103, 232, 249, 0.28),
    0 12px 30px -14px rgba(0, 0, 0, 0.76) !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) .agy-user-bubble {
  background: linear-gradient(155deg, rgba(42, 30, 23, 0.56), rgba(26, 19, 15, 0.50)) !important;
  border: 1px solid rgba(255, 194, 120, 0.44) !important;
  border-right-color: rgba(103, 232, 249, 0.34) !important;
  border-bottom-color: rgba(103, 232, 249, 0.30) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 234, 196, 0.20),
    0 6px 18px -8px rgba(0, 0, 0, 0.48) !important;
}

/* 立体玻璃质感 512K 上下文呼吸进度槽 (.ag-maple-ctx-vial) */
.ag-maple-ctx-vial {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  background: rgba(12, 10, 9, 0.62);
  border: 1px solid rgba(103, 232, 249, 0.36);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10);
  color: ${C.fgSecondary};
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}
.ag-maple-ctx-vial:hover {
  border-color: rgba(255, 184, 108, 0.62);
  background: rgba(255, 173, 92, 0.14);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ctx-vial {
  background: rgba(255, 253, 249, 0.84);
  border-color: rgba(184, 89, 20, 0.30);
  color: #3d2c20;
}
.ag-maple-vial-track {
  position: relative;
  width: 52px;
  height: 10px;
  padding: 1.5px;
  border-radius: 999px;
  background: rgba(8, 7, 6, 0.68);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.55);
  overflow: hidden;
  flex-shrink: 0;
}
.ag-maple-vial-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #19a7a0 0%, #3ecf8e 52%, #a7f3d0 100%);
  background-size: 180% 100%;
  box-shadow: 0 0 14px rgba(62, 207, 142, 0.88), 0 0 6px rgba(167, 243, 208, 0.75);
  transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1);
  animation: agMapleVialFlow 3.0s ease-in-out infinite;
}
.ag-maple-ctx-vial[data-tone="warn"] {
  border-color: rgba(255, 176, 64, 0.42);
  color: #ffb040;
}
.ag-maple-ctx-vial[data-tone="warn"] .ag-maple-vial-fill {
  background: linear-gradient(90deg, #f59e0b 0%, #fbbf24 60%, #fde68a 100%);
  box-shadow: 0 0 8px rgba(251, 191, 36, 0.5);
}
.ag-maple-ctx-vial[data-tone="crit"] {
  border-color: rgba(238, 82, 83, 0.48);
  color: #ee5253;
}
.ag-maple-ctx-vial[data-tone="crit"] .ag-maple-vial-fill {
  background: linear-gradient(90deg, #dc2626 0%, #ee5253 60%, #fca5a5 100%);
  box-shadow: 0 0 8px rgba(238, 82, 83, 0.55);
}
@keyframes agMapleVialFlow {
  0%, 100% { opacity: 0.88; }
  50% { opacity: 1; }
}

/* ── 十、氛围动效高定增强：纯 GPU transform 流光巡边、双景深秋枫画布、星尘推理滑块与双伴读精灵 ── */
@keyframes agMapleBeamSpin {
  from { transform: translate(-50%, -50%) rotate(0deg); }
  to { transform: translate(-50%, -50%) rotate(360deg); }
}

@keyframes agMapleAuroraPulse {
  0%, 100% {
    opacity: 0.72;
    transform: translateY(0) scaleX(0.98);
  }
  50% {
    opacity: 1;
    transform: translateY(-2px) scaleX(1.02);
  }
}

@keyframes agMapleBandShimmer {
  0% { transform: translate3d(-115%, 0, 0); }
  100% { transform: translate3d(285%, 0, 0); }
}

/* 输入框基础定位与生成态外晕（纯轻量阴影，外发光交由 .ag-maple-beam-glow 承载） */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer),
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer) {
  position: relative !important;
  overflow: visible !important;
  isolation: isolate !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):focus-within {
  box-shadow:
    inset 0 1px 0 rgba(255, 240, 212, 0.34),
    0 0 18px -2px rgba(255, 173, 92, 0.42),
    0 6px 24px -6px rgba(103, 232, 249, 0.30) !important;
}

html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer)[data-ag-generating="1"] {
  box-shadow:
    inset 0 1px 0 rgba(255, 242, 218, 0.44),
    0 0 22px -2px rgba(255, 173, 92, 0.56),
    0 8px 28px -6px rgba(103, 232, 249, 0.40) !important;
}

/* 输入框双色棱镜流光巡边光环 (.ag-maple-beam-ring) —— 静态 mask + 内部 ::before 纯 GPU 旋转，零每帧光栅重绘 */
.ag-maple-beam-ring {
  position: absolute !important;
  inset: -2px !important;
  border-radius: inherit !important;
  padding: 2px !important;
  overflow: hidden !important;
  pointer-events: none !important;
  z-index: 6 !important;
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0) !important;
  -webkit-mask-composite: xor !important;
  mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0) !important;
  mask-composite: exclude !important;
  opacity: 0.72;
  transition: opacity 0.25s ease !important;
}
.ag-maple-beam-ring::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 220%;
  aspect-ratio: 1;
  pointer-events: none;
  transform: translate(-50%, -50%) rotate(35deg);
  background: conic-gradient(
    rgba(255, 173, 92, 0.14) 0deg,
    rgba(255, 208, 107, 0.96) 48deg,
    rgba(255, 158, 94, 0.72) 82deg,
    rgba(103, 232, 249, 0.16) 138deg,
    rgba(103, 232, 249, 0.90) 198deg,
    rgba(240, 156, 162, 0.58) 246deg,
    rgba(255, 173, 92, 0.14) 310deg,
    rgba(255, 173, 92, 0.14) 360deg
  );
  will-change: transform;
}

/* 外层微弱光晕随动（原生渐变羽化，免滤镜重绘） */
.ag-maple-beam-glow {
  position: absolute !important;
  left: 4% !important;
  right: 4% !important;
  bottom: -18px !important;
  height: 32px !important;
  border-radius: 999px !important;
  pointer-events: none !important;
  z-index: 0 !important;
  background: radial-gradient(ellipse at 32% 45%, rgba(255, 173, 92, 0.34) 0%, transparent 66%),
              radial-gradient(ellipse at 68% 45%, rgba(103, 232, 249, 0.26) 0%, transparent 66%) !important;
  opacity: 0.55;
  transition: opacity 0.25s ease !important;
}

:is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):hover .ag-maple-beam-ring,
:is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):focus-within .ag-maple-beam-ring {
  opacity: 0.96 !important;
}
:is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):hover .ag-maple-beam-ring::before,
:is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):focus-within .ag-maple-beam-ring::before {
  animation: agMapleBeamSpin 4.4s linear infinite !important;
}
:is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer):focus-within .ag-maple-beam-glow {
  opacity: 0.92;
  animation: agMapleAuroraPulse 4.4s ease-in-out infinite !important;
}
:is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer)[data-ag-generating="1"] .ag-maple-beam-ring {
  opacity: 1 !important;
  padding: 2.5px !important;
}
:is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer)[data-ag-generating="1"] .ag-maple-beam-ring::before {
  animation: agMapleBeamSpin 2.2s linear infinite !important;
}
:is(#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer)[data-ag-generating="1"] .ag-maple-beam-glow {
  opacity: 1 !important;
  animation: agMapleAuroraPulse 3.0s ease-in-out infinite !important;
}

/* 浅色模式流光略柔化 */
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-beam-ring {
  opacity: 0.56;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-beam-ring::before {
  background: conic-gradient(
    rgba(184, 89, 20, 0.08) 0deg,
    rgba(184, 89, 20, 0.72) 55deg,
    rgba(217, 119, 6, 0.45) 110deg,
    rgba(14, 116, 144, 0.08) 170deg,
    rgba(14, 116, 144, 0.56) 225deg,
    rgba(184, 89, 20, 0.08) 310deg
  );
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-beam-glow {
  opacity: 0.34;
}

/* 运行态顶部进度条扫光（纯 GPU transform 滑动，零重绘） */
.ag-maple-composer-band[data-state="run"]::after {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 52%;
  pointer-events: none;
  background: linear-gradient(105deg, transparent 0%, rgba(255, 208, 107, 0.14) 48%, rgba(103, 232, 249, 0.10) 56%, transparent 100%);
  will-change: transform;
  animation: agMapleBandShimmer 2.8s linear infinite;
}

html[data-ag-areset-skin] .ag-maple-beam-ring,
html[data-ag-areset-skin] .ag-maple-beam-glow,
html[data-ag-preset="native"] .ag-maple-beam-ring,
html[data-ag-preset="native"] .ag-maple-beam-glow {
  display: none !important;
}

/* 推理等级滑块：同时覆盖原生 range、Radix [role="slider"] 与智能识别轨道 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([role="dialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], .popover) input[type="range"],
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-ag-maple-slider-track="1"] {
  -webkit-appearance: none !important;
  appearance: none !important;
  height: 7px !important;
  border-radius: 999px !important;
  background:
    radial-gradient(circle at 14% 50%, rgba(255, 255, 255, 0.72) 0 1px, transparent 1.7px),
    radial-gradient(circle at 38% 35%, rgba(255, 244, 214, 0.78) 0 1.2px, transparent 1.9px),
    radial-gradient(circle at 64% 62%, rgba(103, 232, 249, 0.74) 0 1.1px, transparent 1.8px),
    radial-gradient(circle at 86% 42%, rgba(240, 156, 162, 0.72) 0 1px, transparent 1.7px),
    linear-gradient(90deg, #2b1a12 0%, #8c451b 34%, #e28334 68%, #ffd06b 90%, #fff3d1 100%) !important;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.65), 0 0 14px rgba(255, 173, 92, 0.30) !important;
  outline: none !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([role="dialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], .popover) input[type="range"],
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-ag-maple-slider-track="1"] {
  -webkit-appearance: none !important;
  appearance: none !important;
  height: 7px !important;
  border-radius: 999px !important;
  background:
    radial-gradient(circle at 22% 45%, rgba(255, 255, 255, 0.85) 0 1.1px, transparent 1.8px),
    radial-gradient(circle at 68% 55%, rgba(255, 255, 255, 0.80) 0 1px, transparent 1.7px),
    linear-gradient(90deg, #e7d8c5 0%, #d99b66 42%, #b85914 82%, #7c380b 100%) !important;
  box-shadow: inset 0 1px 2px rgba(80, 48, 22, 0.25) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([role="dialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], .popover) [role="slider"],
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-ag-maple-slider-thumb="1"] {
  background: radial-gradient(circle at 35% 35%, #ffffff 0%, #ffbe78 55%, #b85914 100%) !important;
  border: 1.5px solid #fff8ee !important;
  box-shadow: 0 0 10px rgba(184, 89, 20, 0.55) !important;
}
/* 概览 / 模型配额卡片与热力方格暖枫适应 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="overview-panel-host"] [role="progressbar"],
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="overview-panel-host"] [role="progressbar"] > div {
  border-radius: 999px !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="overview-panel-host"] [role="progressbar"] > div {
  background: linear-gradient(90deg, #ff9e5e 0%, #ffd06b 60%, #67e8f9 100%) !important;
  box-shadow: 0 0 10px rgba(255, 173, 92, 0.36) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-testid="overview-panel-host"] [role="progressbar"] > div {
  background: linear-gradient(90deg, #b85914 0%, #e07c2e 65%, #0e7490 100%) !important;
}
/* 概览仪表盘卡片悬浮微光与原生下拉菜单高亮项雕琢 */
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-testid="overview-panel-host"] [role="tab"][aria-selected="true"] {
  color: #ffd06b !important;
  box-shadow: inset 0 -2px 0 #ffad5c !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([role="menu"], [role="listbox"]) :is([role="menuitem"], [role="option"]) {
  border-radius: 8px !important;
  transition: background-color 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([role="menu"], [role="listbox"]) :is([role="menuitem"], [role="option"]):is(:hover, [data-highlighted], [aria-selected="true"], [data-state="checked"]) {
  background-color: rgba(255, 173, 92, 0.14) !important;
  box-shadow: inset 2px 0 0 #ffd06b !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) :is([role="menu"], [role="listbox"]) :is([role="menuitem"], [role="option"]):is(:hover, [data-highlighted], [aria-selected="true"], [data-state="checked"]) {
  background-color: rgba(184, 89, 20, 0.10) !important;
  box-shadow: inset 2px 0 0 #b85914 !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([role="dialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], .popover) input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none !important;
  appearance: none !important;
  width: 15px !important;
  height: 15px !important;
  border-radius: 50% !important;
  background: radial-gradient(circle at 35% 35%, #ffffff 0%, #ffd06b 52%, #ffad5c 100%) !important;
  border: 1.5px solid #fff7e6 !important;
  box-shadow: 0 0 12px rgba(255, 173, 92, 0.92), 0 0 20px rgba(255, 208, 107, 0.45), 0 1px 4px rgba(0, 0, 0, 0.55) !important;
  cursor: pointer !important;
  transition: transform 0.18s ease, box-shadow 0.18s ease !important;
}
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) :is([role="dialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], .popover) [role="slider"],
html[data-ag-dark-preset="claude-warm"][data-ag-theme-mode="dark"]:not([data-ag-areset-skin]) [data-ag-maple-slider-thumb="1"] {
  background: radial-gradient(circle at 35% 35%, #ffffff 0%, #ffd06b 55%, #ffad5c 100%) !important;
  border: 1.5px solid #fff7e6 !important;
  box-shadow: 0 0 12px rgba(255, 173, 92, 0.92), 0 0 22px rgba(255, 208, 107, 0.45) !important;
}

/* 背景小枫叶立绘、枝蔓暖灯与侧边栏缓慢动态呼吸（纯 GPU transform/opacity，绝不在动画内改动 filter） */
@keyframes agMapleHeroFloat {
  0%, 100% {
    transform: translate3d(0, 0px, 0) scale(1);
  }
  50% {
    transform: translate3d(-4px, -6px, 0) scale(1.012);
  }
}
@keyframes agMapleLanternSway {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
    opacity: 0.28;
  }
  50% {
    transform: translate3d(3px, -4px, 0) rotate(0.55deg);
    opacity: 0.38;
  }
}
@keyframes agMapleSidebarFloat {
  0%, 100% {
    transform: translate3d(0, 0px, 0) scale(1);
    opacity: 0.28;
  }
  50% {
    transform: translate3d(0, -4px, 0) scale(1.012);
    opacity: 0.35;
  }
}
@keyframes agMapleCrestSway {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(-4deg) scale(1);
  }
  50% {
    transform: translate3d(0, -2px, 0) rotate(5deg) scale(1.07);
  }
}
@keyframes agMapleSidebarBeamFlow {
  0%, 100% { transform: translate3d(0, -8px, 0) scaleY(0.96); opacity: 0.48; }
  50% { transform: translate3d(0, 8px, 0) scaleY(1.03); opacity: 0.88; }
}

/* 主画布与两侧边栏内嵌动态秋枫画布（全预设通用绝对定位，防止 morandi/onyx 下进入文档流推挤界面） */
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) :is([data-testid="aux-pane-split"] div.group\\/pane, div.agy-home, [data-main-content-body], [data-side-panel-body]) > canvas.ag-maple-ambient-canvas,
canvas.ag-maple-ambient-canvas,
canvas.ag-maple-sidebar-canvas {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  z-index: 0 !important;
  pointer-events: none !important;
  background: transparent !important;
}
.ag-maple-ambient-host > :not(canvas.ag-maple-ambient-canvas):not(canvas.ag-maple-sidebar-canvas):not(.ag-maple-sidebar-beam) {
  position: relative;
  z-index: 1;
}

/* 两侧边栏垂直极光流光边线 (.ag-maple-sidebar-beam) */
.ag-maple-sidebar-beam {
  position: absolute !important;
  top: 8% !important;
  bottom: 8% !important;
  width: 2px !important;
  pointer-events: none !important;
  z-index: 3 !important;
  border-radius: 999px !important;
  background: linear-gradient(
    180deg,
    transparent 0%,
    rgba(255, 173, 92, 0.72) 22%,
    rgba(255, 208, 107, 0.92) 38%,
    rgba(103, 232, 249, 0.80) 64%,
    rgba(240, 156, 162, 0.56) 80%,
    transparent 100%
  ) !important;
  will-change: transform, opacity;
  animation: agMapleSidebarBeamFlow 8.5s ease-in-out infinite !important;
}
.ag-maple-sidebar-beam[data-side="left"] {
  right: 0 !important;
  left: auto !important;
}
.ag-maple-sidebar-beam[data-side="right"] {
  left: 0 !important;
  right: auto !important;
  animation-delay: -3.2s !important;
}

/* 全屏鼠标彩色光线拖尾画布（移除 mix-blend-mode 避免全视口逐像素回读混色，独立 GPU 图层合成） */
#ag-maple-trail-canvas {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  pointer-events: none !important;
  z-index: 9998 !important;
  background: transparent !important;
  will-change: transform;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) #ag-maple-trail-canvas {
  opacity: 0.88;
}

html[data-ag-areset-skin] canvas.ag-maple-ambient-canvas,
html[data-ag-areset-skin] canvas.ag-maple-sidebar-canvas,
html[data-ag-areset-skin] .ag-maple-sidebar-beam,
html[data-ag-areset-skin] #ag-maple-trail-canvas,
html[data-ag-preset="native"] canvas.ag-maple-ambient-canvas,
html[data-ag-preset="native"] canvas.ag-maple-sidebar-canvas,
html[data-ag-preset="native"] .ag-maple-sidebar-beam,
html[data-ag-preset="native"] #ag-maple-trail-canvas {
  display: none !important;
}

/* ── 十一、Q版小枫叶 × 小橘猫 双人自由拖拽与贴贴互动系统 ── */
.ag-maple-duo-host {
  overflow: visible !important;
}

.ag-maple-dock-guide {
  position: absolute !important;
  left: 8px !important;
  right: 8px !important;
  height: 0 !important;
  border-top: 1px dashed rgba(255, 208, 107, 0.48) !important;
  box-shadow: 0 0 10px rgba(255, 173, 92, 0.35) !important;
  pointer-events: none !important;
  z-index: 25 !important;
  opacity: 0;
  transition: opacity 0.18s ease !important;
}
.ag-maple-dock-guide[data-visible="1"] {
  opacity: 1;
}

.ag-maple-char {
  position: absolute !important;
  z-index: 32 !important;
  display: inline-flex !important;
  align-items: flex-end !important;
  justify-content: center !important;
  background: transparent !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  border: none !important;
  box-shadow: none !important;
  cursor: grab !important;
  user-select: none !important;
  touch-action: none !important;
  pointer-events: auto !important;
  will-change: transform;
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1) !important;
}
.ag-maple-char-maple {
  width: 48px !important;
  height: 46px !important;
}
.ag-maple-char-cat {
  width: 44px !important;
  height: 36px !important;
}
.ag-maple-char-sprout {
  width: 24px !important;
  height: 24px !important;
  z-index: 31 !important;
}
.ag-maple-sprout-steam {
  transform-box: fill-box;
  transform-origin: center bottom;
  animation: agMapleSproutSteam 2.8s ease-in-out infinite;
}
[data-ag-generating="1"] .ag-maple-sprout-steam {
  animation-duration: 1.2s;
}
.ag-maple-char[data-stacked="top"]:not([data-dragging="1"]) {
  z-index: 35 !important;
  animation: agMapleStackBob 2.6s ease-in-out infinite;
}
@keyframes agMapleStackBob {
  0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
  50% { transform: translateY(-2.5px) rotate(1.5deg); }
}
@keyframes agMapleSproutSteam {
  0%, 100% { transform: translateY(0px) scaleY(1); opacity: 0.72; }
  50% { transform: translateY(-1.8px) scaleY(1.16); opacity: 1; }
}
.ag-maple-char svg {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
  pointer-events: none;
  image-rendering: pixelated;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
.ag-maple-char-cat[data-cuddle="1"][data-side="right"] svg {
  transform: scaleX(-1);
}
.ag-maple-char:hover:not([data-dragging="1"]) {
  transform: translateY(-3px) scale(1.06) !important;
  filter: drop-shadow(0 7px 14px rgba(255, 173, 92, 0.34)) !important;
}
.ag-maple-char:active:not([data-dragging="1"]) {
  transform-origin: center bottom !important;
  transform: scale(1.08, 0.90) translateY(1px) !important;
}
.ag-maple-char[data-dragging="1"] {
  cursor: grabbing !important;
  z-index: 40 !important;
  transition: none !important;
  transform: translateY(-6px) scale(1.12) rotate(-4deg) !important;
  filter: drop-shadow(0 12px 18px rgba(255, 173, 92, 0.55)) !important;
}
.ag-maple-char[data-cuddle="1"][data-side="left"]:not([data-dragging="1"]) {
  transform: translateX(3px) rotate(4deg) !important;
}
.ag-maple-char[data-cuddle="1"][data-side="right"]:not([data-dragging="1"]) {
  transform: translateX(-3px) rotate(-4deg) !important;
}
.ag-maple-char[data-cuddle="1"][data-side="left"]:hover:not([data-dragging="1"]) {
  transform: translateX(3px) translateY(-3px) rotate(4deg) scale(1.06) !important;
}
.ag-maple-char[data-cuddle="1"][data-side="right"]:hover:not([data-dragging="1"]) {
  transform: translateX(-3px) translateY(-3px) rotate(-4deg) scale(1.06) !important;
}
.ag-maple-char[data-hop="1"] {
  animation: agMaplePetHop 0.62s cubic-bezier(0.22, 1, 0.36, 1) !important;
}

/* 贴贴模式笑眼切换 */
.ag-maple-char .ag-maple-eye-happy {
  opacity: 0;
}
.ag-maple-char[data-cuddle="1"] .ag-maple-eye-normal {
  opacity: 0;
}
.ag-maple-char[data-cuddle="1"] .ag-maple-eye-happy {
  opacity: 1;
}

/* 像素小宠部件动态 */
.ag-maple-girl-body {
  transform-box: fill-box;
  transform-origin: center bottom;
  animation: agMapleCatBreathe 3.2s ease-in-out infinite;
}
.ag-maple-pet-cat-body {
  transform-box: fill-box;
  transform-origin: center bottom;
  animation: agMapleCatBreathe 3.4s ease-in-out infinite;
}
.ag-maple-pet-tail {
  transform-box: fill-box;
  transform-origin: 15% 85%;
  animation: agMapleTailWag 2.6s ease-in-out infinite;
}
.ag-maple-eye-normal {
  transform-box: fill-box;
  transform-origin: center center;
  animation: agMapleEyeBlink 4.6s ease-in-out infinite;
}
.ag-maple-pet-lantern {
  transform-box: fill-box;
  transform-origin: center center;
  animation: agMapleLanternFloat 2.9s ease-in-out infinite;
}

/* 生成思考中三点像素气泡 */
.ag-maple-think-dots {
  position: absolute;
  bottom: 102%;
  left: 50%;
  transform: translateX(-50%);
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 7px;
  border-radius: 999px;
  background: rgba(28, 20, 16, 0.90);
  border: 1px solid rgba(255, 173, 92, 0.45);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45);
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease;
}
[data-ag-generating="1"] .ag-maple-char-maple .ag-maple-think-dots {
  display: inline-flex;
  opacity: 1;
}
.ag-maple-char-maple:has(.ag-maple-pet-bubble) .ag-maple-think-dots {
  opacity: 0;
}
.ag-maple-think-dots i {
  width: 3px;
  height: 3px;
  border-radius: 1px;
  background: #ffd06b;
}
[data-ag-generating="1"] .ag-maple-char-maple .ag-maple-think-dots i {
  animation: agMapleDotJump 1.1s ease-in-out infinite;
}
.ag-maple-think-dots i:nth-child(2) {
  animation-delay: 0.16s;
  background: #ffad5c;
}
.ag-maple-think-dots i:nth-child(3) {
  animation-delay: 0.32s;
  background: #67e8f9;
}
@keyframes agMapleDotJump {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
  40% { transform: translateY(-3px); opacity: 1; }
}

[data-ag-generating="1"] .ag-maple-girl-body,
[data-ag-generating="1"] .ag-maple-pet-cat-body {
  animation: agMapleCatBreathe 1.05s ease-in-out infinite;
}
[data-ag-generating="1"] .ag-maple-pet-tail {
  animation-duration: 0.95s;
}
[data-ag-generating="1"] .ag-maple-pet-lantern {
  animation-duration: 1.3s;
}

.ag-maple-pet-bubble {
  position: absolute;
  bottom: 108%;
  left: 50%;
  transform: translateX(-50%);
  padding: 5px 10px;
  border-radius: 10px;
  font-size: 11px;
  line-height: 1.35;
  white-space: nowrap;
  color: #fff7eb;
  background: linear-gradient(135deg, rgba(38, 26, 20, 0.95), rgba(22, 15, 12, 0.93));
  border: 1px solid rgba(255, 173, 92, 0.50);
  box-shadow: 0 8px 20px -4px rgba(0, 0, 0, 0.65), 0 0 12px rgba(255, 173, 92, 0.25);
  pointer-events: none;
  z-index: 45;
  animation: agMapleBubbleIn 2.1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-pet-bubble {
  color: #3d2e25;
  background: linear-gradient(135deg, rgba(255, 253, 249, 0.96), rgba(244, 237, 227, 0.96));
  border-color: rgba(184, 89, 20, 0.42);
  box-shadow: 0 8px 18px -4px rgba(22, 14, 9, 0.18), 0 0 10px rgba(184, 89, 20, 0.14);
}
.ag-maple-char:has(.ag-maple-pet-bubble) {
  z-index: 38 !important;
}
.ag-maple-char[data-stacked="bottom"] .ag-maple-pet-bubble {
  bottom: calc(100% + 44px) !important;
}
.ag-maple-char-sprout .ag-maple-pet-bubble {
  left: auto;
  right: -10px;
  bottom: 124%;
  transform: translateX(0);
  animation: agMapleSproutBubbleIn 2.1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}
@keyframes agMapleSproutBubbleIn {
  0% { opacity: 0; transform: translateY(6px) scale(0.92); }
  14% { opacity: 1; transform: translateY(0) scale(1); }
  82% { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(-4px) scale(0.96); }
}

.ag-maple-pet-leaf {
  position: absolute;
  top: 2px;
  left: 50%;
  pointer-events: none;
  font-size: 12px;
  line-height: 1;
  text-shadow: 0 0 8px rgba(255, 173, 92, 0.9);
  z-index: 44;
  animation: agMaplePetLeafFloat 1.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes agMapleCatBreathe {
  0%, 100% { transform: scaleY(1) translateY(0); }
  50% { transform: scaleY(1.038) translateY(-0.8px); }
}
@keyframes agMapleTailWag {
  0%, 100% { transform: rotate(-6deg); }
  50% { transform: rotate(10deg); }
}
@keyframes agMapleEyeBlink {
  0%, 45%, 49%, 100% { transform: scaleY(1); }
  47% { transform: scaleY(0.12); }
}
@keyframes agMapleLanternFloat {
  0%, 100% { transform: translateY(0px) rotate(-3deg); }
  50% { transform: translateY(-4.5px) rotate(3deg); }
}
@keyframes agMaplePetHop {
  0% { transform: translateY(0) scale(1); }
  32% { transform: translateY(-13px) scale(1.14) rotate(4deg); }
  68% { transform: translateY(-2px) scale(0.95) rotate(-2deg); }
  100% { transform: translateY(0) scale(1); }
}
@keyframes agMaplePetLeafFloat {
  0% { opacity: 0; transform: translate(-50%, 4px) scale(0.5) rotate(0deg); }
  20% { opacity: 1; }
  100% { opacity: 0; transform: translate(calc(-50% + var(--dx, -18px)), var(--dy, -36px)) scale(1.12) rotate(var(--rot, 54deg)); }
}
@keyframes agMapleBubbleIn {
  0% { opacity: 0; transform: translate(-50%, 6px) scale(0.92); }
  14% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  82% { opacity: 1; transform: translate(-50%, 0) scale(1); }
  100% { opacity: 0; transform: translate(-50%, -4px) scale(0.96); }
}

html[data-ag-areset-skin] .ag-maple-char,
html[data-ag-areset-skin] .ag-maple-dock-guide,
html[data-ag-areset-skin] .ag-maple-ctrl-pill,
html[data-ag-areset-skin] .ag-maple-panel,
html[data-ag-preset="native"] .ag-maple-char,
html[data-ag-preset="native"] .ag-maple-dock-guide,
html[data-ag-preset="native"] .ag-maple-ctrl-pill,
html[data-ag-preset="native"] .ag-maple-panel {
  display: none !important;
}

/* 优雅流光花体与星耀光束开场欢迎层 */
.ag-maple-boot-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at 50% 44%, rgba(36, 22, 16, 0.95) 0%, rgba(11, 8, 6, 0.98) 100%);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  cursor: pointer;
  opacity: 1;
  transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}
.ag-maple-boot-overlay.is-leaving {
  opacity: 0;
  pointer-events: none;
}
.ag-maple-boot-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.ag-maple-boot-svg {
  position: relative;
  z-index: 2;
  width: min(640px, 86vw);
  height: auto;
  overflow: visible;
  pointer-events: none;
  filter: drop-shadow(0 0 18px rgba(255, 173, 92, 0.62));
}
.ag-maple-boot-stroke {
  fill: none;
  stroke: url(#agMapleBootStrokeGrad);
  stroke-width: 4.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.ag-maple-boot-arc {
  fill: none;
  stroke: url(#agMapleBootArcGrad);
  stroke-width: 2.6;
  stroke-linecap: round;
  opacity: 0.92;
}
.ag-maple-boot-crest {
  opacity: 0;
  transform-box: fill-box;
  transform-origin: center center;
  transform: scale(0.45) rotate(-18deg);
  transition: opacity 0.55s ease, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}
.ag-maple-boot-crest.is-lit {
  opacity: 1;
  transform: scale(1) rotate(0deg);
}
.ag-maple-boot-hint {
  position: relative;
  z-index: 2;
  margin-top: 26px;
  font-size: 11.5px;
  letter-spacing: 0.18em;
  color: rgba(239, 232, 223, 0.68);
  text-shadow: 0 0 12px rgba(255, 173, 92, 0.35);
  opacity: 0;
  animation: agMapleBootFadeIn 0.6s ease 0.45s forwards;
}
@keyframes agMapleBootFadeIn {
  to { opacity: 1; }
}

/* ── 十二、无侵入模型元素小角标、推理档着色、周期表弹窗 & 控制浮窗 ── */
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem] {
  position: relative;
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem]::before {
  content: attr(data-ag-elem);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 21px;
  height: 15px;
  padding: 0 4.5px;
  margin-right: 6px;
  border-radius: 4px;
  font-size: 9.5px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  line-height: 1;
  font-family: "JetBrains Mono", "SF Mono", ui-monospace, monospace;
  color: #fff6e6;
  background: rgba(255, 173, 92, 0.16);
  border: 1px solid rgba(255, 173, 92, 0.45);
  box-shadow: 0 0 8px rgba(255, 173, 92, 0.18);
  flex-shrink: 0;
  vertical-align: middle;
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="H"]::before,
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="1H"]::before {
  color: #9ff4ff;
  background: rgba(103, 232, 249, 0.16);
  border-color: rgba(103, 232, 249, 0.48);
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="C"]::before,
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="6C"]::before {
  color: #ffe39e;
  background: rgba(255, 208, 107, 0.16);
  border-color: rgba(255, 208, 107, 0.50);
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="Ne"]::before,
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="10Ne"]::before {
  color: #ffb8c0;
  background: rgba(240, 156, 162, 0.18);
  border-color: rgba(240, 156, 162, 0.52);
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="Op"]::before,
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="Or"]::before {
  color: #ffcaa0;
  background: rgba(255, 158, 94, 0.18);
  border-color: rgba(255, 158, 94, 0.52);
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-elem="Sn"]::before {
  color: #cce89f;
  background: rgba(180, 212, 132, 0.16);
  border-color: rgba(180, 212, 132, 0.48);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-ag-elem]::before {
  color: #7c380b !important;
  background: rgba(184, 89, 20, 0.10) !important;
  border-color: rgba(184, 89, 20, 0.36) !important;
}

/* 推理等级词流光着色 ([data-ag-tier]) */
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-tier="extra"] {
  background: linear-gradient(90deg, #ffd06b 0%, #f09ca2 52%, #9fe8ff 100%) !important;
  -webkit-background-clip: text !important;
  background-clip: text !important;
  color: transparent !important;
  font-weight: 700 !important;
  text-shadow: 0 0 12px rgba(240, 156, 162, 0.32) !important;
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-tier="high"] {
  color: #ffd06b !important;
  font-weight: 600 !important;
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-tier="medium"] {
  color: #67e8f9 !important;
  font-weight: 600 !important;
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-tier="low"] {
  color: #a6e3b0 !important;
}
html:not([data-ag-areset-skin]):not([data-ag-preset="native"]) [data-ag-tier="new"] {
  color: #ffd06b !important;
  background: rgba(255, 173, 92, 0.15) !important;
  border: 1px solid rgba(255, 173, 92, 0.38) !important;
  border-radius: 5px !important;
  padding: 0 4px !important;
  font-size: 10px !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-ag-tier="extra"] {
  background: linear-gradient(90deg, #b85914 0%, #be185d 55%, #0e7490 100%) !important;
  -webkit-background-clip: text !important;
  background-clip: text !important;
  color: transparent !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-ag-tier="high"] { color: #b85914 !important; }
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-ag-tier="medium"] { color: #0e7490 !important; }
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) [data-ag-tier="low"] { color: #2f6f44 !important; }

/* 状态带中的元素周期表快捷入口按钮 (.ag-maple-ptable-chip) */
.ag-maple-ptable-chip {
  display: inline-flex !important;
  align-items: center !important;
  gap: 3px !important;
  padding: 1.5px 7px !important;
  border-radius: 999px !important;
  font-size: 10.5px !important;
  font-weight: 600 !important;
  cursor: pointer !important;
  color: #ffd06b !important;
  background: rgba(255, 173, 92, 0.12) !important;
  border: 1px solid rgba(255, 173, 92, 0.34) !important;
  transition: transform 0.14s ease, background 0.18s ease, border-color 0.18s ease !important;
  white-space: nowrap !important;
}
.ag-maple-ptable-chip:hover {
  transform: translateY(-1px) !important;
  background: rgba(255, 173, 92, 0.24) !important;
  border-color: rgba(255, 208, 107, 0.72) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ptable-chip {
  color: #7c380b !important;
  background: rgba(184, 89, 20, 0.10) !important;
  border-color: rgba(184, 89, 20, 0.32) !important;
}

/* 可选独立元素周期表模型浮窗 (.ag-maple-ptable) */
.ag-maple-ptable {
  position: fixed !important;
  z-index: 99992 !important;
  width: min(560px, 94vw) !important;
  padding: 14px 15px 12px !important;
  border-radius: 16px !important;
  color: #fbf9f6 !important;
  background: linear-gradient(155deg, rgba(28, 20, 16, 0.97), rgba(14, 10, 9, 0.97)) !important;
  backdrop-filter: blur(10px) saturate(125%) !important;
  -webkit-backdrop-filter: blur(10px) saturate(125%) !important;
  border: 1px solid rgba(255, 173, 92, 0.44) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 238, 206, 0.18),
    0 24px 52px -12px rgba(0, 0, 0, 0.88),
    0 0 28px -8px rgba(103, 232, 249, 0.24) !important;
  font-size: 12px !important;
  user-select: none !important;
}
.ag-maple-ptable-top {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(255, 173, 92, 0.18);
}
.ag-maple-ptable-badge {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, rgba(255, 173, 92, 0.24), rgba(103, 232, 249, 0.16));
  border: 1px solid rgba(255, 208, 107, 0.62);
  box-shadow: 0 0 14px rgba(255, 173, 92, 0.24);
  flex-shrink: 0;
}
.ag-maple-ptable-badge b {
  font-size: 15px;
  line-height: 1.05;
  color: #fff6e6;
}
.ag-maple-ptable-badge small {
  font-size: 9px;
  line-height: 1;
  color: #ffd06b;
}
.ag-maple-ptable-info {
  flex: 1;
  min-width: 0;
}
.ag-maple-ptable-info h4 {
  margin: 0 0 3px;
  font-size: 13.5px;
  font-weight: 700;
  color: #ffd06b;
}
.ag-maple-ptable-info p {
  margin: 0;
  font-size: 11px;
  color: #d4c6b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.ag-maple-ptable-tiers {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-bottom: 10px;
}
.ag-maple-tier-btn {
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 600;
  color: #d4c6b8;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 173, 92, 0.18);
  cursor: pointer;
  transition: all 0.16s ease;
}
.ag-maple-tier-btn:hover {
  color: #ffffff;
  border-color: rgba(255, 208, 107, 0.50);
}
.ag-maple-tier-btn[data-active="1"] {
  color: #fff7eb;
  background: linear-gradient(135deg, rgba(255, 173, 92, 0.34), rgba(103, 232, 249, 0.22));
  border-color: rgba(255, 208, 107, 0.85);
  box-shadow: 0 0 12px rgba(255, 173, 92, 0.32);
}
.ag-maple-ptable-grid {
  display: grid;
  grid-template-columns: repeat(18, minmax(0, 1fr));
  gap: 3px;
  margin-bottom: 10px;
}
.ag-maple-pt-cell {
  height: 27px;
  border-radius: 5px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: "JetBrains Mono", "SF Mono", ui-monospace, monospace;
  border: 1px solid rgba(255, 173, 92, 0.10);
  background: rgba(255, 255, 255, 0.025);
  color: rgba(239, 232, 223, 0.34);
  font-size: 9px;
  line-height: 1;
}
.ag-maple-pt-cell small {
  font-size: 7px;
  opacity: 0.72;
}
.ag-maple-pt-cell[data-empty="1"] {
  background: transparent;
  border-color: transparent;
}
.ag-maple-pt-cell[data-ai="1"] {
  cursor: pointer;
  color: #fff6e6;
  background: linear-gradient(145deg, rgba(255, 173, 92, 0.24), rgba(103, 232, 249, 0.16));
  border: 1px solid rgba(255, 208, 107, 0.56);
  box-shadow: 0 0 10px rgba(255, 173, 92, 0.22);
  font-weight: 700;
  transition: transform 0.14s ease, box-shadow 0.16s ease, border-color 0.16s ease;
}
.ag-maple-pt-cell[data-ai="1"]:hover {
  transform: translateY(-1.5px) scale(1.06);
  border-color: #ffd06b;
  box-shadow: 0 0 14px rgba(255, 208, 107, 0.45);
}
.ag-maple-pt-cell[data-active="1"] {
  background: linear-gradient(145deg, rgba(255, 208, 107, 0.42), rgba(103, 232, 249, 0.34)) !important;
  border-color: #fff3d1 !important;
  box-shadow: 0 0 16px rgba(255, 208, 107, 0.62) !important;
}
.ag-maple-ptable-slots {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 173, 92, 0.16);
}
.ag-maple-pt-slot {
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 11px;
  color: #efe8df;
  background: rgba(255, 173, 92, 0.10);
  border: 1px solid rgba(255, 173, 92, 0.26);
  cursor: pointer;
  transition: all 0.14s ease;
}
.ag-maple-pt-slot:hover {
  background: rgba(255, 173, 92, 0.22);
  border-color: rgba(255, 208, 107, 0.60);
}
.ag-maple-pt-slot[data-active="1"] {
  color: #ffd06b;
  background: rgba(255, 173, 92, 0.26);
  border-color: rgba(255, 208, 107, 0.85);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ptable {
  color: #2b1d14 !important;
  background: linear-gradient(155deg, rgba(255, 253, 249, 0.97), rgba(244, 237, 227, 0.97)) !important;
  border-color: rgba(184, 89, 20, 0.36) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ptable-info h4 { color: #b85914; }
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ptable-info p { color: #5c4637; }
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-pt-cell {
  color: rgba(61, 46, 37, 0.42);
  border-color: rgba(184, 89, 20, 0.12);
  background: rgba(184, 89, 20, 0.03);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-pt-cell[data-empty="1"] {
  background: transparent;
  border-color: transparent;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-pt-cell[data-ai="1"] {
  color: #7c380b;
  background: linear-gradient(145deg, rgba(184, 89, 20, 0.16), rgba(14, 116, 144, 0.12));
  border-color: rgba(184, 89, 20, 0.45);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-tier-btn,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-pt-slot {
  color: #3d2e25;
  background: rgba(184, 89, 20, 0.06);
  border-color: rgba(184, 89, 20, 0.22);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-tier-btn[data-active="1"],
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-pt-slot[data-active="1"] {
  color: #7c380b;
  background: rgba(184, 89, 20, 0.18);
  border-color: rgba(184, 89, 20, 0.65);
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ptable-badge {
  background: linear-gradient(135deg, rgba(184, 89, 20, 0.14), rgba(14, 116, 144, 0.10)) !important;
  border-color: rgba(184, 89, 20, 0.56) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ptable-badge b {
  color: #7c380b !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ptable-badge small {
  color: #b85914 !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-pt-cell[data-active="1"] {
  color: #7c380b !important;
  background: linear-gradient(145deg, rgba(184, 89, 20, 0.28), rgba(14, 116, 144, 0.18)) !important;
  border-color: #b85914 !important;
  box-shadow: 0 0 10px rgba(184, 89, 20, 0.28) !important;
}
html[data-ag-areset-skin] .ag-maple-ptable,
html[data-ag-areset-skin] .ag-maple-ptable-chip,
html[data-ag-preset="native"] .ag-maple-ptable,
html[data-ag-preset="native"] .ag-maple-ptable-chip {
  display: none !important;
}

/* 隐藏双宠时的迷你召回微标 */
.ag-maple-ctrl-pill {
  position: absolute !important;
  top: -22px !important;
  right: 14px !important;
  z-index: 30 !important;
  width: 22px !important;
  height: 22px !important;
  border-radius: 999px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 12px !important;
  cursor: pointer !important;
  background: rgba(28, 20, 16, 0.72) !important;
  border: 1px solid rgba(255, 173, 92, 0.35) !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4) !important;
  opacity: 0.65;
  transition: opacity 0.2s ease, transform 0.2s ease !important;
}
.ag-maple-ctrl-pill:hover {
  opacity: 1;
  transform: scale(1.12);
}

/* 小枫叶特效控制浮窗 (.ag-maple-panel) */
.ag-maple-panel {
  position: fixed !important;
  z-index: 99990 !important;
  width: 248px !important;
  padding: 12px !important;
  border-radius: 14px !important;
  color: #fbf9f6 !important;
  background: linear-gradient(155deg, rgba(30, 22, 18, 0.96), rgba(16, 12, 10, 0.96)) !important;
  backdrop-filter: blur(10px) saturate(125%) !important;
  -webkit-backdrop-filter: blur(10px) saturate(125%) !important;
  border: 1px solid rgba(255, 173, 92, 0.42) !important;
  box-shadow:
    inset 0 1px 0 rgba(255, 238, 206, 0.16),
    0 20px 44px -10px rgba(0, 0, 0, 0.85),
    0 0 24px -8px rgba(255, 173, 92, 0.25) !important;
  font-size: 12px !important;
  user-select: none !important;
}
.ag-maple-panel-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  padding-bottom: 7px;
  border-bottom: 1px solid rgba(255, 173, 92, 0.18);
  font-weight: 600;
  color: #ffd06b;
}
.ag-maple-panel-close {
  border: none;
  background: transparent;
  color: #d4c6b8;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  padding: 2px 5px;
  border-radius: 6px;
}
.ag-maple-panel-close:hover {
  background: rgba(255, 173, 92, 0.16);
  color: #ffffff;
}
.ag-maple-panel-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 2px;
  color: #efe8df;
  cursor: pointer;
}
.ag-maple-panel-row:hover {
  color: #ffffff;
}
.ag-maple-switch {
  position: relative;
  width: 32px;
  height: 17px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 173, 92, 0.25);
  transition: background 0.2s ease, border-color 0.2s ease;
  flex-shrink: 0;
}
.ag-maple-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #d4c6b8;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease;
}
.ag-maple-switch[data-on="1"] {
  background: rgba(255, 173, 92, 0.36);
  border-color: rgba(255, 208, 107, 0.72);
}
.ag-maple-switch[data-on="1"]::after {
  transform: translateX(15px);
  background: #ffd06b;
  box-shadow: 0 0 8px rgba(255, 208, 107, 0.75);
}
.ag-maple-panel-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 173, 92, 0.16);
}
.ag-maple-panel-btn {
  padding: 5px 8px;
  border-radius: 8px;
  font-size: 11px;
  color: #efe8df;
  background: rgba(255, 173, 92, 0.10);
  border: 1px solid rgba(255, 173, 92, 0.28);
  cursor: pointer;
  transition: background 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
}
.ag-maple-panel-btn:hover {
  background: rgba(255, 173, 92, 0.24);
  border-color: rgba(255, 208, 107, 0.65);
  transform: translateY(-1px);
}
.ag-maple-panel-btn-wide {
  grid-column: span 2;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-panel {
  color: #2b1d14 !important;
  background: linear-gradient(155deg, rgba(255, 253, 249, 0.96), rgba(244, 237, 227, 0.96)) !important;
  border-color: rgba(184, 89, 20, 0.34) !important;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-panel-hd {
  color: #b85914;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-panel-row,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-panel-btn {
  color: #3d2e25;
}
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-ctrl-pill,
html[data-ag-preset="absolutely"][data-ag-theme-mode="light"]:not([data-ag-areset-skin]) .ag-maple-think-dots {
  background: rgba(255, 251, 244, 0.94) !important;
  border-color: rgba(184, 89, 20, 0.38) !important;
}

/* ── 十三、丝滑性能优化隔离与省电模式 ── */
[data-testid="agent-response"],
.ag-maple-step-bar,
.ag-maple-char-badge {
  contain: layout style;
}

html[data-ag-perf="eco"] :is(
  [data-testid="aux-pane-split"] div.group\\/pane::before,
  [data-testid="aux-pane-split"] div.group\\/pane::after,
  div.agy-home::before,
  div.agy-home::after,
  div.bg-sidebar::before,
  div.bg-sidebar::after,
  .ag-maple-sidebar-beam
) {
  animation: none !important;
}
html[data-ag-perf="eco"] :is(
  #antigravity\\.agentSidePanelInputBox,
  [id="antigravity.agentSidePanelInputBox"],
  .ag-maple-composer-band,
  [role="menu"],
  [role="dialog"],
  #ag-live-metrics-tooltip
) {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
`;
}

function updateSidecar() {
const SIDECAR_HTML = paths.antigravitySidecarHtml;
if (!SIDECAR_HTML || !fs.existsSync(SIDECAR_HTML)) return 0;
const ELEM_CREST = assetDataUri('crest');
const RIGHT_MINI_IMG = assetDataUri('sidecar');
// 更新 Sidecar index.html：加入顶部动态红枫水晶星环徽章 + 缓慢呼吸右下角小枫叶立绘水印
let html = fs.readFileSync(SIDECAR_HTML, 'utf8');
// 替换 .dot 样式为带微光呼吸与摇曳的红枫水晶星环徽章
html = html.replace(
  /\.dot\s*\{[\s\S]*?\}/,
  `.dot {
      width: 22px;
      height: 22px;
      flex-shrink: 0;
      background-image: url("${ELEM_CREST}");
      background-size: contain;
      background-repeat: no-repeat;
      background-position: center;
      animation: mapleSidecarCrest 7s ease-in-out infinite;
    }`
);

const sidecarWatermarkBlock = `/* maple-watermark */
    @keyframes mapleSidecarCrest {
      0%, 100% { transform: rotate(-4deg) scale(1); }
      50% { transform: rotate(5deg) scale(1.08); }
    }
    @keyframes mapleSidecarFloat {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.24; }
      50% { transform: translate3d(-2px, -6px, 0) scale(1.015); opacity: 0.33; }
    }
    body::after {
      content: "";
      position: fixed;
      right: 2px;
      bottom: 2px;
      width: 176px;
      height: 235px;
      pointer-events: none;
      z-index: 0;
      background-image: url("${RIGHT_MINI_IMG}");
      background-size: contain;
      background-repeat: no-repeat;
      background-position: right bottom;
      opacity: 0.26;
      -webkit-mask-image: linear-gradient(to top left, black 38%, rgba(0, 0, 0, 0.72) 74%, transparent 100%);
      mask-image: linear-gradient(to top left, black 38%, rgba(0, 0, 0, 0.72) 74%, transparent 100%);
      animation: mapleSidecarFloat 12s ease-in-out infinite;
    }`;

// 确保 body 有伪元素小枫叶水印与动画，支持幂等覆盖更新
if (html.includes('/* maple-watermark */')) {
  html = html.replace(
    /\/\*\s*maple-watermark\s*\*\/[\s\S]*?body::after\s*\{[\s\S]*?\}/,
    sidecarWatermarkBlock
  );
} else {
  html = html.replace(
    'body {\n      padding: 14px 12px 20px !important;\n    }',
    `body {
      position: relative;
      isolation: isolate;
      padding: 14px 12px 20px !important;
    }

    ${sidecarWatermarkBlock}

    .header, .tabs, .panel, .toast {
      position: relative;
      z-index: 1;
    }`
  );
  // 让卡片稍微带一点透明磨砂，以便透出底部的柔和迷你小枫叶又不遮文字
  html = html.replace(
    '--hub-card: #1b1411;',
    '--hub-card: rgba(27, 20, 17, 0.88);'
  );
}

fs.writeFileSync(SIDECAR_HTML, html, 'utf8');
return Buffer.byteLength(html, 'utf8');
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const DO_INSTALL = process.argv.includes('--install');
  const DO_SIDECAR = DO_INSTALL || process.argv.includes('--install-sidecar');
  const unifiedCss = buildUnifiedCss();
  fs.mkdirSync(path.dirname(paths.projectCssOut), { recursive: true });
  fs.writeFileSync(paths.projectCssOut, unifiedCss, 'utf8');

  let jsContent = '';
  let jsBytes = 0;
  if (paths.projectJsSrc && fs.existsSync(paths.projectJsSrc)) {
    jsContent = fs.readFileSync(paths.projectJsSrc, 'utf8');
    jsBytes = Buffer.byteLength(jsContent, 'utf8');
    fs.writeFileSync(path.join(path.dirname(paths.projectCssOut), 'maple-custom.js'), jsContent, 'utf8');
  }

  let installed = [];
  if (DO_INSTALL) {
    fs.mkdirSync(path.dirname(paths.antigravityUserCss), { recursive: true });
    fs.writeFileSync(paths.antigravityUserCss, unifiedCss, 'utf8');
    installed.push(paths.antigravityUserCss);
    if (jsContent && paths.antigravityUserJs) {
      fs.writeFileSync(paths.antigravityUserJs, jsContent, 'utf8');
      installed.push(paths.antigravityUserJs);
    }
  }
  const sidecarBytes = DO_SIDECAR ? updateSidecar() : 0;
  console.log(JSON.stringify({
    ok: true,
    outCss: paths.projectCssOut,
    cssBytes: Buffer.byteLength(unifiedCss, 'utf8'),
    jsBytes,
    sidecarBytes,
    installed,
  }, null, 2));
}
