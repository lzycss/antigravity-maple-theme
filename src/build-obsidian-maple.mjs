#!/usr/bin/env node
// 生成 Obsidian「小枫叶背景.css」并可选安装到 Obsidian 知识库 .obsidian/snippets/。
// 用法：
//   node src/build-obsidian-maple.mjs                  仅构建至 dist/小枫叶背景.css
//   node src/build-obsidian-maple.mjs --install        构建并同步到本机 Obsidian snippets 目录
//   node src/build-obsidian-maple.mjs --mode=inline    展开为内联 data URI（默认 dedupe，体积减半）
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { paths, config, assetDataUri } from './maple-common.mjs';

const rawArgs = process.argv.slice(2);
const INSTALL = rawArgs.includes('--install');
const args = Object.fromEntries(
  rawArgs.filter((a) => a.startsWith('--') && a.includes('=')).map((a) => {
    const idx = a.indexOf('=');
    return [a.slice(2, idx), a.slice(idx + 1)];
  })
);
const MODE = args.mode || 'dedupe';
if (!['inline', 'dedupe'].includes(MODE)) throw new Error(`未知 --mode=${MODE}`);

const INPUT_CSS = args.in ? path.resolve(args.in) : paths.obsidianTemplateCss;
const DIST_OUT = path.join(paths.distDir, '小枫叶背景.css');
const OUT_PATH = args.out ? path.resolve(args.out) : DIST_OUT;

const TEA_PORTRAIT = assetDataUri('obsidianTea');
const ELEM_CREST = assetDataUri('crest');
const ELEM_LANTERN = assetDataUri('lantern');
const ELEM_BRANCH = assetDataUri('branch');
const ELEM_HOURGLASS = assetDataUri('hourglass');

const VAR_BLOCK_START = '/* maple-img-vars:start */';
const VAR_BLOCK_END = '/* maple-img-vars:end */';
const DATA_URL_RE = /url\("data:image\/[^"]+"\)/g;

