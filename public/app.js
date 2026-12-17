import { THEMES, ACCENTS, renderWechatHtml, panguSpace } from '/renderer.js';
import { SAMPLE_ARTICLE } from '/sample.js';
import { convertPastedHtmlToMarkdown } from '/html2md.js';

const LEGACY_STORAGE_KEY = 'apple_wechat_studio_draft_v1';
const HISTORY_STORAGE_KEY = 'vane_wechat_studio_history_v1';
const PREFS_STORAGE_KEY = 'vane_wechat_studio_prefs_v1';
const MAX_HISTORY = 15;

const SEND_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"></path><path d="m22 2-7 20-4-9-9-4Z"></path></svg>`;
const SPIN_ICON = `<svg class="spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`;

function genId() {
  return `draft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const state = {
  id: genId(),
  title: '',
  author: '',
  digest: '',
  coverUrl: '',
  sourceUrl: '',
  markdown: '',
  themeId: 'bento',
  accentId: 'apple-blue',
  fontSize: 15.5,
  paperMode: false,
  syncScroll: true,
  appendFooterCredit: false,
  configured: false,
  publicIp: '',
  history: [],
};

const el = {
  xUrlInput: document.getElementById('xUrlInput'),
  fetchXBtn: document.getElementById('fetchXBtn'),
  openCoverBtn: document.getElementById('openCoverBtn'),
  openConfigBtn: document.getElementById('openConfigBtn'),
  openGuideBtn: document.getElementById('openGuideBtn'),
  configDot: document.getElementById('configDot'),
  pushDraftBtn: document.getElementById('pushDraftBtn'),

  editorPane: document.getElementById('editorPane'),
  dropOverlay: document.getElementById('dropOverlay'),
  coverBox: document.getElementById('coverBox'),
  coverPreviewImg: document.getElementById('coverPreviewImg'),
  coverPlaceholder: document.getElementById('coverPlaceholder'),
  coverFileInput: document.getElementById('coverFileInput'),

  titleInput: document.getElementById('titleInput'),
  authorInput: document.getElementById('authorInput'),
  digestInput: document.getElementById('digestInput'),
  mdEditor: document.getElementById('mdEditor'),
  emptyGuide: document.getElementById('emptyGuide'),
  editorStats: document.getElementById('editorStats'),

  openHistoryBtn: document.getElementById('openHistoryBtn'),
  historyCount: document.getElementById('historyCount'),
  historyDrawer: document.getElementById('historyDrawer'),
  historyScrim: document.getElementById('historyScrim'),
  historyList: document.getElementById('historyList'),
  newDraftBtn: document.getElementById('newDraftBtn'),
  closeHistoryBtn: document.getElementById('closeHistoryBtn'),
  syncScrollBtn: document.getElementById('syncScrollBtn'),

  smartPasteBtn: document.getElementById('smartPasteBtn'),
  insertImgBtn: document.getElementById('insertImgBtn'),
  inlineImgInput: document.getElementById('inlineImgInput'),
  panguBtn: document.getElementById('panguBtn'),
  loadSampleBtn: document.getElementById('loadSampleBtn'),
  clearBtn: document.getElementById('clearBtn'),

  themeSwitcher: document.getElementById('themeSwitcher'),
  accentPicker: document.getElementById('accentPicker'),
  fontMinusBtn: document.getElementById('fontMinusBtn'),
  fontPlusBtn: document.getElementById('fontPlusBtn'),
  fontSizeVal: document.getElementById('fontSizeVal'),
  viewModeBtn: document.getElementById('viewModeBtn'),
  previewPane: document.getElementById('previewPane'),
  previewStage: document.querySelector('.preview-stage'),
  phoneFrame: document.getElementById('phoneFrame'),
  copyHtmlBtn: document.getElementById('copyHtmlBtn'),

  previewTitle: document.getElementById('previewTitle'),
  previewAuthor: document.getElementById('previewAuthor'),
  previewBody: document.getElementById('previewBody'),

  configModal: document.getElementById('configModal'),
  cfgTabForm: document.getElementById('cfgTabForm'),
  cfgTabGuide: document.getElementById('cfgTabGuide'),
  cfgPanelForm: document.getElementById('cfgPanelForm'),
  cfgPanelGuide: document.getElementById('cfgPanelGuide'),
  cfgFootForm: document.getElementById('cfgFootForm'),
  cfgFootGuide: document.getElementById('cfgFootGuide'),
  jumpToGuideBtn: document.getElementById('jumpToGuideBtn'),
  backToFormBtn: document.getElementById('backToFormBtn'),
  publicIpValue: document.getElementById('publicIpValue'),
  refreshIpBtn: document.getElementById('refreshIpBtn'),
  copyIpBtn: document.getElementById('copyIpBtn'),
  cfgAppId: document.getElementById('cfgAppId'),
  cfgAppSecret: document.getElementById('cfgAppSecret'),
  cfgDefaultAuthor: document.getElementById('cfgDefaultAuthor'),
  cfgFooterCredit: document.getElementById('cfgFooterCredit'),
  configAlert: document.getElementById('configAlert'),
  testWechatBtn: document.getElementById('testWechatBtn'),
  saveConfigBtn: document.getElementById('saveConfigBtn'),

  coverModal: document.getElementById('coverModal'),
  coverCanvas: document.getElementById('coverCanvas'),
  covEyebrow: document.getElementById('covEyebrow'),
  covTheme: document.getElementById('covTheme'),
  covHeadline: document.getElementById('covHeadline'),
  covSubtitle: document.getElementById('covSubtitle'),
  downloadCoverBtn: document.getElementById('downloadCoverBtn'),
  applyCoverBtn: document.getElementById('applyCoverBtn'),

  pushResultModal: document.getElementById('pushResultModal'),
  pushResultTitle: document.getElementById('pushResultTitle'),
  pushResultBody: document.getElementById('pushResultBody'),
  pushResultFoot: document.getElementById('pushResultFoot'),

  fetchProgressPill: document.getElementById('fetchProgressPill'),
  fetchProgressText: document.getElementById('fetchProgressText'),
  toast: document.getElementById('toast'),
};

// ---------------- Toast & Modals ----------------

let toastTimer = null;
function showToast(msg, options = {}) {
  const duration = typeof options === 'number' ? options : (options.duration || 2600);
  const actionLabel = typeof options === 'object' ? options.actionLabel : '';
  const onAction = typeof options === 'object' ? options.onAction : null;

  el.toast.innerHTML = '';
  const span = document.createElement('span');
  span.textContent = msg;
  el.toast.appendChild(span);

  if (actionLabel && onAction) {
    const btn = document.createElement('button');
    btn.className = 'toast-action';
    btn.textContent = actionLabel;
    btn.onclick = () => {
      el.toast.classList.remove('show');
      onAction();
    };
    el.toast.appendChild(btn);
  }

  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove('show'), duration);
}

function showFetchProgress(text) {
  el.fetchProgressText.textContent = text;
  el.fetchProgressPill.classList.add('show');
}
function hideFetchProgress() {
  el.fetchProgressPill.classList.remove('show');
}

function openModal(modalEl) {
  modalEl.classList.add('open');
}
function closeModal(modalEl) {
  modalEl.classList.remove('open');
}

document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.close);
    if (target) closeModal(target);
  });
});

document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) closeModal(backdrop);
  });
});

// ---------------- Local History Drawer ----------------

function formatRelativeTime(ts) {
  const diff = Math.max(0, Date.now() - (ts || Date.now()));
  const sec = Math.floor(diff / 1000);
  if (sec < 45) return '刚刚';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} 分钟前`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} 小时前`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function snapshotCurrentDraft() {
  return {
    id: state.id,
    title: state.title,
    author: state.author,
    digest: state.digest,
    coverUrl: state.coverUrl,
    sourceUrl: state.sourceUrl,
    markdown: state.markdown,
    themeId: state.themeId,
    accentId: state.accentId,
    fontSize: state.fontSize,
    updatedAt: Date.now(),
  };
}

function persistHistoryAndPrefs() {
  try {
    // Upsert active draft into history if it has any content or already exists
    const hasContent = Boolean(state.title.trim() || state.markdown.trim());
    const idx = state.history.findIndex(d => d.id === state.id);
    if (hasContent || idx !== -1) {
      const snap = snapshotCurrentDraft();
      if (idx !== -1) {
        state.history[idx] = snap;
      } else {
        state.history.unshift(snap);
      }
      state.history.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      if (state.history.length > MAX_HISTORY) {
        state.history = state.history.slice(0, MAX_HISTORY);
      }
    }
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(state.history));
    localStorage.setItem(
      PREFS_STORAGE_KEY,
      JSON.stringify({
        activeId: state.id,
        themeId: state.themeId,
        accentId: state.accentId,
        fontSize: state.fontSize,
        paperMode: state.paperMode,
        syncScroll: state.syncScroll,
      })
    );
    el.historyCount.textContent = String(Math.max(1, state.history.length));
  } catch {
    // ignore storage quota errors
  }
}

function openHistoryDrawer() {
  renderHistoryList();
  el.historyDrawer.classList.add('open');
  el.historyScrim.classList.add('open');
  el.historyDrawer.setAttribute('aria-hidden', 'false');
}

function closeHistoryDrawer() {
  el.historyDrawer.classList.remove('open');
  el.historyScrim.classList.remove('open');
  el.historyDrawer.setAttribute('aria-hidden', 'true');
}

function renderHistoryList() {
  el.historyList.innerHTML = '';
  if (!state.history.length) {
    el.historyList.innerHTML = `<div style="padding:24px 12px;text-align:center;font-size:12.5px;color:#86868b;">暂无历史草稿</div>`;
    return;
  }

  state.history.forEach(item => {
    const isActive = item.id === state.id;
    const words = (item.markdown || '').replace(/!\[[^\]]*\]\([^)]+\)/g, '').replace(/\s+/g, '').length;
    const row = document.createElement('div');
    row.className = `history-item ${isActive ? 'active' : ''}`;
    row.innerHTML = `
      <div class="history-thumb">
        ${item.coverUrl ? `<img src="${item.coverUrl}" alt="" />` : '文'}
      </div>
      <div class="history-meta">
        <div class="history-item-title">${(item.title || '未命名草稿').replace(/</g, '&lt;')}</div>
        <div class="history-item-sub">${words.toLocaleString()} 字 · ${formatRelativeTime(item.updatedAt)}</div>
      </div>
      <button class="history-del" type="button" title="删除该草稿" aria-label="删除">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;
    row.addEventListener('click', e => {
      if (e.target.closest('.history-del')) return;
      loadDraftData(item, { preserveId: true });
      closeHistoryDrawer();
      showToast(`已切换：${item.title || '未命名草稿'}`, 1600);
    });
    row.querySelector('.history-del').addEventListener('click', e => {
      e.stopPropagation();
      state.history = state.history.filter(x => x.id !== item.id);
      if (item.id === state.id) {
        if (state.history.length) {
          loadDraftData(state.history[0], { preserveId: true });
        } else {
          createFreshBlankDraft();
        }
      } else {
        persistHistoryAndPrefs();
      }
      renderHistoryList();
    });
    el.historyList.appendChild(row);
  });
}

