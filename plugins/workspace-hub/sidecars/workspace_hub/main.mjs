import { execFile, execFileSync } from 'node:child_process';
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync, realpathSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SidecarApp, Response } from 'sidecar_sdk';

const __dirname = dirname(fileURLToPath(import.meta.url));
const HOME = homedir();
const PLUGIN_ROOT = resolve(__dirname, '..', '..');

function loadHubConfig() {
  const cfgPath = join(PLUGIN_ROOT, 'config.json');
  try {
    if (existsSync(cfgPath)) return JSON.parse(readFileSync(cfgPath, 'utf8'));
  } catch {}
  return {};
}

function expandUserPath(p) {
  if (!p || typeof p !== 'string') return '';
  if (p.startsWith('~/')) return join(HOME, p.slice(2));
  return resolve(p);
}

function detectObsidianVault(cfg) {
  const envVault = process.env.WORKSPACE_HUB_VAULT || cfg.obsidianVaultPath;
  if (envVault) {
    const abs = expandUserPath(envVault);
    return { path: abs, name: process.env.WORKSPACE_HUB_VAULT_NAME || cfg.obsidianVaultName || basename(abs) };
  }
  const icloudDocs = join(HOME, 'Library', 'Mobile Documents', 'iCloud~md~obsidian', 'Documents');
  if (existsSync(icloudDocs)) {
    try {
      const vaults = readdirSync(icloudDocs, { withFileTypes: true })
        .filter((d) => d.isDirectory() && existsSync(join(icloudDocs, d.name, '.obsidian')));
      if (vaults.length === 1) {
        return { path: join(icloudDocs, vaults[0].name), name: vaults[0].name };
      }
    } catch {}
  }
  return { path: '', name: cfg.obsidianVaultName || 'ObsidianVault' };
}

const HUB_CFG = loadHubConfig();
const detectedVault = detectObsidianVault(HUB_CFG);
const OBSIDIAN_VAULT = detectedVault.path;
const OBSIDIAN_VAULT_NAME = detectedVault.name;
const GOOGLE_ROOT = expandUserPath(process.env.WORKSPACE_HUB_ROOT || HUB_CFG.workspaceRoot || process.cwd());
const PROJECTS_DIR = join(GOOGLE_ROOT, HUB_CFG.projectsSubdir || '工程');
const DELIVERABLES_DIR = join(GOOGLE_ROOT, HUB_CFG.deliverablesSubdir || '交付');
const MATERIALS_DIR_NAME = HUB_CFG.materialsSubdir || '资料';
const SWITCH_SKIN_SCRIPT = expandUserPath(
  process.env.WORKSPACE_HUB_SWITCH_SKIN ||
  HUB_CFG.switchSkinScript ||
  join(HOME, '.gemini', 'antigravity', 'theme-patch', 'user', 'switch-skin.mjs')
);

const ALLOWED_THEME_ACTIONS = new Map([
  ['claude-warm', ['chuanban', 'claude-warm']],
  ['onyx', ['chuanban', 'onyx']],
  ['morandi', ['chuanban', 'morandi']],
  ['absolutely', ['chuanban', 'absolutely']],
  ['glass', ['glass']],
  ['matcha', ['matcha']],
  ['phantom', ['phantom']],
  ['doodle', ['doodle']],
  ['pixel', ['pixel']],
  ['frosted-on', ['frosted', 'on']],
  ['frosted-off', ['frosted', 'off']],
]);

