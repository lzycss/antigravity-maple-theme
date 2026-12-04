#!/usr/bin/env node
// 一键重装或校验 Antigravity 小枫叶热补丁（custom.css + custom.js）。
//   node src/reinstall-antigravity-theme.mjs            生成 → 备份旧文件 → 写入 ~/.gemini/antigravity/theme-patch/user/ → 校验
//   node src/reinstall-antigravity-theme.mjs --check    只检测，不写入
import fs from 'node:fs';
import path from 'node:path';
import { config, paths, PROJECT_DIR } from './maple-common.mjs';
import { buildUnifiedCss } from './build-maple-theme.mjs';

const CHECK_ONLY = process.argv.includes('--check');
const target = paths.antigravityUserCss;
const targetJs = paths.antigravityUserJs;
const marker = config.themeMarker;
const REQUIRED_SNIPPET = 'data-ag-dark-preset="claude-warm"';

function pad(n) { return String(n).padStart(2, '0'); }
function stamp(d = new Date()) {
  return {
    day: `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`,
    time: `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`,
  };
}

function detect(expectedCss, expectedJs) {
  const r = {
    file: target,
    jsFile: targetJs,
    exists: false,
    bytes: 0,
    jsExists: false,
    jsBytes: 0,
    hasMarker: false,
    hasDarkRules: false,
    matchesBuild: null,
    matchesJs: null,
    patchConfig: null,
    ok: false,
    notes: [],
  };
  if (fs.existsSync(target)) {
    const css = fs.readFileSync(target, 'utf8');
    r.exists = true;
    r.bytes = Buffer.byteLength(css, 'utf8');
    r.hasMarker = css.includes(marker);
    r.hasDarkRules = css.includes(REQUIRED_SNIPPET);
    r.matchesBuild = expectedCss ? css === expectedCss : null;
    if (/@areset-skin:/.test(css)) r.notes.push('检测到 areset 皮肤标记：当前 custom.css 是其它皮肤，不是小枫叶');
  } else {
    r.notes.push('custom.css 不存在');
  }
  if (targetJs && fs.existsSync(targetJs)) {
    const js = fs.readFileSync(targetJs, 'utf8');
    r.jsExists = true;
    r.jsBytes = Buffer.byteLength(js, 'utf8');
    r.matchesJs = expectedJs ? js === expectedJs : null;
    if (expectedJs && !r.matchesJs) r.notes.push('custom.js 与工程源码 maple-custom.js 不一致');
  } else if (expectedJs) {
    r.notes.push('custom.js 不存在');
  }
  try {
    const c = JSON.parse(fs.readFileSync(paths.antigravityThemePatchConfig, 'utf8'));
    r.patchConfig = { enabled: c.enabled, customCss: c.modules?.customCss, customJs: c.modules?.customJs, darkPreset: c.darkPreset };
    if (!c.enabled) r.notes.push('theme-patch config.enabled=false，补丁被关闭');
    if (c.modules?.customCss === false) r.notes.push('modules.customCss=false，custom.css 不会被加载');
    if (c.modules?.customJs === false) r.notes.push('modules.customJs=false，custom.js 不会被加载');
    if (c.darkPreset !== 'claude-warm') r.notes.push(`darkPreset 为 ${c.darkPreset}，深色规则按 claude-warm 选择器生成，不会命中`);
  } catch (e) {
    r.notes.push(`读不到 theme-patch 的 config.json：${e.message}`);
  }
  r.ok = r.exists && r.hasMarker && r.hasDarkRules
    && (!expectedJs || (r.jsExists && r.matchesJs))
    && r.patchConfig?.enabled !== false && r.patchConfig?.customCss !== false;
  return r;
}

const expected = buildUnifiedCss();
const expectedJs = (paths.projectJsSrc && fs.existsSync(paths.projectJsSrc))
  ? fs.readFileSync(paths.projectJsSrc, 'utf8')
  : null;
const result = { mode: CHECK_ONLY ? 'check' : 'reinstall', backup: null, backupJs: null, wrote: false };

if (!CHECK_ONLY) {
  if (!fs.existsSync(path.dirname(target))) {
    console.error(JSON.stringify({ ok: false, error: `热补丁目录不存在：${path.dirname(target)}，请先安装 chuanban-antigravity-theme-patch` }, null, 2));
    process.exit(2);
  }
  const { day, time } = stamp();
  const dir = path.join(PROJECT_DIR, `backup_${day}`);
  if (fs.existsSync(target)) {
    fs.mkdirSync(dir, { recursive: true });
    const dest = path.join(dir, `custom.css.${time}.bak`);
    fs.copyFileSync(target, dest, fs.constants.COPYFILE_EXCL);
    result.backup = dest;
  }
  if (expectedJs && targetJs && fs.existsSync(targetJs)) {
    fs.mkdirSync(dir, { recursive: true });
    const destJs = path.join(dir, `custom.js.${time}.bak`);
    fs.copyFileSync(targetJs, destJs, fs.constants.COPYFILE_EXCL);
    result.backupJs = destJs;
  }
  fs.writeFileSync(target, expected, 'utf8');
  if (expectedJs && targetJs) {
    fs.writeFileSync(targetJs, expectedJs, 'utf8');
  }
  result.wrote = true;
}

const check = detect(expected, expectedJs);
console.log(JSON.stringify({ ...result, check }, null, 2));
console.log(check.ok
  ? `补丁在位：${check.matchesBuild && check.matchesJs !== false ? 'CSS 与 JS 内容均与当前构建一致' : '含主题标记，但内容与当前构建不同（运行不带 --check 的命令可同步）'}`
  : `补丁未就位：${check.notes.join('；') || '缺少主题标记或深色规则'}`);
process.exit(check.ok ? 0 : 1);