function createFreshBlankDraft() {
  loadDraftData(
    {
      id: genId(),
      title: '',
      author: state.author,
      digest: '',
      coverUrl: '',
      sourceUrl: '',
      markdown: '',
    },
    { preserveId: true }
  );
}

el.openHistoryBtn.addEventListener('click', openHistoryDrawer);
el.closeHistoryBtn.addEventListener('click', closeHistoryDrawer);
el.historyScrim.addEventListener('click', closeHistoryDrawer);
el.newDraftBtn.addEventListener('click', () => {
  persistHistoryAndPrefs();
  createFreshBlankDraft();
  closeHistoryDrawer();
  el.titleInput.focus();
  showToast('已新建空白草稿（旧稿已保留在历史中）', 2200);
});

// Keyboard shortcuts
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-backdrop.open').forEach(closeModal);
    closeHistoryDrawer();
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    persistHistoryAndPrefs();
    showToast('草稿已保存至本机历史', 1600);
  }
});

// ---------------- Bidirectional Smooth Sync-Scroll ----------------

let scrollDriver = null;
let scrollUnlockTimer = null;

function syncScroll(fromEl, toEl, driverName) {
  if (!state.syncScroll) return;
  if (scrollDriver && scrollDriver !== driverName) return;
  scrollDriver = driverName;

  const maxFrom = Math.max(1, fromEl.scrollHeight - fromEl.clientHeight);
  const maxTo = Math.max(0, toEl.scrollHeight - toEl.clientHeight);
  const ratio = fromEl.scrollTop / maxFrom;
  toEl.scrollTop = ratio * maxTo;

  clearTimeout(scrollUnlockTimer);
  scrollUnlockTimer = setTimeout(() => {
    scrollDriver = null;
  }, 90);
}