const HEX_COLOR_RE = /^(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function stripQuotes(s) {
  return String(s || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

/**
 * 解析 Markdown 笔记的 YAML Frontmatter、正文标签、标题大纲、双链与摘要。
 */
function parseNoteMetadata(rawText, fallbackTitle) {
  let frontmatterRaw = '';
  let body = rawText;

  if (rawText.startsWith('---')) {
    const endIdx = rawText.indexOf('\n---', 3);
    if (endIdx !== -1) {
      frontmatterRaw = rawText.slice(3, endIdx).trim();
      const afterEnd = rawText.indexOf('\n', endIdx + 4);
      body = afterEnd !== -1 ? rawText.slice(afterEnd + 1) : '';
    }
  }

  let title = '';
  let status = '';
  let review = '';
  const tagsSet = new Set();
  const aliases = [];

  if (frontmatterRaw) {
    const lines = frontmatterRaw.split(/\r?\n/);
    let currentListKey = '';
    for (const line of lines) {
      const listMatch = line.match(/^\s+-\s+(.+)$/);
      if (listMatch && currentListKey) {
        const val = stripQuotes(listMatch[1]);
        if (val) {
          if (currentListKey === 'tags') tagsSet.add(val.replace(/^#/, ''));
          else if (currentListKey === 'aliases') aliases.push(val);
        }
        continue;
      }

      const kvMatch = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
      if (!kvMatch) {
        currentListKey = '';
        continue;
      }
      const key = kvMatch[1].toLowerCase();
      const valRaw = kvMatch[2].trim();
      currentListKey = '';

      if (key === 'title' && valRaw) {
        title = stripQuotes(valRaw);
      } else if (key === 'status' && valRaw) {
        status = stripQuotes(valRaw);
      } else if (key === 'review' && valRaw) {
        review = stripQuotes(valRaw);
      } else if (key === 'tags' || key === 'aliases') {
        if (!valRaw) {
          currentListKey = key;
        } else if (valRaw.startsWith('[') && valRaw.endsWith(']')) {
          const items = valRaw.slice(1, -1).split(',').map(stripQuotes).filter(Boolean);
          for (const item of items) {
            if (key === 'tags') tagsSet.add(item.replace(/^#/, ''));
            else aliases.push(item);
          }
        } else {
          const val = stripQuotes(valRaw);
          if (val) {
            if (key === 'tags') tagsSet.add(val.replace(/^#/, ''));
            else aliases.push(val);
          }
        }
      }
    }
  }

  // 去掉代码块避免误识别代码注释或颜色值
  const bodyNoCode = body.replace(/```[\s\S]*?```/g, '');

  // 提取正文中内联 #标签（排除十六进制色值与纯数字）
  const inlineTagRe = /(?:^|\s)#([A-Za-z\u4e00-\u9fa5][A-Za-z0-9_\u4e00-\u9fa5/-]*)/g;
  let m;
  while ((m = inlineTagRe.exec(bodyNoCode)) !== null) {
    const tag = m[1].trim();
    if (tag && !HEX_COLOR_RE.test(tag)) {
      tagsSet.add(tag);
    }
  }

  // 提取标题大纲（H1-H3，最多 12 条）
  const headings = [];
  const headingRe = /^(#{1,3})\s+(.+)$/gm;
  while ((m = headingRe.exec(bodyNoCode)) !== null) {
    const level = m[1].length;
    const text = m[2].replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, t, a) => a || t).trim();
    if (text) {
      headings.push({ level, text });
      if (headings.length >= 12) break;
    }
  }

  // 提取 [[双链]] 目标
  const rawOutLinks = [];
  const linkRe = /\[\[([^\]]+)\]\]/g;
  while ((m = linkRe.exec(bodyNoCode)) !== null) {
    const inner = m[1].trim();
    if (!inner) continue;
    const noAlias = inner.split(/\\?\|/)[0].trim().replace(/\\+$/, '');
    const target = noAlias.split('#')[0].trim().replace(/\\+$/, '');
    if (target) rawOutLinks.push(target);
  }

  // 提取简短摘要
  const cleanLines = bodyNoCode
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('>') && !l.startsWith('---') && !l.startsWith('![') && !/^\|?[\s:-]+\|$/.test(l))
    .slice(0, 4);
  const snippet = cleanLines
    .join(' ')
    .replace(/\[\[([^\]|\\]+)(?:\\?\|([^\]]+))?\]\]/g, (_, t, a) => a || t)
    .replace(/[*_`~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 110);

  return {
    title: title || fallbackTitle,
    status,
    review,
    tags: [...tagsSet],
    aliases,
    headings,
    rawOutLinks,
    snippet,
  };
}

const _obsNoteCache = new Map();
let _obsSnapshotCache = null;

function walkObsidianNotes(dir, rootDir, out, fpParts) {
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkObsidianNotes(fullPath, rootDir, out, fpParts);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      try {
        const st = statSync(fullPath);
        const rel = relative(rootDir, fullPath).split(sep).join('/');
        if (isVaultRelExcluded(rel)) continue;
        if (fpParts) fpParts.push(`${rel}:${st.mtimeMs}:${st.size}`);

        const cached = _obsNoteCache.get(rel);
        if (cached && cached.mtimeMs === st.mtimeMs && cached.sizeBytes === st.size) {
          out.push(cached.note);
          continue;
        }

        const parts = rel.split('/');
        const folders = parts.slice(0, -1);
        const folderPath = folders.join('/');
        const topFolder = folders[0] || '(根目录)';
        const fileName = entry.name.replace(/\.md$/, '');
        const rawText = readFileSync(fullPath, 'utf8');
        const meta = parseNoteMetadata(rawText, fileName);
        const { body } = stripFrontmatterAndParse(rawText);
        const wordCount = countNoteWords(body);

        const note = {
          title: meta.title,
          fileName,
          relPath: rel,
          folder: topFolder,
          folderPath,
          folders,
          mtimeMs: st.mtimeMs,
          size: st.size,
          sizeBytes: st.size,
          wordCount,
          isStub: wordCount > 0 ? wordCount < 65 : true,
          status: meta.status,
          review: meta.review,
          tags: meta.tags,
          aliases: meta.aliases,
          headings: meta.headings,
          snippet: meta.snippet,
          rawOutLinks: meta.rawOutLinks,
        };
        if (_obsNoteCache.size > 2000) _obsNoteCache.clear();
        _obsNoteCache.set(rel, { mtimeMs: st.mtimeMs, sizeBytes: st.size, note });
        out.push(note);
      } catch {}
    }
  }
}

/**
 * 解析双向链接并构建多级文件夹树与标签统计。
 */
function buildObsidianGraphAndTree(notes) {
  const byRelNoExt = new Map();
  const byFileName = new Map();
  const byTitleOrAlias = new Map();

  for (const n of notes) {
    const noExt = n.relPath.replace(/\.md$/, '');
    byRelNoExt.set(noExt.toLowerCase(), n);

    const fnKey = n.fileName.toLowerCase();
    if (!byFileName.has(fnKey)) byFileName.set(fnKey, []);
    byFileName.get(fnKey).push(n);

    const titleKey = n.title.toLowerCase();
    if (!byTitleOrAlias.has(titleKey)) byTitleOrAlias.set(titleKey, n);
    for (const alias of n.aliases) {
      const ak = alias.toLowerCase();
      if (!byTitleOrAlias.has(ak)) byTitleOrAlias.set(ak, n);
    }
  }

  function resolveLink(sourceNote, rawTarget) {
    const clean = rawTarget.replace(/\.md$/, '').replace(/^\/+/, '').toLowerCase();
    if (byRelNoExt.has(clean)) return byRelNoExt.get(clean);

    const base = clean.split('/').pop();
    const candidates = byFileName.get(base);
    if (candidates && candidates.length > 0) {
      if (candidates.length === 1) return candidates[0];
      // 优先同顶层目录或路径前缀匹配
      const sameFolder = candidates.find((c) => c.folderPath === sourceNote.folderPath);
      if (sameFolder) return sameFolder;
      const sameTop = candidates.find((c) => c.folder === sourceNote.folder);
      return sameTop || candidates[0];
    }
    return byTitleOrAlias.get(clean) || byTitleOrAlias.get(base) || null;
  }

  const outMap = new Map();
  const inMap = new Map();
  const brokenMap = new Map();
  const ASSET_EXT_RE = /\.(png|jpe?g|webp|gif|svg|pdf|mp4|mov|webm|mp3|wav|m4a|docx?|xlsx?|pptx?|zip|csv)$/i;
  for (const n of notes) {
    outMap.set(n.relPath, new Map());
    inMap.set(n.relPath, new Map());
    brokenMap.set(n.relPath, new Set());
  }

  for (const n of notes) {
    for (const rawTarget of n.rawOutLinks) {
      const targetNote = resolveLink(n, rawTarget);
      if (!targetNote) {
        if (!ASSET_EXT_RE.test(rawTarget)) {
          brokenMap.get(n.relPath).add(rawTarget);
        }
        continue;
      }
      if (targetNote.relPath === n.relPath) continue;
      outMap.get(n.relPath).set(targetNote.relPath, {
        relPath: targetNote.relPath,
        title: targetNote.title,
        folder: targetNote.folder,
      });
      inMap.get(targetNote.relPath).set(n.relPath, {
        relPath: n.relPath,
        title: n.title,
        folder: n.folder,
      });
    }
  }

  // 构建多级文件夹树
  const treeRoot = { name: OBSIDIAN_VAULT_NAME, path: '', count: 0, directCount: 0, childrenMap: new Map() };
  const folderCounts = {};
  const tagCounts = {};

  for (const n of notes) {
    n.outLinks = [...outMap.get(n.relPath).values()];
    n.inLinks = [...inMap.get(n.relPath).values()];
    n.brokenLinks = [...brokenMap.get(n.relPath)];
    delete n.rawOutLinks;

    folderCounts[n.folder] = (folderCounts[n.folder] || 0) + 1;
    for (const t of n.tags) {
      tagCounts[t] = (tagCounts[t] || 0) + 1;
    }

    treeRoot.count += 1;
    let cur = treeRoot;
    let accPath = '';
    for (const seg of n.folders) {
      accPath = accPath ? `${accPath}/${seg}` : seg;
      if (!cur.childrenMap.has(seg)) {
        cur.childrenMap.set(seg, { name: seg, path: accPath, count: 0, directCount: 0, childrenMap: new Map() });
      }
      cur = cur.childrenMap.get(seg);
      cur.count += 1;
    }
    cur.directCount += 1;
  }

  function serializeTree(node) {
    const children = [...node.childrenMap.values()]
      .map(serializeTree)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
    return {
      name: node.name,
      path: node.path,
      count: node.count,
      directCount: node.directCount,
      children,
    };
  }

  const folderTree = serializeTree(treeRoot);
  const folders = Object.entries(folderCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
  const tags = Object.entries(tagCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));

  return { folderTree, folders, tags };
}

function getObsidianSummary() {
  if (!existsSync(OBSIDIAN_VAULT)) {
    return {
      available: false,
      vaultName: OBSIDIAN_VAULT_NAME,
      totalNotes: 0,
      totalLinks: 0,
      folders: [],
      folderTree: null,
      tags: [],
      notes: [],
      recentNotes: [],
    };
  }
  const notes = [];
  const fpParts = [];
  walkObsidianNotes(OBSIDIAN_VAULT, OBSIDIAN_VAULT, notes, fpParts);
  fpParts.sort();
  const fpSig = fpParts.join('|');
  if (_obsSnapshotCache && _obsSnapshotCache.sig === fpSig) {
    return _obsSnapshotCache.summary;
  }

  // 复制轻量字段，避免缓存内引用被意外改写 outLinks/backLinks 污染下次图谱重建
  const workingNotes = notes.map((n) => ({
    ...n,
    tags: [...n.tags],
    aliases: [...n.aliases],
    headings: [...n.headings],
    rawOutLinks: [...n.rawOutLinks],
  }));
  workingNotes.sort((a, b) => b.mtimeMs - a.mtimeMs);
  const { folderTree, folders, tags } = buildObsidianGraphAndTree(workingNotes);
  const totalLinks = workingNotes.reduce((acc, n) => acc + n.outLinks.length, 0);

  const summary = {
    available: true,
    vaultName: OBSIDIAN_VAULT_NAME,
    totalNotes: workingNotes.length,
    totalLinks,
    folders,
    folderTree,
    tags,
    notes: workingNotes,
    recentNotes: workingNotes.slice(0, 40),
  };
  _obsSnapshotCache = { sig: fpSig, summary };
  return summary;
}

/**
 * 全文检索 Obsidian 笔记正文并返回匹配行上下文。
 */
function searchObsidianFullText(query, folderPrefix = '') {
  if (!existsSync(OBSIDIAN_VAULT)) return [];
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const notes = [];
  walkObsidianNotes(OBSIDIAN_VAULT, OBSIDIAN_VAULT, notes);
  const results = [];

  for (const n of notes) {
    if (folderPrefix && n.folderPath !== folderPrefix && !n.folderPath.startsWith(folderPrefix + '/')) {
      continue;
    }
    const fullPath = join(OBSIDIAN_VAULT, n.relPath);
    let text = '';
    try {
      text = readFileSync(fullPath, 'utf8');
    } catch {
      continue;
    }
    const lower = (n.title + '\n' + n.relPath + '\n' + text).toLowerCase();
    if (!terms.every((t) => lower.includes(t))) continue;

    const lines = text.split(/\r?\n/);
    const matches = [];
    for (let i = 0; i < lines.length; i++) {
      const lineLower = lines[i].toLowerCase();
      if (terms.some((t) => lineLower.includes(t))) {
        const cleaned = lines[i].trim();
        if (cleaned && !cleaned.startsWith('---')) {
          matches.push({ line: i + 1, text: cleaned.slice(0, 120) });
          if (matches.length >= 3) break;
        }
      }
    }
    results.push({
      relPath: n.relPath,
      title: n.title,
      folderPath: n.folderPath,
      matches,
    });
  }
  return results.slice(0, 50);
}

function listWorkspaceEntries(dir, limit = 8) {
  if (!existsSync(dir)) return [];
  const items = [];
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const fullPath = join(dir, entry.name);
    try {
      const st = statSync(fullPath);
      items.push({
        name: entry.name,
        path: fullPath,
        isDir: entry.isDirectory(),
        mtimeMs: st.mtimeMs,
      });
    } catch {}
  }
  items.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return items.slice(0, limit);
}

const DELIVERABLE_KIND_MAP = {
  pdf: 'doc', doc: 'doc', docx: 'doc', xls: 'doc', xlsx: 'doc', ppt: 'doc', pptx: 'doc',
  csv: 'doc', pages: 'doc', numbers: 'doc', keynote: 'doc',
  png: 'image', jpg: 'image', jpeg: 'image', webp: 'image', gif: 'image', svg: 'image',
  mp4: 'video', mov: 'video', webm: 'video', mkv: 'video', mp3: 'video', wav: 'video', m4a: 'video',
  md: 'md', txt: 'md', json: 'md',
  js: 'code', mjs: 'code', ts: 'code', tsx: 'code', jsx: 'code', py: 'code', html: 'code', css: 'code', sh: 'code',
};

function listDeliverableFiles(rootDir, limit = 40) {
  if (!existsSync(rootDir)) return [];
  const files = [];
  function walk(dir, depth) {
    if (depth > 4) return;
    let entries = [];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath, depth + 1);
      } else if (entry.isFile()) {
        try {
          const st = statSync(fullPath);
          const relPath = relative(rootDir, fullPath).split(sep).join('/');
          const ext = entry.name.includes('.') ? entry.name.split('.').pop().toLowerCase() : '';
          const parts = relPath.split('/');
          files.push({
            name: entry.name,
            relPath,
            project: parts.length > 1 ? parts[0] : '(根目录)',
            path: fullPath,
            mtimeMs: st.mtimeMs,
            size: st.size,
            kind: DELIVERABLE_KIND_MAP[ext] || 'other',
          });
        } catch {}
      }
    }
  }
  walk(rootDir, 0);
  files.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return files.slice(0, limit);
}

const _themeFileCache = {
  asarSig: '',
  asarLocalized: false,
  cssSig: '',
  cssBytes: 0,
  activeAresetSkin: null,
  frostedEnabled: false,
  cfgSig: '',
  cfg: {},
};

function getThemeStatus() {
  const themePatchDir = join(HOME, '.gemini', 'antigravity', 'theme-patch');
  const userDir = join(themePatchDir, 'user');
  const cfgPath = join(userDir, 'config.json');
  const cssPath = join(userDir, 'custom.css');
  const asarPath = '/Applications/Antigravity.app/Contents/Resources/app.asar';

  try {
    const cst = statSync(cfgPath);
    const sig = `${cst.mtimeMs}:${cst.size}`;
    if (_themeFileCache.cfgSig !== sig) {
      _themeFileCache.cfgSig = sig;
      _themeFileCache.cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
    }
  } catch {
    _themeFileCache.cfg = {};
  }

  try {
    const st = statSync(cssPath);
    const sig = `${st.mtimeMs}:${st.size}`;
    if (_themeFileCache.cssSig !== sig) {
      _themeFileCache.cssSig = sig;
      _themeFileCache.cssBytes = st.size;
      const head = readHeadUtf8(cssPath, 1024);
      const skinMatch = head.match(/\/\*\s*@areset-skin:\s*([a-z0-9-]+)\s*\*\//i);
      _themeFileCache.activeAresetSkin = skinMatch ? skinMatch[1] : null;
      _themeFileCache.frostedEnabled = !_themeFileCache.activeAresetSkin && head.includes('暖炭磨砂玻璃');
    }
  } catch {
    _themeFileCache.cssSig = '';
    _themeFileCache.cssBytes = 0;
    _themeFileCache.activeAresetSkin = null;
    _themeFileCache.frostedEnabled = false;
  }

  try {
    const ast = statSync(asarPath);
    const asig = `${ast.mtimeMs}:${ast.size}`;
    if (_themeFileCache.asarSig !== asig) {
      _themeFileCache.asarSig = asig;
      _themeFileCache.asarLocalized = readFileSync(asarPath).includes(Buffer.from('SIDECAR TRANSLATION'));
    }
  } catch {
    _themeFileCache.asarLocalized = false;
  }

  return {
    available: existsSync(SWITCH_SKIN_SCRIPT),
    chuanbanInstalled: existsSync(themePatchDir),
    chuanbanPreset: _themeFileCache.cfg.preset || null,
    chuanbanDarkPreset: _themeFileCache.cfg.darkPreset || null,
    activeAresetSkin: _themeFileCache.activeAresetSkin,
    frostedEnabled: _themeFileCache.frostedEnabled,
    asarLocalized: _themeFileCache.asarLocalized,
  };
}

function isInsideRoot(targetPath, rootPath) {
  try {
    const resolvedTarget = resolve(targetPath);
    const resolvedRoot = resolve(rootPath);
    return resolvedTarget === resolvedRoot || resolvedTarget.startsWith(resolvedRoot + sep);
  } catch {
    return false;
  }
}

const app = new SidecarApp();

app.page('/', () => {
  const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
  return new Response(html, {
    contentType: 'text/html; charset=utf-8',
    headers: { 'Cache-Control': 'no-store' },
  });
});

const MATERIALS_DIR = join(GOOGLE_ROOT, MATERIALS_DIR_NAME);
const BRAIN_DIR = join(HOME, '.gemini', 'antigravity', 'brain');
const THEME_USER_DIR = join(HOME, '.gemini', 'antigravity', 'theme-patch', 'user');
const HUB_PLUGIN_DIR = PLUGIN_ROOT;
const SAFE_FILE_BASES = [GOOGLE_ROOT, OBSIDIAN_VAULT, BRAIN_DIR, THEME_USER_DIR, HUB_PLUGIN_DIR].filter(Boolean);
const CONV_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PRIV_VAULT_PREFIX = String(process.env.WORKSPACE_HUB_PRIVATE_PREFIX || HUB_CFG.privateVaultPrefix || 'Private').replace(/^\/+|\/+$/g, '');
const HUB_SKIP_DIRS = new Set(['.obsidian', '.trash', '.git', 'node_modules', '.DS_Store', 'dist', 'build', '__pycache__', '.venv', '.next', '.cache']);
const ROOT_ALLOWED_NAMES = new Set(['交付', '工程', '资料', 'README.md', 'GEMINI.md', '.DS_Store']);
const TEXT_PREVIEW_EXTS = new Set([
  '.md', '.markdown', '.txt', '.json', '.jsonl', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf',
  '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.css', '.scss', '.html', '.htm', '.xml', '.svg',
  '.py', '.sh', '.zsh', '.bash', '.sql', '.csv', '.tsv', '.env', '.gitignore', '.log',
]);
const IMAGE_MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.bmp': 'image/bmp',
  '.avif': 'image/avif',
};

function isInsideRealDir(targetReal, baseReal) {
  const baseNorm = baseReal.endsWith(sep) ? baseReal : baseReal + sep;
  return targetReal === baseReal || targetReal.startsWith(baseNorm);
}

function resolveRealInside(targetPath, allowedDirs) {
  if (!targetPath || typeof targetPath !== 'string') return null;
  let realTarget;
  try {
    realTarget = realpathSync(resolve(targetPath));
  } catch {
    return null;
  }
  for (const dir of allowedDirs) {
    try {
      const realBase = realpathSync(resolve(dir));
      if (isInsideRealDir(realTarget, realBase)) {
        return { realPath: realTarget, basePath: realBase, rawBase: dir, relPath: relative(realBase, realTarget).split(sep).join('/') };
      }
    } catch {}
  }
  return null;
}

function isBrainRelExcluded(relPath) {
  if (!relPath) return true;
  const segs = relPath.split(sep).join('/').split('/').filter(Boolean);
  if (segs.length === 0 || !CONV_UUID_RE.test(segs[0])) return true;
  if (segs.some((s) => s.startsWith('.') || s === 'scratch' || s === 'browser_sandbox' || s === 'node_modules')) return true;
  const last = segs[segs.length - 1] || '';
  if (last.endsWith('.metadata.json')) return true;
  return false;
}

function resolveAllowedFile(targetPath) {
  const resolved = resolveRealInside(targetPath, SAFE_FILE_BASES);
  if (!resolved) return null;
  const base = resolved.rawBase;
  if (base === OBSIDIAN_VAULT && isVaultRelExcluded(resolved.relPath)) return null;
  if (base === BRAIN_DIR && isBrainRelExcluded(resolved.relPath)) return null;
  if (base === THEME_USER_DIR) {
    const first = resolved.relPath.split('/')[0];
    if (!new Set(['custom.css', 'custom.js', 'config.json', 'i18n.override.json', 'switch-skin.mjs', 'skins']).has(first)) {
      return null;
    }
  }
  return resolved;
}

function isVaultRelExcluded(relPath) {
  if (!relPath) return false;
  const norm = relPath.split(sep).join('/');
  if (norm === PRIV_VAULT_PREFIX || norm.startsWith(PRIV_VAULT_PREFIX + '/')) return true;
  const segs = norm.split('/');
  return segs.some((s) => !s || s.startsWith('.') || HUB_SKIP_DIRS.has(s));
}

function detectFileKind(ext) {
  const e = (ext || '').toLowerCase();
  if (e === '.md' || e === '.markdown') return 'md';
  if (IMAGE_MIME_MAP[e]) return 'image';
  if (['.mp4', '.mov', '.webm', '.mkv', '.avi'].includes(e)) return 'video';
  if (['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.csv', '.txt', '.rtf'].includes(e)) return 'doc';
  if (['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.sh', '.zsh', '.css', '.html', '.json', '.yaml', '.yml', '.sql'].includes(e)) return 'code';
  return 'other';
}

function countNoteWords(bodyText) {
  const cleaned = String(bodyText || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]+`/g, ' ')
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, '$2 $1');
  const cjk = (cleaned.match(/[\u4e00-\u9fff]/g) || []).length;
  const latin = (cleaned.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  return cjk + latin;
}

function stripFrontmatterAndParse(raw) {
  const text = String(raw || '').replace(/^\uFEFF/, '');
  const fmMatch = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const frontmatter = [];
  let body = text;
  if (fmMatch) {
    body = text.slice(fmMatch[0].length);
    for (const line of fmMatch[1].split(/\r?\n/)) {
      const m = line.match(/^([A-Za-z0-9_\-\u4e00-\u9fff]+)\s*:\s*(.*)$/);
      if (m) {
        frontmatter.push({ key: m[1].trim(), value: m[2].trim() });
      }
    }
  }
  return { frontmatter, body };
}

function enrichObsidianSummary(summary) {
  if (!summary || !Array.isArray(summary.notes)) return summary;
  summary.stubCount = summary.notes.filter((n) => n.isStub).length;
  return summary;
}

function listDirectoryShallow(dirPath, limit = 80) {
  if (!existsSync(dirPath)) return [];
  const out = [];
  for (const name of readdirSync(dirPath)) {
    if (name === '.DS_Store' || HUB_SKIP_DIRS.has(name)) continue;
    const full = join(dirPath, name);
    try {
      const st = statSync(full);
      const isDir = st.isDirectory();
      const ext = isDir ? '' : extname(name).toLowerCase();
      out.push({
        name,
        path: full,
        relPath: relative(GOOGLE_ROOT, full).split(sep).join('/'),
        isDir,
        ext,
        kind: isDir ? 'dir' : detectFileKind(ext),
        sizeBytes: isDir ? 0 : st.size,
        mtimeMs: st.mtimeMs,
      });
    } catch {}
  }
  out.sort((a, b) => (a.isDir !== b.isDir ? (a.isDir ? -1 : 1) : b.mtimeMs - a.mtimeMs));
  return out.slice(0, limit);
}

function listExtendedProjects(limit = 40) {
  if (!existsSync(PROJECTS_DIR)) return [];
  const items = [];
  for (const name of readdirSync(PROJECTS_DIR)) {
    if (name === '.DS_Store' || HUB_SKIP_DIRS.has(name)) continue;
    const full = join(PROJECTS_DIR, name);
    try {
      const st = statSync(full);
      if (!st.isDirectory()) continue;
      let childCount = 0;
      const recentFiles = [];
      let newestMs = st.mtimeMs;
      for (const child of readdirSync(full)) {
        if (child === '.DS_Store' || HUB_SKIP_DIRS.has(child)) continue;
        childCount += 1;
        const cPath = join(full, child);
        try {
          const cst = statSync(cPath);
          if (cst.mtimeMs > newestMs) newestMs = cst.mtimeMs;
          recentFiles.push({
            name: child,
            path: cPath,
            isDir: cst.isDirectory(),
            ext: cst.isDirectory() ? '' : extname(child).toLowerCase(),
            kind: cst.isDirectory() ? 'dir' : detectFileKind(extname(child)),
            sizeBytes: cst.isDirectory() ? 0 : cst.size,
            mtimeMs: cst.mtimeMs,
          });
        } catch {}
      }
      recentFiles.sort((a, b) => (a.isDir !== b.isDir ? (a.isDir ? -1 : 1) : b.mtimeMs - a.mtimeMs));
      items.push({
        name,
        path: full,
        mtimeMs: newestMs,
        childCount,
        hasDeliverable: existsSync(join(DELIVERABLES_DIR, name)),
        recentFiles: recentFiles.slice(0, 5),
      });
    } catch {}
  }
  items.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return items.slice(0, limit);
}

function listMaterialsFiles(limit = 40) {
  if (!existsSync(MATERIALS_DIR)) return [];
  const results = [];
  function walk(dir, depth) {
    if (depth > 3 || results.length >= limit * 2) return;
    let names = [];
    try { names = readdirSync(dir); } catch { return; }
    for (const name of names) {
      if (name === '.DS_Store' || HUB_SKIP_DIRS.has(name)) continue;
      const full = join(dir, name);
      try {
        const st = statSync(full);
        if (st.isDirectory()) {
          if (depth === 0) {
            results.push({
              name,
              path: full,
              relPath: relative(MATERIALS_DIR, full).split(sep).join('/'),
              isDir: true,
              ext: '',
              kind: 'dir',
              sizeBytes: 0,
              mtimeMs: st.mtimeMs,
            });
          }
          walk(full, depth + 1);
        } else {
          const ext = extname(name).toLowerCase();
          results.push({
            name,
            path: full,
            relPath: relative(MATERIALS_DIR, full).split(sep).join('/'),
            isDir: false,
            ext,
            kind: detectFileKind(ext),
            sizeBytes: st.size,
            mtimeMs: st.mtimeMs,
          });
        }
      } catch {}
    }
  }
  walk(MATERIALS_DIR, 0);
  results.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return results.slice(0, limit);
}

function scanWorkspaceHealth() {
  const strayItems = [];
  const cleanableJunk = [];
  if (existsSync(GOOGLE_ROOT)) {
    for (const name of readdirSync(GOOGLE_ROOT)) {
      const full = join(GOOGLE_ROOT, name);
      try {
        const st = statSync(full);
        if (!ROOT_ALLOWED_NAMES.has(name)) {
          strayItems.push({
            name,
            path: full,
            isDir: st.isDirectory(),
            sizeBytes: st.isDirectory() ? 0 : st.size,
            mtimeMs: st.mtimeMs,
            reason: '根目录仅保留 工程 / 交付 / 资料 与顶层说明文件',
          });
          if (!st.isDirectory()) {
            cleanableJunk.push({
              name,
              path: full,
              sizeBytes: st.size,
              mtimeMs: st.mtimeMs,
              kind: 'root-stray',
              reason: '根目录散落文件（移入废纸篓可恢复）',
            });
          }
        }
      } catch {}
    }
  }
  const scanRoots = [GOOGLE_ROOT, PROJECTS_DIR, DELIVERABLES_DIR, MATERIALS_DIR];
  const seenPaths = new Set();
  for (const dir of scanRoots) {
    if (!existsSync(dir)) continue;
    let names = [];
    try { names = readdirSync(dir); } catch { continue; }
    for (const name of names) {
      const full = join(dir, name);
      if (seenPaths.has(full)) continue;
      if (name === '.DS_Store' || /\.(tmp|bak|old)$/i.test(name) || name.endsWith('~')) {
        try {
          const st = statSync(full);
          if (!st.isDirectory()) {
            seenPaths.add(full);
            cleanableJunk.push({
              name: relative(GOOGLE_ROOT, full).split(sep).join('/'),
              path: full,
              sizeBytes: st.size,
              mtimeMs: st.mtimeMs,
              kind: name === '.DS_Store' ? 'ds-store' : 'temp-file',
              reason: name === '.DS_Store' ? 'Finder 元数据缓存' : '临时/备份后缀文件',
            });
          }
        } catch {}
      }
    }
  }
  for (const projDir of [PROJECTS_DIR, DELIVERABLES_DIR]) {
    if (!existsSync(projDir)) continue;
    for (const sub of readdirSync(projDir)) {
      if (HUB_SKIP_DIRS.has(sub)) continue;
      const subFull = join(projDir, sub);
      try {
        if (!statSync(subFull).isDirectory()) continue;
        for (const item of readdirSync(subFull)) {
          if (item === '.DS_Store' || /\.(tmp|bak|old)$/i.test(item) || item.endsWith('~')) {
            const p = join(subFull, item);
            if (seenPaths.has(p)) continue;
            const st = statSync(p);
            if (!st.isDirectory()) {
              seenPaths.add(p);
              cleanableJunk.push({
                name: relative(GOOGLE_ROOT, p).split(sep).join('/'),
                path: p,
                sizeBytes: st.size,
                mtimeMs: st.mtimeMs,
                kind: item === '.DS_Store' ? 'ds-store' : 'temp-file',
                reason: item === '.DS_Store' ? 'Finder 元数据缓存' : '临时/备份后缀文件',
              });
            }
          }
        }
      } catch {}
    }
  }
  return {
    rootClean: strayItems.length === 0,
    strayItems,
    cleanableJunk: cleanableJunk.slice(0, 30),
  };
}

function readSeasonalTouchesEnabled() {
  const storagePath = join(HOME, 'Library', 'Application Support', 'Antigravity', 'app_storage.json');
  try {
    const raw = readFileSync(storagePath, 'utf8');
    const obj = JSON.parse(raw);
    if (obj && typeof obj === 'object') {
      return obj['jetski.seasonalTouches.enabled'] !== 'false';
    }
  } catch {}
  return true;
}

function getExtendedThemeStatus() {
  const base = getThemeStatus();
  const jsPath = join(HOME, '.gemini', 'antigravity', 'theme-patch', 'user', 'custom.js');
  let customJsBytes = 0;
  try { customJsBytes = statSync(jsPath).size; } catch {}
  return {
    ...base,
    modules: _themeFileCache.cfg.modules || null,
    contextLimit: _themeFileCache.cfg.contextLimit || null,
    customCssBytes: _themeFileCache.cssBytes || 0,
    customJsBytes,
    seasonalTouchesEnabled: readSeasonalTouchesEnabled(),
  };
}

function readHeadUtf8(filePath, maxBytes = 8192) {
  let fd = null;
  try {
    fd = openSync(filePath, 'r');
    const buf = Buffer.alloc(maxBytes);
    const bytesRead = readSync(fd, buf, 0, maxBytes, 0);
    return buf.subarray(0, bytesRead).toString('utf8');
  } catch {
    return '';
  } finally {
    if (fd !== null) try { closeSync(fd); } catch {}
  }
}

function cleanUserPromptText(raw) {
  let s = String(raw || '');
  const reqMatch = s.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i);
  if (reqMatch) s = reqMatch[1];
  s = s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return s;
}

const _brainHeadCache = new Map();
function listRecentBrainConversations(limit = 20) {
  if (!existsSync(BRAIN_DIR)) return [];
  const entries = [];
  for (const name of readdirSync(BRAIN_DIR)) {
    if (!CONV_UUID_RE.test(name)) continue;
    const convDir = join(BRAIN_DIR, name);
    const tPath = join(convDir, '.system_generated', 'logs', 'transcript.jsonl');
    try {
      const dst = statSync(convDir);
      if (!dst.isDirectory()) continue;
      let mtimeMs = dst.mtimeMs;
      let tMtimeMs = 0;
      let tSize = 0;
      if (existsSync(tPath)) {
        const tst = statSync(tPath);
        tMtimeMs = tst.mtimeMs;
        tSize = tst.size;
        if (tMtimeMs > mtimeMs) mtimeMs = tMtimeMs;
      }

      const cachedHead = _brainHeadCache.get(name);
      let title = '';
      let isSubagent = false;
      if (cachedHead && cachedHead.tMtimeMs === tMtimeMs && cachedHead.tSize === tSize && cachedHead.dMtimeMs === dst.mtimeMs) {
        title = cachedHead.title;
        isSubagent = cachedHead.isSubagent;
      } else {
        if (tSize > 0) {
          const head = readHeadUtf8(tPath, 8192);
          const firstLine = head.split(/\r?\n/)[0] || '';
          if (firstLine) {
            try {
              const j = JSON.parse(firstLine);
              const raw = String(j.content || '');
              if (raw.includes('<SUBAGENT_TASK>') || j.source === 'SUBAGENT') isSubagent = true;
              title = cleanUserPromptText(raw).slice(0, 42);
            } catch {}
          }
        }
        if (!isSubagent && !title) {
          const arts = readdirSync(convDir).filter((n) => !n.startsWith('.') && n !== 'scratch' && n !== 'browser_sandbox' && !n.endsWith('.metadata.json'));
          title = arts[0] ? arts[0].replace(/\.md$/i, '') : `会话 ${name.slice(0, 8)}`;
        }
        if (_brainHeadCache.size > 300) _brainHeadCache.clear();
        _brainHeadCache.set(name, { tMtimeMs, tSize, dMtimeMs: dst.mtimeMs, title, isSubagent });
      }
      if (isSubagent) continue;
      entries.push({ id: name, shortId: name.slice(0, 8), title, mtimeMs });
    } catch {}
  }
  entries.sort((a, b) => b.mtimeMs - a.mtimeMs);
  return entries.slice(0, limit);
}

const _convCache = new Map();
const _transcriptStateCache = new Map();
const _officialTitleCache = new Map();
const _thumbDataCache = new Map();

function scheduleOfficialTitleFetch(convId) {
  if (!convId || _officialTitleCache.has(convId)) return;
  const exe = process.env.ANTIGRAVITY_AGENTAPI_EXE;
  if (!exe) return;
  _officialTitleCache.set(convId, '');
  execFile(exe, ['conversation', 'metadata', convId], { timeout: 1500 }, (err, stdout) => {
    if (err || !stdout) return;
    try {
      const md = JSON.parse(stdout);
      const info = md?.response?.conversationMetadata?.metadata || md?.response?.conversation_metadata?.metadata || {};
      const title = String(info.title || info.summary || '').trim();
      if (title) _officialTitleCache.set(convId, title);
    } catch {}
  });
}

function getIncrementalTranscriptState(convId, tPath, dMtime) {
  let tst = null;
  try {
    if (existsSync(tPath)) tst = statSync(tPath);
  } catch {}
  if (!tst || !tst.isFile()) {
    return {
      firstPrompt: '',
      latestSubstantivePrompt: '',
      latestPrompt: '',
      promptsCount: 0,
      lastActivityMs: dMtime,
      touches: [],
    };
  }

  let stState = _transcriptStateCache.get(convId);
  if (!stState || tst.size < stState.size || (tst.size === stState.size && tst.mtimeMs !== stState.mtimeMs)) {
    stState = {
      size: 0,
      mtimeMs: 0,
      carry: '',
      firstPrompt: '',
      latestSubstantivePrompt: '',
      latestPrompt: '',
      promptsCount: 0,
      lastActivityMs: dMtime,
      touches: new Map(), // rawPath -> { writes, edits, linked, touchTs }
    };
  }

  if (tst.size > stState.size) {
    const delta = tst.size - stState.size;
    let fd = null;
    try {
      fd = openSync(tPath, 'r');
      const buf = Buffer.allocUnsafe(delta);
      const bytesRead = readSync(fd, buf, 0, delta, stState.size);
      const chunk = stState.carry + buf.subarray(0, bytesRead).toString('utf8');
      const endsWithNl = chunk.endsWith('\n') || chunk.endsWith('\r\n');
      const lines = chunk.split(/\r?\n/);
      stState.carry = endsWithNl ? '' : (lines.pop() || '');

      const addTouch = (rawPath, kind, ts) => {
        let entry = stState.touches.get(rawPath);
        if (!entry) {
          entry = { path: rawPath, writes: 0, edits: 0, linked: false, touchTs: 0 };
          stState.touches.set(rawPath, entry);
        }
        if (kind === 'write') entry.writes += 1;
        else if (kind === 'edit') entry.edits += 1;
        else entry.linked = true;
        if (ts > entry.touchTs) entry.touchTs = ts;
      };

      for (const line of lines) {
        if (!line.trim()) continue;
        let row;
        try { row = JSON.parse(line); } catch { continue; }
        const ts = row.created_at ? Date.parse(row.created_at) || 0 : 0;
        if (ts > stState.lastActivityMs) stState.lastActivityMs = ts;

        if (row.type === 'USER_INPUT' && row.content) {
          const matches = [...String(row.content).matchAll(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/gi)];
          if (matches.length > 0) {
            for (const m of matches) {
              const pTxt = m[1].replace(/\s+/g, ' ').trim();
              if (!pTxt) continue;
              stState.promptsCount += 1;
              if (!stState.firstPrompt) stState.firstPrompt = pTxt;
              stState.latestPrompt = pTxt;
              if (pTxt.length >= 6) stState.latestSubstantivePrompt = pTxt;
            }
          } else {
            const pTxt = cleanUserPromptText(row.content);
            if (pTxt && !stState.firstPrompt) {
              stState.firstPrompt = pTxt;
              stState.latestPrompt = pTxt;
              if (pTxt.length >= 6) stState.latestSubstantivePrompt = pTxt;
              stState.promptsCount += 1;
            }
          }
        }

        if (Array.isArray(row.tool_calls)) {
          for (const tc of row.tool_calls) {
            const tName = String(tc?.name || '');
            const isWrite = tName === 'write_file' || tName === 'write_to_file';
            const isEdit = tName === 'edit_file' || tName === 'replace_file_content' || tName === 'multi_replace_file_content';
            if (!isWrite && !isEdit) continue;
            let rawPath = tc?.args?.Path || tc?.args?.TargetFile || tc?.args?.path || '';
            rawPath = String(rawPath).trim();
            try { if (rawPath.startsWith('"')) rawPath = JSON.parse(rawPath); } catch {}
            if (rawPath.startsWith('/')) addTouch(rawPath, isWrite ? 'write' : 'edit', ts);
          }
        }

        if (row.type === 'PLANNER_RESPONSE' && typeof row.content === 'string' && row.content.includes('file://')) {
          const uriRe = /file:\/\/(\/[^\s)\]"'<>]+)/g;
          let um;
          while ((um = uriRe.exec(row.content)) !== null) {
            try {
              const decoded = decodeURIComponent(um[1]).replace(/#L.*$/, '');
              if (decoded.startsWith('/')) addTouch(decoded, 'linked', ts);
            } catch {}
          }
        }
      }
      stState.size = tst.size;
      stState.mtimeMs = tst.mtimeMs;
      if (_transcriptStateCache.size > 30) _transcriptStateCache.clear();
      _transcriptStateCache.set(convId, stState);
    } catch {} finally {
      if (fd !== null) try { closeSync(fd); } catch {}
    }
  }
  return {
    firstPrompt: stState.firstPrompt,
    latestSubstantivePrompt: stState.latestSubstantivePrompt,
    latestPrompt: stState.latestPrompt,
    promptsCount: stState.promptsCount,
    lastActivityMs: Math.max(dMtime, stState.lastActivityMs || 0),
    touches: [...stState.touches.values()],
  };
}

function extractConversationDeliverables(rawConvId, workspaceUris = []) {
  const recentSessions = listRecentBrainConversations(20);
  const requestedValid = CONV_UUID_RE.test(String(rawConvId || '').trim()) ? String(rawConvId).trim() : '';
  const activeConvId = requestedValid || recentSessions[0]?.id || '';
  if (!activeConvId) {
    return {
      ok: true,
      requestedConvId: requestedValid,
      activeConvId: '',
      isBound: false,
      meta: { title: '暂无活跃对话记录', latestPrompt: '', promptsCount: 0, workspaceUris: [] },
      items: [],
      counts: { total: 0, deliverable: 0, artifact: 0, project: 0, note: 0 },
      workspaceLinks: [],
      recentSessions,
    };
  }

  const realProjRoot = existsSync(PROJECTS_DIR) ? realpathSync(PROJECTS_DIR) : '';
  const buildWorkspaceInfo = () => {
    const cleanWorkspaceNames = [];
    const workspaceLinks = [];
    for (const uri of workspaceUris || []) {
      try {
        const p = uri.startsWith('file://') ? decodeURIComponent(new URL(uri).pathname) : uri;
        cleanWorkspaceNames.push(basename(p));
        if (realProjRoot && isInsideRealDir(resolve(p), realProjRoot)) {
          const projName = basename(p);
          const matchedDeliv = join(DELIVERABLES_DIR, projName);
          if (existsSync(matchedDeliv)) workspaceLinks.push({ project: projName, path: matchedDeliv });
        }
      } catch {}
    }
    return { cleanWorkspaceNames, workspaceLinks };
  };

  const convDir = join(BRAIN_DIR, activeConvId);
  const tPath = join(convDir, '.system_generated', 'logs', 'transcript.jsonl');
  const tst = existsSync(tPath) ? statSync(tPath) : null;
  const tMtime = tst ? tst.mtimeMs : 0;
  const tSize = tst ? tst.size : 0;
  const dMtime = existsSync(convDir) ? statSync(convDir).mtimeMs : 0;
  const officialTitle = _officialTitleCache.get(activeConvId) || '';
  scheduleOfficialTitleFetch(activeConvId);

  const cacheKey = `${activeConvId}:${tSize}:${tMtime}:${dMtime}:${officialTitle}`;
  const cached = _convCache.get(cacheKey);
  if (cached) {
    const { cleanWorkspaceNames, workspaceLinks } = buildWorkspaceInfo();
    return {
      ...cached,
      requestedConvId: requestedValid,
      isBound: Boolean(requestedValid && requestedValid === activeConvId),
      meta: { ...cached.meta, workspaceNames: cleanWorkspaceNames },
      workspaceLinks,
      recentSessions,
    };
  }

  const realDeliverRoot = existsSync(DELIVERABLES_DIR) ? realpathSync(DELIVERABLES_DIR) : '';
  const realMatRoot = existsSync(MATERIALS_DIR) ? realpathSync(MATERIALS_DIR) : '';
  const realVaultRoot = existsSync(OBSIDIAN_VAULT) ? realpathSync(OBSIDIAN_VAULT) : '';
  const realBrainRoot = existsSync(BRAIN_DIR) ? realpathSync(BRAIN_DIR) : '';

  const itemMap = new Map(); // realPath -> record
  function recordPath(absCandidate, sourceKind, touchTs = 0, metaSummary = '') {
    const resolved = resolveAllowedFile(absCandidate);
    if (!resolved) return;
    let st;
    try {
      st = statSync(resolved.realPath);
      if (!st.isFile()) return;
    } catch {
      return;
    }
    const rp = resolved.realPath;
    let role = 'project';
    let roleLabel = '工程与配置';
    let projectGroup = '';
    if (realDeliverRoot && isInsideRealDir(rp, realDeliverRoot)) {
      role = 'deliverable';
      roleLabel = '正式交付';
      const rel = relative(realDeliverRoot, rp).split(sep).join('/');
      projectGroup = rel.includes('/') ? rel.split('/')[0] : '交付根目录';
    } else if (realBrainRoot && isInsideRealDir(rp, realBrainRoot)) {
      role = 'artifact';
      roleLabel = '对话产物';
      projectGroup = rp.includes(`${sep}browser_evidence${sep}`) ? '浏览器截图证据' : '本对话直出';
    } else if ((realVaultRoot && isInsideRealDir(rp, realVaultRoot)) || (realMatRoot && isInsideRealDir(rp, realMatRoot))) {
      role = 'note';
      roleLabel = realVaultRoot && isInsideRealDir(rp, realVaultRoot) ? '知识库笔记' : '资料文档';
      projectGroup = roleLabel;
    } else if (realProjRoot && isInsideRealDir(rp, realProjRoot)) {
      const rel = relative(realProjRoot, rp).split(sep).join('/');
      projectGroup = rel.includes('/') ? rel.split('/')[0] : '工程';
    } else {
      projectGroup = '插件与外观';
    }

    const existing = itemMap.get(rp);
    if (existing) {
      existing.editCount += sourceKind === 'write' || sourceKind === 'edit' ? 1 : 0;
      existing.mtimeMs = Math.max(existing.mtimeMs, touchTs || st.mtimeMs);
      if (role === 'deliverable' || (sourceKind === 'artifact' && existing.source === 'linked')) {
        existing.source = sourceKind;
      }
      if (metaSummary && !existing.summary) existing.summary = metaSummary;
      return;
    }

    const name = basename(rp);
    const ext = extname(name).toLowerCase();
    itemMap.set(rp, {
      name,
      path: rp,
      relPath: resolved.relPath,
      ext,
      kind: detectFileKind(ext),
      role,
      roleLabel,
      projectGroup,
      sizeBytes: st.size,
      mtimeMs: Math.max(st.mtimeMs, touchTs || 0),
      source: sourceKind,
      editCount: sourceKind === 'write' || sourceKind === 'edit' ? 1 : 0,
      summary: metaSummary || '',
      thumbUrl: '',
    });
  }

  // 1. Direct Brain Artifacts & browser_evidence
  if (existsSync(convDir)) {
    for (const entry of readdirSync(convDir)) {
      if (entry.startsWith('.') || entry === 'scratch' || entry === 'browser_sandbox' || entry.endsWith('.metadata.json')) continue;
      const full = join(convDir, entry);
      try {
        const st = statSync(full);
        if (st.isFile()) {
          let metaSummary = '';
          const metaFile = full + '.metadata.json';
          if (existsSync(metaFile)) {
            try {
              const mj = JSON.parse(readFileSync(metaFile, 'utf8'));
              metaSummary = String(mj.summary || '').trim().slice(0, 140);
            } catch {}
          }
          recordPath(full, 'artifact', st.mtimeMs, metaSummary);
        } else if (entry === 'browser_evidence' && st.isDirectory()) {
          const walkEvidence = (dir, d) => {
            if (d > 2) return;
            for (const sub of readdirSync(dir)) {
              if (sub.startsWith('.')) continue;
              const sf = join(dir, sub);
              try {
                const sst = statSync(sf);
                if (sst.isDirectory()) walkEvidence(sf, d + 1);
                else if (sst.isFile() && IMAGE_MIME_MAP[extname(sub).toLowerCase()]) {
                  recordPath(sf, 'artifact', sst.mtimeMs, '浏览器交互核对截图');
                }
              } catch {}
            }
          };
          walkEvidence(full, 1);
        }
      } catch {}
    }
  }

  // 2. Scan transcript.jsonl incrementally for user prompts, tool writes/edits, and PLANNER_RESPONSE file:/// deliverables
  const tr = getIncrementalTranscriptState(activeConvId, tPath, dMtime);
  const firstPrompt = tr.firstPrompt;
  const latestSubstantivePrompt = tr.latestSubstantivePrompt;
  const latestPrompt = tr.latestPrompt;
  const promptsCount = tr.promptsCount;
  const lastActivityMs = tr.lastActivityMs;
  for (const t of tr.touches) {
    const kind = t.writes > 0 ? 'write' : t.edits > 0 ? 'edit' : 'linked';
    const prevMapCount = itemMap.size;
    recordPath(t.path, kind, t.touchTs);
    if (t.writes + t.edits > 1) {
      const rp = resolveAllowedFile(t.path)?.realPath;
      const rec = rp ? itemMap.get(rp) : null;
      if (rec) rec.editCount = Math.max(rec.editCount, t.writes + t.edits);
    }
    void prevMapCount;
  }

  // Attach crisp lightweight inline thumbnails for image items <= 350 KB (max 4, matching UI gallery) with cache
  const items = [...itemMap.values()];
  const roleWeight = { deliverable: 0, artifact: 1, project: 2, note: 3 };
  items.sort((a, b) => (roleWeight[a.role] - roleWeight[b.role]) || (b.mtimeMs - a.mtimeMs));

  let thumbBudget = 0;
  for (const it of items) {
    if (thumbBudget >= 4) break;
    const mime = IMAGE_MIME_MAP[it.ext];
    if (mime && it.sizeBytes > 0 && it.sizeBytes <= 350 * 1024) {
      const tKey = `${it.path}:${it.mtimeMs}:${it.sizeBytes}`;
      let dataUrl = _thumbDataCache.get(tKey);
      if (!dataUrl) {
        try {
          dataUrl = `data:${mime};base64,${readFileSync(it.path).toString('base64')}`;
          if (_thumbDataCache.size > 60) _thumbDataCache.clear();
          _thumbDataCache.set(tKey, dataUrl);
        } catch {}
      }
      if (dataUrl) {
        it.thumbUrl = dataUrl;
        thumbBudget += 1;
      }
    }
  }

  // 3. Match workspace URIs -> Deliverables folder association
  const { cleanWorkspaceNames, workspaceLinks } = buildWorkspaceInfo();

  const counts = {
    total: items.length,
    deliverable: items.filter((i) => i.role === 'deliverable').length,
    artifact: items.filter((i) => i.role === 'artifact').length,
    project: items.filter((i) => i.role === 'project').length,
    note: items.filter((i) => i.role === 'note').length,
  };

  const payload = {
    ok: true,
    requestedConvId: requestedValid,
    activeConvId,
    isBound: Boolean(requestedValid && requestedValid === activeConvId),
    meta: {
      title: officialTitle || latestSubstantivePrompt || latestPrompt || firstPrompt || `会话 ${activeConvId.slice(0, 8)}`,
      firstPrompt,
      latestPrompt: latestSubstantivePrompt || latestPrompt,
      promptsCount,
      lastActivityMs,
      workspaceNames: cleanWorkspaceNames,
    },
    items: items.slice(0, 60),
    counts,
    workspaceLinks,
  };
  if (_convCache.size > 20) _convCache.clear();
  _convCache.set(cacheKey, payload);
  return { ...payload, recentSessions };
}

app.api('/api/dashboard', () => {
  const deliverFiles = listDeliverableFiles(DELIVERABLES_DIR, 80).map((f) => ({
    ...f,
    ext: extname(f.name).toLowerCase(),
    sizeBytes: f.size || 0,
  }));
  return {
    generatedAt: Date.now(),
    workspacePaths: {
      root: GOOGLE_ROOT,
      projects: PROJECTS_DIR,
      deliverables: DELIVERABLES_DIR,
      materials: MATERIALS_DIR,
    },
    obsidian: enrichObsidianSummary(getObsidianSummary()),
    projects: listExtendedProjects(40),
    deliverables: listWorkspaceEntries(DELIVERABLES_DIR, 24),
    deliverableFiles: deliverFiles,
    materials: listMaterialsFiles(40),
    workspaceHealth: scanWorkspaceHealth(),
    theme: getExtendedThemeStatus(),
  };
}, 'GET');

app.api('/api/obsidian/search', (data) => {
  const query = String(data?.query || '');
  const folderPrefix = String(data?.folderPrefix || '');
  const results = searchObsidianFullText(query, folderPrefix);
  return { ok: true, query, results };
}, 'POST');

app.api('/api/theme', (data) => {
  const action = String(data?.action || '').trim().toLowerCase();
  const args = ALLOWED_THEME_ACTIONS.get(action);
  if (!args) {
    return new Response(JSON.stringify({ ok: false, error: `不支持的主题操作: ${action}` }), {
      contentType: 'application/json',
      status: 400,
    });
  }
  if (!existsSync(SWITCH_SKIN_SCRIPT)) {
    return new Response(JSON.stringify({ ok: false, error: '未找到 switch-skin.mjs' }), {
      contentType: 'application/json',
      status: 404,
    });
  }
  const out = execFileSync(process.execPath, [SWITCH_SKIN_SCRIPT, ...args], { encoding: 'utf8' });
  _themeFileCache.cssSig = '';
  _themeFileCache.cfgSig = '';
  return { ok: true, result: JSON.parse(out), status: getExtendedThemeStatus() };
}, 'POST');

app.api('/api/open', (data) => {
  const kind = String(data?.kind || '');
  const target = String(data?.target || '');
  if (kind === 'obsidian-note') {
    const rel = target.replace(/^\/+/, '');
    const full = join(OBSIDIAN_VAULT, rel);
    if (!isInsideRoot(full, OBSIDIAN_VAULT) || !existsSync(full)) {
      return new Response(JSON.stringify({ ok: false, error: '笔记路径无效' }), {
        contentType: 'application/json',
        status: 400,
      });
    }
    const uri = `obsidian://open?vault=${encodeURIComponent(OBSIDIAN_VAULT_NAME)}&file=${encodeURIComponent(rel.replace(/\.md$/, ''))}`;
    execFile('open', [uri], () => {});
    return { ok: true, uri };
  }
  if (kind === 'obsidian-reveal') {
    const rel = target.replace(/^\/+/, '');
    const full = join(OBSIDIAN_VAULT, rel);
    if (!isInsideRoot(full, OBSIDIAN_VAULT) || !existsSync(full)) {
      return new Response(JSON.stringify({ ok: false, error: '笔记路径无效' }), {
        contentType: 'application/json',
        status: 400,
      });
    }
    execFile('open', ['-R', full], () => {});
    return { ok: true, path: full };
  }
  if (kind === 'path') {
    const resolved = resolveAllowedFile(target);
    if (!resolved || !existsSync(resolved.realPath)) {
      return new Response(JSON.stringify({ ok: false, error: '路径不在允许的工程/交付/产物范围内' }), {
        contentType: 'application/json',
        status: 400,
      });
    }
    const args = data?.reveal ? ['-R', resolved.realPath] : [resolved.realPath];
    execFile('open', args, () => {});
    return { ok: true, path: resolved.realPath, name: basename(resolved.realPath) };
  }
  return new Response(JSON.stringify({ ok: false, error: '未知操作类型' }), {
    contentType: 'application/json',
    status: 400,
  });
}, 'POST');

let _vaultImageIndex = { ts: 0, byName: new Map() };

function collectVaultImages(dir, outMap) {
  let entries = [];
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.') || HUB_SKIP_DIRS.has(entry.name)) continue;
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      const rel = relative(OBSIDIAN_VAULT, fullPath).split(sep).join('/');
      if (rel === PRIV_VAULT_PREFIX || rel.startsWith(PRIV_VAULT_PREFIX + '/')) continue;
      collectVaultImages(fullPath, outMap);
    } else if (entry.isFile()) {
      const ext = extname(entry.name).toLowerCase();
      if (!IMAGE_MIME_MAP[ext]) continue;
      const key = entry.name.toLowerCase();
      if (!outMap.has(key)) outMap.set(key, []);
      outMap.get(key).push(fullPath);
    }
  }
}

function findVaultImageByName(fileName, sourceFolderRel = '') {
  if (!fileName || !existsSync(OBSIDIAN_VAULT)) return null;
  const now = Date.now();
  if (now - _vaultImageIndex.ts > 60000 || _vaultImageIndex.byName.size === 0) {
    const byName = new Map();
    collectVaultImages(OBSIDIAN_VAULT, byName);
    _vaultImageIndex = { ts: now, byName };
  }
  const list = _vaultImageIndex.byName.get(fileName.toLowerCase());
  if (!list || list.length === 0) return null;
  if (list.length === 1 || !sourceFolderRel) return list[0];
  const prefix = sourceFolderRel.split('/').slice(0, 2).join('/');
  return list.find((p) => relative(OBSIDIAN_VAULT, p).split(sep).join('/').startsWith(sourceFolderRel + '/'))
    || list.find((p) => prefix && relative(OBSIDIAN_VAULT, p).split(sep).join('/').startsWith(prefix + '/'))
    || list[0];
}

function buildImagePreviewPayload(resolved, maxBytes = 4 * 1024 * 1024) {
  const st = statSync(resolved.realPath);
  if (!st.isFile()) throw new Error('目标不是图片文件');
  const name = basename(resolved.realPath);
  const ext = extname(name).toLowerCase();
  const mime = IMAGE_MIME_MAP[ext];
  if (!mime) throw new Error('不支持的图片格式');
  if (st.size > maxBytes) {
    return {
      ok: true,
      kind: 'meta',
      tooLarge: true,
      ext,
      name,
      path: resolved.realPath,
      sizeBytes: st.size,
      mtimeMs: st.mtimeMs,
      reason: `图片体积超过 ${Math.round(maxBytes / (1024 * 1024))} MB，请使用系统预览或访达打开查看原图`,
    };
  }
  const tKey = `${resolved.realPath}:${st.mtimeMs}:${st.size}`;
  let dataUrl = _thumbDataCache.get(tKey);
  if (!dataUrl) {
    const buf = readFileSync(resolved.realPath);
    dataUrl = `data:${mime};base64,${buf.toString('base64')}`;
    if (_thumbDataCache.size > 60) _thumbDataCache.clear();
    _thumbDataCache.set(tKey, dataUrl);
  }
  return {
    ok: true,
    kind: 'image',
    mime,
    ext,
    name,
    path: resolved.realPath,
    sizeBytes: st.size,
    mtimeMs: st.mtimeMs,
    dataUrl,
  };
}

function resolveMarkdownImageTarget({ ref, noteRelPath, filePath }) {
  let clean = String(ref || '').trim();
  if (!clean) return null;
  if (clean.startsWith('<') && clean.endsWith('>')) clean = clean.slice(1, -1).trim();
  if (/^file:\/\//i.test(clean)) clean = clean.slice(7);
  try { clean = decodeURIComponent(clean); } catch {}
  clean = clean.split('#')[0].split('?')[0].trim().replace(/^\.\//, '');
  if (!clean) return null;

  const baseName = basename(clean);
  if (!IMAGE_MIME_MAP[extname(baseName).toLowerCase()]) return null;

  let sourceDir = '';
  let sourceFolderRel = '';
  let inVault = false;
  if (noteRelPath && !isVaultRelExcluded(noteRelPath)) {
    const noteRes = resolveRealInside(join(OBSIDIAN_VAULT, ...String(noteRelPath).split('/')), [OBSIDIAN_VAULT]);
    if (noteRes && !isVaultRelExcluded(noteRes.relPath)) {
      sourceDir = dirname(noteRes.realPath);
      sourceFolderRel = dirname(noteRes.relPath) === '.' ? '' : dirname(noteRes.relPath);
      inVault = true;
    }
  } else if (filePath) {
    const fileRes = resolveAllowedFile(String(filePath));
    if (fileRes) {
      sourceDir = dirname(fileRes.realPath);
      inVault = fileRes.rawBase === OBSIDIAN_VAULT;
      if (inVault) sourceFolderRel = dirname(fileRes.relPath) === '.' ? '' : dirname(fileRes.relPath);
    }
  }

  const candidates = [];
  if (clean.startsWith('/')) {
    candidates.push(clean);
  } else {
    if (sourceDir) {
      candidates.push(resolve(sourceDir, clean));
      candidates.push(resolve(sourceDir, '附件', baseName));
    }
    if (inVault || !filePath) {
      candidates.push(resolve(OBSIDIAN_VAULT, clean));
      candidates.push(resolve(OBSIDIAN_VAULT, '附件', clean));
      candidates.push(resolve(OBSIDIAN_VAULT, '附件', baseName));
      const matched = findVaultImageByName(baseName, sourceFolderRel);
      if (matched) candidates.push(matched);
    }
  }

  for (const cand of candidates) {
    const resolved = resolveAllowedFile(cand);
    if (resolved && existsSync(resolved.realPath)) {
      return resolved;
    }
  }
  return null;
}

app.api('/api/obsidian/note', (data) => {
  const relPath = String(data?.relPath || '').trim();
  if (!relPath || isVaultRelExcluded(relPath)) {
    throw new Error('无权访问该笔记路径');
  }
  const absCandidate = join(OBSIDIAN_VAULT, ...relPath.split('/'));
  const resolved = resolveRealInside(absCandidate, [OBSIDIAN_VAULT]);
  if (!resolved || isVaultRelExcluded(resolved.relPath) || !resolved.relPath.toLowerCase().endsWith('.md')) {
    throw new Error('无效或受保护的笔记路径');
  }
  const st = statSync(resolved.realPath);
  if (!st.isFile()) throw new Error('目标不是 Markdown 文件');
  const MAX_CHARS = 120000;
  const raw = readFileSync(resolved.realPath, 'utf8');
  const { frontmatter, body } = stripFrontmatterAndParse(raw);
  const truncated = body.length > MAX_CHARS;
  const content = truncated ? body.slice(0, MAX_CHARS) : body;
  return {
    ok: true,
    relPath: resolved.relPath,
    absPath: resolved.realPath,
    vaultPath: OBSIDIAN_VAULT,
    title: basename(resolved.relPath, '.md'),
    folderPath: dirname(resolved.relPath) === '.' ? '' : dirname(resolved.relPath),
    mtimeMs: st.mtimeMs,
    sizeBytes: st.size,
    lineCount: body.split(/\r?\n/).length,
    wordCount: countNoteWords(body),
    truncated,
    frontmatter,
    content,
  };
}, 'POST');

app.api('/api/markdown/image', (data) => {
  const resolved = resolveMarkdownImageTarget({
    ref: data?.ref,
    noteRelPath: data?.noteRelPath,
    filePath: data?.filePath,
  });
  if (!resolved) {
    return new Response(JSON.stringify({ ok: false, error: '未在允许目录或知识库内找到该图片' }), {
      contentType: 'application/json',
      status: 404,
    });
  }
  return buildImagePreviewPayload(resolved, 4 * 1024 * 1024);
}, 'POST');

app.api('/api/file/preview', (data) => {
  const target = String(data?.path || '').trim();
  const resolved = resolveAllowedFile(target);
  if (!resolved) throw new Error('路径不在允许的工作区、知识库或对话产物范围内');
  const st = statSync(resolved.realPath);
  if (!st.isFile()) throw new Error('目标不是可预览的文件');
  const name = basename(resolved.realPath);
  const ext = extname(name).toLowerCase();
  const mime = IMAGE_MIME_MAP[ext];
  if (mime) {
    return buildImagePreviewPayload(resolved, 4 * 1024 * 1024);
  }
  if (!TEXT_PREVIEW_EXTS.has(ext) && st.size > 65536) {
    return {
      ok: true,
      kind: 'meta',
      ext,
      name,
      path: resolved.realPath,
      sizeBytes: st.size,
      mtimeMs: st.mtimeMs,
      reason: '二进制或大型文件，暂不支持内联文本预览',
    };
  }
  const buf = readFileSync(resolved.realPath);
  const maxBytes = 65536;
  const slice = buf.subarray(0, Math.min(buf.length, maxBytes));
  if (slice.includes(0)) {
    return {
      ok: true,
      kind: 'meta',
      ext,
      name,
      path: resolved.realPath,
      sizeBytes: st.size,
      mtimeMs: st.mtimeMs,
      reason: '二进制文件，请用系统应用打开',
    };
  }
  let text = slice.toString('utf8');
  const lines = text.split(/\r?\n/);
  const MAX_LINES = 450;
  let truncated = buf.length > maxBytes || lines.length > MAX_LINES;
  if (lines.length > MAX_LINES) {
    text = lines.slice(0, MAX_LINES).join('\n');
  }
  let previewKind = 'text';
  if (ext === '.md' || ext === '.markdown') previewKind = 'markdown';
  else if (ext === '.json') previewKind = 'json';
  else if (detectFileKind(ext) === 'code') previewKind = 'code';
  return {
    ok: true,
    kind: previewKind,
    ext,
    name,
    path: resolved.realPath,
    sizeBytes: st.size,
    lineCount: lines.length,
    truncated,
    content: text,
  };
}, 'POST');

app.api('/api/workspace/tree', (data) => {
  const dirPath = String(data?.dirPath || '').trim();
  const resolved = resolveRealInside(dirPath, [GOOGLE_ROOT]);
  if (!resolved) throw new Error('目录不在允许的工作区范围内');
  const st = statSync(resolved.realPath);
  if (!st.isDirectory()) throw new Error('目标不是文件夹');
  const segs = resolved.relPath ? resolved.relPath.split('/') : [];
  if (segs.some((s) => HUB_SKIP_DIRS.has(s))) throw new Error('跳过系统或依赖缓存目录');
  return {
    ok: true,
    dirPath: resolved.realPath,
    relPath: resolved.relPath,
    entries: listDirectoryShallow(resolved.realPath, 80),
  };
}, 'POST');

app.api('/api/trash', (data) => {
  const target = String(data?.target || '').trim();
  const resolved = resolveRealInside(target, [GOOGLE_ROOT]);
  if (!resolved) throw new Error('仅允许清理 Google 工作区内受控临时文件');
  const realRoot = realpathSync(resolve(GOOGLE_ROOT));
  if (
    resolved.realPath === realRoot ||
    resolved.realPath === realpathSync(resolve(PROJECTS_DIR)) ||
    resolved.realPath === realpathSync(resolve(DELIVERABLES_DIR)) ||
    resolved.realPath === realpathSync(resolve(MATERIALS_DIR))
  ) {
    throw new Error('核心目录禁止清理');
  }
  const st = statSync(resolved.realPath);
  if (st.isDirectory()) throw new Error('出于安全保护，暂不允许通过看板批量删除整个目录');
  const name = basename(resolved.realPath);
  const isDsStore = name === '.DS_Store';
  const isTempSuffix = /\.(tmp|bak|old)$/i.test(name) || name.endsWith('~');
  const isRootStrayFile = dirname(resolved.realPath) === realRoot && !ROOT_ALLOWED_NAMES.has(name);
  if (!isDsStore && !isTempSuffix && !isRootStrayFile) {
    throw new Error('该文件不属于可自动识别的临时文件/缓存白名单，请在访达手工处理');
  }
  execFileSync('/usr/bin/trash', [resolved.realPath]);
  return { ok: true, trashed: resolved.realPath, name };
}, 'POST');

app.api('/api/workspace/conversation', (data) => {
  const convId = String(data?.conversationId || app.config?.conversationId || '').trim();
  const workspaceUris = Array.isArray(data?.workspaceUris) ? data.workspaceUris : [];
  return extractConversationDeliverables(convId, workspaceUris);
}, 'POST');

app.run();
