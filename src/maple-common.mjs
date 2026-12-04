// 共用配置加载：优先 maple-theme.config.local.json，其次 maple-theme.config.json，支持环境变量覆盖。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC_DIR = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_DIR = path.resolve(SRC_DIR, '..');
export const CONFIG_PATH = path.join(PROJECT_DIR, 'maple-theme.config.json');
export const LOCAL_CONFIG_PATH = path.join(PROJECT_DIR, 'maple-theme.config.local.json');

const baseConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
const localConfig = fs.existsSync(LOCAL_CONFIG_PATH)
  ? JSON.parse(fs.readFileSync(LOCAL_CONFIG_PATH, 'utf8'))
  : {};

export const config = {
  ...baseConfig,
  ...localConfig,
  paths: { ...baseConfig.paths, ...(localConfig.paths || {}) },
  assets: { ...baseConfig.assets, ...(localConfig.assets || {}) },
  palette: { ...baseConfig.palette, ...(localConfig.palette || {}) },
};

export function expandPath(p) {
  if (!p) return '';
  if (p.startsWith('~/')) return path.join(process.env.HOME || '', p.slice(2));
  return path.isAbsolute(p) ? p : path.join(PROJECT_DIR, p);
}

function detectObsidianSnippetsDir() {
  if (process.env.OBSIDIAN_SNIPPETS_DIR) return expandPath(process.env.OBSIDIAN_SNIPPETS_DIR);
  if (process.env.OBSIDIAN_VAULT_DIR) return path.join(expandPath(process.env.OBSIDIAN_VAULT_DIR), '.obsidian', 'snippets');
  const configured = config.paths.obsidianSnippetsDir;
  if (configured && configured !== 'auto') return expandPath(configured);

  const icloudDocs = path.join(
    process.env.HOME || '',
    'Library',
    'Mobile Documents',
    'iCloud~md~obsidian',
    'Documents'
  );
  if (!fs.existsSync(icloudDocs)) return '';
  try {
    const vaults = fs.readdirSync(icloudDocs, { withFileTypes: true })
      .filter((d) => d.isDirectory() && fs.existsSync(path.join(icloudDocs, d.name, '.obsidian')))
      .map((d) => path.join(icloudDocs, d.name, '.obsidian', 'snippets'));
    if (vaults.length === 1) return vaults[0];
  } catch {}
  return '';
}

const agThemeDir = process.env.ANTIGRAVITY_THEME_DIR ? expandPath(process.env.ANTIGRAVITY_THEME_DIR) : '';

export const paths = Object.fromEntries(
  Object.entries(config.paths).map(([k, v]) => [k, v === 'auto' ? '' : expandPath(v)])
);

if (agThemeDir) {
  paths.antigravityUserCss = path.join(agThemeDir, 'user', 'custom.css');
  paths.antigravityUserJs = path.join(agThemeDir, 'user', 'custom.js');
  paths.antigravityThemePatchConfig = path.join(agThemeDir, 'user', 'config.json');
}
if (process.env.ANTIGRAVITY_SIDECAR_HTML) {
  paths.antigravitySidecarHtml = expandPath(process.env.ANTIGRAVITY_SIDECAR_HTML);
}

paths.obsidianSnippetsDir = detectObsidianSnippetsDir();
paths.obsidianMapleCss = paths.obsidianSnippetsDir
  ? path.join(paths.obsidianSnippetsDir, config.paths.obsidianMapleCss || '小枫叶背景.css')
  : '';
paths.obsidianKbCss = paths.obsidianSnippetsDir
  ? path.join(paths.obsidianSnippetsDir, config.paths.obsidianKbCss || '知识库美化.css')
  : '';

export const C = config.palette;
export const NO_ASSETS = process.argv.includes('--no-assets') || process.env.MAPLE_NO_ASSETS === '1';

// 1x1 透明 WebP 占位（启用 --no-assets 或素材目录被移除时优雅降级为纯色磨砂主题）
const TRANSPARENT_WEBP_URI =
  'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA=';

export function assetPath(key) {
  const a = config.assets[key];
  if (!a) throw new Error(`maple-theme.config.json 缺少素材：${key}`);
  return path.join(paths.assetsDir, a.file);
}

export function assetDataUri(key) {
  if (NO_ASSETS) return TRANSPARENT_WEBP_URI;
  const a = config.assets[key];
  const p = assetPath(key);
  if (!fs.existsSync(p)) return TRANSPARENT_WEBP_URI;
  const buf = fs.readFileSync(p);
  return `data:${a.mime || 'image/webp'};base64,${buf.toString('base64')}`;
}

export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