el.mdEditor.addEventListener('scroll', () => syncScroll(el.mdEditor, el.previewStage, 'editor'), { passive: true });
el.previewStage.addEventListener('scroll', () => syncScroll(el.previewStage, el.mdEditor, 'preview'), { passive: true });

el.syncScrollBtn.addEventListener('click', () => {
  state.syncScroll = !state.syncScroll;
  el.syncScrollBtn.classList.toggle('active', state.syncScroll);
  persistHistoryAndPrefs();
  showToast(state.syncScroll ? '已开启左右同步滚动' : '已暂停同步滚动', 1500);
});

// ---------------- Rendering ----------------

function loadDraftData(article, opts = {}) {
  state.id = opts.preserveId && article.id ? article.id : genId();
  state.title = article.title || '';
  state.author = article.author !== undefined ? article.author : state.author;
  state.digest = article.digest || '';
  state.coverUrl = article.coverUrl || '';
  state.sourceUrl = article.sourceUrl || '';
  state.markdown = article.markdown || '';
  if (article.themeId && THEMES[article.themeId]) state.themeId = article.themeId;
  if (article.accentId) state.accentId = article.accentId;
  if (article.fontSize) state.fontSize = article.fontSize;

  el.titleInput.value = state.title;
  el.authorInput.value = state.author;
  el.digestInput.value = state.digest;
  el.mdEditor.value = state.markdown;
  updateCoverPreview();
  renderThemeControls();
  renderAll();
}

function updateCoverPreview() {
  if (state.coverUrl) {
    el.coverPreviewImg.src = state.coverUrl;
    el.coverPreviewImg.style.display = 'block';
    el.coverPlaceholder.style.display = 'none';
  } else {
    el.coverPreviewImg.style.display = 'none';
    el.coverPlaceholder.style.display = 'block';
  }
}

function getCompiledHtml() {
  return renderWechatHtml(state.markdown, {
    themeId: state.themeId,
    accentId: state.accentId,
    fontSize: state.fontSize,
    appendFooterCredit: state.appendFooterCredit,
  });
}

function decoratePreviewGifs() {
  // Pure preview-only GIF badge so users immediately spot converted motion GIFs
  // without ever altering the WeChat-safe HTML returned by getCompiledHtml()
  el.previewBody.querySelectorAll('img').forEach(img => {
    const src = (img.getAttribute('src') || '').toLowerCase();
    if (!src.endsWith('.gif') && !src.includes('.gif?')) return;
    if (img.parentElement?.classList.contains('gif-preview-wrap')) return;
    const wrap = document.createElement('span');
    wrap.className = 'gif-preview-wrap';
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    const badge = document.createElement('span');
    badge.className = 'gif-preview-badge';
    badge.textContent = 'GIF';
    wrap.appendChild(badge);
  });
}

function renderAll() {
  if (!THEMES[state.themeId]) {
    state.themeId = state.themeId === 'newsroom' ? 'editorial' : 'bento';
  }
  const html = getCompiledHtml();
  el.previewTitle.textContent = state.title.trim() || '未命名文章';
  el.previewAuthor.textContent = state.author.trim() || '作者';
  el.previewBody.innerHTML = html;
  decoratePreviewGifs();

  const plainLen = state.markdown.replace(/!\[[^\]]*\]\([^)]+\)/g, '').replace(/\s+/g, '').length;
  const imgCount = (state.markdown.match(/!\[[^\]]*\]\([^)]+\)/g) || []).length;
  const mins = Math.max(1, Math.round(plainLen / 400));
  el.editorStats.textContent = `${plainLen.toLocaleString()} 字 · ${imgCount} 图 · 约 ${mins} 分钟`;
  el.emptyGuide.classList.toggle('hidden', state.markdown.length > 0);
  el.fontSizeVal.textContent = String(state.fontSize);
  el.phoneFrame.classList.toggle('paper-mode', state.paperMode);
  el.phoneFrame.classList.toggle('theme-dark', state.themeId === 'dark');
  el.phoneFrame.classList.toggle('theme-editorial', state.themeId === 'editorial');
  el.previewPane.classList.toggle('stage-dark', state.themeId === 'dark');
  el.previewPane.classList.toggle('stage-editorial', state.themeId === 'editorial');
  el.syncScrollBtn.classList.toggle('active', state.syncScroll);

  persistHistoryAndPrefs();
}

