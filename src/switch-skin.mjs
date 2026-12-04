#!/usr/bin/env node
// 无损热切 Antigravity 主题与皮肤（依赖 chuanban theme-patch 的 2.5s 热重载守护进程）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(SCRIPT_DIR, '..');
const HOME = process.env.HOME || '';
const THEME_PATCH_DIR = process.env.ANTIGRAVITY_THEME_DIR || path.join(HOME, '.gemini', 'antigravity', 'theme-patch');
const USER_DIR = path.join(THEME_PATCH_DIR, 'user');
const SKINS_DIR = path.join(USER_DIR, 'skins');
const CUSTOM_CSS_PATH = path.join(USER_DIR, 'custom.css');
const CONFIG_PATH = path.join(USER_DIR, 'config.json');
const ASAR_PATH = '/Applications/Antigravity.app/Contents/Resources/app.asar';

function resolveFrostedCssPath() {
  const candidates = [
    process.env.MAPLE_FROSTED_CSS,
    path.join(PROJECT_ROOT, 'dist', 'claude-warm-frosted.css'),
    path.join(PROJECT_ROOT, 'claude-warm-frosted.css'),
    path.join(USER_DIR, 'claude-warm-frosted.css'),
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

const FROSTED_CSS_PATH = resolveFrostedCssPath();

const ARESET_SKINS = {
  glass: { label: '液态玻璃拟态风 (Liquid Glass)', cssFile: 'glass.css', needsPixelFont: false },
  matcha: { label: '治愈系抹茶手帐风 (Matcha)', cssFile: 'matcha.css', needsPixelFont: true },
  phantom: { label: 'P5 怪盗波普风 (Phantom)', cssFile: 'phantom.css', needsPixelFont: true },
  doodle: { label: '纯线稿漫画手绘风 (Doodle)', cssFile: 'doodle.css', needsPixelFont: true },
  pixel: { label: '8-Bit 复古像素极客风 (Pixel)', cssFile: 'pixel.css', needsPixelFont: true },
};

const CHUANBAN_PRESETS = new Set(['morandi', 'absolutely', 'claude-warm', 'onyx', 'native']);

function usage() {
  console.log(`用法:
  node switch-skin.mjs status
  node switch-skin.mjs chuanban [morandi|absolutely|claude-warm|onyx|native]
  node switch-skin.mjs frosted [on|off]
  node switch-skin.mjs <glass|matcha|phantom|doodle|pixel>`);
}

function readJsonSafe(p, fallback = {}) {
  try {
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
}

function getCurrentStatus() {
  const cfg = readJsonSafe(CONFIG_PATH, {});
  let customCss = '';
  try {
    customCss = fs.readFileSync(CUSTOM_CSS_PATH, 'utf8');
  } catch {}
  const skinMatch = customCss.match(/\/\*\s*@areset-skin:\s*([a-z0-9-]+)\s*\*\//i);
  const activeAresetSkin = skinMatch ? skinMatch[1] : null;
  const frostedEnabled = !activeAresetSkin && customCss.includes('暖炭磨砂玻璃');

  let asarLocalized = false;
  try {
    const buf = fs.readFileSync(ASAR_PATH);
    asarLocalized = buf.includes(Buffer.from('SIDECAR TRANSLATION'));
  } catch {}

  return {
    chuanbanInstalled: fs.existsSync(THEME_PATCH_DIR),
    chuanbanPreset: cfg.preset || null,
    chuanbanDarkPreset: cfg.darkPreset || null,
    activeAresetSkin,
    frostedEnabled,
    asarLocalized,
  };
}

function applyFrostedOrEmpty(enableFrosted) {
  if (enableFrosted && FROSTED_CSS_PATH && fs.existsSync(FROSTED_CSS_PATH)) {
    fs.writeFileSync(CUSTOM_CSS_PATH, fs.readFileSync(FROSTED_CSS_PATH, 'utf8'), 'utf8');
    return true;
  }
  fs.writeFileSync(
    CUSTOM_CSS_PATH,
    '/* user/custom.css — 当前使用船板原生主题预设 (已关闭额外覆盖) */\n',
    'utf8'
  );
  return false;
}

function main() {
  const args = process.argv.slice(2);
  const cmd = (args[0] || 'status').toLowerCase();

  if (cmd === '-h' || cmd === '--help' || cmd === 'help') {
    usage();
    return;
  }

  if (cmd === 'status') {
    console.log(JSON.stringify(getCurrentStatus(), null, 2));
    return;
  }

  if (!fs.existsSync(USER_DIR)) {
    console.error(`[error] 未找到船板用户目录: ${USER_DIR}`);
    process.exit(1);
  }

  if (cmd === 'frosted') {
    const mode = (args[1] || 'on').toLowerCase();
    const on = mode !== 'off' && mode !== 'false' && mode !== '0';
    const applied = applyFrostedOrEmpty(on);
    console.log(JSON.stringify({ ok: true, mode: 'frosted', frostedEnabled: applied }, null, 2));
    return;
  }

  if (cmd === 'chuanban' || cmd === 'none' || cmd === 'off' || CHUANBAN_PRESETS.has(cmd)) {
    const targetPreset = CHUANBAN_PRESETS.has(cmd) ? cmd : (args[1] || '').toLowerCase();
    const keepFrosted = targetPreset !== 'native';
    const frostedEnabled = applyFrostedOrEmpty(keepFrosted);
    if (targetPreset && CHUANBAN_PRESETS.has(targetPreset)) {
      const cfg = readJsonSafe(CONFIG_PATH, {});
      if (targetPreset === 'claude-warm' || targetPreset === 'onyx') {
        cfg.darkPreset = targetPreset;
      } else {
        cfg.preset = targetPreset;
      }
      fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
    }
    console.log(JSON.stringify({ ok: true, mode: 'chuanban', preset: targetPreset || 'unchanged', frostedEnabled, note: '守护进程将在约 2.5 秒内自动热重载' }, null, 2));
    return;
  }

  const skin = ARESET_SKINS[cmd];
  if (!skin) {
    console.error(`[error] 未知皮肤: ${cmd}`);
    usage();
    process.exit(1);
  }

  const skinPath = path.join(SKINS_DIR, skin.cssFile);
  if (!fs.existsSync(skinPath)) {
    console.error(`[error] 未找到皮肤文件: ${skinPath}`);
    process.exit(1);
  }

  const chunks = [`/* @areset-skin: ${cmd} */\n`];
  if (skin.needsPixelFont) {
    const pixelFontPath = path.join(SKINS_DIR, 'pixel-fonts.css');
    if (fs.existsSync(pixelFontPath)) {
      chunks.push(fs.readFileSync(pixelFontPath, 'utf8'), '\n');
    }
  }
  chunks.push(fs.readFileSync(skinPath, 'utf8'));

  const cfg = readJsonSafe(CONFIG_PATH, {});
  if (cfg.preset === 'native') {
    cfg.preset = 'absolutely';
  }
  cfg.modules = cfg.modules || {};
  cfg.modules.customCss = true;
  cfg.modules.customJs = true;
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2) + '\n', 'utf8');

  fs.writeFileSync(CUSTOM_CSS_PATH, chunks.join('\n'), 'utf8');
  console.log(JSON.stringify({ ok: true, mode: 'areset', skin: cmd, label: skin.label, note: '守护进程将在约 2.5 秒内自动热重载' }, null, 2));
}

main();
