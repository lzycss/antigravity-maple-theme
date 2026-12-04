/**
 * user/custom.js — 方案二 (船板) × 方案三 (areset-theme) × 方案四 (antigravity2-cn) 融合桥接层
 * 1. 当 #antigravity-user-custom-style 中激活了 areset-theme 皮肤 (标记 @areset-skin: <name>) 时，
 *    自动禁用 #ag-custom-fonts 与 #ag-user-theme-vars，避免色彩规则冲突，同时保留
 *    #ag-ui-widgets (实时指标胶囊 / Token 统计) 与方案四底层汉化正常运行。
 * 2. 当切换回船板原生预设时，自动恢复 #ag-custom-fonts。
 */
(() => {
  const boot = typeof ctx !== 'undefined' ? ctx : null;
  const root = document.documentElement;

  const getActiveSkin = () => {
    const el = document.getElementById('antigravity-user-custom-style');
    const css = el ? String(el.textContent || '') : '';
    const match = css.match(/\/\*\s*@areset-skin:\s*([a-z0-9-]+)\s*\*\//i);
    return match ? match[1].toLowerCase() : null;
  };

  const hasCustomMapleCss = () => {
    const el = document.getElementById('antigravity-user-custom-style');
    if (!el || el.disabled) return false;
    const css = String(el.textContent || '');
    return css.includes('小枫叶视觉融合层') && !/@areset-skin:/i.test(css);
  };

  const FALLBACK_MAPLE_CSS = `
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
    .ag-maple-ambient-host { position: relative !important; }
    .ag-maple-ambient-host > :not(canvas.ag-maple-ambient-canvas):not(canvas.ag-maple-sidebar-canvas):not(.ag-maple-sidebar-beam) {
      position: relative;
      z-index: 1;
    }
    .ag-maple-sidebar-beam { display: none !important; }
    #ag-maple-trail-canvas {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      pointer-events: none !important;
      z-index: 9998 !important;
      background: transparent !important;
    }
    .ag-maple-composer-band {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin: 0 6px 7px 6px;
      padding: 6px 11px;
      border-radius: 11px;
      background: var(--card, rgba(28, 25, 22, 0.92));
      border: 1px solid var(--border, rgba(127, 127, 127, 0.25));
      border-left: 2.5px solid #3ecf8e;
      font-size: 11.5px;
      line-height: 1.4;
      color: var(--foreground, #efe8df);
      min-width: 0;
      overflow: hidden;
      user-select: none;
    }
    .ag-maple-composer-band[data-state="run"] { border-left-color: var(--primary, #d97757); }
    .ag-maple-composer-band[data-state="warn"] { border-left-color: #ee5253; }
    .ag-maple-band-left { display: flex; align-items: center; gap: 7px; min-width: 0; flex: 1 1 auto; cursor: pointer; }
    .ag-maple-band-status { font-size: 11.5px; font-weight: 700; color: #3ecf8e; flex-shrink: 0; }
    .ag-maple-band-status[data-state="warn"] { color: #ee5253; }
    .ag-maple-band-status[data-state="run"] { color: var(--primary, #d97757); }
    .ag-maple-band-dots, .ag-maple-step-dots { display: inline-flex; align-items: center; gap: 3px; flex-shrink: 0; }
    .ag-maple-dot { width: 5px; height: 5px; border-radius: 999px; background: rgba(127, 127, 127, 0.28); }
    .ag-maple-band-pct, .ag-maple-step-pct { font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums; flex-shrink: 0; }
    .ag-maple-band-title { font-size: 11px; color: var(--muted-foreground, #b8a89a); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
    .ag-maple-band-right { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
    .ag-maple-ctx-vial, .ag-maple-metric-chip, .ag-maple-subagent-pill, .ag-maple-ptable-chip {
      display: inline-flex; align-items: center; gap: 4px; padding: 1.5px 7px; border-radius: 999px;
      font-size: 10.5px; font-weight: 600; background: rgba(127, 127, 127, 0.14);
      border: 1px solid var(--border, rgba(127, 127, 127, 0.24)); color: var(--foreground, #efe8df);
      cursor: pointer; white-space: nowrap;
    }
    .ag-maple-vial-track { position: relative; width: 46px; height: 8px; padding: 1px; border-radius: 999px; background: rgba(0, 0, 0, 0.35); overflow: hidden; flex-shrink: 0; }
    .ag-maple-vial-fill { height: 100%; border-radius: 999px; background: #3ecf8e; }
    .ag-maple-band-close { border: none; background: transparent; color: var(--muted-foreground, #9a897a); font-size: 12px; line-height: 1; padding: 2px 4px; border-radius: 5px; cursor: pointer; }
    .ag-maple-band-close:hover { background: rgba(127, 127, 127, 0.18); color: var(--foreground, #fff); }
    .ag-maple-step-bar { display: inline-flex; align-items: center; gap: 3px; margin-left: 8px; padding: 2px 7px; border-radius: 999px; background: rgba(127, 127, 127, 0.10); border: 1px solid rgba(127, 127, 127, 0.20); }
    .ag-maple-char-badge { display: inline-flex; align-items: center; padding: 1px 6px; margin-right: 4px; border-radius: 999px; font-size: 10.5px; color: var(--muted-foreground, #b8a89a); background: rgba(127, 127, 127, 0.12); }
    .ag-maple-duo-host { overflow: visible !important; }
    .ag-maple-dock-guide { position: absolute !important; left: 8px !important; right: 8px !important; height: 0 !important; border-top: 1px dashed rgba(255, 208, 107, 0.48) !important; pointer-events: none !important; z-index: 25 !important; opacity: 0; }
    .ag-maple-dock-guide[data-visible="1"] { opacity: 1; }
    .ag-maple-char { position: absolute !important; z-index: 32 !important; display: inline-flex !important; align-items: flex-end !important; justify-content: center !important; cursor: grab !important; user-select: none !important; touch-action: none !important; pointer-events: auto !important; }
    .ag-maple-char-maple { width: 48px !important; height: 46px !important; }
    .ag-maple-char-cat { width: 44px !important; height: 36px !important; }
    .ag-maple-char-sprout { width: 24px !important; height: 24px !important; z-index: 31 !important; }
    .ag-maple-char svg { width: 100%; height: 100%; display: block; overflow: visible; pointer-events: none; image-rendering: pixelated; }
    .ag-maple-char .ag-maple-eye-happy { opacity: 0; }
    .ag-maple-char[data-cuddle="1"] .ag-maple-eye-normal { opacity: 0; }
    .ag-maple-char[data-cuddle="1"] .ag-maple-eye-happy { opacity: 1; }
    .ag-maple-think-dots { position: absolute; bottom: 102%; left: 50%; transform: translateX(-50%); display: inline-flex; gap: 3px; padding: 3px 7px; border-radius: 999px; background: rgba(24, 20, 18, 0.92); opacity: 0; pointer-events: none; }
    [data-ag-generating="1"] .ag-maple-char-maple .ag-maple-think-dots { opacity: 1; }
    .ag-maple-think-dots i { width: 3px; height: 3px; border-radius: 1px; background: #ffd06b; }
    .ag-maple-pet-bubble { position: absolute; bottom: 108%; left: 50%; transform: translateX(-50%); padding: 5px 10px; border-radius: 10px; font-size: 11px; white-space: nowrap; color: #fff7eb; background: rgba(28, 22, 18, 0.95); border: 1px solid rgba(255, 173, 92, 0.45); pointer-events: none; z-index: 45; }
    .ag-maple-pet-leaf { position: absolute; top: 2px; left: 50%; pointer-events: none; font-size: 12px; z-index: 44; }
    .ag-maple-ctrl-pill { position: absolute !important; top: -22px !important; right: 14px !important; z-index: 30 !important; width: 22px !important; height: 22px !important; border-radius: 999px !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; font-size: 12px !important; cursor: pointer !important; background: rgba(28, 20, 16, 0.78) !important; border: 1px solid rgba(255, 173, 92, 0.40) !important; }
    .ag-maple-panel { position: fixed !important; z-index: 99990 !important; width: 256px !important; padding: 12px !important; border-radius: 14px !important; color: #fbf9f6 !important; background: rgba(24, 20, 18, 0.97) !important; border: 1px solid rgba(255, 173, 92, 0.42) !important; box-shadow: 0 20px 44px -10px rgba(0, 0, 0, 0.85) !important; font-size: 12px !important; user-select: none !important; }
    .ag-maple-panel-hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; padding-bottom: 7px; border-bottom: 1px solid rgba(255, 173, 92, 0.18); font-weight: 600; color: #ffd06b; }
    .ag-maple-panel-close { border: none; background: transparent; color: #d4c6b8; cursor: pointer; font-size: 14px; line-height: 1; padding: 2px 5px; border-radius: 6px; }
    .ag-maple-panel-row { display: flex; align-items: center; justify-content: space-between; padding: 5px 2px; color: #efe8df; cursor: pointer; }
    .ag-maple-switch { position: relative; width: 32px; height: 17px; border-radius: 999px; background: rgba(255, 255, 255, 0.14); border: 1px solid rgba(255, 173, 92, 0.25); flex-shrink: 0; }
    .ag-maple-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%; background: #d4c6b8; transition: transform 0.2s ease; }
    .ag-maple-switch[data-on="1"] { background: rgba(255, 173, 92, 0.36); border-color: rgba(255, 208, 107, 0.72); }
    .ag-maple-switch[data-on="1"]::after { transform: translateX(15px); background: #ffd06b; }
    .ag-maple-panel-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(255, 173, 92, 0.16); }
    .ag-maple-panel-btn { padding: 5px 8px; border-radius: 8px; font-size: 11px; color: #efe8df; background: rgba(255, 173, 92, 0.12); border: 1px solid rgba(255, 173, 92, 0.28); cursor: pointer; }
    .ag-maple-panel-btn-wide { grid-column: span 2; }
    .ag-maple-ptable { position: fixed !important; z-index: 99992 !important; width: min(560px, 94vw) !important; padding: 14px 15px 12px !important; border-radius: 16px !important; color: #fbf9f6 !important; background: rgba(24, 20, 18, 0.97) !important; border: 1px solid rgba(255, 173, 92, 0.44) !important; box-shadow: 0 24px 52px -12px rgba(0, 0, 0, 0.88) !important; font-size: 12px !important; user-select: none !important; }
    .ag-maple-ptable-top { display: flex; align-items: center; gap: 12px; padding-bottom: 10px; margin-bottom: 10px; border-bottom: 1px solid rgba(255, 173, 92, 0.18); }
    .ag-maple-ptable-badge { width: 44px; height: 44px; border-radius: 10px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(255, 173, 92, 0.18); border: 1px solid rgba(255, 208, 107, 0.62); flex-shrink: 0; }
    .ag-maple-ptable-info { flex: 1; min-width: 0; }
    .ag-maple-ptable-info h4 { margin: 0 0 3px; font-size: 13.5px; color: #ffd06b; }
    .ag-maple-ptable-info p { margin: 0; font-size: 11px; color: #d4c6b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .ag-maple-ptable-tiers { display: flex; justify-content: center; gap: 6px; margin-bottom: 10px; }
    .ag-maple-tier-btn, .ag-maple-pt-slot { padding: 4px 10px; border-radius: 8px; font-size: 11px; color: #d4c6b8; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 173, 92, 0.22); cursor: pointer; }
    .ag-maple-tier-btn[data-active="1"], .ag-maple-pt-slot[data-active="1"] { color: #ffd06b; background: rgba(255, 173, 92, 0.24); border-color: rgba(255, 208, 107, 0.8); }
    .ag-maple-ptable-grid { display: grid; grid-template-columns: repeat(18, minmax(0, 1fr)); gap: 3px; margin-bottom: 10px; }
    .ag-maple-pt-cell { height: 27px; border-radius: 5px; display: flex; flex-direction: column; align-items: center; justify-content: center; border: 1px solid rgba(255, 173, 92, 0.10); background: rgba(255, 255, 255, 0.03); color: rgba(239, 232, 223, 0.35); font-size: 9px; }
    .ag-maple-pt-cell[data-empty="1"] { background: transparent; border-color: transparent; }
    .ag-maple-pt-cell[data-ai="1"] { cursor: pointer; color: #fff6e6; background: rgba(255, 173, 92, 0.22); border-color: rgba(255, 208, 107, 0.56); font-weight: 700; }
    .ag-maple-pt-cell[data-active="1"] { background: rgba(255, 208, 107, 0.40) !important; border-color: #fff3d1 !important; }
    .ag-maple-ptable-slots { display: flex; flex-wrap: wrap; gap: 6px; padding-top: 8px; border-top: 1px solid rgba(255, 173, 92, 0.16); }
    .ag-maple-boot-overlay { position: fixed; inset: 0; z-index: 99999; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 44%, rgba(36, 22, 16, 0.95) 0%, rgba(11, 8, 6, 0.98) 100%); cursor: pointer; opacity: 1; transition: opacity 0.6s ease; }
    .ag-maple-boot-overlay.is-leaving { opacity: 0; pointer-events: none; }
    .ag-maple-boot-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
    .ag-maple-boot-svg { position: relative; z-index: 2; width: min(640px, 86vw); height: auto; overflow: visible; pointer-events: none; }
    .ag-maple-boot-stroke { fill: none; stroke: url(#agMapleBootStrokeGrad); stroke-width: 4.5; stroke-linecap: round; stroke-linejoin: round; }
    .ag-maple-boot-arc { fill: none; stroke: url(#agMapleBootArcGrad); stroke-width: 2.6; stroke-linecap: round; opacity: 0.92; }
    .ag-maple-boot-crest { opacity: 0; transform-box: fill-box; transform-origin: center center; transform: scale(0.45) rotate(-18deg); transition: opacity 0.55s ease, transform 0.65s cubic-bezier(0.22, 1, 0.36, 1); }
    .ag-maple-boot-crest.is-lit { opacity: 1; transform: scale(1) rotate(0deg); }
    .ag-maple-boot-hint { position: relative; z-index: 2; margin-top: 26px; font-size: 11.5px; letter-spacing: 0.18em; color: rgba(239, 232, 223, 0.68); }
  `;

  const syncFallbackMapleCss = () => {
    if (!document.head) return;
    let fallbackEl = document.getElementById('ag-maple-fallback-style');
    if (hasCustomMapleCss()) {
      if (fallbackEl) fallbackEl.remove();
      return;
    }
    if (!fallbackEl) {
      fallbackEl = document.createElement('style');
      fallbackEl.id = 'ag-maple-fallback-style';
      fallbackEl.textContent = FALLBACK_MAPLE_CSS;
      document.head.appendChild(fallbackEl);
    }
  };

  const syncLayerIsolation = () => {
    const activeSkin = getActiveSkin();
    const themeStyle = document.getElementById('ag-custom-fonts');
    const userVarStyle = document.getElementById('ag-user-theme-vars');
    const customStyle = document.getElementById('antigravity-user-custom-style');

    if (activeSkin) {
      if (root && root.getAttribute('data-ag-areset-skin') !== activeSkin) {
        root.setAttribute('data-ag-areset-skin', activeSkin);
      }
      if (themeStyle) {
        if (!themeStyle.disabled) themeStyle.disabled = true;
        if (themeStyle.sheet && !themeStyle.sheet.disabled) {
          try { themeStyle.sheet.disabled = true; } catch {}
        }
      }
      if (userVarStyle) {
        if (!userVarStyle.disabled) userVarStyle.disabled = true;
        if (userVarStyle.sheet && !userVarStyle.sheet.disabled) {
          try { userVarStyle.sheet.disabled = true; } catch {}
        }
      }
      if (customStyle) {
        if (customStyle.disabled) customStyle.disabled = false;
        if (customStyle.sheet && customStyle.sheet.disabled) {
          try { customStyle.sheet.disabled = false; } catch {}
        }
      }
    } else {
      if (root && root.hasAttribute('data-ag-areset-skin')) {
        root.removeAttribute('data-ag-areset-skin');
      }
      const isNative = root && root.getAttribute('data-ag-preset') === 'native';
      if (themeStyle && !isNative) {
        if (themeStyle.disabled) themeStyle.disabled = false;
        if (themeStyle.sheet && themeStyle.sheet.disabled) {
          try { themeStyle.sheet.disabled = false; } catch {}
        }
      }
      if (userVarStyle && !isNative) {
        if (userVarStyle.disabled) userVarStyle.disabled = false;
        if (userVarStyle.sheet && userVarStyle.sheet.disabled) {
          try { userVarStyle.sheet.disabled = false; } catch {}
        }
      }
    }
  };

  syncLayerIsolation();
  syncFallbackMapleCss();

  let timer = null;
  let lastCustomMapleActive = hasCustomMapleCss();
  let lastActiveSkinTag = getActiveSkin();
  const observer = new MutationObserver(() => {
    if (timer) return;
    timer = setTimeout(() => {
      timer = null;
      syncLayerIsolation();
      syncFallbackMapleCss();
      const nextMapleActive = hasCustomMapleCss();
      const nextSkinTag = getActiveSkin();
      if (nextMapleActive !== lastCustomMapleActive || nextSkinTag !== lastActiveSkinTag) {
        lastCustomMapleActive = nextMapleActive;
        lastActiveSkinTag = nextSkinTag;
        if (typeof syncAmbientHosts === 'function') syncAmbientHosts();
        if (typeof syncComposerEnhancements === 'function') syncComposerEnhancements();
        if (typeof syncComposerBand === 'function') syncComposerBand();
        if (typeof broadcastHubState === 'function') broadcastHubState();
      }
    }, 60);
  });

  if (document.head) {
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['disabled'],
    });
  }

  if (boot && typeof boot.onCleanup === 'function') {
    boot.onCleanup(() => {
      observer.disconnect();
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      const fallbackEl = document.getElementById('ag-maple-fallback-style');
      if (fallbackEl) fallbackEl.remove();
      if (!getActiveSkin() && root) {
        root.removeAttribute('data-ag-areset-skin');
      }
    });
  }

  // ── 性能优化辅助：自身节点过滤、滚动让路与性能档位属性同步 ──
  const MAPLE_OWNED_SELECTOR = '.ag-maple-composer-band, .ag-maple-step-bar, .ag-maple-char-badge, .ag-maple-char, .ag-maple-panel, .ag-maple-ptable, .ag-maple-boot-overlay, #ag-maple-trail-canvas, canvas.ag-maple-ambient-canvas, canvas.ag-maple-sidebar-canvas, .ag-maple-sidebar-beam, .ag-maple-beam-ring, .ag-maple-beam-glow, .ag-maple-ctrl-pill, .ag-maple-dock-guide';
  const isMapleOwnedNode = (node) => {
    const el = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!el || !el.closest) return false;
    return Boolean(el.closest(MAPLE_OWNED_SELECTOR));
  };
  const isOnlyMapleOrInputMutations = (mutations) => {
    if (!mutations || mutations.length === 0) return false;
    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (isMapleOwnedNode(m.target)) continue;
      if (m.type === 'characterData') {
        const el = m.target && m.target.parentElement;
        if (el && el.closest && el.closest('[contenteditable="true"], textarea')) continue;
      }
      if (m.type === 'childList') {
        let allOwned = true;
        for (const n of m.addedNodes) {
          if (!isMapleOwnedNode(n)) { allOwned = false; break; }
        }
        if (allOwned) {
          for (const n of m.removedNodes) {
            if (!isMapleOwnedNode(n)) { allOwned = false; break; }
          }
        }
        if (allOwned) continue;
      }
      return false;
    }
    return true;
  };
  const mutationsHintSteps = (mutations) => {
    if (!mutations) return true;
    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (m.type === 'childList' && (m.addedNodes.length > 0 || m.removedNodes.length > 0)) {
        for (const n of m.addedNodes) {
          if (!isMapleOwnedNode(n)) return true;
        }
        for (const n of m.removedNodes) {
          if (!isMapleOwnedNode(n)) return true;
        }
      } else if (m.type === 'characterData') {
        const txt = String(m.target.nodeValue || '');
        if (txt.includes('/') || /steps?|步|完成|失败/i.test(txt)) return true;
      }
    }
    return false;
  };

  // ── 偏好开关、雪花状态与性能护航引擎（前置初始化防 TDZ） ──
  const PREFS_KEY = 'ag_maple_prefs_v1';
  const DEFAULT_PREFS = { statusBand: true, bootIntro: true, trail: true, ambient: true, duo: true, elemBadges: true, autoThrottle: true, ecoMode: false };
  const loadPrefs = () => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    } catch {}
    return { ...DEFAULT_PREFS };
  };
  const prefs = loadPrefs();
  let snowEnabled = true;
  let snowUnsub = null;
  const hubStateReplyTargets = new Set();

  const getHubStateSnapshot = () => ({
    prefs: { ...prefs },
    snowEnabled,
    frostedEnabled: hasCustomMapleCss(),
    activeSkin: getActiveSkin(),
    preset: root ? root.getAttribute('data-ag-preset') : null,
    darkPreset: root ? root.getAttribute('data-ag-dark-preset') : null,
  });

  const broadcastHubState = () => {
    const payload = { source: 'ag-maple-host', type: 'maple:state', state: getHubStateSnapshot() };
    const sentWins = new Set();
    document.querySelectorAll('iframe').forEach((fr) => {
      try {
        if (fr.contentWindow && !sentWins.has(fr.contentWindow)) {
          sentWins.add(fr.contentWindow);
          fr.contentWindow.postMessage(payload, '*');
        }
      } catch {}
    });
    hubStateReplyTargets.forEach((win) => {
      try {
        if (win && !win.closed && !sentWins.has(win)) {
          sentWins.add(win);
          win.postMessage(payload, '*');
        }
      } catch {}
    });
  };

  const syncSnowFromStorage = async () => {
    try {
      if (window.nativeStorage && typeof window.nativeStorage.getItems === 'function') {
        const items = await window.nativeStorage.getItems();
        if (items && typeof items === 'object') {
          snowEnabled = items['jetski.seasonalTouches.enabled'] !== 'false';
          broadcastHubState();
        }
      }
    } catch {}
  };
  const setSnowEnabled = async (nextVal) => {
    const nextBool = Boolean(nextVal);
    snowEnabled = nextBool;
    try {
      if (window.nativeStorage && typeof window.nativeStorage.updateItems === 'function') {
        await window.nativeStorage.updateItems({ 'jetski.seasonalTouches.enabled': nextBool ? 'true' : 'false' });
      }
    } catch (err) {
      console.warn('[Maple] Failed to update seasonalTouches:', err);
    }
    broadcastHubState();
    return snowEnabled;
  };
  if (window.nativeStorage && typeof window.nativeStorage.onChanged === 'function') {
    snowUnsub = window.nativeStorage.onChanged((changes) => {
      if (changes && 'jetski.seasonalTouches.enabled' in changes) {
        snowEnabled = changes['jetski.seasonalTouches.enabled'] !== 'false';
        broadcastHubState();
      }
    });
  }
  syncSnowFromStorage();

  const applyPerfAttributes = () => {
    if (!root) return;
    if (prefs.ecoMode) {
      root.setAttribute('data-ag-perf', 'eco');
    } else {
      root.setAttribute('data-ag-perf', prefs.autoThrottle ? 'balanced' : 'ultra');
    }
  };
  applyPerfAttributes();
  const savePrefs = () => {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
    applyPerfAttributes();
  };

  let isScrolling = false;
  let scrollYieldTimer = 0;
  let pendingObserverSync = false;
  let needsRectRefresh = true;
  let cachedTurnRunning = false;
  let lastTurnCheckAt = 0;
  const refreshTurnRunning = (nowTs) => {
    const t = nowTs || performance.now();
    if (t - lastTurnCheckAt > 450 || nowTs === 0) {
      lastTurnCheckAt = t;
      cachedTurnRunning = Boolean(document.querySelector('[data-testid="input-cancel-button"]'));
    }
    return cachedTurnRunning;
  };
  let flushDeferredBodySync = null;
  const onAnyScroll = () => {
    if (!prefs.autoThrottle || prefs.ecoMode) return;
    isScrolling = true;
    if (scrollYieldTimer) clearTimeout(scrollYieldTimer);
    scrollYieldTimer = setTimeout(() => {
      scrollYieldTimer = 0;
      isScrolling = false;
      if (pendingObserverSync && typeof flushDeferredBodySync === 'function') {
        pendingObserverSync = false;
        flushDeferredBodySync();
      }
      wakeAmbientRaf();
    }, 180);
  };
  document.addEventListener('scroll', onAnyScroll, { capture: true, passive: true });
  window.addEventListener('wheel', onAnyScroll, { passive: true });

  // ── 增强 1：点击实时状态胶囊直接打开「Token 统计」面板 ──
  const onPillClick = (e) => {
    const pill = e.target && e.target.closest ? e.target.closest('#ag-live-metrics-pill, .ag-live-metrics-pill') : null;
    if (!pill) return;
    if (typeof window.__ag_open_token_analytics_tab === 'function') {
      try {
        window.__ag_open_token_analytics_tab();
      } catch {}
    }
  };
  document.addEventListener('click', onPillClick, true);

  // ── 增强 2：消息栏输入字数与 Token 预估徽章 ──
  const estimateTokens = (text) => {
    if (!text) return 0;
    const cjk = (text.match(/[\u4e00-\u9fff\u3040-\u30ff]/g) || []).length;
    const rest = text.length - cjk;
    return Math.max(1, Math.round(cjk / 1.5 + rest / 4));
  };

  const syncCharBadge = () => {
    const boxes = document.querySelectorAll('#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer');
    boxes.forEach((box) => {
      const footer = box.querySelector('.agy-composer-footer');
      if (!footer || !footer.children[1]) return;
      const rightGroup = footer.children[1];
      const editable = box.querySelector('[contenteditable="true"], textarea');
      const text = editable ? (editable.value !== undefined ? editable.value : editable.innerText || '').trim() : '';
      let badge = rightGroup.querySelector('.ag-maple-char-badge');

      if (text.length < 80) {
        if (badge) badge.remove();
        return;
      }
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'ag-maple-char-badge';
        rightGroup.insertBefore(badge, rightGroup.firstChild);
      }
      const tok = estimateTokens(text);
      const tokLabel = tok >= 1000 ? `${(tok / 1000).toFixed(1).replace(/\.0$/, '')}K` : String(tok);
      badge.textContent = `${text.length}字 · ~${tokLabel}t`;
      badge.setAttribute('data-warn', text.length >= 4000 ? '1' : '0');
    });
  };

  let charTimer = null;
  let lastTypingWaveAt = 0;
  const onComposerInput = (e) => {
    if (!e.target || !e.target.closest || !e.target.closest('#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer')) return;
    lastTypingWaveAt = performance.now();
    if (charTimer) clearTimeout(charTimer);
    charTimer = setTimeout(syncCharBadge, 80);
  };
  document.addEventListener('input', onComposerInput, true);

  // ── 增强 3：任务完成进度条（渐变圆点矩阵，参考 status-band / savvy-progress） ──
  const DOTS = 10;
  const MINT = ['#19a7a0', '#3ecf8e', '#b6e36b'];
  const HOT = ['#ffd166', '#ff9f43', '#ee5253'];
  const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lerpColor = (stops, t) => {
    const [a, b, c] = stops.map(hexToRgb);
    const seg = t < 0.5 ? [a, b, t * 2] : [b, c, (t - 0.5) * 2];
    const rgb = seg[0].map((v, k) => Math.round(v + (seg[1][k] - v) * seg[2]));
    return '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
  };

  const STEP_RE = /(\d+)\s*\/\s*(\d+)\s*(?:steps?|步(?:骤)?)/i;
  const syncStepProgressBars = () => {
    const resps = document.querySelectorAll('[data-testid="agent-response"]');
    const scopes = [];
    if (resps.length > 0) {
      const start = Math.max(0, resps.length - 3);
      for (let i = start; i < resps.length; i++) scopes.push(resps[i]);
    } else {
      scopes.push(document);
    }
    const candidates = new Set();
    scopes.forEach((sc) => {
      sc.querySelectorAll('[data-testid="step-plan-chip"], button, [role="button"]').forEach((el) => candidates.add(el));
    });
    candidates.forEach((el) => {
      if (el.closest('#ag-live-metrics-pill, #ag-live-metrics-tooltip, .ag-maple-step-bar, pre, code')) return;
      if (el.children.length > 3) return;
      const raw = (el.textContent || '').trim();
      if (!raw || raw.length > 48) return;
      const m = raw.match(STEP_RE);
      if (!m) return;
      const done = parseInt(m[1], 10);
      const total = parseInt(m[2], 10);
      if (!total || total <= 0 || done > total) return;

      const host = el.closest('button, [role="button"]') || el.parentElement;
      if (!host) return;
      let bar = host.querySelector('.ag-maple-step-bar');
      if (!bar) {
        bar = document.createElement('span');
        bar.className = 'ag-maple-step-bar';
        host.appendChild(bar);
      }
      const hasFail = /failed|失败/i.test(host.textContent || '');
      const sig = `${done}/${total}:${hasFail ? 1 : 0}`;
      if (bar.getAttribute('data-sig') === sig) return;
      bar.setAttribute('data-sig', sig);

      const pct = Math.round((done / total) * 100);
      const filled = Math.round((done / total) * DOTS);
      const stops = hasFail ? HOT : MINT;
      const dotsHtml = Array.from({ length: DOTS }, (_, idx) => {
        const isDone = idx < filled;
        const isActive = !isDone && idx === filled && done < total && done > 0;
        const color = lerpColor(stops, DOTS > 1 ? idx / (DOTS - 1) : 0);
        const style = isDone || isActive ? `background:${color};box-shadow:0 0 4px ${color}66;` : '';
        const state = isActive ? 'active' : isDone ? 'done' : 'todo';
        return `<span class="ag-maple-dot" data-state="${state}" style="${style}"></span>`;
      }).join('');

      bar.innerHTML = `<span class="ag-maple-step-dots">${dotsHtml}</span><span class="ag-maple-step-pct">${pct}%</span>`;
    });
  };

  // ── 增强 4：消息栏上方常驻任务与子 Agent 进度条 (.ag-maple-composer-band) ──
  let cachedLastRespNode = null;
  let cachedLastRespChildLen = -1;
  let cachedLastRespLen = -1;
  let cachedSubMatches = { totalCount: 0, runningCount: 0 };
  let cachedWorkedStr = '';

  const getSharedRespSignals = (lastResp) => {
    if (!lastResp) return { subTotal: 0, subRunning: 0, worked: '' };
    const cc = lastResp.childElementCount;
    const htmlLen = lastResp.innerHTML ? lastResp.innerHTML.length : 0;
    if (lastResp === cachedLastRespNode && cc === cachedLastRespChildLen && htmlLen === cachedLastRespLen) {
      return { subTotal: cachedSubMatches.totalCount, subRunning: cachedSubMatches.runningCount, worked: cachedWorkedStr };
    }
    cachedLastRespNode = lastResp;
    cachedLastRespChildLen = cc;
    cachedLastRespLen = htmlLen;
    const text = lastResp.textContent || '';
    let subTotal = 0;
    let subRunning = 0;
    const subM = text.match(/(\d+)\s*(?:个子智能体|subagents?)/i);
    if (subM) subTotal = parseInt(subM[1], 10);
    const runM = text.match(/(\d+)\s*(?:subagents?|子智能体)\s*(?:running|运行中)/i);
    if (runM) subRunning = parseInt(runM[1], 10);
    let worked = '';
    const wM = text.match(/(?:已工作|Worked for)\s*([<0-9smhd分秒 ]+?)(?=\d+\/\d+|运行中|已完成|探索|已探索|读取|编辑|运行|$)/i);
    if (wM && wM[1]) worked = wM[1].trim().slice(0, 12);
    cachedSubMatches = { totalCount: subTotal, runningCount: subRunning };
    cachedWorkedStr = worked;
    return { subTotal, subRunning, worked };
  };

  const collectStepInfo = (resps, isTurnRunning) => {
    const lastResp = resps.length ? resps[resps.length - 1] : null;
    const scope = lastResp || document;

    const chips = scope.querySelectorAll('[data-testid="step-plan-chip"]');
    const lastChip = chips.length ? chips[chips.length - 1] : null;
    let done = 0;
    let total = 0;
    let hasFail = false;
    if (lastChip) {
      const m = (lastChip.textContent || '').match(STEP_RE);
      if (m) {
        done = parseInt(m[1], 10);
        total = parseInt(m[2], 10);
        hasFail = /failed|失败/i.test(lastChip.textContent || '');
      }
    }

    const stepItems = scope.querySelectorAll('[data-testid="step-plan-item"]');
    let activeTitle = '';
    if (stepItems.length > 0) {
      let itemDone = 0;
      let itemFail = false;
      for (const item of stepItems) {
        const txt = (item.textContent || '').trim();
        if (/失败|failed/i.test(txt)) itemFail = true;
        if (/已完成|done|completed/i.test(txt) || item.querySelector('[data-status="done"]')) {
          itemDone += 1;
        }
        if (!activeTitle && (/进行中|in progress/i.test(txt) || item.querySelector('.animate-spin, [data-status="in_progress"]'))) {
          activeTitle = txt
            .replace(/\s*(?:进行中|in progress|已完成|done|completed)\s*$/i, '')
            .replace(/^(?:进行中|in progress)\s*/i, '')
            .trim()
            .slice(0, 36);
        }
      }
      if (total === 0 || stepItems.length >= total) {
        total = stepItems.length;
        done = Math.max(done, itemDone);
        hasFail = hasFail || itemFail;
      }
    }

    if (!activeTitle) {
      if (total > 0 && done >= total && !hasFail) activeTitle = '任务步骤已全部完成';
      else if (total > 0 && hasFail) activeTitle = '存在失败步骤，点击查看';
      else if (isTurnRunning) activeTitle = total > 0 ? `正在执行第 ${Math.min(done + 1, total)} 步...` : 'Agent 正在执行中...';
      else if (total > 0) activeTitle = `已完成 ${done}/${total} 步`;
      else activeTitle = resps.length > 0 ? '本轮对话已完成' : '等待输入指令';
    }
    return { lastChip, done, total, hasFail, isTurnRunning, activeTitle };
  };

  const collectSubagentInfo = (respSignals) => {
    const rows = Array.from(document.querySelectorAll('[data-testid^="sidebar-agent-row-"]'));
    const agents = rows.map((row) => {
      const nameEl = row.querySelector('span.truncate') || row;
      const name = (nameEl.textContent || '').trim().slice(0, 28) || '子Agent';
      const running = !!row.querySelector('.animate-spin') || /运行中|running|working/i.test(row.textContent || '');
      return { name, running };
    });
    const totalCount = Math.max(agents.length, respSignals.subTotal);
    const runningCount = Math.max(agents.filter((a) => a.running).length, respSignals.subRunning);
    const tooltip = agents.length
      ? agents.map((a) => `${a.running ? '● 运行中' : '✓ 完成'} · ${a.name}`).join('\n')
      : `共 ${totalCount} 个子 Agent（${runningCount} 个运行中）`;
    return { totalCount, runningCount, tooltip };
  };

  const collectLiveMetrics = (box, respSignals) => {
    const pill = box.querySelector('#ag-live-metrics-pill, .ag-live-metrics-pill') || document.querySelector('#ag-live-metrics-pill, .ag-live-metrics-pill');
    const tt = document.querySelector('#ag-live-metrics-tooltip');
    const rawTtHtml = (window.__ag_last_metrics && window.__ag_last_metrics.tooltipHtml) || '';
    const ttText = (tt && tt.textContent) ? tt.textContent : rawTtHtml.replace(/<[^>]+>/g, ' ');

    let ctxPct = null;
    if (pill) {
      const ring = pill.querySelector('.ag-ctx-ring-fill');
      if (ring) {
        const da = parseFloat(ring.getAttribute('stroke-dasharray') || '0');
        const doff = parseFloat(ring.getAttribute('stroke-dashoffset') || '0');
        if (da > 0 && Number.isFinite(doff)) {
          ctxPct = Math.max(0, Math.min(100, Math.round(((da - doff) / da) * 100)));
        }
      }
    }
    let ctxDetail = '';
    const ctxM = ttText.match(/(\d+(?:\.\d+)?[kKmM]?)\s*\/\s*(\d+(?:\.\d+)?[kKmM]?)\s*\((\d+)%\)/);
    if (ctxM) {
      ctxDetail = `${ctxM[1]}/${ctxM[2]}`;
      ctxPct = parseInt(ctxM[3], 10);
    }

    let cacheRate = '';
    const cacheM = ttText.match(/缓存率\s*(\d+(?:\.\d+)?%)/);
    if (cacheM) cacheRate = cacheM[1];

    let netInc = '';
    const incM = ttText.match(/本轮净增\s*(\+?\d+(?:\.\d+)?[kKmM]?)/);
    if (incM) netInc = incM[1];

    let speed = '';
    if (pill) {
      const spM = (pill.textContent || '').match(/(\d+(?:\.\d+)?)\s*tok\/s/i);
      if (spM) speed = `${Math.round(parseFloat(spM[1]))}t/s`;
    }

    return { ctxPct, ctxDetail, cacheRate, netInc, speed, worked: respSignals.worked };
  };

  const syncComposerBand = () => {
    if (!prefs.statusBand) {
      document.querySelectorAll('.ag-maple-composer-band').forEach((el) => el.remove());
      return;
    }
    const boxes = document.querySelectorAll('#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer');
    if (!boxes.length) return;

    const resps = document.querySelectorAll('[data-testid="agent-response"]');
    const lastResp = resps.length ? resps[resps.length - 1] : null;
    const isTurnRunning = !!document.querySelector('[data-testid="input-cancel-button"]');
    const respSignals = getSharedRespSignals(lastResp);
    const stepInfo = collectStepInfo(resps, isTurnRunning);
    const subInfo = collectSubagentInfo(respSignals);

    boxes.forEach((box) => {
      const parent = box.parentElement;
      if (!parent) return;
      let band = parent.querySelector('.ag-maple-composer-band');

      const metrics = collectLiveMetrics(box, respSignals);
      const sig = [
        `${stepInfo.done}/${stepInfo.total}`,
        stepInfo.hasFail ? 1 : 0,
        stepInfo.isTurnRunning ? 1 : 0,
        `${subInfo.runningCount}/${subInfo.totalCount}`,
        stepInfo.activeTitle,
        metrics.ctxPct ?? '',
        metrics.ctxDetail,
        metrics.cacheRate,
        metrics.netInc,
        metrics.speed,
        metrics.worked,
      ].join(':');

      if (!band) {
        band = document.createElement('div');
        band.className = 'ag-maple-composer-band';
        parent.insertBefore(band, box);
      }
      if (band.getAttribute('data-sig') === sig) return;
      band.setAttribute('data-sig', sig);

      const BAND_DOTS = 14;
      const total = stepInfo.total;
      const done = stepInfo.done;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const filled = total > 0 ? Math.round((done / total) * BAND_DOTS) : 0;
      const stops = stepInfo.hasFail ? HOT : MINT;
      const dotsHtml = total > 0
        ? Array.from({ length: BAND_DOTS }, (_, idx) => {
            const isDone = idx < filled;
            const isActive = !isDone && idx === filled && (done < total || stepInfo.isTurnRunning);
            const color = lerpColor(stops, BAND_DOTS > 1 ? idx / (BAND_DOTS - 1) : 0);
            const style = isDone || isActive ? `background:${color};box-shadow:0 0 4px ${color}66;` : '';
            const state = isActive ? 'active' : isDone ? 'done' : 'todo';
            return `<span class="ag-maple-dot" data-state="${state}" style="${style}"></span>`;
          }).join('')
        : '';

      const statusState = stepInfo.hasFail ? 'warn' : (stepInfo.isTurnRunning || (total > 0 && done < total)) ? 'run' : 'done';
      band.setAttribute('data-state', statusState);
      const statusIcon = statusState === 'warn' ? '!' : statusState === 'run' ? '◉' : '✓';
      const pctText = total > 0 ? `${done}/${total} · ${pct}%` : (stepInfo.isTurnRunning ? '运行中' : '就绪');

      const chips = [];
      if (metrics.ctxPct !== null) {
        const tone = metrics.ctxPct >= 85 ? 'crit' : metrics.ctxPct >= 70 ? 'warn' : 'ok';
        const label = metrics.ctxDetail ? `${metrics.ctxPct}% · ${metrics.ctxDetail}` : `${metrics.ctxPct}%`;
        chips.push(`<span class="ag-maple-ctx-vial" data-open-ta="1" data-tone="${tone}" title="当前上下文窗口占用（点击查看 Token 统计）"><span class="ag-maple-vial-track"><span class="ag-maple-vial-fill" style="width:${Math.max(4, metrics.ctxPct)}%"></span></span><span>${label}</span></span>`);
      }
      if (metrics.cacheRate) {
        chips.push(`<span class="ag-maple-metric-chip" data-open-ta="1" title="本轮提示词缓存命中率">缓存 ${metrics.cacheRate}</span>`);
      }
      if (metrics.netInc) {
        chips.push(`<span class="ag-maple-metric-chip" data-open-ta="1" title="本轮上下文净增">${metrics.netInc}</span>`);
      }
      if (metrics.worked) {
        chips.push(`<span class="ag-maple-metric-chip" data-open-ta="1" title="本轮已工作耗时">⏱ ${metrics.worked}</span>`);
      }
      if (metrics.speed) {
        chips.push(`<span class="ag-maple-metric-chip" data-open-ta="1" data-tone="gold" title="最近生成速度">⚡ ${metrics.speed}</span>`);
      }

      const subHtml = subInfo.totalCount > 0
        ? `<span class="ag-maple-subagent-pill" data-running="${subInfo.runningCount > 0 ? '1' : '0'}" title="${subInfo.tooltip.replace(/"/g, '&quot;')}">${subInfo.runningCount > 0 ? `🤖 子Agent ${subInfo.runningCount}/${subInfo.totalCount}` : `🤖 子Agent ${subInfo.totalCount}`}</span>`
        : '';

      band.innerHTML = `
        <div class="ag-maple-band-left" title="点击定位到最新任务进度">
          <span class="ag-maple-band-status" data-state="${statusState}">${statusIcon}</span>
          ${dotsHtml ? `<span class="ag-maple-band-dots">${dotsHtml}</span>` : ''}
          <span class="ag-maple-band-pct">${pctText}</span>
          <span class="ag-maple-band-title">${stepInfo.activeTitle.replace(/</g, '&lt;')}</span>
        </div>
        <div class="ag-maple-band-right">
          ${chips.join('')}
          ${subHtml}
          ${getActiveSkin() ? '' : '<button type="button" class="ag-maple-ptable-chip" title="打开模型元素周期表">⚛ 元素表</button>'}
          <button type="button" class="ag-maple-band-close" title="关闭状态栏（可在右侧「工作台看板 → 外观」或 ⌥⌘M 重新开启）">×</button>
        </div>
      `;

      const leftEl = band.querySelector('.ag-maple-band-left');
      if (leftEl && stepInfo.lastChip) {
        leftEl.onclick = () => {
          stepInfo.lastChip.scrollIntoView({ behavior: 'smooth', block: 'center' });
        };
      }
      band.querySelectorAll('[data-open-ta="1"]').forEach((chip) => {
        chip.onclick = (e) => {
          e.stopPropagation();
          if (typeof window.__ag_open_token_analytics_tab === 'function') {
            try { window.__ag_open_token_analytics_tab(); } catch {}
          }
        };
      });
      const ptableBtn = band.querySelector('.ag-maple-ptable-chip');
      if (ptableBtn) {
        ptableBtn.onclick = (e) => {
          e.stopPropagation();
          openPeriodicTableModal();
        };
      }
      const closeBtn = band.querySelector('.ag-maple-band-close');
      if (closeBtn) {
        closeBtn.onclick = (e) => {
          e.stopPropagation();
          prefs.statusBand = false;
          savePrefs();
          document.querySelectorAll('.ag-maple-composer-band').forEach((el) => el.remove());
          syncComposerEnhancements();
          if (typeof broadcastHubState === 'function') broadcastHubState();
        };
      }
    });
  };

  let pendingStepScan = false;
  // 运行态 1000ms 轻量轮询：确保耗时、速度与上下文百分比在生成过程中平稳同步
  const livePollTimer = setInterval(() => {
    if (document.hidden || isScrolling) return;
    if (refreshTurnRunning(0) || document.querySelector('.ag-maple-composer-band[data-state="run"]')) {
      syncStepProgressBars();
      syncComposerBand();
    }
  }, 1000);
  if (document.body) {
    syncStepProgressBars();
    syncComposerBand();
  }

  // ── 增强 5：星耀光束与流光花体开场动画（含光线/光辉/四芒星/红枫粒子） ──
  let bootTimer = null;
  let bootRaf = 0;
  const runBootIntro = (force = false) => {
    if (!force && (!prefs.bootIntro || window.__agMapleBootV3Shown)) return;
    if (getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native')) return;
    if (!document.body) return;
    window.__agMapleBootV3Shown = true;

    document.querySelectorAll('.ag-maple-boot-overlay').forEach((el) => el.remove());
    if (bootTimer) { clearTimeout(bootTimer); bootTimer = null; }
    if (bootRaf) { cancelAnimationFrame(bootRaf); bootRaf = 0; }

    const overlay = document.createElement('div');
    overlay.className = 'ag-maple-boot-overlay';
    const canvas = document.createElement('canvas');
    canvas.className = 'ag-maple-boot-canvas';
    const svgNs = 'http://www.w3.org/2000/svg';
    const bootSvg = document.createElementNS(svgNs, 'svg');
    bootSvg.setAttribute('class', 'ag-maple-boot-svg');
    bootSvg.setAttribute('viewBox', '0 0 680 220');
    bootSvg.setAttribute('aria-hidden', 'true');
    bootSvg.innerHTML = `
      <defs>
        <linearGradient id="agMapleBootStrokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#ffd06b"/>
          <stop offset="36%" stop-color="#ffad5c"/>
          <stop offset="68%" stop-color="#f09ca2"/>
          <stop offset="100%" stop-color="#67e8f9"/>
        </linearGradient>
        <linearGradient id="agMapleBootArcGrad" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stop-color="rgba(255,173,92,0)"/>
          <stop offset="50%" stop-color="#ffd06b"/>
          <stop offset="100%" stop-color="#67e8f9"/>
        </linearGradient>
      </defs>
      <g class="ag-maple-boot-crest">
        <path d="M340 24 L348 44 L368 52 L348 60 L340 80 L332 60 L312 52 L332 44 Z" fill="url(#agMapleBootStrokeGrad)"/>
        <path d="M340 35 L344 43 L353 42 L346 49 L349 57 L340 53 L331 57 L334 49 L327 42 L336 43 Z" fill="#fff9ea" opacity="0.88"/>
      </g>
      <path class="ag-maple-boot-arc" data-arc="left" d="M 88 94 Q 214 26 324 52"/>
      <path class="ag-maple-boot-arc" data-arc="right" d="M 592 94 Q 466 26 356 52"/>
      <path class="ag-maple-boot-stroke" data-write="1" d="M 136 116 C 142 152, 152 172, 160 166 C 170 156, 176 126, 180 124 C 185 124, 190 158, 198 166 C 206 170, 220 132, 224 114 C 225 128, 222 150, 232 152 C 244 152, 250 138, 240 136 C 230 136, 228 162, 246 162 C 258 162, 276 130, 278 110 C 278 102, 270 104, 268 118 C 266 138, 264 162, 278 162 C 284 162, 290 154, 294 144 C 298 136, 306 136, 308 140 C 300 134, 288 142, 290 156 C 292 166, 308 160, 316 148 C 324 134, 338 136, 336 152 C 334 164, 316 164, 316 148 C 328 148, 342 140, 346 138 C 344 148, 342 162, 344 162 C 348 150, 358 136, 364 138 C 369 140, 366 162, 368 162 C 373 148, 384 136, 390 138 C 396 140, 392 162, 404 162 C 414 162, 434 146, 428 138 C 420 132, 412 148, 420 160 C 430 168, 466 156, 526 136"/>
    `;
    const hint = document.createElement('div');
    hint.className = 'ag-maple-boot-hint';
    hint.textContent = 'Antigravity · 小枫叶暖棕主题 · 点击任意处跳过';
    overlay.appendChild(canvas);
    overlay.appendChild(bootSvg);
    overlay.appendChild(hint);
    document.body.appendChild(overlay);

    const writePath = bootSvg.querySelector('[data-write="1"]');
    const arcLeft = bootSvg.querySelector('[data-arc="left"]');
    const arcRight = bootSvg.querySelector('[data-arc="right"]');
    const crestG = bootSvg.querySelector('.ag-maple-boot-crest');
    const writeLen = writePath && typeof writePath.getTotalLength === 'function' ? writePath.getTotalLength() : 0;
    const arcLeftLen = arcLeft && typeof arcLeft.getTotalLength === 'function' ? arcLeft.getTotalLength() : 0;
    const arcRightLen = arcRight && typeof arcRight.getTotalLength === 'function' ? arcRight.getTotalLength() : 0;
    if (writePath && writeLen > 0) {
      writePath.style.strokeDasharray = `${writeLen}`;
      writePath.style.strokeDashoffset = `${writeLen}`;
    }
    [arcLeft, arcRight].forEach((a, idx) => {
      const al = idx === 0 ? arcLeftLen : arcRightLen;
      if (a && al > 0) {
        a.style.strokeDasharray = `${al}`;
        a.style.strokeDashoffset = `${al}`;
      }
    });

    const ctx2d = canvas.getContext('2d');
    let cachedBootBoxes = null;
    const resizeBoot = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      if (ctx2d) ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      cachedBootBoxes = null;
    };
    resizeBoot();

    const sparks = [];
    const bootLeaves = Array.from({ length: 14 }, (_, idx) => ({
      x: (window.innerWidth * 0.25) + Math.random() * (window.innerWidth * 0.5),
      y: (window.innerHeight * 0.2) + Math.random() * (window.innerHeight * 0.5),
      vx: (Math.random() - 0.5) * 0.9,
      vy: 0.4 + Math.random() * 0.7,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.04,
      size: 5 + Math.random() * 4,
      alpha: 0.35 + Math.random() * 0.4,
      delay: idx * 65,
    }));
    const startTs = performance.now();
    const totalMs = 2800;

    const dismiss = () => {
      if (bootTimer) { clearTimeout(bootTimer); bootTimer = null; }
      if (bootRaf) { cancelAnimationFrame(bootRaf); bootRaf = 0; }
      if (!overlay.isConnected) return;
      overlay.classList.add('is-leaving');
      setTimeout(() => overlay.remove(), 600);
    };

    overlay.addEventListener('click', dismiss, { once: true });
    bootTimer = setTimeout(dismiss, totalMs);

    const drawFourPointStar = (c, cx, cy, r, rot, alpha) => {
      c.save();
      c.translate(cx, cy);
      c.rotate(rot);
      const grad = c.createRadialGradient(0, 0, 1, 0, 0, r);
      grad.addColorStop(0, `rgba(255, 253, 245, ${alpha})`);
      grad.addColorStop(0.35, `rgba(255, 212, 118, ${alpha * 0.96})`);
      grad.addColorStop(0.75, `rgba(103, 232, 249, ${alpha * 0.65})`);
      grad.addColorStop(1, 'rgba(255, 173, 92, 0)');
      c.fillStyle = grad;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.24;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
      c.restore();
    };

    const drawBootMaple = (c, s, alpha) => {
      c.beginPath();
      c.moveTo(0, -s);
      c.lineTo(s * 0.32, -s * 0.34);
      c.lineTo(s * 0.96, -s * 0.38);
      c.lineTo(s * 0.46, s * 0.14);
      c.lineTo(s * 0.72, s * 0.76);
      c.lineTo(0, s * 0.42);
      c.lineTo(-s * 0.72, s * 0.76);
      c.lineTo(-s * 0.46, s * 0.14);
      c.lineTo(-s * 0.96, -s * 0.38);
      c.lineTo(-s * 0.32, -s * 0.34);
      c.closePath();
      c.fillStyle = `rgba(255, 158, 94, ${alpha})`;
      c.fill();
    };

    const renderBoot = (now) => {
      if (!overlay.isConnected || !ctx2d) return;
      bootRaf = requestAnimationFrame(renderBoot);
      const elapsed = now - startTs;
      const p = Math.min(1, elapsed / 1550);
      const ease = 1 - Math.pow(1 - p, 3);
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2 - 10;
      if (!cachedBootBoxes) {
        const crestRect = crestG && typeof crestG.getBoundingClientRect === 'function' ? crestG.getBoundingClientRect() : null;
        const svgBox = bootSvg.getBoundingClientRect();
        cachedBootBoxes = { crestRect, svgBox };
      }
      const { crestRect, svgBox } = cachedBootBoxes;
      const starCx = (crestRect && crestRect.width > 0) ? (crestRect.left + crestRect.width * 0.5) : cx;
      const starCy = (crestRect && crestRect.height > 0) ? (crestRect.top + crestRect.height * 0.5) : (cy - 58);

      ctx2d.clearRect(0, 0, w, h);
      ctx2d.save();
      ctx2d.globalCompositeOperation = 'lighter';

      // 1) 放射状旋转体积光束（God Rays，精确对齐 SVG 星环徽记中心）
      const rayCount = 12;
      const rayAlpha = Math.sin(Math.min(1, elapsed / 2450) * Math.PI) * 0.14;
      const maxRayR = Math.max(w, h) * 0.65;
      for (let i = 0; i < rayCount; i++) {
        const ang = (i * Math.PI * 2) / rayCount + elapsed * (i % 2 === 0 ? 0.00024 : -0.00018);
        const spread = 0.09 + (i % 3) * 0.035;
        const rGrad = ctx2d.createRadialGradient(starCx, starCy, 10, starCx, starCy, maxRayR);
        const tint = i % 3 === 0 ? '255, 208, 107' : i % 3 === 1 ? '103, 232, 249' : '240, 156, 162';
        rGrad.addColorStop(0, `rgba(${tint}, ${rayAlpha * 1.35})`);
        rGrad.addColorStop(0.35, `rgba(${tint}, ${rayAlpha * 0.45})`);
        rGrad.addColorStop(1, `rgba(${tint}, 0)`);
        ctx2d.fillStyle = rGrad;
        ctx2d.beginPath();
        ctx2d.moveTo(starCx, starCy);
        ctx2d.arc(starCx, starCy, maxRayR, ang - spread, ang + spread);
        ctx2d.closePath();
        ctx2d.fill();
      }

      // 2) 中央多层光辉晕与电影感横向光斑（Anamorphic Lens Streak）
      const bgGlow = ctx2d.createRadialGradient(starCx, starCy + 24, 8, starCx, starCy + 24, Math.min(420, w * 0.5));
      const glowEnv = Math.sin(Math.min(1, elapsed / 2450) * Math.PI);
      bgGlow.addColorStop(0, `rgba(255, 212, 120, ${0.26 * glowEnv})`);
      bgGlow.addColorStop(0.42, `rgba(255, 158, 94, ${0.14 * glowEnv})`);
      bgGlow.addColorStop(0.75, `rgba(103, 232, 249, ${0.08 * glowEnv})`);
      bgGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx2d.fillStyle = bgGlow;
      ctx2d.fillRect(0, 0, w, h);

      const streakW = Math.min(w * 0.78, 760) * ease;
      const streakGrad = ctx2d.createLinearGradient(starCx - streakW / 2, starCy, starCx + streakW / 2, starCy);
      streakGrad.addColorStop(0, 'rgba(103, 232, 249, 0)');
      streakGrad.addColorStop(0.35, `rgba(103, 232, 249, ${0.32 * glowEnv})`);
      streakGrad.addColorStop(0.5, `rgba(255, 246, 224, ${0.75 * glowEnv})`);
      streakGrad.addColorStop(0.65, `rgba(255, 173, 92, ${0.34 * glowEnv})`);
      streakGrad.addColorStop(1, 'rgba(255, 173, 92, 0)');
      ctx2d.fillStyle = streakGrad;
      ctx2d.fillRect(starCx - streakW / 2, starCy - 1.5, streakW, 3);

      // 3) 扩散棱镜光环（Shockwave Rings）
      [0, 520].forEach((delay, idx) => {
        const ringT = (elapsed - delay) / 1500;
        if (ringT > 0 && ringT < 1) {
          const ringR = 24 + Math.pow(ringT, 0.7) * 240;
          const ringA = (1 - ringT) * 0.42;
          ctx2d.strokeStyle = idx === 0
            ? `rgba(255, 208, 107, ${ringA})`
            : `rgba(103, 232, 249, ${ringA})`;
          ctx2d.lineWidth = 2.2 * (1 - ringT * 0.6);
          ctx2d.beginPath();
          ctx2d.arc(starCx, starCy + 20, ringR, 0, Math.PI * 2);
          ctx2d.stroke();
        }
      });

      // 4) 飞舞汇聚丝线光弧（Ribbon Arcs）
      const arcProg = Math.min(1, elapsed / 1100);
      if (arcProg < 1) {
        const arcA = Math.sin(arcProg * Math.PI) * 0.72;
        [-1, 1].forEach((dir) => {
          ctx2d.beginPath();
          const sx = starCx + dir * w * 0.38 * (1 - arcProg);
          const sy = starCy - 90 * (1 - arcProg) + dir * 40 * Math.sin(arcProg * Math.PI);
          const ex = starCx + dir * 18 * (1 - arcProg);
          const ey = starCy;
          ctx2d.moveTo(sx, sy);
          ctx2d.quadraticCurveTo(starCx + dir * 130 * (1 - arcProg), starCy - 65, ex, ey);
          const lg = ctx2d.createLinearGradient(sx, sy, ex, ey);
          lg.addColorStop(0, 'rgba(255, 173, 92, 0)');
          lg.addColorStop(0.6, dir < 0 ? `rgba(255, 208, 107, ${arcA})` : `rgba(103, 232, 249, ${arcA})`);
          lg.addColorStop(1, `rgba(255, 250, 240, ${arcA})`);
          ctx2d.strokeStyle = lg;
          ctx2d.lineWidth = 2.6;
          ctx2d.stroke();
        });
      }

      // 5) 顶部四芒星旋转点亮
      const starAlpha = Math.min(1, elapsed / 680) * (elapsed > 2250 ? Math.max(0, 1 - (elapsed - 2250) / 550) : 1);
      const starScale = 20 + 12 * Math.sin(elapsed * 0.0045);
      drawFourPointStar(ctx2d, starCx, starCy, starScale, elapsed * 0.0014, starAlpha);
      drawFourPointStar(ctx2d, starCx, starCy, starScale * 0.62, -elapsed * 0.002 + 0.4, starAlpha * 0.85);
      ctx2d.restore();

      // 6) SVG 真实一笔连写手写流光轨迹 + 笔尖星尘 + 光弧收敛点亮星环徽记
      if (writePath && writeLen > 0) {
        const writeT = Math.min(1, elapsed / 1550);
        const writeEase = 1 - Math.pow(1 - writeT, 2.2);
        writePath.style.strokeDashoffset = `${(writeLen * (1 - writeEase)).toFixed(2)}`;
        if (writeT < 0.99 && typeof writePath.getPointAtLength === 'function' && svgBox.width > 0) {
          const pt = writePath.getPointAtLength(writeEase * writeLen);
          const tipX = svgBox.left + (pt.x / 680) * svgBox.width;
          const tipY = svgBox.top + (pt.y / 220) * svgBox.height;
          for (let k = 0; k < 3; k++) {
            sparks.push({
              x: tipX + (Math.random() - 0.5) * 8,
              y: tipY + (Math.random() - 0.5) * 8,
              vx: -0.6 + Math.random() * 1.4,
              vy: -0.9 - Math.random() * 1.2,
              life: 1,
              r: 1.3 + Math.random() * 2.1,
              tone: Math.random(),
            });
          }
        }
      }
      const arcConvT = Math.max(0, Math.min(1, (elapsed - 880) / 720));
      const arcEase = 1 - Math.pow(1 - arcConvT, 2.5);
      if (arcLeft && arcLeftLen > 0) {
        arcLeft.style.strokeDashoffset = `${(arcLeftLen * (1 - arcEase)).toFixed(2)}`;
      }
      if (arcRight && arcRightLen > 0) {
        arcRight.style.strokeDashoffset = `${(arcRightLen * (1 - arcEase)).toFixed(2)}`;
      }
      if (crestG && elapsed >= 1320 && !crestG.classList.contains('is-lit')) {
        crestG.classList.add('is-lit');
        if (svgBox.width > 0) {
          const crestX = svgBox.left + svgBox.width * 0.5;
          const crestY = svgBox.top + (52 / 220) * svgBox.height;
          for (let k = 0; k < 14; k++) {
            const ang = (Math.PI * 2 * k) / 14;
            const spd = 1.2 + Math.random() * 2.4;
            sparks.push({
              x: crestX,
              y: crestY,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 1.05,
              r: 1.6 + Math.random() * 2.1,
              tone: Math.random(),
            });
          }
        }
      }

      // 7) 飘落发光红枫与飞散星尘
      for (const bl of bootLeaves) {
        if (elapsed < bl.delay) continue;
        bl.x += bl.vx + Math.sin(elapsed * 0.003 + bl.delay) * 0.4;
        bl.y += bl.vy;
        bl.rot += bl.vrot;
        ctx2d.save();
        ctx2d.translate(bl.x, bl.y);
        ctx2d.rotate(bl.rot);
        drawBootMaple(ctx2d, bl.size, bl.alpha * Math.min(1, (elapsed - bl.delay) / 400));
        ctx2d.restore();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.022;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx2d.fillStyle = s.tone < 0.30
          ? `rgba(103, 232, 249, ${s.life * 0.90})`
          : s.tone < 0.55
            ? `rgba(240, 156, 162, ${s.life * 0.88})`
            : `rgba(255, 212, 118, ${s.life * 0.95})`;
        ctx2d.beginPath();
        ctx2d.arc(s.x, s.y, Math.max(0.1, s.r * s.life), 0, Math.PI * 2);
        ctx2d.fill();
      }
    };
    bootRaf = requestAnimationFrame(renderBoot);
  };
  window.__agMapleReplayIntro = () => runBootIntro(true);
  runBootIntro(false);

  // ── 增强 6A：全屏丝滑彩色光线拖尾画布 (#ag-maple-trail-canvas) ──
  let trailCanvas = document.getElementById('ag-maple-trail-canvas');
  let trailCtx = null;
  let trailRaf = 0;
  const ribbonPoints = [];
  const rawCtrlPts = [];
  const trailSparks = [];
  let lastTrailPt = null;
  let totalTrailArc = 0;

  const ensureTrailCanvas = () => {
    if (!document.body) return null;
    if (!trailCanvas || !trailCanvas.isConnected) {
      trailCanvas = document.createElement('canvas');
      trailCanvas.id = 'ag-maple-trail-canvas';
      trailCanvas.setAttribute('aria-hidden', 'true');
      trailCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9998;background:transparent;';
      document.body.appendChild(trailCanvas);
      trailCtx = trailCanvas.getContext('2d');
      resizeTrailCanvas();
    } else if (!trailCtx) {
      trailCtx = trailCanvas.getContext('2d');
    }
    return trailCtx;
  };

  let trailDirtyRect = null;
  const resizeTrailCanvas = () => {
    if (!trailCanvas) return;
    const dpr = 1;
    trailCanvas.width = Math.floor(window.innerWidth * dpr);
    trailCanvas.height = Math.floor(window.innerHeight * dpr);
    trailDirtyRect = null;
    if (trailCtx) trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  window.addEventListener('resize', resizeTrailCanvas);
  ensureTrailCanvas();

  const TRAIL_PALETTE = [
    [255, 208, 107], // 暖金
    [255, 158, 94],  // 琥珀橙
    [240, 156, 162], // 绯红
    [103, 232, 249], // 棱镜冰青
  ];
  const sampleTrailColor = (t, alpha) => {
    const wrapped = ((t % 1) + 1) % 1;
    const scaled = wrapped * TRAIL_PALETTE.length;
    const i0 = Math.floor(scaled) % TRAIL_PALETTE.length;
    const i1 = (i0 + 1) % TRAIL_PALETTE.length;
    const f = scaled - Math.floor(scaled);
    const r = Math.round(TRAIL_PALETTE[i0][0] + (TRAIL_PALETTE[i1][0] - TRAIL_PALETTE[i0][0]) * f);
    const g = Math.round(TRAIL_PALETTE[i0][1] + (TRAIL_PALETTE[i1][1] - TRAIL_PALETTE[i0][1]) * f);
    const b = Math.round(TRAIL_PALETTE[i0][2] + (TRAIL_PALETTE[i1][2] - TRAIL_PALETTE[i0][2]) * f);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const catmullRom = (p0, p1, p2, p3, t) => {
    const t2 = t * t;
    const t3 = t2 * t;
    return {
      x: 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
      y: 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
    };
  };

  const pushDenseTrailPoint = (x, y, now) => {
    const prev = ribbonPoints.length ? ribbonPoints[ribbonPoints.length - 1] : null;
    if (prev && now - prev.t > 140) {
      // 间隔过久时重置控制点以防长直线跨越屏幕
      rawCtrlPts.length = 0;
    }
    rawCtrlPts.push({ x, y, t: now });
    if (rawCtrlPts.length > 4) rawCtrlPts.shift();

    if (!prev || now - prev.t > 140) {
      ribbonPoints.push({ x, y, t: now, arc: totalTrailArc });
    } else {
      const dist = Math.hypot(x - prev.x, y - prev.y);
      if (dist < 1.2) return;
      const steps = Math.max(2, Math.min(16, Math.ceil(dist / 6.0)));
      const p0 = rawCtrlPts.length >= 4 ? rawCtrlPts[0] : (rawCtrlPts.length >= 2 ? rawCtrlPts[0] : { x: prev.x, y: prev.y });
      const p1 = rawCtrlPts.length >= 3 ? rawCtrlPts[rawCtrlPts.length - 2] : { x: prev.x, y: prev.y };
      const p2 = rawCtrlPts[rawCtrlPts.length - 1];
      const p3 = { x: p2.x + (p2.x - p1.x) * 0.5, y: p2.y + (p2.y - p1.y) * 0.5 };

      let lastPx = prev.x;
      let lastPy = prev.y;
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const interp = rawCtrlPts.length >= 3
          ? catmullRom(p0, p1, p2, p3, u)
          : { x: prev.x + (x - prev.x) * u, y: prev.y + (y - prev.y) * u };
        totalTrailArc += Math.hypot(interp.x - lastPx, interp.y - lastPy);
        lastPx = interp.x;
        lastPy = interp.y;
        ribbonPoints.push({
          x: interp.x,
          y: interp.y,
          t: prev.t + (now - prev.t) * u,
          arc: totalTrailArc,
        });
      }
    }
    if (ribbonPoints.length > 96) {
      ribbonPoints.splice(0, ribbonPoints.length - 96);
    }
  };

  const trailLeftX = [];
  const trailLeftY = [];
  const trailRightX = [];
  const trailRightY = [];
  const renderTrailFrame = (now) => {
    const ctx = ensureTrailCanvas();
    if (!ctx) { trailRaf = 0; return; }
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (trailDirtyRect) {
      const dx = Math.max(0, Math.floor(trailDirtyRect.minX));
      const dy = Math.max(0, Math.floor(trailDirtyRect.minY));
      const dw = Math.min(w - dx, Math.ceil(trailDirtyRect.maxX - dx));
      const dh = Math.min(h - dy, Math.ceil(trailDirtyRect.maxY - dy));
      if (dw > 0 && dh > 0) ctx.clearRect(dx, dy, dw, dh);
      trailDirtyRect = null;
    }

    const globalDisabled = Boolean(getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native'));
    const isLight = Boolean(root && root.getAttribute('data-ag-theme-mode') === 'light');
    if (globalDisabled) {
      ribbonPoints.length = 0;
      rawCtrlPts.length = 0;
      trailSparks.length = 0;
      trailRaf = 0;
      return;
    }
    if (!prefs.trail) {
      ribbonPoints.length = 0;
      rawCtrlPts.length = 0;
    }

    const maxAge = 440;
    while (ribbonPoints.length > 0 && now - ribbonPoints[0].t > maxAge) {
      ribbonPoints.shift();
    }

    let dMinX = w;
    let dMinY = h;
    let dMaxX = 0;
    let dMaxY = 0;
    const markDirty = (x, y, pad) => {
      if (x - pad < dMinX) dMinX = x - pad;
      if (y - pad < dMinY) dMinY = y - pad;
      if (x + pad > dMaxX) dMaxX = x + pad;
      if (y + pad > dMaxY) dMaxY = y + pad;
    };

    // 绘制单一闭合平滑流线水滴彩带（零分段接缝、零每帧对象分配、脏矩形局部清屏）
    if (ribbonPoints.length >= 2) {
      const len = ribbonPoints.length;
      trailLeftX.length = len;
      trailLeftY.length = len;
      trailRightX.length = len;
      trailRightY.length = len;
      for (let i = 0; i < len; i++) {
        const pt = ribbonPoints[i];
        markDirty(pt.x, pt.y, 18);
        const prev = ribbonPoints[i > 0 ? i - 1 : 0];
        const next = ribbonPoints[i < len - 1 ? i + 1 : len - 1];
        let tx = next.x - prev.x;
        let ty = next.y - prev.y;
        const mag = Math.hypot(tx, ty) || 1;
        tx /= mag;
        ty /= mag;
        const nx = -ty;
        const ny = tx;

        const ageRatio = Math.max(0, 1 - (now - pt.t) / maxAge);
        const tailTaper = Math.min(1, i / Math.max(4, len * 0.45));
        const headTaper = i > len - 4 ? Math.max(0.38, (len - i) / 4) : 1;
        const halfW = 4.6 * Math.pow(ageRatio, 0.85) * tailTaper * headTaper;

        trailLeftX[i] = pt.x + nx * halfW;
        trailLeftY[i] = pt.y + ny * halfW;
        trailRightX[i] = pt.x - nx * halfW;
        trailRightY[i] = pt.y - ny * halfW;
      }

      const tail = ribbonPoints[0];
      const head = ribbonPoints[len - 1];
      const shift = now * 0.00055;
      const gSpan = Math.hypot(head.x - tail.x, head.y - tail.y);
      const gx0 = gSpan > 8 ? tail.x : head.x - 80;
      const gy0 = gSpan > 8 ? tail.y : head.y - 40;
      const gx1 = head.x;
      const gy1 = head.y;

      const ribbonGrad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
      ribbonGrad.addColorStop(0.00, sampleTrailColor(shift + 0.00, 0));
      ribbonGrad.addColorStop(0.22, sampleTrailColor(shift + 0.25, isLight ? 0.34 : 0.52));
      ribbonGrad.addColorStop(0.52, sampleTrailColor(shift + 0.50, isLight ? 0.48 : 0.78));
      ribbonGrad.addColorStop(0.80, sampleTrailColor(shift + 0.75, isLight ? 0.56 : 0.90));
      ribbonGrad.addColorStop(1.00, sampleTrailColor(shift + 0.95, isLight ? 0.62 : 0.96));

      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const pt = ribbonPoints[i];
        const lx = pt.x + (trailLeftX[i] - pt.x) * 2.15;
        const ly = pt.y + (trailLeftY[i] - pt.y) * 2.15;
        if (i === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      for (let i = len - 1; i >= 0; i--) {
        const pt = ribbonPoints[i];
        const rx = pt.x + (trailRightX[i] - pt.x) * 2.15;
        const ry = pt.y + (trailRightY[i] - pt.y) * 2.15;
        ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.fillStyle = sampleTrailColor(shift + 0.72, isLight ? 0.14 : 0.24);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(trailLeftX[0], trailLeftY[0]);
      for (let i = 1; i < len; i++) {
        ctx.lineTo(trailLeftX[i], trailLeftY[i]);
      }
      for (let i = len - 1; i >= 0; i--) {
        ctx.lineTo(trailRightX[i], trailRightY[i]);
      }
      ctx.closePath();
      ctx.fillStyle = ribbonGrad;
      ctx.fill();

      const coreGrad = ctx.createLinearGradient(gx0, gy0, gx1, gy1);
      coreGrad.addColorStop(0.0, 'rgba(255, 250, 238, 0)');
      coreGrad.addColorStop(0.4, `rgba(255, 248, 224, ${isLight ? 0.28 : 0.45})`);
      coreGrad.addColorStop(1.0, `rgba(255, 253, 245, ${isLight ? 0.55 : 0.92})`);
      ctx.beginPath();
      ctx.moveTo(ribbonPoints[0].x, ribbonPoints[0].y);
      for (let i = 1; i < len - 1; i++) {
        const mx = (ribbonPoints[i].x + ribbonPoints[i + 1].x) * 0.5;
        const my = (ribbonPoints[i].y + ribbonPoints[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(ribbonPoints[i].x, ribbonPoints[i].y, mx, my);
      }
      ctx.lineTo(head.x, head.y);
      ctx.strokeStyle = coreGrad;
      ctx.lineWidth = 1.65;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }

    // 绘制伴随十字星芒与迷你红枫碎片
    for (let i = trailSparks.length - 1; i >= 0; i--) {
      const s = trailSparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.rot += s.vrot;
      s.life -= 0.032;
      if (s.life <= 0) { trailSparks.splice(i, 1); continue; }
      markDirty(s.x, s.y, s.r * 3.8 + 4);

      const col = sampleTrailColor(s.hue, s.life * (isLight ? 0.65 : 0.92));
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.fillStyle = col;
      if (s.kind === 'star') {
        const r = s.r * s.life;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.9);
        ctx.lineTo(r * 0.42, -r * 0.42);
        ctx.lineTo(r * 1.9, 0);
        ctx.lineTo(r * 0.42, r * 0.42);
        ctx.lineTo(0, r * 1.9);
        ctx.lineTo(-r * 0.42, r * 0.42);
        ctx.lineTo(-r * 1.9, 0);
        ctx.lineTo(-r * 0.42, -r * 0.42);
        ctx.closePath();
        ctx.fill();
      } else {
        const r = s.r * 1.6 * s.life;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.36, -r * 0.3);
        ctx.lineTo(r * 0.95, -r * 0.35);
        ctx.lineTo(r * 0.45, r * 0.15);
        ctx.lineTo(r * 0.7, r * 0.72);
        ctx.lineTo(0, r * 0.38);
        ctx.lineTo(-r * 0.7, r * 0.72);
        ctx.lineTo(-r * 0.45, r * 0.15);
        ctx.lineTo(-r * 0.95, -r * 0.35);
        ctx.lineTo(-r * 0.36, -r * 0.3);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (dMaxX > dMinX && dMaxY > dMinY) {
      trailDirtyRect = { minX: dMinX, minY: dMinY, maxX: dMaxX, maxY: dMaxY };
    }
    if (ribbonPoints.length > 0 || trailSparks.length > 0) {
      trailRaf = requestAnimationFrame(renderTrailFrame);
    } else {
      trailRaf = 0;
    }
  };

  const wakeTrailRaf = () => {
    if (!trailRaf) {
      trailRaf = requestAnimationFrame(renderTrailFrame);
    }
  };

  // ── 增强 6B：主画布与两侧边栏动态秋枫反重力画布（离屏精灵缓存 + 零重排） ──
  let ambientRaf = 0;
  const hostRecords = new Map(); // hostEl -> { canvas, ctx, ro, roRaf, particles, dots, width, height, mode, rectLeft, rectTop, matrixCx, matrixCy }
  let pointerState = { x: -9999, y: -9999, vx: 0, vy: 0 };

  const initHostParticles = (w, h, mode) => {
    const items = [];
    const fireflyCount = mode === 'sidebar' ? 3 : 10;
    const leafCount = mode === 'sidebar' ? 1 : 5;

    for (let i = 0; i < fireflyCount; i++) {
      items.push({
        type: 'firefly',
        x: Math.random() * w,
        y: Math.random() * h,
        r: mode === 'sidebar' ? (1.0 + Math.random() * 1.4) : (1.2 + Math.random() * 2.0),
        vx: -0.14 + Math.random() * 0.28,
        vy: -(0.16 + Math.random() * 0.32),
        alpha: mode === 'sidebar' ? (0.18 + Math.random() * 0.28) : (0.22 + Math.random() * 0.38),
        phase: Math.random() * Math.PI * 2,
        cyan: Math.random() < 0.34,
      });
    }
    for (let i = 0; i < leafCount; i++) {
      const near = i % 3 === 0;
      items.push({
        type: 'leaf',
        x: Math.random() * w,
        y: Math.random() * h,
        size: mode === 'sidebar'
          ? (4.2 + Math.random() * 2.8)
          : (near ? (9.5 + Math.random() * 4.5) : (5.5 + Math.random() * 3.6)),
        vx: -0.22 + Math.random() * 0.16,
        vy: near ? (0.45 + Math.random() * 0.30) : (0.26 + Math.random() * 0.22),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.018,
        tilt: Math.random() * Math.PI * 2,
        vtilt: 0.02 + Math.random() * 0.024,
        alpha: mode === 'sidebar'
          ? (0.18 + Math.random() * 0.16)
          : (near ? (0.34 + Math.random() * 0.20) : (0.22 + Math.random() * 0.16)),
        phase: Math.random() * Math.PI * 2,
        tone: i % 3,
      });
    }
    return items;
  };

  const drawRealMapleLeafPath = (c, s, tone, alpha, isLight) => {
    c.beginPath();
    c.moveTo(0, s * 1.15);
    c.lineTo(s * 0.06, s * 0.52);
    c.quadraticCurveTo(s * 0.45, s * 0.62, s * 0.85, s * 0.35);
    c.quadraticCurveTo(s * 0.62, s * 0.22, s * 0.52, s * 0.08);
    c.quadraticCurveTo(s * 0.92, -s * 0.02, s * 1.05, -s * 0.34);
    c.quadraticCurveTo(s * 0.68, -s * 0.26, s * 0.42, -s * 0.22);
    c.quadraticCurveTo(s * 0.58, -s * 0.62, s * 0.34, -s * 0.88);
    c.quadraticCurveTo(s * 0.18, -s * 0.56, s * 0.14, -s * 0.44);
    c.quadraticCurveTo(s * 0.08, -s * 0.88, 0, -s * 1.08);
    c.quadraticCurveTo(-s * 0.08, -s * 0.88, -s * 0.14, -s * 0.44);
    c.quadraticCurveTo(-s * 0.18, -s * 0.56, -s * 0.34, -s * 0.88);
    c.quadraticCurveTo(-s * 0.58, -s * 0.62, -s * 0.42, -s * 0.22);
    c.quadraticCurveTo(-s * 0.68, -s * 0.26, -s * 1.05, -s * 0.34);
    c.quadraticCurveTo(-s * 0.92, -s * 0.02, -s * 0.52, s * 0.08);
    c.quadraticCurveTo(-s * 0.62, s * 0.22, -s * 0.85, s * 0.35);
    c.quadraticCurveTo(-s * 0.45, s * 0.62, -s * 0.06, s * 0.52);
    c.closePath();

    const grad = c.createRadialGradient(0, -s * 0.1, s * 0.1, 0, 0, s * 1.1);
    if (isLight) {
      grad.addColorStop(0, `rgba(217, 119, 6, ${alpha * 0.92})`);
      grad.addColorStop(1, `rgba(185, 56, 28, ${alpha})`);
    } else if (tone === 0) {
      grad.addColorStop(0, `rgba(255, 198, 128, ${alpha})`);
      grad.addColorStop(0.55, `rgba(235, 94, 62, ${alpha})`);
      grad.addColorStop(1, `rgba(186, 46, 36, ${alpha * 0.85})`);
    } else if (tone === 1) {
      grad.addColorStop(0, `rgba(255, 224, 138, ${alpha})`);
      grad.addColorStop(0.6, `rgba(255, 146, 72, ${alpha})`);
      grad.addColorStop(1, `rgba(209, 82, 42, ${alpha * 0.85})`);
    } else {
      grad.addColorStop(0, `rgba(255, 208, 107, ${alpha})`);
      grad.addColorStop(0.7, `rgba(240, 128, 88, ${alpha})`);
      grad.addColorStop(1, `rgba(178, 66, 48, ${alpha * 0.85})`);
    }
    c.fillStyle = grad;
    c.fill();
  };

  let spriteAtlas = null;
  const ensureSpriteAtlas = () => {
    if (spriteAtlas) return spriteAtlas;
    const makeCanvas = (w, h, fn) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      if (g) fn(g, w, h);
      return c;
    };
    const makeFirefly = (mode) => makeCanvas(28, 28, (g) => {
      const grad = g.createRadialGradient(14, 14, 0, 14, 14, 14);
      if (mode === 'light') {
        grad.addColorStop(0, 'rgba(184, 89, 20, 1)');
        grad.addColorStop(1, 'rgba(184, 89, 20, 0)');
      } else if (mode === 'cyan') {
        grad.addColorStop(0, 'rgba(195, 248, 255, 1)');
        grad.addColorStop(0.4, 'rgba(103, 232, 249, 0.72)');
        grad.addColorStop(1, 'rgba(103, 232, 249, 0)');
      } else {
        grad.addColorStop(0, 'rgba(255, 246, 214, 1)');
        grad.addColorStop(0.4, 'rgba(255, 190, 92, 0.78)');
        grad.addColorStop(1, 'rgba(255, 173, 92, 0)');
      }
      g.fillStyle = grad;
      g.beginPath();
      g.arc(14, 14, 14, 0, Math.PI * 2);
      g.fill();
    });
    const makeLeaf = (tone, isLight) => makeCanvas(36, 36, (g) => {
      g.translate(18, 18);
      drawRealMapleLeafPath(g, 14, tone, 1, isLight);
    });
    spriteAtlas = {
      ffAmber: makeFirefly('amber'),
      ffCyan: makeFirefly('cyan'),
      ffLight: makeFirefly('light'),
      leavesDark: [makeLeaf(0, false), makeLeaf(1, false), makeLeaf(2, false)],
      leavesLight: [makeLeaf(0, true), makeLeaf(1, true), makeLeaf(2, true)],
    };
    return spriteAtlas;
  };

  const buildDotMatrix = (w, h, matrixCx, matrixCy) => {
    const rx = Math.min(w * 0.42, 240);
    const ry = 88;
    const step = 18;
    const dots = [];
    for (let gx = -rx; gx <= rx; gx += step) {
      for (let gy = -ry; gy <= ry; gy += step) {
        const distNorm = Math.hypot(gx / rx, gy / ry);
        if (distNorm > 1) continue;
        dots.push({
          x: matrixCx + gx,
          y: matrixCy + gy,
          r: 1.15 + Math.pow(1 - distNorm, 1.7) * 0.7,
          falloff: Math.pow(1 - distNorm, 1.7),
          distNorm,
          gx,
          isCyan: (gx / rx + 1) * 0.5 > 0.56,
        });
      }
    }
    return dots;
  };

  const refreshHostLayoutCache = (hostEl, rec) => {
    if (!hostEl || !hostEl.isConnected) return;
    const hostRect = hostEl.getBoundingClientRect();
    rec.rectLeft = hostRect.left;
    rec.rectTop = hostRect.top;
    if (rec.mode === 'main') {
      let matrixCx = (rec.width || hostRect.width) * 0.5;
      let matrixCy = (rec.height || hostRect.height) * 0.85;
      const boxInHost = hostEl.querySelector('#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer');
      if (boxInHost) {
        const bRect = boxInHost.getBoundingClientRect();
        if (bRect.width > 0) {
          matrixCx = bRect.left - hostRect.left + bRect.width * 0.5;
          matrixCy = bRect.top - hostRect.top + bRect.height * 0.45;
        }
      }
      if (Math.abs((rec.matrixCx || 0) - matrixCx) > 4 || Math.abs((rec.matrixCy || 0) - matrixCy) > 4 || !rec.dots) {
        rec.matrixCx = matrixCx;
        rec.matrixCy = matrixCy;
        rec.dots = buildDotMatrix(rec.width || hostRect.width, rec.height || hostRect.height, matrixCx, matrixCy);
      }
    }
  };

  const findComposerBoxes = () => {
    const raw = Array.from(document.querySelectorAll('#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer'));
    return raw.filter((el, idx) => {
      if (raw.indexOf(el) !== idx) return false;
      const parentBox = el.parentElement ? el.parentElement.closest('#antigravity\\.agentSidePanelInputBox, [id="antigravity.agentSidePanelInputBox"], .surface-composer') : null;
      return !parentBox;
    });
  };

  const syncAmbientHosts = () => {
    const ambientEnabled = Boolean(prefs.ambient && !prefs.ecoMode && !getActiveSkin() && !(root && root.getAttribute('data-ag-preset') === 'native'));
    const mainCandidates = ambientEnabled
      ? Array.from(document.querySelectorAll('[data-testid="aux-pane-split"] div[class*="group/pane"], div.agy-home, [data-main-content-body]'))
      : [];
    const mainHosts = mainCandidates.filter((el, idx) => {
      if (mainCandidates.indexOf(el) !== idx) return false;
      if (!hostRecords.has(el)) {
        const rect = el.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 120) return false;
      }
      return !mainCandidates.some((other) => other !== el && el.contains(other));
    });

    const leftSidebars = ambientEnabled ? Array.from(document.querySelectorAll('div.h-full.w-full.flex.flex-col.pb-2.bg-sidebar, [data-testid="conversation-list-sidebar"]')) : [];
    const rightSidebars = ambientEnabled ? Array.from(document.querySelectorAll('[data-side-panel-body], [data-testid="aux-pane-split"] > div:nth-child(n+2)')) : [];

    const entries = [];
    const seen = new Set();

    mainHosts.forEach((el) => {
      seen.add(el);
      entries.push({ el, mode: 'main', side: null });
    });

    leftSidebars.forEach((el) => {
      if (seen.has(el)) return;
      if (!hostRecords.has(el)) {
        const r = el.getBoundingClientRect();
        if (r.width < 100 || r.height < 160) return;
      }
      if (Array.from(seen).some((s) => s.contains(el) || el.contains(s))) return;
      seen.add(el);
      entries.push({ el, mode: 'sidebar', side: 'left' });
    });

    rightSidebars.forEach((el) => {
      if (seen.has(el)) return;
      const auxHost = el.closest ? el.closest('[data-testid="aux-pane-split"] > div:nth-child(n+2)') : null;
      if ((el.querySelector && el.querySelector('iframe, webview, .agy-aux-tab')) || (auxHost && auxHost.querySelector('iframe, webview, .agy-aux-tab'))) return;
      if (!hostRecords.has(el)) {
        const r = el.getBoundingClientRect();
        if (r.width < 100 || r.height < 160) return;
      }
      if (mainHosts.some((m) => el.contains(m) || m.contains(el))) return;
      if (Array.from(seen).some((s) => s.contains(el) || el.contains(s))) return;
      seen.add(el);
      entries.push({ el, mode: 'sidebar', side: 'right' });
    });

    const entriesToMount = ambientEnabled ? entries : [];
    const activeSet = new Set(entriesToMount.map((e) => e.el));
    for (const [hostEl, rec] of hostRecords.entries()) {
      if (!activeSet.has(hostEl) || !hostEl.isConnected) {
        if (rec.ro) rec.ro.disconnect();
        if (rec.roRaf) cancelAnimationFrame(rec.roRaf);
        if (rec.canvas && rec.canvas.isConnected) rec.canvas.remove();
        if (rec.beam && rec.beam.isConnected) rec.beam.remove();
        if (hostEl && hostEl.classList) hostEl.classList.remove('ag-maple-ambient-host');
        hostRecords.delete(hostEl);
      }
    }

    entriesToMount.forEach(({ el: hostEl, mode, side }) => {
      if (hostRecords.has(hostEl)) return;
      const cs = window.getComputedStyle(hostEl);
      if (cs.position === 'static') hostEl.style.position = 'relative';
      hostEl.classList.add('ag-maple-ambient-host');

      const canvas = document.createElement('canvas');
      canvas.className = mode === 'sidebar' ? 'ag-maple-sidebar-canvas' : 'ag-maple-ambient-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;background:transparent;';
      hostEl.insertBefore(canvas, hostEl.firstChild);

      let beam = null;
      if (mode === 'sidebar' && side && hasCustomMapleCss()) {
        beam = document.createElement('span');
        beam.className = 'ag-maple-sidebar-beam';
        beam.setAttribute('data-side', side);
        beam.setAttribute('aria-hidden', 'true');
        beam.style.position = 'absolute';
        beam.style.pointerEvents = 'none';
        beam.style.zIndex = '3';
        hostEl.appendChild(beam);
      }

      const ctx = canvas.getContext('2d');
      const rec = { canvas, beam, ctx, ro: null, roRaf: 0, particles: [], dots: null, width: 0, height: 0, rectLeft: 0, rectTop: 0, matrixCx: 0, matrixCy: 0, mode };
      const updateSize = () => {
        const rect = hostEl.getBoundingClientRect();
        const w = Math.max(1, Math.floor(rect.width));
        const h = Math.max(1, Math.floor(rect.height));
        rec.rectLeft = rect.left;
        rec.rectTop = rect.top;
        if (w !== rec.width || h !== rec.height) {
          const prevW = rec.width;
          rec.width = w;
          rec.height = h;
          const dpr = 1;
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
          if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          if (rec.particles.length === 0 || (prevW > 0 && Math.abs(w - prevW) > 120)) {
            rec.particles = initHostParticles(w, h, mode);
          }
          rec.dots = null;
        }
        refreshHostLayoutCache(hostEl, rec);
      };
      updateSize();
      rec.particles = initHostParticles(rec.width || 300, rec.height || 600, mode);
      if (typeof ResizeObserver !== 'undefined') {
        rec.ro = new ResizeObserver(() => {
          if (rec.roRaf) return;
          rec.roRaf = requestAnimationFrame(() => {
            rec.roRaf = 0;
            if (hostEl.isConnected) updateSize();
          });
        });
        rec.ro.observe(hostEl);
      }
      hostRecords.set(hostEl, rec);
    });

    if (ambientEnabled && hostRecords.size > 0) {
      wakeAmbientRaf();
    }
  };

  const onPointerMove = (e) => {
    const now = performance.now();
    const trailEnabled = Boolean(prefs.trail && !getActiveSkin() && !(root && root.getAttribute('data-ag-preset') === 'native'));
    const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
    const samples = events && events.length ? events : [e];
    let hasMove = false;

    for (let i = 0; i < samples.length; i++) {
      const ev = samples[i];
      const dx = ev.clientX - pointerState.x;
      const dy = ev.clientY - pointerState.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.8) {
        hasMove = true;
        pointerState.vx = Math.max(-8, Math.min(8, dx * 0.25));
        pointerState.vy = Math.max(-8, Math.min(8, dy * 0.25));
        pointerState.x = ev.clientX;
        pointerState.y = ev.clientY;
        if (trailEnabled) {
          const subNow = now - (samples.length - 1 - i) * 3;
          pushDenseTrailPoint(ev.clientX, ev.clientY, subNow);
        }
      }
    }

    if (hasMove && trailEnabled) {
      if (!lastTrailPt || Math.hypot(e.clientX - lastTrailPt.x, e.clientY - lastTrailPt.y) > 26) {
        lastTrailPt = { x: e.clientX, y: e.clientY };
        trailSparks.push({
          x: e.clientX + (Math.random() - 0.5) * 8,
          y: e.clientY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.85 + pointerState.vx * 0.08,
          vy: -0.35 - Math.random() * 0.65,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.08,
          r: 1.9 + Math.random() * 1.6,
          life: 1,
          hue: (now * 0.00055) + Math.random() * 0.25,
          kind: Math.random() < 0.35 ? 'maple' : 'star',
        });
        if (trailSparks.length > 44) trailSparks.shift();
      }
      wakeTrailRaf();
    }
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // 点击代码复制按钮时在光标处迸发暖红枫星芒粒子
  const spawnBurstAtPoint = (cx, cy, count = 7) => {
    if (getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native')) return;
    if (!trailCanvas || !trailCanvas.isConnected) ensureTrailCanvas();
    const now = performance.now();
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const spd = 1.15 + Math.random() * 1.85;
      trailSparks.push({
        x: cx + (Math.random() - 0.5) * 6,
        y: cy + (Math.random() - 0.5) * 6,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.85,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        r: 2.3 + Math.random() * 1.7,
        life: 1.05,
        hue: (now * 0.00055) + i * 0.14,
        kind: i % 2 === 0 ? 'maple' : 'star',
      });
    }
    while (trailSparks.length > 48) trailSparks.shift();
    wakeTrailRaf();
  };

  const onCopyClick = (e) => {
    if (!e.target || !e.target.closest) return;
    // 打开模型浮窗或滑块弹窗时加速刷新一次微标与滑块，避免等待常规防抖
    if (e.target.closest('#antigravity\\.agentSidePanelInputBox button, [id="antigravity.agentSidePanelInputBox"] button, .surface-composer button')) {
      setTimeout(() => { syncReasoningSliders(); syncElementBadges(); }, 45);
    }
    const btn = e.target.closest('[data-testid*="copy"], button[aria-label*="Copy" i], button[aria-label*="复制"], button[title*="Copy" i], button[title*="复制"], pre button');
    if (!btn || btn.closest('.ag-maple-panel, .ag-maple-ptable')) return;
    const label = `${btn.getAttribute('data-testid') || ''} ${btn.getAttribute('aria-label') || ''} ${btn.getAttribute('title') || ''} ${btn.textContent || ''}`.toLowerCase();
    if (btn.matches('pre button') && !/copy|复制/.test(label) && /\b(run|exec|collapse|expand|wrap|download|edit)\b/.test(label)) return;
    const rect = btn.getBoundingClientRect();
    const cx = rect.width > 0 ? rect.left + rect.width * 0.5 : e.clientX;
    const cy = rect.height > 0 ? rect.top + rect.height * 0.5 : e.clientY;
    spawnBurstAtPoint(cx, cy, 7);
  };
  document.addEventListener('click', onCopyClick, true);

  const onPointerClickSpark = (e) => {
    if (e.button !== 0 || !prefs.trail) return;
    if (!e.target || !e.target.closest) return;
    if (e.target.closest('.ag-maple-char, .ag-maple-panel, .ag-maple-ptable')) return;
    spawnBurstAtPoint(e.clientX, e.clientY, 3);
  };
  document.addEventListener('pointerdown', onPointerClickSpark, { passive: true });

  let lastAmbientTick = 0;
  let lastRectRefreshAt = 0;
  const wakeAmbientRaf = () => {
    if (!ambientRaf && !document.hidden && prefs.ambient && !prefs.ecoMode && hostRecords.size > 0 && !getActiveSkin() && !(root && root.getAttribute('data-ag-preset') === 'native')) {
      ambientRaf = requestAnimationFrame(tickAmbient);
    }
  };
  const onVisibilityWake = () => {
    if (!document.hidden) wakeAmbientRaf();
  };
  document.addEventListener('visibilitychange', onVisibilityWake);

  const DOT_PALETTE_AMBER = Array.from({ length: 10 }, (_, i) => `rgba(255, 173, 92, ${((i + 1) * 0.04).toFixed(2)})`);
  const DOT_PALETTE_CYAN = Array.from({ length: 10 }, (_, i) => `rgba(103, 232, 249, ${((i + 1) * 0.036).toFixed(2)})`);
  const DOT_PALETTE_LIGHT = Array.from({ length: 10 }, (_, i) => `rgba(184, 89, 20, ${((i + 1) * 0.03).toFixed(2)})`);

  const tickAmbient = (now) => {
    const disabled = Boolean(!prefs.ambient || prefs.ecoMode || hostRecords.size === 0 || getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native'));
    if (document.hidden || disabled) {
      if (disabled) {
        for (const [, rec] of hostRecords.entries()) {
          if (rec.ctx && rec.width > 0 && rec.height > 0) rec.ctx.clearRect(0, 0, rec.width, rec.height);
        }
      }
      ambientRaf = 0;
      return;
    }
    if (isScrolling && prefs.autoThrottle) {
      ambientRaf = 0;
      return;
    }
    ambientRaf = requestAnimationFrame(tickAmbient);

    const isGenerating = refreshTurnRunning(now);
    const frameInterval = (prefs.autoThrottle && isGenerating) ? 125 : 66; // ~15fps idle, ~8fps streaming
    if (now - lastAmbientTick < frameInterval) return;
    lastAmbientTick = now;

    if (needsRectRefresh && now - lastRectRefreshAt > 500) {
      needsRectRefresh = false;
      lastRectRefreshAt = now;
      for (const [hostEl, rec] of hostRecords.entries()) {
        refreshHostLayoutCache(hostEl, rec);
      }
    }

    const atlas = ensureSpriteAtlas();
    const isLight = Boolean(root && root.getAttribute('data-ag-theme-mode') === 'light');
    const leafSet = isLight ? atlas.leavesLight : atlas.leavesDark;

    for (const [, rec] of hostRecords.entries()) {
      const { ctx, width: w, height: h, particles, mode, dots } = rec;
      if (!ctx || w < 80 || h < 80) continue;
      ctx.clearRect(0, 0, w, h);

      const localMouseX = pointerState.x - (rec.rectLeft || 0);
      const localMouseY = pointerState.y - (rec.rectTop || 0);

      // 仅主画布绘制底部极光点阵光晕（零 rgba 字符串临时分配）
      if (mode === 'main' && dots && dots.length) {
        const pulseSpeed = isGenerating ? 0.005 : 0.0022;
        const boost = isGenerating ? 1.45 : 1.0;
        const typingAge = lastTypingWaveAt ? (now - lastTypingWaveAt) : 9999;
        const typingActive = typingAge >= 0 && typingAge < 750;
        const rippleProgress = typingActive ? typingAge / 750 : 0;
        const rippleFade = typingActive ? Math.sin(rippleProgress * Math.PI) : 0;

        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          const wave = 0.55 + 0.45 * Math.sin(now * pulseSpeed - d.distNorm * 4.5 + d.gx * 0.02);
          const ringDelta = typingActive ? Math.abs(d.distNorm - rippleProgress * 1.08) : 9;
          const typingBoost = ringDelta < 0.24 ? (1 + (1 - ringDelta / 0.24) * 1.45 * rippleFade) : 1;
          const dotAlpha = d.falloff * wave * (isLight ? 0.16 : 0.26) * boost * typingBoost;
          if (dotAlpha < 0.025) continue;
          const bucket = Math.min(9, Math.max(0, Math.floor(dotAlpha / 0.04)));
          ctx.fillStyle = isLight ? DOT_PALETTE_LIGHT[bucket] : (d.isCyan ? DOT_PALETTE_CYAN[bucket] : DOT_PALETTE_AMBER[bucket]);
          ctx.fillRect(d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
        }
      }

      for (const p of particles) {
        p.phase += 0.034;

        const mdx = p.x - localMouseX;
        const mdy = p.y - localMouseY;
        const mdistSq = mdx * mdx + mdy * mdy;
        if (mdistSq > 0 && mdistSq < 9025) {
          const mdist = Math.sqrt(mdistSq);
          const push = (1 - mdist / 95) * 0.42;
          p.x += (mdx / mdist) * push + pointerState.vx * 0.06;
          p.y += (mdy / mdist) * push + pointerState.vy * 0.04;
        }

        if (p.type === 'firefly') {
          p.x += p.vx + Math.sin(p.phase) * 0.24;
          p.y += p.vy * (isGenerating ? 1.35 : 1.0);
          if (p.y < -14) { p.y = h + 12; p.x = Math.random() * w; }
          if (p.x < -14) p.x = w + 10;
          if (p.x > w + 14) p.x = -10;

          const twinkle = 0.55 + 0.45 * Math.sin(p.phase * 1.4);
          const glowSize = p.r * 6.8;
          ctx.globalAlpha = p.alpha * twinkle;
          const sprite = isLight ? atlas.ffLight : (p.cyan ? atlas.ffCyan : atlas.ffAmber);
          ctx.drawImage(sprite, p.x - glowSize * 0.5, p.y - glowSize * 0.5, glowSize, glowSize);
        } else {
          p.x += p.vx + Math.sin(p.phase * 0.9) * 0.36;
          p.y += p.vy;
          p.rot += p.vrot;
          p.tilt += p.vtilt;
          if (p.y > h + 22) { p.y = -18; p.x = Math.random() * w; }
          if (p.x < -22) p.x = w + 18;
          if (p.x > w + 22) p.x = -18;

          const scaleFlip = 0.34 + 0.66 * Math.abs(Math.cos(p.tilt));
          const drawSz = p.size * 2.57;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, scaleFlip);
          ctx.drawImage(leafSet[p.tone], -drawSz * 0.5, -drawSz * 0.5, drawSz, drawSz);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }
  };
  syncAmbientHosts();
  wakeAmbientRaf();

  // ── 增强 7：流光巡边光环、Q版小枫叶 × 小橘猫 双人自由拖拽贴贴系统、推理滑块识别 ──
  const DUO_STORAGE_KEY = 'ag_maple_duo_pos_v1';
  const CUDDLE_THRESHOLD = 88;
  const CUDDLE_QUIPS = [
    '小橘猫与小枫叶贴贴中 ♡',
    '一起陪你写代码呀 🍁✨',
    '喵呜~ 要一直粘在一起 🧡',
    '琥珀星灯为你照亮思路 ♪',
  ];
  const MAPLE_SOLO_QUIPS = [
    '拖我到状态栏任意位置吧 🍁',
    '猫猫跑去巡逻了吗？~',
    '靠近猫猫就会贴贴哦 ♡',
    '右键可以复位，双击看欢迎光影 🌟',
  ];
  const CAT_SOLO_QUIPS = [
    '喵！我也想到状态栏上面晒太阳 🐾',
    '拖我去找小枫叶贴贴嘛~',
    '反重力呼噜噜能量充能中 ✨',
    '右键飞回原地，双击看开场动画 🌟',
  ];

  const spawnBurstOnChar = (charEl, glyphs, count = 6) => {
    for (let i = 0; i < count; i++) {
      const leaf = document.createElement('span');
      leaf.className = 'ag-maple-pet-leaf';
      leaf.textContent = glyphs[i % glyphs.length];
      leaf.style.color = i % 3 === 0 ? '#f09ca2' : i % 3 === 1 ? '#ffd06b' : '#67e8f9';
      const spreadX = (i - (count - 1) / 2) * 11 + (Math.random() - 0.5) * 10;
      const spreadY = -24 - Math.random() * 24;
      leaf.style.setProperty('--dx', `${spreadX}px`);
      leaf.style.setProperty('--dy', `${spreadY}px`);
      leaf.style.setProperty('--rot', `${(Math.random() - 0.5) * 110}deg`);
      charEl.appendChild(leaf);
      setTimeout(() => leaf.remove(), 1320);
    }
  };

  const showCharBubble = (charEl, text) => {
    if ((charEl.hasAttribute('data-cuddle') || charEl.hasAttribute('data-stacked')) && charEl.parentElement) {
      charEl.parentElement.querySelectorAll('.ag-maple-pet-bubble').forEach((b) => b.remove());
    } else {
      charEl.querySelectorAll('.ag-maple-pet-bubble').forEach((b) => b.remove());
    }
    const bubble = document.createElement('span');
    bubble.className = 'ag-maple-pet-bubble';
    bubble.textContent = text;
    charEl.appendChild(bubble);
    setTimeout(() => bubble.remove(), 2120);
  };

  const loadDuoPositions = () => {
    try {
      const raw = localStorage.getItem(DUO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.maple && parsed.cat) {
          if (parsed.maple.dock === undefined) parsed.maple.dock = 'band';
          if (parsed.cat.dock === undefined) parsed.cat.dock = 'band';
          if (!parsed.sprout) parsed.sprout = { rx: 4, by: parsed.maple.by, dock: parsed.maple.dock };
          else if (parsed.sprout.dock === undefined) parsed.sprout.dock = 'band';
          return parsed;
        }
      }
    } catch {}
    return null;
  };

  const saveDuoPositions = (pos) => {
    try {
      localStorage.setItem(DUO_STORAGE_KEY, JSON.stringify(pos));
    } catch {}
  };

  const getDefaultDuoPositions = (parent, box) => {
    const baseBy = Math.max(4, (parent ? parent.offsetHeight : box.offsetHeight) - 3);
    return {
      maple: { rx: 32, by: baseBy, dock: 'band' },
      cat: { rx: 84, by: baseBy, dock: 'band' },
      sprout: { rx: 4, by: baseBy, dock: 'band' },
    };
  };

  const syncReasoningSliders = () => {
    if (getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native')) return;
    const popups = document.querySelectorAll('[role="dialog"], [role="menu"], [role="listbox"], [data-radix-popper-content-wrapper], .popover');
    popups.forEach((pop) => {
      pop.querySelectorAll('[role="slider"]').forEach((thumb) => {
        if (!thumb.hasAttribute('data-ag-maple-slider-thumb')) {
          thumb.setAttribute('data-ag-maple-slider-thumb', '1');
        }
        const track = thumb.parentElement;
        if (track && !track.hasAttribute('data-ag-maple-slider-track')) {
          track.setAttribute('data-ag-maple-slider-track', '1');
        }
      });
    });
  };

  // 无侵入模型元素周期表微标与推理等级流光着色（仅设置属性，绝不插入或删除 React 节点）
  const resolveModelElement = (rawText) => {
    const t = String(rawText || '').trim();
    if (!t || t.length > 56) return null;
    if (/hydrogen|haiku|flash[-\s]?lite/i.test(t)) return '1H';
    if (/carbon|codex|\bflash\b/i.test(t)) return '6C';
    if (/neon/i.test(t)) return '10Ne';
    if (/opus/i.test(t)) return 'Op';
    if (/sonnet|claude.*\bpro\b/i.test(t)) return 'Sn';
    if (/orchestrator|orion|\bo[134](?:\b|-)/i.test(t)) return 'Or';
    if (/gemini/i.test(t)) return '10Ne';
    if (/gpt/i.test(t)) return 'Gp';
    return null;
  };

  const resolveTierTag = (rawText) => {
    const t = String(rawText || '').trim();
    if (!t || t.length > 24) return null;
    if (/^(?:extra\s*high|超高)$/i.test(t)) return 'extra';
    if (/^(?:high|高)$/i.test(t)) return 'high';
    if (/^(?:medium|med|中)$/i.test(t)) return 'medium';
    if (/^(?:low|低)$/i.test(t)) return 'low';
    if (/^(?:new|新)$/i.test(t)) return 'new';
    return null;
  };

  let lastElemBadgeSig = '';
  const syncElementBadges = () => {
    const disabled = Boolean(!prefs.elemBadges || getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native'));
    if (disabled) {
      if (lastElemBadgeSig !== 'disabled') {
        lastElemBadgeSig = 'disabled';
        document.querySelectorAll('[data-ag-elem]').forEach((el) => el.removeAttribute('data-ag-elem'));
        document.querySelectorAll('[data-ag-tier]').forEach((el) => el.removeAttribute('data-ag-tier'));
      }
      return;
    }
    const scopes = [];
    findComposerBoxes().forEach((box) => {
      box.querySelectorAll('button, [role="button"]').forEach((b) => scopes.push(b));
    });
    const popupItems = document.querySelectorAll('[role="dialog"] [role="option"], [role="menu"] [role="menuitem"], [role="listbox"] [role="option"], [data-radix-popper-content-wrapper] [role="option"], [data-radix-popper-content-wrapper] [role="menuitem"], [role="dialog"] button');
    popupItems.forEach((item) => scopes.push(item));

    let curSig = `${popupItems.length}:`;
    for (let i = 0; i < scopes.length; i++) {
      curSig += (scopes[i].textContent || '').trim().slice(0, 24) + '|';
    }
    if (curSig === lastElemBadgeSig) return;
    lastElemBadgeSig = curSig;

    const matchedElemLeaves = new Set();
    const matchedTierLeaves = new Set();
    scopes.forEach((item) => {
      if (item.closest('.ag-maple-panel, .ag-maple-ptable')) return;
      const leaves = Array.from(item.querySelectorAll('span, div, p')).filter((n) => n.children.length === 0);
      if (item.children.length === 0) leaves.push(item);

      let foundModel = false;
      for (const leaf of leaves) {
        if (!foundModel) {
          const sym = resolveModelElement(leaf.textContent);
          if (sym) {
            matchedElemLeaves.add(leaf);
            if (leaf.getAttribute('data-ag-elem') !== sym) leaf.setAttribute('data-ag-elem', sym);
            foundModel = true;
            continue;
          }
        }
        const tier = resolveTierTag(leaf.textContent);
        if (tier) {
          matchedTierLeaves.add(leaf);
          if (leaf.getAttribute('data-ag-tier') !== tier) leaf.setAttribute('data-ag-tier', tier);
        }
      }
    });

    document.querySelectorAll('[data-ag-elem]').forEach((el) => {
      if (!matchedElemLeaves.has(el)) el.removeAttribute('data-ag-elem');
    });
    document.querySelectorAll('[data-ag-tier]').forEach((el) => {
      if (!matchedTierLeaves.has(el)) el.removeAttribute('data-ag-tier');
    });
  };

  // 可选无损「元素周期表模型选择器」独立浮窗
  const AI_PERIODIC_CATALOG = {
    '1H': {
      key: '1H', num: '1', sym: 'H', name: 'Gemini 4 Hydrogen',
      desc: '轻量高速推理 · 高吞吐日常任务 · 512K 上下文',
      match: /hydrogen|haiku|flash[-\s]?lite/i,
    },
    '6C': {
      key: '6C', num: '6', sym: 'C', name: 'Gemini 4 Carbon',
      desc: '均衡全能推理 · 高效代码重构与日常工程 · 512K 上下文',
      match: /carbon|codex|\bflash\b/i,
    },
    '10Ne': {
      key: '10Ne', num: '10', sym: 'Ne', name: 'Gemini 4 Neon',
      desc: '深度旗舰推理 · 复杂架构设计与长程规划 · 1M 上下文',
      match: /neon|gemini\s*3|gemini.*pro/i,
    },
    'Or': {
      key: 'Or', num: '#0', sym: 'Or', name: 'Orchestrator',
      desc: '多智能体编排中枢 · 子任务拆解与路由协同',
      match: /orchestrator|orion|\bo[134]/i,
    },
    'Op': {
      key: 'Op', num: 'Op', sym: 'Op', name: 'Claude Opus',
      desc: '深度创意推演 · 复杂疑难问题攻坚',
      match: /opus/i,
    },
    'Sn': {
      key: 'Sn', num: 'Sn', sym: 'Sn', name: 'Claude Sonnet',
      desc: '主力工程编码 · 速度与质量极佳平衡',
      match: /sonnet/i,
    },
    'Gp': {
      key: 'Gp', num: 'Gp', sym: 'Gp', name: 'GPT',
      desc: '通用多模态对话 · 广域知识综合辅助',
      match: /gpt/i,
    },
  };

  const PTABLE_ROWS = [
    [['1','H','1H'], null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, ['2','He']],
    [['3','Li'], ['4','Be'], null, null, null, null, null, null, null, null, null, null, ['5','B'], ['6','C','6C'], ['7','N'], ['8','O'], ['9','F'], ['10','Ne','10Ne']],
    [['11','Na'], ['12','Mg'], null, null, null, null, null, null, null, null, null, null, ['13','Al'], ['14','Si'], ['15','P'], ['16','S'], ['17','Cl'], ['18','Ar']],
    [['19','K'], ['20','Ca'], ['21','Sc'], ['22','Ti'], ['23','V'], ['24','Cr'], ['25','Mn'], ['26','Fe'], ['27','Co'], ['28','Ni'], ['29','Cu'], ['30','Zn'], ['31','Ga'], ['32','Ge'], ['33','As'], ['34','Se'], ['35','Br'], ['36','Kr']],
  ];

  let activePtableEl = null;
  let ptableDocDownHandler = null;
  let ptableKeyHandler = null;

  const closePeriodicTableModal = () => {
    if (ptableDocDownHandler) {
      document.removeEventListener('pointerdown', ptableDocDownHandler, true);
      ptableDocDownHandler = null;
    }
    if (ptableKeyHandler) {
      document.removeEventListener('keydown', ptableKeyHandler, true);
      ptableKeyHandler = null;
    }
    if (activePtableEl && activePtableEl.isConnected) activePtableEl.remove();
    activePtableEl = null;
  };

  const detectComposerModelState = () => {
    let activeKey = '1H';
    let activeTier = '超高';
    findComposerBoxes().some((box) => {
      const btns = Array.from(box.querySelectorAll('button, [role="button"]'));
      for (const b of btns) {
        const txt = String(b.textContent || '').trim();
        const k = resolveModelElement(txt);
        if (k) {
          activeKey = k;
          if (/extra\s*high|超高/i.test(txt)) activeTier = '超高';
          else if (/\bhigh\b|高/i.test(txt)) activeTier = '高';
          else if (/\bmedium\b|\bmed\b|中/i.test(txt)) activeTier = '中';
          else if (/\blow\b|低/i.test(txt)) activeTier = '低';
          return true;
        }
      }
      return false;
    });
    return { activeKey, activeTier };
  };

  const triggerNativeModelSelect = (entry) => {
    const pickInOpenPopup = () => {
      const candidates = Array.from(document.querySelectorAll('[role="dialog"] [role="option"], [role="menu"] [role="menuitem"], [role="listbox"] [role="option"], [data-radix-popper-content-wrapper] [role="option"], [data-radix-popper-content-wrapper] [role="menuitem"]'));
      for (const el of candidates) {
        if (el.closest('.ag-maple-ptable')) continue;
        if (entry.match.test(el.textContent || '')) {
          el.click();
          return true;
        }
      }
      return false;
    };
    if (pickInOpenPopup()) return true;
    const boxes = findComposerBoxes();
    for (const box of boxes) {
      const trigger = Array.from(box.querySelectorAll('button, [role="button"]')).find((b) => Boolean(resolveModelElement(b.textContent || '')));
      if (trigger) {
        trigger.click();
        setTimeout(() => pickInOpenPopup(), 120);
        return false;
      }
    }
    return false;
  };

  const triggerNativeTierSelect = (tierLabel) => {
    const tierRegexMap = {
      '低': /\blow\b|^低$/i,
      '中': /\bmedium\b|\bmed\b|^中$/i,
      '高': /\bhigh\b|^高$/i,
      '超高': /extra\s*high|超高/i,
    };
    const rx = tierRegexMap[tierLabel] || /high/i;
    const candidates = Array.from(document.querySelectorAll('[role="dialog"] button, [role="menu"] button, [data-radix-popper-content-wrapper] button'));
    for (const btn of candidates) {
      if (btn.closest('.ag-maple-ptable')) continue;
      if (rx.test((btn.textContent || '').trim())) {
        btn.click();
        return true;
      }
    }
    return false;
  };

  const openPeriodicTableModal = () => {
    closeMapleControlPanel();
    closePeriodicTableModal();
    if (!document.body) return;
    if (getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native')) return;

    const detected = detectComposerModelState();
    let currentKey = detected.activeKey;
    let currentTier = detected.activeTier;

    const modal = document.createElement('div');
    modal.className = 'ag-maple-ptable';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-label', '小枫叶模型元素周期表选择器');

    const top = document.createElement('div');
    top.className = 'ag-maple-ptable-top';
    const badgeBox = document.createElement('div');
    badgeBox.className = 'ag-maple-ptable-badge';
    const badgeNum = document.createElement('small');
    const badgeSym = document.createElement('b');
    badgeBox.appendChild(badgeNum);
    badgeBox.appendChild(badgeSym);

    const info = document.createElement('div');
    info.className = 'ag-maple-ptable-info';
    const infoTitle = document.createElement('h4');
    const infoDesc = document.createElement('p');
    info.appendChild(infoTitle);
    info.appendChild(infoDesc);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ag-maple-panel-close';
    closeBtn.setAttribute('aria-label', '关闭');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', closePeriodicTableModal);

    top.appendChild(badgeBox);
    top.appendChild(info);
    top.appendChild(closeBtn);
    modal.appendChild(top);

    const tiersBar = document.createElement('div');
    tiersBar.className = 'ag-maple-ptable-tiers';
    const tierBtns = new Map();
    ['低', '中', '高', '超高'].forEach((tLabel) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ag-maple-tier-btn';
      b.textContent = tLabel;
      b.setAttribute('data-tier', tLabel);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        currentTier = tLabel;
        renderActive();
        triggerNativeTierSelect(tLabel);
      });
      tierBtns.set(tLabel, b);
      tiersBar.appendChild(b);
    });
    modal.appendChild(tiersBar);

    const grid = document.createElement('div');
    grid.className = 'ag-maple-ptable-grid';
    const aiCells = new Map();
    PTABLE_ROWS.forEach((row) => {
      row.forEach((cell) => {
        const div = document.createElement('div');
        div.className = 'ag-maple-pt-cell';
        if (!cell) {
          div.setAttribute('data-empty', '1');
        } else {
          const [num, sym, aiKey] = cell;
          div.innerHTML = `<small>${num}</small><span>${sym}</span>`;
          if (aiKey && AI_PERIODIC_CATALOG[aiKey]) {
            div.setAttribute('data-ai', '1');
            div.setAttribute('data-ai-key', aiKey);
            div.title = `${AI_PERIODIC_CATALOG[aiKey].name} — ${AI_PERIODIC_CATALOG[aiKey].desc}`;
            div.addEventListener('click', (e) => {
              e.stopPropagation();
              selectAiEntry(aiKey);
            });
            aiCells.set(aiKey, div);
          }
        }
        grid.appendChild(div);
      });
    });
    modal.appendChild(grid);

    const slotsBar = document.createElement('div');
    slotsBar.className = 'ag-maple-ptable-slots';
    const slotBtns = new Map();
    [
      { key: 'Or', label: '#0 ORCH' },
      { key: 'Op', label: 'OP · Opus' },
      { key: 'Sn', label: 'SN · Sonnet' },
      { key: 'Gp', label: 'GP · GPT' },
    ].forEach(({ key, label }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ag-maple-pt-slot';
      b.setAttribute('data-ai-key', key);
      b.textContent = label;
      b.title = `${AI_PERIODIC_CATALOG[key].name} — ${AI_PERIODIC_CATALOG[key].desc}`;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        selectAiEntry(key);
      });
      slotBtns.set(key, b);
      slotsBar.appendChild(b);
    });
    modal.appendChild(slotsBar);

    const renderActive = () => {
      const entry = AI_PERIODIC_CATALOG[currentKey] || AI_PERIODIC_CATALOG['1H'];
      badgeNum.textContent = entry.num;
      badgeSym.textContent = entry.sym;
      infoTitle.textContent = `${entry.num === '#0' ? 'ORCH' : `${entry.num}${entry.sym}`} · ${entry.name} (${currentTier})`;
      infoDesc.textContent = entry.desc;
      tierBtns.forEach((btn, t) => btn.setAttribute('data-active', t === currentTier ? '1' : '0'));
      aiCells.forEach((cellEl, k) => cellEl.setAttribute('data-active', k === currentKey ? '1' : '0'));
      slotBtns.forEach((btnEl, k) => btnEl.setAttribute('data-active', k === currentKey ? '1' : '0'));
    };

    const selectAiEntry = (aiKey) => {
      currentKey = aiKey;
      renderActive();
      const entry = AI_PERIODIC_CATALOG[aiKey];
      if (entry) {
        triggerNativeModelSelect(entry);
        const maple = document.querySelector('.ag-maple-char-maple');
        if (maple) {
          spawnBurstOnChar(maple, ['⚛', '✨', '🍁'], 4);
          showCharBubble(maple, `切换模型 · ${entry.name}`);
        }
      }
    };

    renderActive();
    document.body.appendChild(modal);
    activePtableEl = modal;

    const boxes = findComposerBoxes();
    const boxRect = boxes.length ? boxes[0].getBoundingClientRect() : null;
    const mw = modal.offsetWidth || 560;
    const mh = modal.offsetHeight || 290;
    const left = boxRect && boxRect.width > 0
      ? Math.max(12, Math.min(window.innerWidth - mw - 12, boxRect.left + boxRect.width * 0.5 - mw * 0.5))
      : Math.max(12, Math.round((window.innerWidth - mw) * 0.5));
    const topPos = boxRect && boxRect.top > mh + 28
      ? Math.max(14, boxRect.top - mh - 18)
      : Math.max(14, Math.round((window.innerHeight - mh) * 0.45));
    modal.style.left = `${Math.round(left)}px`;
    modal.style.top = `${Math.round(topPos)}px`;

    setTimeout(() => {
      if (activePtableEl !== modal) return;
      ptableDocDownHandler = (ev) => {
        if (!modal.contains(ev.target)) closePeriodicTableModal();
      };
      ptableKeyHandler = (ev) => {
        if (ev.key === 'Escape') closePeriodicTableModal();
      };
      document.addEventListener('pointerdown', ptableDocDownHandler, true);
      document.addEventListener('keydown', ptableKeyHandler, true);
    }, 0);
  };

  const PIXEL_PALETTE = {
    o: '#2b160c', g: '#ffd06b', G: '#c98424', y: '#ffcf2b',
    r: '#d93829', R: '#ff5a3c', h: '#ffb454', H: '#e87324',
    d: '#a63d12', s: '#ffe6d5', S: '#f0c3a8', p: '#ff94a8',
    e: '#1b100b', E: '#6fa159', w: '#fffcf5', c: '#e2d2be',
    b: '#593420', k: '#8d9646',
    f: '#ffbe6b', F: '#ea7f2b', m: '#fff6e3',
  };

  const buildPixelSvg = ({ rows, normalEyes, happyEyes, bodyClass, tailFromX = -1, extraOverlay = '' }) => {
    const h = rows.length;
    const w = rows[0].length;
    let bodyRects = '';
    let tailRects = '';
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x];
        if (ch === '.' || !PIXEL_PALETTE[ch]) continue;
        const rect = `<rect x="${x}" y="${y}" width="1" height="1" fill="${PIXEL_PALETTE[ch]}"/>`;
        if (tailFromX >= 0 && x >= tailFromX) tailRects += rect;
        else bodyRects += rect;
      }
    }
    const renderPts = (pts) => pts.map((pt) => `<rect x="${pt.x}" y="${pt.y}" width="1" height="1" fill="${PIXEL_PALETTE[pt.c]}"/>`).join('');
    return `
      <svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" fill="none" aria-hidden="true">
        ${tailRects ? `<g class="ag-maple-pet-tail">${tailRects}</g>` : ''}
        <g class="${bodyClass}">
          ${bodyRects}
          <g class="ag-maple-eye-normal">${renderPts(normalEyes)}</g>
          <g class="ag-maple-eye-happy">${renderPts(happyEyes)}</g>
        </g>
        ${extraOverlay}
      </svg>
    `;
  };

  const buildMapleGirlSvg = () => buildPixelSvg({
    bodyClass: 'ag-maple-girl-body',
    rows: [
      '...........oo...........',
      '.......o..owgo..o.......',
      '......ogoooggGooGo......',
      '......ogGGGGGGGGGo......',
      '.....ohhhhhhhhhhhho.....',
      '....ohhHHHHHHHHHHkoo....',
      '...oHHhHHHHhhHHHHryyo...',
      '...oHHhhHssssssHHrryko..',
      '..oHHhhssssssssssHrkko..',
      '..oHHhhssssssssssHHddo..',
      '..oHHhhssssssssssHHddo..',
      '..oHHhhsppsssspssHHddo..',
      '..oHHhdSSSSSSSSSSdHHdo..',
      '..oHHddowgGGGGgwoodddo..',
      '.oHHddowwwrRrrwwwoddddo.',
      '.oHHddowwwGGGGwwwoddddo.',
      '.oHHddowobbbbbbowoHHddo.',
      '.oHddoowwomggmowwoodddo.',
      '..oHdoowwccccccwwooddo..',
      '..odddoowwwwwwwwoodddo..',
      '...odddoogGGGGgoodddo...',
      '....odddoooooooooodo....',
      '.....oooo......oooo.....',
    ],
    normalEyes: [
      { x: 8, y: 9, c: 'w' }, { x: 9, y: 9, c: 'e' },
      { x: 8, y: 10, c: 'E' }, { x: 9, y: 10, c: 'e' },
      { x: 14, y: 9, c: 'e' }, { x: 15, y: 9, c: 'w' },
      { x: 14, y: 10, c: 'e' }, { x: 15, y: 10, c: 'E' },
    ],
    happyEyes: [
      { x: 8, y: 10, c: 'o' }, { x: 9, y: 9, c: 'o' }, { x: 10, y: 10, c: 'o' },
      { x: 13, y: 10, c: 'o' }, { x: 14, y: 9, c: 'o' }, { x: 15, y: 10, c: 'o' },
    ],
    extraOverlay: `<g class="ag-maple-pet-lantern">
      <rect x="2" y="2" width="1" height="1" fill="#ffd06b"/>
      <rect x="21" y="1" width="1" height="1" fill="#67e8f9"/>
      <rect x="1" y="12" width="1" height="1" fill="#ffad5c"/>
    </g>`,
  });

  const buildOrangeCatSvg = () => buildPixelSvg({
    bodyClass: 'ag-maple-pet-cat-body',
    tailFromX: 17,
    rows: [
      '..oo.........oo.......',
      '.oFpo.......opFo......',
      '.oFppo.....oppoFo.....',
      '.oFFFoooooooFFFrdo....',
      '.oFFdFFdFdFFFFrro.....',
      'oFFfffffffffffFFo.....',
      'oFFfffffffffffFFo..oo.',
      'oFFffffmmmffffFFo.ommo',
      'oFFppmmmpmmmppFFo.oFmo',
      'oFFfffmdpdmfffFFo.oFFo',
      '.oFFFmmmmmmmFFFoodFFo.',
      '..ooorrrrrrrooo..oFFo.',
      '..oFFrrggrrFFo..oFFo..',
      '.oFFFmmmmmmFFoooFFo...',
      '.oFFFmmmmmmFFFFFFo....',
      '.oFFFmmmmmmFFFFFo.....',
      '..ommFFFFFFmmmo.......',
      '..ooooddddoooo........',
    ],
    normalEyes: [
      { x: 4, y: 6, c: 'w' }, { x: 5, y: 6, c: 'e' },
      { x: 4, y: 7, c: 'e' }, { x: 5, y: 7, c: 'e' },
      { x: 11, y: 6, c: 'w' }, { x: 12, y: 6, c: 'e' },
      { x: 11, y: 7, c: 'e' }, { x: 12, y: 7, c: 'e' },
    ],
    happyEyes: [
      { x: 4, y: 7, c: 'o' }, { x: 5, y: 6, c: 'o' }, { x: 6, y: 7, c: 'o' },
      { x: 10, y: 7, c: 'o' }, { x: 11, y: 6, c: 'o' }, { x: 12, y: 7, c: 'o' },
    ],
  });

  const SPROUT_QUIPS = [
    '热茶暖好啦 ☕',
    '小枫芽光合充能中 🌱',
    '陪你写到灵感闪光 ✨',
  ];

  const buildSproutTeaSvg = () => `
    <svg viewBox="0 0 12 12" shape-rendering="crispEdges" fill="none" aria-hidden="true">
      <g class="ag-maple-sprout-steam">
        <rect x="4" y="0" width="1" height="1" fill="#ffd06b" opacity="0.82"/>
        <rect x="7" y="1" width="1" height="1" fill="#67e8f9" opacity="0.75"/>
      </g>
      <g class="ag-maple-girl-body">
        <rect x="5" y="1" width="1" height="1" fill="#ff5a3c"/>
        <rect x="4" y="2" width="1" height="1" fill="#ffad5c"/>
        <rect x="5" y="2" width="2" height="1" fill="#6fa159"/>
        <rect x="5" y="3" width="1" height="2" fill="#8d9646"/>
        <rect x="2" y="5" width="7" height="1" fill="#2b160c"/>
        <rect x="2" y="6" width="1" height="4" fill="#2b160c"/>
        <rect x="8" y="6" width="1" height="4" fill="#2b160c"/>
        <rect x="9" y="6" width="2" height="1" fill="#2b160c"/>
        <rect x="10" y="7" width="1" height="2" fill="#2b160c"/>
        <rect x="9" y="8" width="1" height="1" fill="#fff6e3"/>
        <rect x="3" y="6" width="5" height="4" fill="#fff6e3"/>
        <rect x="3" y="6" width="5" height="1" fill="#ffbe6b"/>
        <rect x="4" y="8" width="1" height="1" fill="#2b160c"/>
        <rect x="6" y="8" width="1" height="1" fill="#2b160c"/>
        <rect x="3" y="10" width="5" height="1" fill="#d98a4a"/>
        <rect x="2" y="11" width="7" height="1" fill="#2b160c"/>
      </g>
    </svg>
  `;

  const clampDuoPos = (pos, parent, elW, elH) => {
    const pw = Math.max(160, parent.clientWidth || parent.offsetWidth || 400);
    const ph = Math.max(80, parent.clientHeight || parent.offsetHeight || 100);
    const maxRx = Math.max(8, pw - elW - 4);
    const maxBy = Math.max(ph + 180, window.innerHeight - 140);
    return {
      rx: Math.round(Math.max(4, Math.min(maxRx, pos.rx))),
      by: Math.round(Math.max(2, Math.min(maxBy, pos.by))),
    };
  };

  let cuddleTickTimer = 0;
  let activePanelEl = null;
  let panelDocDownHandler = null;
  let panelKeyHandler = null;
  const duoResizeObservers = new Set();
  const genState = { active: false, startedAt: 0 };

  const closeMapleControlPanel = () => {
    if (panelDocDownHandler) {
      document.removeEventListener('pointerdown', panelDocDownHandler, true);
      panelDocDownHandler = null;
    }
    if (panelKeyHandler) {
      document.removeEventListener('keydown', panelKeyHandler, true);
      panelKeyHandler = null;
    }
    if (activePanelEl && activePanelEl.isConnected) {
      activePanelEl.remove();
    }
    activePanelEl = null;
  };

  const openMapleControlPanel = (anchorX, anchorY) => {
    closeMapleControlPanel();
    if (!document.body) return;

    const panel = document.createElement('div');
    panel.className = 'ag-maple-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', '小枫叶视觉控制面板');

    const hd = document.createElement('div');
    hd.className = 'ag-maple-panel-hd';
    const title = document.createElement('span');
    title.textContent = '🍁 小枫叶视觉特效';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ag-maple-panel-close';
    closeBtn.setAttribute('aria-label', '关闭');
    closeBtn.textContent = '✕';
    closeBtn.addEventListener('click', closeMapleControlPanel);
    hd.appendChild(title);
    hd.appendChild(closeBtn);
    panel.appendChild(hd);

    const items = [
      { key: '__snow__', label: '❄️ 消息栏冬季雪花' },
      { key: 'statusBand', label: '📊 消息栏顶部状态栏' },
      { key: 'bootIntro', label: '🌟 星耀开场欢迎动画' },
      { key: 'trail', label: '🌈 鼠标流光彩带拖尾' },
      { key: 'ambient', label: '✨ 氛围粒子与侧栏星芒' },
      { key: 'duo', label: '🐱 像素三宠 (Maple & 橘猫)' },
      { key: 'elemBadges', label: '⚛️ 模型元素周期表微标' },
      { key: 'autoThrottle', label: '🛡️ 智能性能护航 (滚动让路)' },
      { key: 'ecoMode', label: '🍃 极致省电模式 (关粒子/模糊)' },
    ];
    const switchRefs = new Map();

    items.forEach(({ key, label }) => {
      const isSnow = key === '__snow__';
      const isOn = isSnow ? snowEnabled : Boolean(prefs[key]);
      const row = document.createElement('div');
      row.className = 'ag-maple-panel-row';
      row.setAttribute('role', 'switch');
      row.setAttribute('aria-checked', isOn ? 'true' : 'false');
      row.setAttribute('data-pref-key', key);

      const textEl = document.createElement('span');
      textEl.textContent = label;
      const sw = document.createElement('span');
      sw.className = 'ag-maple-switch';
      sw.setAttribute('data-on', isOn ? '1' : '0');
      switchRefs.set(key, { row, sw });

      row.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isSnow) {
          const nextSnow = !snowEnabled;
          sw.setAttribute('data-on', nextSnow ? '1' : '0');
          row.setAttribute('aria-checked', nextSnow ? 'true' : 'false');
          setSnowEnabled(nextSnow);
          return;
        }
        prefs[key] = !prefs[key];
        sw.setAttribute('data-on', prefs[key] ? '1' : '0');
        row.setAttribute('aria-checked', prefs[key] ? 'true' : 'false');
        savePrefs();

        if (key === 'statusBand') {
          syncComposerBand();
          syncComposerEnhancements();
        } else if (key === 'ambient' || key === 'ecoMode' || key === 'autoThrottle') {
          syncAmbientHosts();
        } else if (key === 'duo') {
          syncComposerEnhancements();
        } else if (key === 'elemBadges') {
          syncElementBadges();
        } else if (key === 'trail' && !prefs.trail) {
          ribbonPoints.length = 0;
          rawCtrlPts.length = 0;
          wakeTrailRaf();
        }
        broadcastHubState();
      });

      row.appendChild(textEl);
      row.appendChild(sw);
      panel.appendChild(row);
    });

    const actions = document.createElement('div');
    actions.className = 'ag-maple-panel-actions';

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'ag-maple-panel-btn';
    replayBtn.textContent = '✨ 重播欢迎';
    replayBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMapleControlPanel();
      runBootIntro(true);
    });

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'ag-maple-panel-btn';
    resetBtn.textContent = '🍁 双宠归位';
    resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      prefs.duo = true;
      savePrefs();
      const duoRef = switchRefs.get('duo');
      if (duoRef) {
        duoRef.sw.setAttribute('data-on', '1');
        duoRef.row.setAttribute('aria-checked', 'true');
      }
      try { localStorage.removeItem(DUO_STORAGE_KEY); } catch {}
      syncComposerEnhancements();
      findComposerBoxes().forEach((box) => {
        const parent = box.parentElement || box;
        if (typeof parent.__agMapleResetDuo === 'function') {
          parent.__agMapleResetDuo();
        }
      });
    });

    const ptableBtn = document.createElement('button');
    ptableBtn.type = 'button';
    ptableBtn.className = 'ag-maple-panel-btn ag-maple-panel-btn-wide';
    ptableBtn.textContent = '⚛ 模型元素周期表';
    ptableBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeMapleControlPanel();
      openPeriodicTableModal();
    });

    actions.appendChild(replayBtn);
    actions.appendChild(resetBtn);
    actions.appendChild(ptableBtn);
    panel.appendChild(actions);

    document.body.appendChild(panel);
    activePanelEl = panel;

    const pw = panel.offsetWidth || 248;
    const ph = panel.offsetHeight || 220;
    const left = Math.max(10, Math.min(window.innerWidth - pw - 10, anchorX - pw * 0.5));
    const top = (anchorY - ph - 12 >= 10)
      ? (anchorY - ph - 12)
      : Math.min(window.innerHeight - ph - 10, anchorY + 12);
    panel.style.left = `${Math.round(left)}px`;
    panel.style.top = `${Math.round(top)}px`;

    setTimeout(() => {
      if (activePanelEl !== panel) return;
      panelDocDownHandler = (ev) => {
        if (!panel.contains(ev.target)) {
          closeMapleControlPanel();
        }
      };
      panelKeyHandler = (ev) => {
        if (ev.key === 'Escape') {
          closeMapleControlPanel();
        }
      };
      document.addEventListener('pointerdown', panelDocDownHandler, true);
      document.addEventListener('keydown', panelKeyHandler, true);
    }, 0);
  };

  const setupDuoSystem = (parent, box) => {
    if (window.getComputedStyle(parent).position === 'static') {
      parent.style.position = 'relative';
    }

    let pillEl = box.querySelector('.ag-maple-ctrl-pill');
    if (!prefs.duo) {
      parent.classList.remove('ag-maple-duo-host');
      parent.querySelectorAll('.ag-maple-char, .ag-maple-dock-guide').forEach((n) => n.remove());
      parent.__agMapleApplyDuo = null;
      parent.__agMapleResetDuo = null;
      if (!pillEl) {
        pillEl = document.createElement('span');
        pillEl.className = 'ag-maple-ctrl-pill';
        pillEl.setAttribute('aria-label', '打开小枫叶视觉控制面板');
        pillEl.title = '打开小枫叶视觉控制面板';
        pillEl.textContent = '🍁';
        pillEl.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const r = pillEl.getBoundingClientRect();
          openMapleControlPanel(r.left + r.width * 0.5, r.top);
        });
        box.appendChild(pillEl);
      }
      return;
    }

    if (pillEl) pillEl.remove();
    parent.classList.add('ag-maple-duo-host');

    let guideBoxTop = parent.querySelector('.ag-maple-dock-guide[data-role="box"]');
    let guideBandTop = parent.querySelector('.ag-maple-dock-guide[data-role="band"]');
    if (!guideBoxTop) {
      guideBoxTop = document.createElement('span');
      guideBoxTop.className = 'ag-maple-dock-guide';
      guideBoxTop.setAttribute('data-role', 'box');
      guideBoxTop.setAttribute('aria-hidden', 'true');
      parent.appendChild(guideBoxTop);
    }
    if (!guideBandTop) {
      guideBandTop = document.createElement('span');
      guideBandTop.className = 'ag-maple-dock-guide';
      guideBandTop.setAttribute('data-role', 'band');
      guideBandTop.setAttribute('aria-hidden', 'true');
      parent.appendChild(guideBandTop);
    }

    let mapleEl = parent.querySelector('.ag-maple-char-maple');
    let catEl = parent.querySelector('.ag-maple-char-cat');
    let sproutEl = parent.querySelector('.ag-maple-char-sprout');
    if (mapleEl && catEl && sproutEl) {
      if (typeof parent.__agMapleApplyDuo === 'function') parent.__agMapleApplyDuo();
      return;
    }

    const saved = loadDuoPositions();
    let duoPos = saved || getDefaultDuoPositions(parent, box);

    if (!mapleEl) {
      mapleEl = document.createElement('span');
      mapleEl.className = 'ag-maple-char ag-maple-char-maple';
      mapleEl.setAttribute('aria-hidden', 'true');
      mapleEl.title = '像素小枫叶（左键拖动任意摆放 · 靠近/头顶叠叠贴贴 · 右键打开控制面板 · 双击重播欢迎）';
      mapleEl.innerHTML = buildMapleGirlSvg();
      const thinkDots = document.createElement('span');
      thinkDots.className = 'ag-maple-think-dots';
      thinkDots.setAttribute('aria-hidden', 'true');
      thinkDots.innerHTML = '<i></i><i></i><i></i>';
      mapleEl.appendChild(thinkDots);
      parent.appendChild(mapleEl);
    }
    if (!catEl) {
      catEl = document.createElement('span');
      catEl.className = 'ag-maple-char ag-maple-char-cat';
      catEl.setAttribute('aria-hidden', 'true');
      catEl.title = '像素小橘猫（左键拖动任意摆放 · 靠近/站小枫叶头顶叠叠 · 右键打开控制面板）';
      catEl.innerHTML = buildOrangeCatSvg();
      parent.appendChild(catEl);
    }
    if (!sproutEl) {
      sproutEl = document.createElement('span');
      sproutEl.className = 'ag-maple-char ag-maple-char-sprout';
      sproutEl.setAttribute('aria-hidden', 'true');
      sproutEl.title = '迷你红枫茶灵摆件（点击冒泡互动 · 拖动摆放 · 右键打开控制面板）';
      sproutEl.innerHTML = buildSproutTeaSvg();
      parent.appendChild(sproutEl);
    }

    let wasCuddling = false;
    let wasStacked = null;
    const updateCuddleState = (announceChange = false) => {
      const mFromRight = duoPos.maple.rx + 24;
      const mFromBottom = duoPos.maple.by + 23;
      const cFromRight = duoPos.cat.rx + 22;
      const cFromBottom = duoPos.cat.by + 18;
      const dist = Math.hypot(mFromRight - cFromRight, mFromBottom - cFromBottom);

      const rxDiff = Math.abs(duoPos.maple.rx - duoPos.cat.rx);
      const byDiff = duoPos.cat.by - duoPos.maple.by;
      let nextStack = null;
      if (rxDiff < 36 && byDiff >= 20 && byDiff <= 68) nextStack = 'cat-top';
      else if (rxDiff < 36 && byDiff <= -20 && byDiff >= -68) nextStack = 'maple-top';

      if (nextStack === 'cat-top') {
        if (catEl.getAttribute('data-stacked') !== 'top') catEl.setAttribute('data-stacked', 'top');
        if (mapleEl.getAttribute('data-stacked') !== 'bottom') mapleEl.setAttribute('data-stacked', 'bottom');
        if (announceChange && wasStacked !== 'cat-top') {
          spawnBurstOnChar(catEl, ['♡', '★', '✨'], 5);
          showCharBubble(catEl, '站高高，看代码~ ♡');
        }
      } else if (nextStack === 'maple-top') {
        if (mapleEl.getAttribute('data-stacked') !== 'top') mapleEl.setAttribute('data-stacked', 'top');
        if (catEl.getAttribute('data-stacked') !== 'bottom') catEl.setAttribute('data-stacked', 'bottom');
        if (announceChange && wasStacked !== 'maple-top') {
          spawnBurstOnChar(mapleEl, ['🍁', '✨', '♡'], 5);
          showCharBubble(mapleEl, '轻功托举！✨');
        }
      } else {
        if (mapleEl.hasAttribute('data-stacked')) mapleEl.removeAttribute('data-stacked');
        if (catEl.hasAttribute('data-stacked')) catEl.removeAttribute('data-stacked');
      }

      const isCuddle = Boolean(nextStack) || dist < CUDDLE_THRESHOLD;

      if (isCuddle) {
        if (mapleEl.getAttribute('data-cuddle') !== '1') mapleEl.setAttribute('data-cuddle', '1');
        if (catEl.getAttribute('data-cuddle') !== '1') catEl.setAttribute('data-cuddle', '1');
        // right 值越大越靠左：maple 在左侧等价于 mFromRight >= cFromRight
        const mSide = mFromRight >= cFromRight ? 'left' : 'right';
        const cSide = cFromRight > mFromRight ? 'left' : 'right';
        if (mapleEl.getAttribute('data-side') !== mSide) mapleEl.setAttribute('data-side', mSide);
        if (catEl.getAttribute('data-side') !== cSide) catEl.setAttribute('data-side', cSide);
        if (announceChange && !wasCuddling && !nextStack) {
          spawnBurstOnChar(mapleEl, ['♡', '🍁', '✧'], 5);
          spawnBurstOnChar(catEl, ['♡', '♪', '✨'], 5);
          showCharBubble(mapleEl, '贴贴！回来啦 ♡');
        }
      } else {
        if (mapleEl.hasAttribute('data-cuddle')) mapleEl.removeAttribute('data-cuddle');
        if (catEl.hasAttribute('data-cuddle')) catEl.removeAttribute('data-cuddle');
        if (mapleEl.hasAttribute('data-side')) mapleEl.removeAttribute('data-side');
        if (catEl.hasAttribute('data-side')) catEl.removeAttribute('data-side');
        if (announceChange && wasCuddling) {
          showCharBubble(mapleEl, '哎呀，被分开啦~');
          showCharBubble(catEl, '喵？我先去巡逻~');
        }
      }
      wasCuddling = isCuddle;
      wasStacked = nextStack;
    };

    const applyPositions = (announce = false) => {
      const bandEl = parent.querySelector('.ag-maple-composer-band');
      const boxH = box.offsetHeight;
      const parentH = parent.offsetHeight;
      const bandH = bandEl ? bandEl.offsetHeight : 0;
      const boxTop = Math.max(4, boxH - 2);
      const bandTop = bandH > 0 ? Math.max(4, parentH - 3) : boxTop;

      const sig = `${boxTop}:${bandTop}:${duoPos.maple.rx},${duoPos.maple.by},${duoPos.maple.dock}|${duoPos.cat.rx},${duoPos.cat.by},${duoPos.cat.dock}|${duoPos.sprout?.rx},${duoPos.sprout?.by},${duoPos.sprout?.dock}`;
      if (!announce && parent.__agLastDuoSig === sig) return;
      parent.__agLastDuoSig = sig;

      const syncDockedY = (p) => {
        if (!p) return p;
        if (p.dock === 'band') p.by = bandTop;
        else if (p.dock === 'box') p.by = boxTop;
        return p;
      };
      syncDockedY(duoPos.maple);
      syncDockedY(duoPos.cat);
      if (!duoPos.sprout) duoPos.sprout = { rx: 4, by: bandTop, dock: 'band' };
      syncDockedY(duoPos.sprout);

      duoPos.maple = { ...clampDuoPos(duoPos.maple, parent, 48, 46), dock: duoPos.maple.dock ?? null };
      duoPos.cat = { ...clampDuoPos(duoPos.cat, parent, 44, 36), dock: duoPos.cat.dock ?? null };
      duoPos.sprout = { ...clampDuoPos(duoPos.sprout, parent, 24, 24), dock: duoPos.sprout.dock ?? null };

      // 叠罗汉随动底座（底座随多行输入增高时，站在头顶的角色同步稳步抬高）
      if (duoPos.cat.dock === 'stack') {
        duoPos.cat.rx = duoPos.maple.rx + 2;
        duoPos.cat.by = duoPos.maple.by + 42;
        duoPos.cat = { ...clampDuoPos(duoPos.cat, parent, 44, 36), dock: 'stack' };
      } else if (duoPos.maple.dock === 'stack') {
        duoPos.maple.rx = duoPos.cat.rx - 2;
        duoPos.maple.by = duoPos.cat.by + 34;
        duoPos.maple = { ...clampDuoPos(duoPos.maple, parent, 48, 46), dock: 'stack' };
      }

      const mR = `${duoPos.maple.rx}px`, mB = `${duoPos.maple.by}px`;
      if (mapleEl.style.right !== mR) mapleEl.style.right = mR;
      if (mapleEl.style.bottom !== mB) mapleEl.style.bottom = mB;
      const cR = `${duoPos.cat.rx}px`, cB = `${duoPos.cat.by}px`;
      if (catEl.style.right !== cR) catEl.style.right = cR;
      if (catEl.style.bottom !== cB) catEl.style.bottom = cB;
      const sR = `${duoPos.sprout.rx}px`, sB = `${duoPos.sprout.by}px`;
      if (sproutEl.style.right !== sR) sproutEl.style.right = sR;
      if (sproutEl.style.bottom !== sB) sproutEl.style.bottom = sB;
      updateCuddleState(announce);
    };
    applyPositions(false);

    const refreshDockGuides = (visible) => {
      const band = parent.querySelector('.ag-maple-composer-band');
      const boxTop = box.offsetHeight;
      guideBoxTop.style.bottom = `${boxTop}px`;
      guideBoxTop.setAttribute('data-visible', visible ? '1' : '0');
      if (band && band.offsetHeight > 0) {
        guideBandTop.style.bottom = `${parent.offsetHeight}px`;
        guideBandTop.setAttribute('data-visible', visible ? '1' : '0');
      } else {
        guideBandTop.setAttribute('data-visible', '0');
      }
    };

    const resetToDefault = () => {
      duoPos = getDefaultDuoPositions(parent, box);
      saveDuoPositions(duoPos);
      applyPositions(false);
      spawnBurstOnChar(mapleEl, ['♡', '🍁', '✨'], 6);
      spawnBurstOnChar(catEl, ['♡', '♪', '🍂'], 6);
      spawnBurstOnChar(sproutEl, ['☕', '🌱'], 3);
      showCharBubble(mapleEl, '咻~ 飞回贴贴位置啦 ♡');
    };

    const bindCharacter = (el, key, defW = 46, defH = 46) => {
      let quipIdx = 0;
      let dragState = null;

      el.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const latest = loadDuoPositions();
        if (latest && latest[key]) duoPos = latest;
        dragState = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startRx: duoPos[key].rx,
          startBy: duoPos[key].by,
          moved: false,
        };
        try { el.setPointerCapture(e.pointerId); } catch {}
      });

      el.addEventListener('pointermove', (e) => {
        if (!dragState || e.pointerId !== dragState.pointerId) return;
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        if (!dragState.moved && Math.hypot(dx, dy) > 5) {
          dragState.moved = true;
          el.setAttribute('data-dragging', '1');
          refreshDockGuides(true);
        }
        if (!dragState.moved) return;

        // rx 往左变大，by 往上变大
        let nextRx = dragState.startRx - dx;
        let nextBy = dragState.startBy - dy;

        // 贴近状态栏顶边或输入框顶边时提供 6px 轻柔对齐手感并记录 dock 锚点
        const bandEl = parent.querySelector('.ag-maple-composer-band');
        const boxTop = Math.max(4, box.offsetHeight - 2);
        const bandTop = (bandEl && bandEl.offsetHeight > 0) ? Math.max(4, parent.offsetHeight - 3) : boxTop;
        let nextDock = null;
        if (Math.abs(nextBy - bandTop) < 6) { nextBy = bandTop; nextDock = 'band'; }
        else if (Math.abs(nextBy - boxTop) < 6) { nextBy = boxTop; nextDock = 'box'; }

        duoPos[key] = { ...clampDuoPos({ rx: nextRx, by: nextBy }, parent, el.offsetWidth || defW, el.offsetHeight || defH), dock: nextDock };
        el.style.right = `${duoPos[key].rx}px`;
        el.style.bottom = `${duoPos[key].by}px`;
        updateCuddleState(true);
      });

      const endDrag = (e) => {
        if (!dragState || e.pointerId !== dragState.pointerId) return;
        const wasMoved = dragState.moved;
        dragState = null;
        el.removeAttribute('data-dragging');
        refreshDockGuides(false);
        try { el.releasePointerCapture(e.pointerId); } catch {}

        if (wasMoved) {
          // 若松手时刚好停在另一只主宠头顶，轻柔吸附坐稳成“叠罗汉”互动，并记录 stack 随动标记
          if (key === 'maple' || key === 'cat') {
            const otherKey = key === 'maple' ? 'cat' : 'maple';
            const rxDelta = Math.abs(duoPos[key].rx - duoPos[otherKey].rx);
            const byDelta = duoPos[key].by - duoPos[otherKey].by;
            if (rxDelta < 34 && byDelta > 18 && byDelta < 68) {
              const targetRx = duoPos[otherKey].rx + (key === 'cat' ? 2 : -2);
              const targetBy = duoPos[otherKey].by + (otherKey === 'maple' ? 42 : 34);
              duoPos[key] = { ...clampDuoPos({ rx: targetRx, by: targetBy }, parent, el.offsetWidth || defW, el.offsetHeight || defH), dock: 'stack' };
              el.style.right = `${duoPos[key].rx}px`;
              el.style.bottom = `${duoPos[key].by}px`;
            }
          }
          saveDuoPositions(duoPos);
          updateCuddleState(true);
        } else {
          // 单击互动
          el.setAttribute('data-hop', '1');
          setTimeout(() => el.removeAttribute('data-hop'), 620);
          if (key === 'sprout') {
            spawnBurstOnChar(el, ['☕', '🌱', '✨'], 4);
            showCharBubble(el, SPROUT_QUIPS[quipIdx % SPROUT_QUIPS.length]);
          } else {
            const isCuddle = mapleEl.hasAttribute('data-cuddle');
            if (isCuddle) {
              const partner = key === 'maple' ? catEl : mapleEl;
              partner.setAttribute('data-hop', '1');
              setTimeout(() => partner.removeAttribute('data-hop'), 620);
              spawnBurstOnChar(mapleEl, ['♡', '🍁', '✨'], 5);
              spawnBurstOnChar(catEl, ['♡', '♪', '🧡'], 5);
              showCharBubble(el, CUDDLE_QUIPS[quipIdx % CUDDLE_QUIPS.length]);
            } else {
              spawnBurstOnChar(el, key === 'maple' ? ['🍁', '✧', '🍂'] : ['🐾', '✦', '🧡'], 6);
              const pool = key === 'maple' ? MAPLE_SOLO_QUIPS : CAT_SOLO_QUIPS;
              showCharBubble(el, pool[quipIdx % pool.length]);
            }
          }
          quipIdx += 1;
        }
      };

      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);

      el.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        runBootIntro(true);
      });

      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openMapleControlPanel(e.clientX, e.clientY);
      });

      el.addEventListener('mouseenter', () => {
        if (el.hasAttribute('data-dragging') || el.hasAttribute('data-hop')) return;
        if (key === 'sprout') {
          spawnBurstOnChar(el, ['☕', '🌱'], 2);
          return;
        }
        const isCuddle = el.hasAttribute('data-cuddle');
        spawnBurstOnChar(el, isCuddle ? ['♡', '🍁'] : ['🍁', '✧'], 2);
      });
    };

    bindCharacter(mapleEl, 'maple', 48, 46);
    bindCharacter(catEl, 'cat', 44, 36);
    bindCharacter(sproutEl, 'sprout', 24, 24);

    parent.__agMapleApplyDuo = () => applyPositions(false);
    parent.__agMapleResetDuo = resetToDefault;
    if (!parent.__agMapleDuoRo && typeof ResizeObserver === 'function') {
      let duoRoRaf = 0;
      const ro = new ResizeObserver(() => {
        if (duoRoRaf) return;
        duoRoRaf = requestAnimationFrame(() => {
          duoRoRaf = 0;
          if (typeof parent.__agMapleApplyDuo === 'function') {
            parent.__agMapleApplyDuo();
          }
        });
      });
      ro.observe(parent);
      parent.__agMapleDuoRo = ro;
      duoResizeObservers.add(ro);
    }
  };

  // 贴贴期间每 6 秒悄悄冒一颗小桃心（滚动或省电模式下不触发）
  cuddleTickTimer = setInterval(() => {
    if (document.hidden || isScrolling || prefs.ecoMode || !prefs.duo) return;
    if (getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native')) return;
    const maple = document.querySelector('.ag-maple-char-maple[data-cuddle="1"]');
    if (maple && !maple.hasAttribute('data-dragging')) {
      spawnBurstOnChar(maple, ['♡', '♪'], 2);
    }
  }, 6000);

  const syncComposerEnhancements = () => {
    const isGenerating = Boolean(document.querySelector('[data-testid="input-cancel-button"]'));
    const disabled = Boolean(getActiveSkin() || (root && root.getAttribute('data-ag-preset') === 'native'));
    const nowTs = Date.now();
    if (isGenerating) {
      if (!genState.active) {
        genState.active = true;
        genState.startedAt = nowTs;
      }
    } else if (genState.active) {
      const elapsed = nowTs - genState.startedAt;
      genState.active = false;
      genState.startedAt = 0;
      if (elapsed >= 1500 && !disabled && prefs.duo) {
        setTimeout(() => {
          document.querySelectorAll('.ag-maple-char').forEach((charEl) => {
            charEl.setAttribute('data-hop', '1');
            setTimeout(() => charEl.removeAttribute('data-hop'), 620);
            spawnBurstOnChar(charEl, ['✓', '★', '🍁', '✨'], 5);
          });
          const firstMaple = document.querySelector('.ag-maple-char-maple');
          if (firstMaple) showCharBubble(firstMaple, '✨ 生成完成！快来看看吧~');
        }, 60);
      }
    }

    const boxes = findComposerBoxes();

    boxes.forEach((box) => {
      const parent = box.parentElement || box;
      [box, parent].forEach((target) => {
        if (isGenerating && !disabled) {
          if (target.getAttribute('data-ag-generating') !== '1') target.setAttribute('data-ag-generating', '1');
        } else if (target.hasAttribute('data-ag-generating')) {
          target.removeAttribute('data-ag-generating');
        }
      });

      if (disabled || !hasCustomMapleCss()) {
        box.querySelectorAll('.ag-maple-beam-glow, .ag-maple-beam-ring').forEach((n) => n.remove());
      } else {
        if (!box.querySelector('.ag-maple-beam-glow')) {
          const glow = document.createElement('span');
          glow.className = 'ag-maple-beam-glow';
          glow.setAttribute('aria-hidden', 'true');
          box.appendChild(glow);
        }
        if (!box.querySelector('.ag-maple-beam-ring')) {
          const ring = document.createElement('span');
          ring.className = 'ag-maple-beam-ring';
          ring.setAttribute('aria-hidden', 'true');
          box.appendChild(ring);
        }
      }

      if (disabled) return;

      setupDuoSystem(parent, box);
    });
  };

  syncComposerEnhancements();
  syncReasoningSliders();
  syncElementBadges();

  let enhTimer = null;
  const runBodySync = () => {
    enhTimer = null;
    if (isScrolling && prefs.autoThrottle) {
      pendingObserverSync = true;
      return;
    }
    const runSteps = pendingStepScan;
    pendingStepScan = false;
    refreshTurnRunning(0);
    syncAmbientHosts();
    syncComposerEnhancements();
    if (runSteps) syncStepProgressBars();
    syncComposerBand();
    syncReasoningSliders();
    syncElementBadges();
  };
  flushDeferredBodySync = runBodySync;
  const petObserver = new MutationObserver((mutations) => {
    if (isOnlyMapleOrInputMutations(mutations)) return;
    if (mutationsHintSteps(mutations)) pendingStepScan = true;
    if (enhTimer) return;
    enhTimer = setTimeout(runBodySync, 280);
  });
  if (document.body) {
    petObserver.observe(document.body, { childList: true, subtree: true });
  }

  const applyPrefChange = (key, value) => {
    if (!(key in DEFAULT_PREFS)) return;
    prefs[key] = Boolean(value);
    savePrefs();
    if (key === 'statusBand') {
      syncComposerBand();
      syncComposerEnhancements();
    } else if (key === 'ambient' || key === 'ecoMode' || key === 'autoThrottle') {
      syncAmbientHosts();
    } else if (key === 'duo') {
      syncComposerEnhancements();
    } else if (key === 'elemBadges') {
      syncElementBadges();
    } else if (key === 'trail' && !prefs.trail) {
      ribbonPoints.length = 0;
      rawCtrlPts.length = 0;
      wakeTrailRaf();
    }
    if (activePanelEl && activePanelEl.isConnected) {
      const row = activePanelEl.querySelector(`[data-pref-key="${key}"]`);
      if (row) {
        row.setAttribute('aria-checked', prefs[key] ? 'true' : 'false');
        const sw = row.querySelector('.ag-maple-switch');
        if (sw) sw.setAttribute('data-on', prefs[key] ? '1' : '0');
      }
    }
    broadcastHubState();
  };

  const onMapleShortcut = (e) => {
    if (e.altKey && e.metaKey && !e.ctrlKey && !e.shiftKey && (e.code === 'KeyM' || String(e.key || '').toLowerCase() === 'm')) {
      e.preventDefault();
      e.stopPropagation();
      if (activePanelEl && activePanelEl.isConnected) {
        closeMapleControlPanel();
      } else {
        const boxes = findComposerBoxes();
        const rect = boxes.length ? boxes[0].getBoundingClientRect() : null;
        const ax = rect ? (rect.left + rect.width - 130) : (window.innerWidth * 0.5);
        const ay = rect ? Math.max(240, rect.top - 12) : (window.innerHeight * 0.5);
        openMapleControlPanel(ax, ay);
      }
    }
  };
  window.addEventListener('keydown', onMapleShortcut, true);

  const onHubBridgeMessage = async (ev) => {
    const d = ev && ev.data;
    if (!d || typeof d !== 'object' || d.source !== 'ag-workspace-hub') return;
    const orig = String(ev.origin || '');
    if (orig && !orig.startsWith('plugin://') && !orig.startsWith('blob:') && !orig.startsWith('http://127.0.0.1') && !orig.startsWith('http://localhost') && orig !== 'null') {
      return;
    }
    if (ev.source) hubStateReplyTargets.add(ev.source);
    const reply = (extra = {}) => {
      const msg = { source: 'ag-maple-host', type: 'maple:state', requestId: d.requestId || null, state: getHubStateSnapshot(), ...extra };
      try {
        if (ev.source && typeof ev.source.postMessage === 'function') {
          ev.source.postMessage(msg, orig && orig !== 'null' ? orig : '*');
        }
      } catch {}
    };
    if (d.type === 'maple:get-state') {
      await syncSnowFromStorage();
      reply();
    } else if (d.type === 'maple:set-pref') {
      applyPrefChange(String(d.key || ''), d.value);
      reply();
    } else if (d.type === 'maple:set-snow') {
      await setSnowEnabled(d.enabled);
      reply();
    } else if (d.type === 'maple:action') {
      const act = String(d.action || '');
      if (act === 'replay-boot') runBootIntro(true);
      else if (act === 'reset-duo') {
        prefs.duo = true;
        savePrefs();
        try { localStorage.removeItem(DUO_STORAGE_KEY); } catch {}
        syncComposerEnhancements();
        findComposerBoxes().forEach((b) => {
          const p = b.parentElement || b;
          if (typeof p.__agMapleResetDuo === 'function') p.__agMapleResetDuo();
        });
      } else if (act === 'open-ptable') {
        openPeriodicTableModal();
      } else if (act === 'open-panel') {
        const boxes = findComposerBoxes();
        const rect = boxes.length ? boxes[0].getBoundingClientRect() : null;
        openMapleControlPanel(rect ? (rect.left + rect.width - 130) : (window.innerWidth * 0.5), rect ? Math.max(240, rect.top - 12) : (window.innerHeight * 0.5));
      }
      reply();
    }
  };
  window.addEventListener('message', onHubBridgeMessage);

  if (boot && typeof boot.onCleanup === 'function') {
    boot.onCleanup(() => {
      closeMapleControlPanel();
      closePeriodicTableModal();
      window.removeEventListener('keydown', onMapleShortcut, true);
      window.removeEventListener('message', onHubBridgeMessage);
      if (typeof snowUnsub === 'function') { try { snowUnsub(); } catch {} snowUnsub = null; }
      hubStateReplyTargets.clear();
      document.removeEventListener('scroll', onAnyScroll, true);
      window.removeEventListener('wheel', onAnyScroll);
      if (scrollYieldTimer) clearTimeout(scrollYieldTimer);
      if (root) {
        root.removeAttribute('data-ag-scrolling');
        root.removeAttribute('data-ag-perf');
      }
      document.removeEventListener('click', onPillClick, true);
      document.removeEventListener('click', onCopyClick, true);
      document.removeEventListener('pointerdown', onPointerClickSpark);
      document.removeEventListener('visibilitychange', onVisibilityWake);
      document.removeEventListener('input', onComposerInput, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', resizeTrailCanvas);
      petObserver.disconnect();
      duoResizeObservers.forEach((ro) => ro.disconnect());
      duoResizeObservers.clear();
      clearInterval(livePollTimer);
      clearInterval(cuddleTickTimer);
      if (charTimer) clearTimeout(charTimer);
      if (enhTimer) clearTimeout(enhTimer);
      if (bootTimer) clearTimeout(bootTimer);
      if (bootRaf) cancelAnimationFrame(bootRaf);
      if (ambientRaf) cancelAnimationFrame(ambientRaf);
      if (trailRaf) cancelAnimationFrame(trailRaf);
      for (const [hostEl, rec] of hostRecords.entries()) {
        if (rec.ro) rec.ro.disconnect();
        if (rec.roRaf) cancelAnimationFrame(rec.roRaf);
        if (rec.canvas && rec.canvas.isConnected) rec.canvas.remove();
        if (rec.beam && rec.beam.isConnected) rec.beam.remove();
        if (hostEl && hostEl.classList) hostEl.classList.remove('ag-maple-ambient-host');
      }
      hostRecords.clear();
      findComposerBoxes().forEach((b) => {
        if (b.parentElement) {
          b.parentElement.classList.remove('ag-maple-duo-host');
          delete b.parentElement.__agMapleApplyDuo;
          delete b.parentElement.__agMapleResetDuo;
          delete b.parentElement.__agMapleDuoRo;
        }
      });
      document.querySelectorAll('[data-ag-elem]').forEach((el) => el.removeAttribute('data-ag-elem'));
      document.querySelectorAll('[data-ag-tier]').forEach((el) => el.removeAttribute('data-ag-tier'));
      document.querySelectorAll('.ag-maple-char-badge, .ag-maple-step-bar, .ag-maple-composer-band, .ag-maple-pet, .ag-maple-char, .ag-maple-dock-guide, .ag-maple-ctrl-pill, .ag-maple-panel, .ag-maple-ptable, .ag-maple-ptable-chip, .ag-maple-beam-ring, .ag-maple-beam-glow, .ag-maple-sidebar-beam, .ag-maple-boot-overlay, canvas.ag-maple-ambient-canvas, canvas.ag-maple-sidebar-canvas, #ag-maple-trail-canvas').forEach((el) => el.remove());
    });
  }
})();