function renderThemeControls() {
  el.themeSwitcher.innerHTML = Object.values(THEMES)
    .map(
      t =>
        `<button class="seg-btn ${t.id === state.themeId ? 'active' : ''}" data-theme="${t.id}" title="${t.desc}">${t.shortName || t.name}</button>`
    )
    .join('');
  el.themeSwitcher.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      state.themeId = btn.dataset.theme;
      renderThemeControls();
      renderAll();
    });
  });

  el.accentPicker.innerHTML = ACCENTS.map(
    a =>
      `<button class="accent-dot ${a.id === state.accentId ? 'active' : ''}" data-accent="${a.id}" style="background:${a.color}" title="${a.name}"></button>`
  ).join('');
  el.accentPicker.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      state.accentId = btn.dataset.accent;
      renderThemeControls();
      renderAll();
    });
  });
}

el.fontMinusBtn.addEventListener('click', () => {
  state.fontSize = Math.max(14, Math.round((state.fontSize - 0.5) * 10) / 10);
  renderAll();
});

el.fontPlusBtn.addEventListener('click', () => {
  state.fontSize = Math.min(18, Math.round((state.fontSize + 0.5) * 10) / 10);
  renderAll();
});

el.viewModeBtn.addEventListener('click', () => {
  state.paperMode = !state.paperMode;
  renderAll();
  showToast(state.paperMode ? '已切换至纯净画布视图' : '已切换至 iPhone 预览视图', 1500);
});

// ---------------- Editor Toolbar, Smart Paste & Image Upload ----------------

function insertTextAtCursor(text) {
  const ta = el.mdEditor;
  const start = ta.selectionStart;
  const end = ta.selectionEnd;
  ta.focus();
  // Prefer execCommand('insertText') so browser Cmd+Z native undo works cleanly
  const ok = document.execCommand && document.execCommand('insertText', false, text);
  if (!ok) {
    ta.value = ta.value.slice(0, start) + text + ta.value.slice(end);
    const nextPos = start + text.length;
    ta.setSelectionRange(nextPos, nextPos);
  }
  state.markdown = ta.value;
  renderAll();
}

function insertSnippet(kind) {
  const ta = el.mdEditor;
  const sel = ta.value.slice(ta.selectionStart, ta.selectionEnd).trim();

  const snippets = {
    section: `\n## 01 ${sel || '在这里输入章节标题'}\n`,
    muted: `\n~ ${sel || '铺垫文字用柔和灰，**核心结论用加粗黑字点睛**。'}\n`,
    bento: `\n:::bento 卡片标题（可选）\n${sel || '**第一条重点**　一句话解释说明\n---\n**第二条重点**　一句话解释说明'}\n:::\n`,
    compare: `\n:::compare\n- 差的做法：描述平庸或默认做法\n+ **好的做法：**描述更有质感、更克制的做法\n:::\n`,
    keynote: `\n:::keynote KEYNOTE\n${sel || '一句话核心宣言，\n独立成块拉高节奏。'}\n:::\n`,
    steps: `\n:::steps\n1. 第一步标题\n一句话说明这一步怎么做。\n\n2. 第二步标题\n一句话说明这一步怎么做。\n:::\n`,
    spec: `\n\`\`\`markdown 设计规范\n${sel || '# 在这里贴入代码或 Prompt 规范'}\n\`\`\`\n`,
    quote: `\n:::quote 引用自 @原作者\n${sel || '这里放引用的推文或金句内容。'}\n:::\n`,
  };

  insertTextAtCursor(snippets[kind] || '');
}

document.querySelectorAll('[data-insert]').forEach(btn => {
  btn.addEventListener('click', () => insertSnippet(btn.dataset.insert));
});

async function uploadImageFile(file, prefix = 'local') {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const resp = await fetch('/api/upload-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataUrl, prefix }),
  });
  const data = await resp.json();
  if (!data.ok) throw new Error(data.message || '图片保存失败');
  return data.url;
}

el.coverBox.addEventListener('click', () => el.coverFileInput.click());
el.coverFileInput.addEventListener('change', async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const url = await uploadImageFile(file, 'cover');
    state.coverUrl = url;
    updateCoverPreview();
    persistHistoryAndPrefs();
    showToast('封面图已更新');
  } catch (err) {
    showToast(err.message);
  } finally {
    e.target.value = '';
  }
});