function expandVars(src) {
  const i = src.indexOf(VAR_BLOCK_START);
  if (i === -1) return src;
  const j = src.indexOf(VAR_BLOCK_END);
  const block = src.slice(i, j);
  src = src.slice(0, i) + src.slice(j + VAR_BLOCK_END.length).replace(/^\s+/, '');
  for (const m of block.matchAll(/--(maple-img-[\w-]+):\s*(url\("data:image\/[^"]+"\));/g)) {
    src = src.replaceAll(`var(--${m[1]})`, () => m[2]);
  }
  return src;
}

function dedupeVars(src) {
  const known = new Map(Object.keys(config.assets).map((k) => [`url("${assetDataUri(k)}")`, k]));
  const counts = new Map();
  for (const m of src.matchAll(DATA_URL_RE)) counts.set(m[0], (counts.get(m[0]) || 0) + 1);
  const decls = [];
  let out = src;
  for (const [uri, n] of counts) {
    if (n < 2) continue;
    const name = known.get(uri) || createHash('md5').update(uri).digest('hex').slice(0, 8);
    out = out.replaceAll(uri, `var(--maple-img-${name})`);
    decls.push(`  --maple-img-${name}: ${uri};`);
  }
  if (!decls.length) return out;
  return `${VAR_BLOCK_START}\nbody {\n${decls.join('\n')}\n}\n${VAR_BLOCK_END}\n` + out;
}

function replaceUrlInBlock(src, selectorNeedle, newDataUri) {
  const idx = src.indexOf(selectorNeedle);
  if (idx === -1) throw new Error(`Missing selector block: ${selectorNeedle}`);
  const head = src.slice(0, idx);
  const tail = src.slice(idx);
  const re = /url\("data:image\/[^"]+"\)/;
  if (!re.test(tail)) throw new Error(`No data URI found after: ${selectorNeedle}`);
  return head + tail.replace(re, () => `url("${newDataUri}")`);
}

let css = expandVars(fs.readFileSync(INPUT_CSS, 'utf8'));

css = replaceUrlInBlock(
  css,
  '.workspace-leaf-content[data-type="markdown"][data-mode="source"]:not([data-type="graph"]):not([data-type="canvas"]):not([data-type="excalidraw"]) .view-content:not(:has(.reading-home))::before',
  TEA_PORTRAIT
);

css = css.replace(
  /\/\* 左上[\s\S]*?body:not\(\.color-scheme-options-simplicity-topaz\):is\(\.theme-light, \.theme-dark\) \.workspace-split\.mod-root \.workspace-leaf-content:not\(\[data-type="graph"\]\):not\(\[data-type="canvas"\]\):not\(\[data-type="excalidraw"\]\) \.view-content::after\s*\{[\s\S]*?\}/,
  `/* 左上秋枫暗金枝蔓 + 左下复古琥珀琉璃暖灯（非人物静物元素） */
body:not(.color-scheme-options-simplicity-topaz):is(.theme-light, .theme-dark) .workspace-split.mod-root .workspace-leaf-content:not([data-type="graph"]):not([data-type="canvas"]):not([data-type="excalidraw"]) .view-content::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-repeat: no-repeat, no-repeat;
  background-position: 14px 16px, 20px calc(100% - 18px);
  background-size: 174px 232px, 128px 171px;
}`
);

css = css.replace(
  /body\.theme-dark \.workspace-split\.mod-root \.workspace-leaf-content:not\(\[data-type="graph"\]\):not\(\[data-type="canvas"\]\):not\(\[data-type="excalidraw"\]\) \.view-content::after\s*\{[\s\S]*?\}/,
  `body.theme-dark .workspace-split.mod-root .workspace-leaf-content:not([data-type="graph"]):not([data-type="canvas"]):not([data-type="excalidraw"]) .view-content::after {
  background-image:
    url("${ELEM_BRANCH}"),
    url("${ELEM_LANTERN}");
  opacity: 0.36;
}`
);

css = css.replace(
  /body\.theme-light \.workspace-split\.mod-root \.workspace-leaf-content:not\(\[data-type="graph"\]\):not\(\[data-type="canvas"\]\):not\(\[data-type="excalidraw"\]\) \.view-content::after\s*\{[\s\S]*?\}/,
  `body.theme-light .workspace-split.mod-root .workspace-leaf-content:not([data-type="graph"]):not([data-type="canvas"]):not([data-type="excalidraw"]) .view-content::after {
  background-image:
    url("${ELEM_BRANCH}"),
    url("${ELEM_LANTERN}");
  opacity: 0.24;
}`
);

css = replaceUrlInBlock(css, '.workspace-split.mod-left-split .workspace-leaf-content[data-type="file-explorer"]::before', ELEM_CREST);
css = replaceUrlInBlock(css, '.workspace-drawer-vault-switcher::before', ELEM_CREST);
css = replaceUrlInBlock(css, '.workspace-leaf-content[data-type="empty"] .empty-state-container::before', ELEM_CREST);
css = replaceUrlInBlock(css, '.workspace-split.mod-right-split .workspace-leaf-content[data-type="outline"]::after', ELEM_BRANCH);
css = replaceUrlInBlock(css, '.workspace-split.mod-right-split .workspace-leaf-content:is([data-type="backlink"], [data-type="outgoing-link"])::after', ELEM_HOURGLASS);
css = replaceUrlInBlock(css, '.workspace-split.mod-right-split .workspace-leaf-content:not([data-type="calendar"]):not([data-type="outline"]):not([data-type="backlink"]):not([data-type="outgoing-link"]):not([data-type="all-properties"])::after', ELEM_LANTERN);
css = replaceUrlInBlock(css, '.workspace-split.mod-right-split .workspace-leaf-content[data-type="all-properties"]::after', ELEM_LANTERN);

if (MODE === 'dedupe') css = dedupeVars(css);
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
fs.writeFileSync(OUT_PATH, css, 'utf8');

let installed = [];
if (INSTALL) {
  if (!paths.obsidianSnippetsDir) {
    throw new Error('未能自动识别 Obsidian snippets 目录，请设置环境变量 OBSIDIAN_SNIPPETS_DIR 或编辑 maple-theme.config.local.json');
  }
  fs.mkdirSync(paths.obsidianSnippetsDir, { recursive: true });
  fs.writeFileSync(paths.obsidianMapleCss, css, 'utf8');
  installed.push(paths.obsidianMapleCss);
  for (const name of ['reading-display.css', '知识库美化.css']) {
    const srcSnippet = path.join(path.dirname(paths.obsidianTemplateCss), name);
    if (fs.existsSync(srcSnippet)) {
      const dstSnippet = path.join(paths.obsidianSnippetsDir, name);
      fs.copyFileSync(srcSnippet, dstSnippet);
      installed.push(dstSnippet);
    }
  }
}

console.log(JSON.stringify({
  ok: true,
  mode: MODE,
  wroteTo: OUT_PATH,
  obsidianMapleBytes: Buffer.byteLength(css, 'utf8'),
  installed,
}, null, 2));