el.smartPasteBtn.addEventListener('click', async () => {
  try {
    if (navigator.clipboard?.read) {
      const clipItems = await navigator.clipboard.read();
      for (const item of clipItems) {
        const imgType = item.types.find(t => t.startsWith('image/'));
        if (imgType) {
          const blob = await item.getType(imgType);
          const file = new File([blob], 'paste.png', { type: imgType });
          showToast('正在保存剪贴板截图...');
          const url = await uploadImageFile(file, 'paste');
          insertTextAtCursor(`\n![](${url})\n`);
          showToast('剪贴板截图已插入');
          return;
        }
        const html = item.types.includes('text/html') ? await (await item.getType('text/html')).text() : '';
        const plain = item.types.includes('text/plain') ? await (await item.getType('text/plain')).text() : '';
        const converted = convertPastedHtmlToMarkdown(html, plain);
        if (converted) {
          insertTextAtCursor(converted);
          showToast('已将飞书 / Notion / 网页内容智能转为 Markdown', 2400);
          return;
        }
        if (plain) {
          insertTextAtCursor(plain);
          showToast('已粘贴剪贴板内容', 1800);
          return;
        }
      }
      showToast('剪贴板里暂时没有可粘贴的内容');
      return;
    }
    if (navigator.clipboard?.readText) {
      const text = await navigator.clipboard.readText();
      if (text) {
        insertTextAtCursor(text);
        showToast('已粘贴文本内容', 1800);
        return;
      }
    }
    el.mdEditor.focus();
    showToast('请直接在编辑区按 Cmd+V 粘贴（自动转换富文本）', 2400);
  } catch {
    el.mdEditor.focus();
    showToast('请直接在编辑区按 Cmd+V 粘贴（支持飞书 / Notion / 网页）', 2600);
  }
});

el.insertImgBtn.addEventListener('click', () => el.inlineImgInput.click());
el.inlineImgInput.addEventListener('change', async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const url = await uploadImageFile(file, 'img');
    insertTextAtCursor(`\n![](${url})\n`);
    showToast('图片已插入，推至草稿箱时将自动上传微信素材库');
  } catch (err) {
    showToast(err.message);
  } finally {
    e.target.value = '';
  }
});

// Smart Paste: 1) Screenshot image -> upload  2) Feishu/Notion/Web rich HTML -> clean Markdown
el.mdEditor.addEventListener('paste', async e => {
  const items = Array.from(e.clipboardData?.items || []);
  const imgItem = items.find(it => it.type.startsWith('image/'));
  if (imgItem) {
    e.preventDefault();
    const file = imgItem.getAsFile();
    if (!file) return;
    try {
      showToast('正在保存粘贴的截图...');
      const url = await uploadImageFile(file, 'paste');
      insertTextAtCursor(`\n![](${url})\n`);
      showToast('截图已插入');
    } catch (err) {
      showToast(err.message);
    }
    return;
  }

  const html = e.clipboardData?.getData('text/html') || '';
  const plain = e.clipboardData?.getData('text/plain') || '';
  const converted = convertPastedHtmlToMarkdown(html, plain);
  if (converted) {
    e.preventDefault();
    insertTextAtCursor(converted);
    showToast('已将富文本智能转换为苹果风 Markdown', 2200);
  }
});

// Drag & Drop image files into editor
let dragDepth = 0;
el.editorPane.addEventListener('dragenter', e => {
  if (!Array.from(e.dataTransfer?.types || []).includes('Files')) return;
  e.preventDefault();
  dragDepth += 1;
  el.dropOverlay.classList.add('active');
});
el.editorPane.addEventListener('dragover', e => {
  if (!Array.from(e.dataTransfer?.types || []).includes('Files')) return;
  e.preventDefault();
});
el.editorPane.addEventListener('dragleave', () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) el.dropOverlay.classList.remove('active');
});
el.editorPane.addEventListener('drop', async e => {
  e.preventDefault();
  dragDepth = 0;
  el.dropOverlay.classList.remove('active');
  const files = Array.from(e.dataTransfer?.files || []).filter(f => f.type.startsWith('image/'));
  if (!files.length) return;
  showToast(`正在插入 ${files.length} 张图片...`);
  for (const file of files) {
    try {
      const url = await uploadImageFile(file, 'drop');
      insertTextAtCursor(`\n![](${url})\n`);
    } catch (err) {
      showToast(err.message);
    }
  }
  showToast(`已插入 ${files.length} 张图片`);
});

el.panguBtn.addEventListener('click', () => {
  state.markdown = panguSpace(el.mdEditor.value);
  el.mdEditor.value = state.markdown;
  renderAll();
  showToast('已自动规范中英文与数字间距');
});

el.loadSampleBtn.addEventListener('click', () => {
  persistHistoryAndPrefs();
  loadDraftData({ ...SAMPLE_ARTICLE, id: genId() }, { preserveId: true });
  showToast('已载入《定稿》苹果风示例');
});

el.clearBtn.addEventListener('click', () => {
  const prevSnapshot = snapshotCurrentDraft();
  const hadContent = Boolean(prevSnapshot.title.trim() || prevSnapshot.markdown.trim());
  if (hadContent) persistHistoryAndPrefs();
  createFreshBlankDraft();
  if (hadContent) {
    showToast('已新建空白画布（原稿已自动存入历史）', {
      duration: 4500,
      actionLabel: '撤销',
      onAction: () => {
        loadDraftData(prevSnapshot, { preserveId: true });
        showToast('已还原上一份草稿', 1600);
      },
    });
  } else {
    showToast('画布已清空', 1400);
  }
});

el.titleInput.addEventListener('input', () => {
  state.title = el.titleInput.value;
  renderAll();
});
el.authorInput.addEventListener('input', () => {
  state.author = el.authorInput.value;
  renderAll();
});
el.digestInput.addEventListener('input', () => {
  state.digest = el.digestInput.value;
  persistHistoryAndPrefs();
});
el.mdEditor.addEventListener('input', () => {
  state.markdown = el.mdEditor.value;
  renderAll();
});

// ---------------- Fetch X Post / Article (Streaming Progress) ----------------

async function fetchXLink() {
  const url = el.xUrlInput.value.trim();
  if (!url) {
    showToast('请先粘贴 X 推文或长文链接');
    el.xUrlInput.focus();
    return;
  }

  el.fetchXBtn.disabled = true;
  el.fetchXBtn.innerHTML = `${SPIN_ICON}抓取中`;
  showFetchProgress('正在连接并解析 X 内容…');

  try {
    const resp = await fetch('/api/fetch-x', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/x-ndjson',
      },
      body: JSON.stringify({ url }),
    });

    let data = null;
    const ct = resp.headers.get('content-type') || '';

    if (ct.includes('application/x-ndjson') && resp.body) {
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (!line.trim()) continue;
          const evt = JSON.parse(line);
          if (evt.type === 'progress' && evt.step) {
            showFetchProgress(evt.step);
          } else if (evt.type === 'done') {
            data = evt.data;
          } else if (evt.type === 'error') {
            throw new Error(evt.message || '抓取失败');
          }
        }
      }
    } else {
      data = await resp.json();
    }

    if (!data?.ok) throw new Error(data?.message || '抓取失败');

    // Preserve previous draft cleanly in history before creating a new entry for the imported X post
    if (state.title.trim() || state.markdown.trim()) {
      persistHistoryAndPrefs();
    }

    loadDraftData(
      {
        id: genId(),
        title: data.title,
        author: data.author || state.author,
        digest: data.digest,
        coverUrl: data.coverUrl,
        sourceUrl: data.sourceUrl,
        markdown: data.markdown,
      },
      { preserveId: true }
    );

    const extra = data.meta?.videoCount
      ? data.meta.gifConvertedCount
        ? `（已将 ${data.meta.gifConvertedCount} 段动效视频转为 GIF）`
        : `（含 ${data.meta.videoCount} 段视频，已抓封面帧）`
      : '';
    showToast(`导入成功${extra}`, 3600);
  } catch (err) {
    showToast(`抓取失败：${err.message}`, 4200);
  } finally {
    hideFetchProgress();
    el.fetchXBtn.disabled = false;
    el.fetchXBtn.textContent = '导入';
  }
}

el.fetchXBtn.addEventListener('click', fetchXLink);
el.xUrlInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') fetchXLink();
});

// ---------------- Copy HTML Fallback ----------------

el.copyHtmlBtn.addEventListener('click', async () => {
  const html = getCompiledHtml();
  const plain = el.previewBody.innerText.trim();
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([plain], { type: 'text/plain' }),
      }),
    ]);
    showToast('已复制排版（含本地图请点右上角「推至草稿箱」自动传图）', 3400);
  } catch {
    showToast('复制失败，请直接使用「推至草稿箱」');
  }
});

// ---------------- WeChat Config & Public IP ----------------

async function loadServerConfig() {
  try {
    const resp = await fetch('/api/config');
    const cfg = await resp.json();
    el.cfgAppId.value = cfg.appId || '';
    el.cfgAppSecret.value = cfg.maskedSecret || '';
    el.cfgDefaultAuthor.value = cfg.defaultAuthor || state.author || '';
    el.cfgFooterCredit.checked = Boolean(cfg.appendFooterCredit);
    state.appendFooterCredit = Boolean(cfg.appendFooterCredit);
    state.configured = Boolean(cfg.appId && cfg.hasSecret);
    el.configDot.classList.toggle('ready', state.configured);
    if (!state.author && cfg.defaultAuthor) {
      state.author = cfg.defaultAuthor;
      el.authorInput.value = state.author;
    }
  } catch {
    // ignore
  }
}

async function fetchPublicIp() {
  el.publicIpValue.textContent = '检测中...';
  try {
    const resp = await fetch('/api/public-ip');
    const data = await resp.json();
    state.publicIp = data.ip || '';
    el.publicIpValue.textContent = state.publicIp || '未能获取（请检查网络）';
  } catch {
    el.publicIpValue.textContent = '获取失败';
  }
}

function showConfigAlert(ok, text, blockedIp = '') {
  el.configAlert.style.display = 'block';
  el.configAlert.className = `alert ${ok ? 'alert-ok' : 'alert-err'}`;
  el.configAlert.innerHTML = '';
  const p = document.createElement('div');
  p.textContent = text;
  el.configAlert.appendChild(p);
  if (blockedIp) {
    const btn = document.createElement('button');
    btn.className = 'btn btn-dark btn-sm';
    btn.style.marginTop = '8px';
    btn.textContent = `复制微信识别到的 IP：${blockedIp}`;
    btn.onclick = () => {
      navigator.clipboard.writeText(blockedIp);
      showToast(`已复制 ${blockedIp}`);
    };
    el.configAlert.appendChild(btn);
  }
}

function setConfigTab(tab) {
  const isGuide = tab === 'guide';
  el.cfgTabForm.classList.toggle('active', !isGuide);
  el.cfgTabGuide.classList.toggle('active', isGuide);
  el.cfgPanelForm.style.display = isGuide ? 'none' : 'flex';
  el.cfgPanelGuide.style.display = isGuide ? 'flex' : 'none';
  el.cfgFootForm.style.display = isGuide ? 'none' : 'flex';
  el.cfgFootGuide.style.display = isGuide ? 'flex' : 'none';
}

el.cfgTabForm.addEventListener('click', () => setConfigTab('form'));
el.cfgTabGuide.addEventListener('click', () => setConfigTab('guide'));
el.jumpToGuideBtn.addEventListener('click', () => setConfigTab('guide'));
el.backToFormBtn.addEventListener('click', () => setConfigTab('form'));

el.openConfigBtn.addEventListener('click', () => {
  el.configAlert.style.display = 'none';
  setConfigTab('form');
  openModal(el.configModal);
  fetchPublicIp();
});

el.openGuideBtn.addEventListener('click', () => {
  el.configAlert.style.display = 'none';
  setConfigTab('guide');
  openModal(el.configModal);
});
el.refreshIpBtn.addEventListener('click', fetchPublicIp);
el.copyIpBtn.addEventListener('click', () => {
  if (!state.publicIp) return showToast('尚未获取到 IP');
  navigator.clipboard.writeText(state.publicIp);
  showToast(`已复制本机 IP：${state.publicIp}`);
});

el.saveConfigBtn.addEventListener('click', async () => {
  const payload = {
    appId: el.cfgAppId.value.trim(),
    appSecret: el.cfgAppSecret.value.trim(),
    defaultAuthor: el.cfgDefaultAuthor.value.trim(),
    appendFooterCredit: Boolean(el.cfgFooterCredit.checked),
  };
  el.saveConfigBtn.disabled = true;
  try {
    const resp = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.message || '保存失败');
    await loadServerConfig();
    renderAll();
    showConfigAlert(true, '配置已保存至本机 .config.json，现在可以测试连接或直接推至草稿箱。');
  } catch (err) {
    showConfigAlert(false, err.message);
  } finally {
    el.saveConfigBtn.disabled = false;
  }
});

el.testWechatBtn.addEventListener('click', async () => {
  el.testWechatBtn.disabled = true;
  el.testWechatBtn.innerHTML = `${SPIN_ICON}测试中`;
  try {
    const resp = await fetch('/api/wechat/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        appId: el.cfgAppId.value.trim(),
        appSecret: el.cfgAppSecret.value.trim(),
      }),
    });
    const data = await resp.json();
    if (!data.ok) {
      showConfigAlert(false, data.message, data.blockedIp);
    } else {
      showConfigAlert(true, data.message);
    }
  } catch (err) {
    showConfigAlert(false, err.message);
  } finally {
    el.testWechatBtn.disabled = false;
    el.testWechatBtn.textContent = '测试连接';
  }
});

// ---------------- Push to WeChat Draft Box ----------------

el.pushDraftBtn.addEventListener('click', async () => {
  if (!state.configured) {
    openModal(el.configModal);
    fetchPublicIp();
    showConfigAlert(false, '首次推送请先填写公众号 AppID、AppSecret 并保存配置。');
    return;
  }
  if (!state.title.trim()) {
    showToast('请先填写文章标题');
    el.titleInput.focus();
    return;
  }
  if (!state.markdown.trim()) {
    showToast('文章内容不能为空');
    return;
  }

  el.pushDraftBtn.disabled = true;
  el.pushDraftBtn.innerHTML = `${SPIN_ICON}推送中...`;
  try {
    const resp = await fetch('/api/wechat/push-draft', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: state.title.trim(),
        author: state.author.trim(),
        digest: state.digest.trim(),
        coverUrl: state.coverUrl,
        contentSourceUrl: state.sourceUrl,
        contentHtml: getCompiledHtml(),
        needOpenComment: true,
      }),
    });
    const data = await resp.json();
    if (!data.ok) {
      el.pushResultTitle.textContent = '推送未完成';
      el.pushResultBody.innerHTML = '';
      const alert = document.createElement('div');
      alert.className = 'alert alert-err';
      alert.textContent = data.message || '推送失败';
      el.pushResultBody.appendChild(alert);

      if (data.blockedIp) {
        const ipBtn = document.createElement('button');
        ipBtn.className = 'btn btn-dark';
        ipBtn.style.alignSelf = 'flex-start';
        ipBtn.textContent = `一键复制白名单 IP：${data.blockedIp}`;
        ipBtn.onclick = () => {
          navigator.clipboard.writeText(data.blockedIp);
          showToast(`已复制 ${data.blockedIp}`);
        };
        el.pushResultBody.appendChild(ipBtn);
      }
      el.pushResultFoot.innerHTML = `<button class="btn" id="openCfgFromErr">打开公众号配置</button><button class="btn btn-primary" data-close="pushResultModal">关闭</button>`;
      document.getElementById('openCfgFromErr').onclick = () => {
        closeModal(el.pushResultModal);
        openModal(el.configModal);
        fetchPublicIp();
      };
      el.pushResultFoot.querySelector('[data-close]').onclick = () => closeModal(el.pushResultModal);
      openModal(el.pushResultModal);
      return;
    }

    el.pushResultTitle.textContent = '已推送至微信草稿箱';
    el.pushResultBody.innerHTML = `
      <div class="alert alert-ok">
        <strong>排版与配图已全部就绪！</strong><br/>
        • 已自动上传封面与 <strong>${data.uploadedImages}</strong> 张正文图片至微信素材库<br/>
        • 草稿 ID：<code style="font-family:var(--font-mono);font-size:12px;">${data.media_id}</code>
      </div>
      ${
        data.warnings?.length
          ? `<div class="alert alert-err">部分提示：<br/>${data.warnings.join('<br/>')}</div>`
          : ''
      }
      <div style="font-size:13px;color:#6e6e73;line-height:1.68;">
        打开微信公众平台 →「内容管理 → 草稿箱」即可直接预览并发布。
      </div>
    `;
    el.pushResultFoot.innerHTML = `
      <a href="https://mp.weixin.qq.com/" target="_blank" rel="noreferrer" class="btn btn-dark" style="text-decoration:none;">打开微信公众平台 ↗</a>
      <button class="btn btn-primary" id="closePushOk">完成</button>
    `;
    document.getElementById('closePushOk').onclick = () => closeModal(el.pushResultModal);
    openModal(el.pushResultModal);
  } catch (err) {
    showToast(`推送出错：${err.message}`, 4000);
  } finally {
    el.pushDraftBtn.disabled = false;
    el.pushDraftBtn.innerHTML = `${SEND_ICON}推至草稿箱`;
  }
});

// ---------------- Apple 2.35:1 Cover Generator ----------------

function drawAppleCover() {
  const canvas = el.coverCanvas;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const mode = el.covTheme.value;
  const eyebrow = el.covEyebrow.value.trim();
  const headline = el.covHeadline.value.trim() || '写作，只写一次。';
  const subtitle = el.covSubtitle.value.trim();

  const palette = {
    dark: { bg: '#050608', fg: '#f5f5f7', fg2: '#86868b', accent: '#2997ff', tick: 'rgba(255,255,255,0.22)' },
    gray: { bg: '#f5f5f7', fg: '#1d1d1f', fg2: '#6e6e73', accent: '#0066cc', tick: 'rgba(29,29,31,0.22)' },
    light: { bg: '#ffffff', fg: '#1d1d1f', fg2: '#6e6e73', accent: '#0066cc', tick: 'rgba(29,29,31,0.18)' },
  }[mode];

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  if (mode === 'dark') {
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.16, 20, W * 0.5, H * 0.5, W * 0.55);
    grad.addColorStop(0, 'rgba(41, 151, 255, 0.14)');
    grad.addColorStop(1, 'rgba(5, 6, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.strokeStyle = palette.tick;
  ctx.lineWidth = 2;
  const m = 42;
  const len = 18;
  [
    [m, m, 1, 1],
    [W - m, m, -1, 1],
    [m, H - m, 1, -1],
    [W - m, H - m, -1, -1],
  ].forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * len, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * len);
    ctx.stroke();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const centerY = H / 2 + (eyebrow ? 6 : 0) - (subtitle ? 12 : 0);

  if (eyebrow) {
    ctx.font = '600 24px -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif';
    ctx.fillStyle = palette.accent;
    ctx.fillText(eyebrow, W / 2, centerY - 96);
  }

  const headSize = headline.length > 14 ? 72 : headline.length > 10 ? 84 : 96;
  ctx.font = `600 ${headSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", sans-serif`;
  ctx.fillStyle = palette.fg;
  ctx.fillText(headline, W / 2, centerY);

  if (subtitle) {
    ctx.font = '400 32px -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", sans-serif';
    ctx.fillStyle = palette.fg2;
    ctx.fillText(subtitle, W / 2, centerY + 94);
  }
}

el.openCoverBtn.addEventListener('click', () => {
  if (state.title && el.covSubtitle.value === '怎么让 Gemini 4 Neon 做出设计师级别的 UI 动效') {
    el.covSubtitle.value = state.title;
  }
  drawAppleCover();
  openModal(el.coverModal);
});

[el.covEyebrow, el.covTheme, el.covHeadline, el.covSubtitle].forEach(input => {
  input.addEventListener('input', drawAppleCover);
  input.addEventListener('change', drawAppleCover);
});

el.downloadCoverBtn.addEventListener('click', () => {
  drawAppleCover();
  const a = document.createElement('a');
  a.download = `vane-cover-${Date.now()}.png`;
  a.href = el.coverCanvas.toDataURL('image/png');
  a.click();
  showToast('2.35:1 高清苹果风封面已下载');
});

el.applyCoverBtn.addEventListener('click', async () => {
  drawAppleCover();
  el.applyCoverBtn.disabled = true;
  try {
    const dataUrl = el.coverCanvas.toDataURL('image/png');
    const resp = await fetch('/api/upload-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl, prefix: 'apple_cover' }),
    });
    const data = await resp.json();
    if (!data.ok) throw new Error(data.message || '封面保存失败');
    state.coverUrl = data.url;
    updateCoverPreview();
    persistHistoryAndPrefs();
    closeModal(el.coverModal);
    showToast('已设为当前草稿封面');
  } catch (err) {
    showToast(err.message);
  } finally {
    el.applyCoverBtn.disabled = false;
  }
});

// ---------------- Boot ----------------

async function init() {
  renderThemeControls();
  await loadServerConfig();

  // Restore prefs
  let prefs = {};
  try {
    prefs = JSON.parse(localStorage.getItem(PREFS_STORAGE_KEY) || '{}') || {};
  } catch {}
  if (prefs.themeId && THEMES[prefs.themeId]) state.themeId = prefs.themeId;
  if (prefs.accentId) state.accentId = prefs.accentId;
  if (prefs.fontSize) state.fontSize = prefs.fontSize;
  if (prefs.paperMode !== undefined) state.paperMode = Boolean(prefs.paperMode);
  if (prefs.syncScroll !== undefined) state.syncScroll = Boolean(prefs.syncScroll);

  // Restore history (with seamless migration from legacy single-draft key)
  try {
    const savedHistory = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || '[]');
    if (Array.isArray(savedHistory) && savedHistory.length) {
      state.history = savedHistory;
    } else {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || 'null');
      if (legacy && (legacy.title || legacy.markdown)) {
        state.history = [{ ...legacy, id: genId(), updatedAt: Date.now() }];
      }
    }
  } catch {}

  if (state.history.length) {
    const active = state.history.find(d => d.id === prefs.activeId) || state.history[0];
    loadDraftData(active, { preserveId: true });
  } else {
    loadDraftData({ ...SAMPLE_ARTICLE, id: genId() }, { preserveId: true });
  }
}

init();
