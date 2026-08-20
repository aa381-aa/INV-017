function getMetaContent(selectors) {
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    const value = el?.getAttribute('content') || el?.getAttribute('href');
    if (value) return value;
  }
  return '';
}

function absoluteUrl(value) {
  if (!value) return '';
  try {
    return new URL(value, location.href).href;
  } catch {
    return '';
  }
}

function getPageMetadata() {
  const selectedText = window.getSelection?.().toString().trim() || '';
  const imageUrl = absoluteUrl(getMetaContent([
    'meta[property="og:image"]',
    'meta[name="twitter:image"]',
    'link[rel="image_src"]'
  ]));
  const description = getMetaContent([
    'meta[name="description"]',
    'meta[property="og:description"]',
    'meta[name="twitter:description"]'
  ]);

  return {
    title: document.title || location.href,
    url: location.href,
    description,
    selectedText,
    thumbnail: imageUrl,
    favicon: absoluteUrl(
      document.querySelector('link[rel~="icon"]')?.href ||
      document.querySelector('link[rel="shortcut icon"]')?.href ||
      '/favicon.ico'
    )
  };
}

const HOVER_SAVE_I18N = {
  'zh-CN': { add: '添加到集锦', saved: '已添加到集锦', failed: '添加失败' },
  'zh-TW': { add: '新增到集錦', saved: '已新增到集錦', failed: '新增失敗' },
  en: { add: 'Add to collection', saved: 'Added to collection', failed: 'Failed to add' },
  ja: { add: 'コレクションに追加', saved: 'コレクションに追加しました', failed: '追加に失敗しました' }
};

let hoverSaveState = null;

let annotationState = null;

const ANNOTATION_I18N = {
  'zh-CN': {
    pen: '画笔', highlight: '高亮', eraser: '橡皮擦', clip: '剪辑', undo: '撤销', redo: '重做',
    penColor: '画笔色', width: '粗细', text: '文字', textColor: '文字色', clear: '清空',
    save: '保存到集锦', cancel: '取消', upgradeTitle: '升级会员后保存标注',
    upgradeDesc: '画笔和文字标注可以继续使用，但保存到集锦是 Pro/Team 会员功能。',
    proDesc: '保存页面标注、云同步、高级收藏能力', teamDesc: '包含 Pro 能力，并支持团队共享',
    upgradeSettings: '去设置页升级', continueEdit: '继续编辑',
    upgradeAlert: '当前版本暂未接入支付 API。可在扩展侧边栏的设置页把会员权限切换为 Pro 或 Team 进行本地模拟。',
    promptText: '输入标注文字', annotationTitle: '标注：{summary}', annotationSummary: '标注摘要：{summary}', sourceNote: '来源页面：{url}', saveFailed: '保存标注失败',
    chooseCollectionTitle: '选择保存集锦', chooseCollectionDesc: '请选择一个集锦保存当前页面标注。', noCollections: '暂无可用集锦，请先在侧边栏创建集锦。', choose: '选择',
    textPlaceholder: '输入注释，Ctrl+Enter 保存', clipHint: '拖拽选择要保存的区域'
  },
  'zh-TW': {
    pen: '畫筆', highlight: '高亮', eraser: '橡皮擦', clip: '剪輯', undo: '復原', redo: '重做',
    penColor: '畫筆色', width: '粗細', text: '文字', textColor: '文字色', clear: '清空',
    save: '保存到集錦', cancel: '取消', upgradeTitle: '升級會員後保存標註',
    upgradeDesc: '畫筆和文字標註可以繼續使用，但保存到集錦是 Pro/Team 會員功能。',
    proDesc: '保存頁面標註、雲端同步、高級收藏能力', teamDesc: '包含 Pro 能力，並支援團隊共享',
    upgradeSettings: '去設定頁升級', continueEdit: '繼續編輯',
    upgradeAlert: '目前版本尚未接入支付 API。可在擴充功能側邊欄的設定頁將會員權限切換為 Pro 或 Team 進行本機模擬。',
    promptText: '輸入標註文字', annotationTitle: '標註：{summary}', annotationSummary: '標註摘要：{summary}', sourceNote: '來源頁面：{url}', saveFailed: '保存標註失敗',
    chooseCollectionTitle: '選擇保存集錦', chooseCollectionDesc: '請選擇一個集錦保存目前頁面標註。', noCollections: '尚無可用集錦，請先在側邊欄建立集錦。', choose: '選擇',
    textPlaceholder: '輸入注釋，Ctrl+Enter 保存', clipHint: '拖曳選擇要保存的區域'
  },
  en: {
    pen: 'Pen', highlight: 'Highlight', eraser: 'Eraser', clip: 'Clip', undo: 'Undo', redo: 'Redo',
    penColor: 'Pen color', width: 'Width', text: 'Text', textColor: 'Text color', clear: 'Clear',
    save: 'Save to collection', cancel: 'Cancel', upgradeTitle: 'Upgrade to save annotations',
    upgradeDesc: 'You can keep drawing and adding text, but saving annotations to collections is a Pro/Team feature.',
    proDesc: 'Save page annotations, cloud sync, and advanced collection features', teamDesc: 'Includes Pro features and team sharing',
    upgradeSettings: 'Upgrade in settings', continueEdit: 'Continue editing',
    upgradeAlert: 'Payment API is not connected yet. In this version, switch membership to Pro or Team in the side panel settings for local simulation.',
    promptText: 'Enter annotation text', annotationTitle: 'Annotation: {summary}', annotationSummary: 'Annotation summary: {summary}', sourceNote: 'Source page: {url}', saveFailed: 'Failed to save annotation',
    chooseCollectionTitle: 'Choose collection', chooseCollectionDesc: 'Choose a collection to save this page annotation.', noCollections: 'No collections available. Create one in the side panel first.', choose: 'Choose',
    textPlaceholder: 'Type a note, Ctrl+Enter to save', clipHint: 'Drag to choose the area to save'
  },
  ja: {
    pen: 'ペン', highlight: 'ハイライト', eraser: '消しゴム', clip: '切り抜き', undo: '元に戻す', redo: 'やり直し',
    penColor: 'ペン色', width: '太さ', text: '文字', textColor: '文字色', clear: 'クリア',
    save: 'コレクションに保存', cancel: 'キャンセル', upgradeTitle: 'アップグレードして注釈を保存',
    upgradeDesc: 'ペンと文字注釈は引き続き使えますが、コレクションへの保存は Pro/Team 機能です。',
    proDesc: 'ページ注釈の保存、クラウド同期、高度なコレクション機能', teamDesc: 'Pro 機能に加えてチーム共有に対応',
    upgradeSettings: '設定でアップグレード', continueEdit: '編集を続ける',
    upgradeAlert: '現在のバージョンでは支払い API は未接続です。サイドパネルの設定でメンバーシップを Pro または Team に切り替えてローカルでシミュレーションできます。',
    promptText: '注釈テキストを入力', annotationTitle: '注釈：{summary}', annotationSummary: '注釈概要：{summary}', sourceNote: '元ページ：{url}', saveFailed: '注釈の保存に失敗しました',
    chooseCollectionTitle: '保存先を選択', chooseCollectionDesc: 'このページ注釈を保存するコレクションを選択してください。', noCollections: '利用できるコレクションがありません。先にサイドパネルで作成してください。', choose: '選択',
    textPlaceholder: '注釈を入力、Ctrl+Enterで保存', clipHint: '保存する範囲をドラッグして選択'
  }
};

function resolveAnnotationLocale(locale) {
  const lower = String(locale || '').replace('_', '-').toLowerCase();
  if (lower === 'zh-cn' || lower.startsWith('zh-hans')) return 'zh-CN';
  if (lower === 'zh-tw' || lower === 'zh-hk' || lower.startsWith('zh-hant')) return 'zh-TW';
  if (lower === 'ja' || lower.startsWith('ja-')) return 'ja';
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  return 'en';
}

function isExtensionContextValid() {
  try {
    return !!chrome?.runtime?.id;
  } catch {
    return false;
  }
}

function safeRuntimeSendMessage(message, callback) {
  if (!isExtensionContextValid()) {
    callback?.({ ok: false, contextInvalidated: true });
    return;
  }
  try {
    chrome.runtime.sendMessage(message, (response) => {
      if (!isExtensionContextValid() || chrome.runtime.lastError) {
        callback?.({ ok: false, error: chrome.runtime?.lastError?.message || 'Extension context invalidated' });
        return;
      }
      callback?.(response);
    });
  } catch (error) {
    callback?.({ ok: false, error: error.message });
  }
}

async function getAnnotationLocale() {
  if (!isExtensionContextValid()) return resolveAnnotationLocale(navigator.language || 'en');
  let result = {};
  try {
    result = await chrome.storage.local.get(['appSettings']);
  } catch {
    return resolveAnnotationLocale(navigator.language || 'en');
  }
  const saved = result.appSettings?.language;
  const candidates = [
    saved && saved !== 'auto' ? saved : '',
    ...(navigator.languages || []),
    navigator.language,
    'en'
  ].filter(Boolean);
  return resolveAnnotationLocale(candidates[0]);
}

function at(key, params = {}) {
  const locale = annotationState?.locale || 'en';
  let text = ANNOTATION_I18N[locale]?.[key] || ANNOTATION_I18N.en[key] || key;
  Object.entries(params).forEach(([name, value]) => {
    text = text.replaceAll(`{${name}}`, value);
  });
  return text;
}

initHoverSaveControls().catch(() => {});

async function startPageAnnotation() {
  if (annotationState) return;
  const locale = await getAnnotationLocale();
  const dict = ANNOTATION_I18N[locale] || ANNOTATION_I18N.en;

  const dpr = window.devicePixelRatio || 1;
  const overlay = document.createElement('div');
  overlay.id = 'cloud-collections-annotation-overlay';
  overlay.innerHTML = `
    <div class="cc-annotation-toolbar">
      <button data-tool="pen" class="active">${dict.pen}</button>
      <button data-tool="highlight">${dict.highlight}</button>
      <button data-tool="eraser">${dict.eraser}</button>
      <label>${dict.penColor} <input type="color" data-control="pen-color" value="#ff3b30"></label>
      <label>${dict.width} <input type="range" data-control="line-width" min="2" max="18" value="4"></label>
      <button data-tool="text">${dict.text}</button>
      <button data-tool="clip">${dict.clip}</button>
      <label>${dict.textColor} <input type="color" data-control="text-color" value="#ff3b30"></label>
      <button data-action="undo">${dict.undo}</button>
      <button data-action="redo">${dict.redo}</button>
      <button data-action="clear">${dict.clear}</button>
      <button data-action="save" class="primary">${dict.save}</button>
      <button data-action="cancel">${dict.cancel}</button>
    </div>
    <div class="cc-upgrade-panel" hidden>
      <div class="cc-upgrade-card">
        <h3>${dict.upgradeTitle}</h3>
        <p>${dict.upgradeDesc}</p>
        <div class="cc-upgrade-options">
          <div>
            <strong>Pro</strong>
            <span>${dict.proDesc}</span>
          </div>
          <div>
            <strong>Team</strong>
            <span>${dict.teamDesc}</span>
          </div>
        </div>
        <div class="cc-upgrade-actions">
          <button data-action="upgrade-settings" class="primary">${dict.upgradeSettings}</button>
          <button data-action="close-upgrade">${dict.continueEdit}</button>
        </div>
      </div>
    </div>
    <div class="cc-collection-panel" hidden>
      <div class="cc-collection-card">
        <h3>${dict.chooseCollectionTitle}</h3>
        <p>${dict.chooseCollectionDesc}</p>
        <div class="cc-collection-list"></div>
        <div class="cc-collection-actions">
          <button data-action="close-collection">${dict.cancel}</button>
        </div>
      </div>
    </div>
    <canvas class="cc-annotation-canvas"></canvas>
    <div class="cc-clip-rect" hidden></div>
  `;
  const style = document.createElement('style');
  style.id = 'cloud-collections-annotation-style';
  style.textContent = `
    #cloud-collections-annotation-overlay {
      position: absolute;
      left: 0;
      top: 0;
      z-index: 2147483647;
      pointer-events: auto;
      cursor: crosshair;
    }
    #cloud-collections-annotation-overlay .cc-annotation-toolbar {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 8px;
      padding: 8px;
      border-radius: 10px;
      background: rgba(15, 23, 42, 0.92);
      box-shadow: 0 8px 24px rgba(0,0,0,0.24);
      pointer-events: auto;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    #cloud-collections-annotation-overlay .cc-annotation-toolbar label {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #e2e8f0;
      font-size: 12px;
      user-select: none;
    }
    #cloud-collections-annotation-overlay .cc-annotation-toolbar input[type="color"] {
      width: 28px;
      height: 28px;
      padding: 0;
      border: 0;
      border-radius: 4px;
      background: transparent;
      cursor: pointer;
    }
    #cloud-collections-annotation-overlay .cc-annotation-toolbar input[type="range"] {
      width: 72px;
      cursor: pointer;
    }
    #cloud-collections-annotation-overlay .cc-annotation-toolbar button {
      border: 0;
      border-radius: 6px;
      padding: 7px 10px;
      font-size: 13px;
      color: #e2e8f0;
      background: rgba(255,255,255,0.12);
      cursor: pointer;
    }
    #cloud-collections-annotation-overlay .cc-annotation-toolbar button.active,
    #cloud-collections-annotation-overlay .cc-annotation-toolbar button:hover {
      background: #0078D4;
      color: #fff;
    }
    #cloud-collections-annotation-overlay .cc-annotation-toolbar button.primary {
      background: #16a34a;
      color: #fff;
    }
    #cloud-collections-annotation-overlay .cc-text-note {
      position: absolute;
      min-width: 160px;
      min-height: 64px;
      padding: 8px;
      border: 2px solid #0078D4;
      border-radius: 6px;
      background: rgba(255,255,255,0.96);
      color: #0f172a;
      font: 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      resize: both;
      outline: none;
      pointer-events: auto;
      z-index: 2147483647;
      box-shadow: 0 8px 24px rgba(15,23,42,0.25);
    }
    #cloud-collections-annotation-overlay .cc-clip-rect {
      position: absolute;
      border: 2px dashed #0078D4;
      background: rgba(0, 120, 212, 0.12);
      pointer-events: none;
      z-index: 2147483646;
    }
    #cloud-collections-annotation-overlay .cc-clip-rect[hidden] {
      display: none;
    }
    #cloud-collections-annotation-overlay .cc-annotation-canvas {
      display: block;
      background: transparent;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-panel {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(15, 23, 42, 0.35);
      pointer-events: auto;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-panel[hidden] {
      display: none;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-card {
      width: min(420px, calc(100vw - 32px));
      padding: 18px;
      border-radius: 12px;
      background: #fff;
      box-shadow: 0 20px 50px rgba(0,0,0,0.32);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #0f172a;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-card h3 {
      margin: 0 0 8px;
      font-size: 18px;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-card p {
      margin: 0 0 12px;
      font-size: 13px;
      color: #475569;
      line-height: 1.5;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-options {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-bottom: 14px;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-options div {
      padding: 10px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      background: #f8fafc;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-options strong,
    #cloud-collections-annotation-overlay .cc-upgrade-options span {
      display: block;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-options strong {
      margin-bottom: 4px;
      font-size: 14px;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-options span {
      font-size: 12px;
      color: #64748b;
      line-height: 1.4;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-actions button {
      border: 0;
      border-radius: 6px;
      padding: 8px 12px;
      cursor: pointer;
      background: #e2e8f0;
      color: #0f172a;
    }
    #cloud-collections-annotation-overlay .cc-upgrade-actions button.primary {
      background: #0078D4;
      color: #fff;
    }
    #cloud-collections-annotation-overlay .cc-collection-panel {
      position: fixed;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(15, 23, 42, 0.35);
      pointer-events: auto;
    }
    #cloud-collections-annotation-overlay .cc-collection-panel[hidden] {
      display: none;
    }
    #cloud-collections-annotation-overlay .cc-collection-card {
      width: min(440px, calc(100vw - 32px));
      max-height: min(620px, calc(100vh - 48px));
      display: flex;
      flex-direction: column;
      padding: 18px;
      border-radius: 12px;
      background: #fff;
      box-shadow: 0 20px 50px rgba(0,0,0,0.32);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #0f172a;
    }
    #cloud-collections-annotation-overlay .cc-collection-card h3 {
      margin: 0 0 8px;
      font-size: 18px;
    }
    #cloud-collections-annotation-overlay .cc-collection-card p {
      margin: 0 0 12px;
      font-size: 13px;
      color: #475569;
      line-height: 1.5;
    }
    #cloud-collections-annotation-overlay .cc-collection-list {
      overflow: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 14px;
    }
    #cloud-collections-annotation-overlay .cc-collection-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      background: #f8fafc;
    }
    #cloud-collections-annotation-overlay .cc-collection-name {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      font-size: 14px;
      font-weight: 500;
    }
    #cloud-collections-annotation-overlay .cc-collection-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      flex: 0 0 auto;
    }
    #cloud-collections-annotation-overlay .cc-collection-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    #cloud-collections-annotation-overlay .cc-collection-item button,
    #cloud-collections-annotation-overlay .cc-collection-actions button {
      border: 0;
      border-radius: 6px;
      padding: 7px 10px;
      cursor: pointer;
      background: #0078D4;
      color: #fff;
      flex: 0 0 auto;
    }
    #cloud-collections-annotation-overlay .cc-collection-actions {
      display: flex;
      justify-content: flex-end;
    }
    #cloud-collections-annotation-overlay .cc-collection-actions button {
      background: #e2e8f0;
      color: #0f172a;
    }
  `;
  document.documentElement.appendChild(style);
  document.documentElement.appendChild(overlay);

  const canvas = overlay.querySelector('.cc-annotation-canvas');
  const ctx = canvas.getContext('2d');
  const resizeCanvas = () => {
    const size = getAnnotationDocumentSize();
    const snapshot = document.createElement('canvas');
    snapshot.width = canvas.width || Math.floor(size.width * dpr);
    snapshot.height = canvas.height || Math.floor(size.height * dpr);
    snapshot.getContext('2d').drawImage(canvas, 0, 0);
    overlay.style.width = `${size.width}px`;
    overlay.style.height = `${size.height}px`;
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;
    canvas.width = Math.floor(size.width * dpr);
    canvas.height = Math.floor(size.height * dpr);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (snapshot.width && snapshot.height) {
      ctx.drawImage(snapshot, 0, 0);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#ff3b30';
    ctx.fillStyle = '#ff3b30';
    ctx.lineWidth = 4;
  };
  resizeCanvas();

  annotationState = {
    overlay,
    style,
    canvas,
    ctx,
    locale,
    dpr,
    tool: 'pen',
    penColor: '#ff3b30',
    textColor: '#ff3b30',
    lineWidth: 4,
    drawing: false,
    history: [],
    redoStack: [],
    clipRect: null,
    clipStart: null,
    activeTextBox: null,
    textNotes: [],
    toolUsage: { pen: 0, highlight: 0, eraser: 0, clip: 0 },
    lastX: 0,
    lastY: 0,
    resizeCanvas
  };
  pushAnnotationHistory();

  overlay.querySelectorAll('[data-tool]').forEach(button => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      commitAnnotationTextBox(true);
      annotationState.tool = button.dataset.tool;
      overlay.querySelectorAll('[data-tool]').forEach(item => item.classList.toggle('active', item === button));
    });
  });

  overlay.querySelector('[data-control="pen-color"]').addEventListener('input', (event) => {
    annotationState.penColor = event.target.value;
  });

  overlay.querySelector('[data-control="text-color"]').addEventListener('input', (event) => {
    annotationState.textColor = event.target.value;
  });

  overlay.querySelector('[data-control="line-width"]').addEventListener('input', (event) => {
    annotationState.lineWidth = Number(event.target.value) || 4;
  });

  overlay.querySelector('[data-action="clear"]').addEventListener('click', (event) => {
    event.stopPropagation();
    commitAnnotationTextBox(false);
    pushAnnotationHistory();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    annotationState.clipRect = null;
    annotationState.textNotes = [];
    annotationState.toolUsage = { pen: 0, highlight: 0, eraser: 0, clip: 0 };
    updateClipRectElement();
    pushAnnotationHistory();
  });

  overlay.querySelector('[data-action="undo"]').addEventListener('click', (event) => {
    event.stopPropagation();
    undoAnnotation();
  });

  overlay.querySelector('[data-action="redo"]').addEventListener('click', (event) => {
    event.stopPropagation();
    redoAnnotation();
  });

  overlay.querySelector('[data-action="cancel"]').addEventListener('click', (event) => {
    event.stopPropagation();
    stopPageAnnotation();
  });

  overlay.querySelector('[data-action="save"]').addEventListener('click', async (event) => {
    event.stopPropagation();
    commitAnnotationTextBox(true);
    await showAnnotationCollectionPanel();
  });

  overlay.querySelector('[data-action="close-upgrade"]').addEventListener('click', (event) => {
    event.stopPropagation();
    hideAnnotationUpgradePanel();
  });

  overlay.querySelector('[data-action="upgrade-settings"]').addEventListener('click', (event) => {
    event.stopPropagation();
    window.alert(at('upgradeAlert'));
  });

  overlay.querySelector('[data-action="close-collection"]').addEventListener('click', (event) => {
    event.stopPropagation();
    hideAnnotationCollectionPanel();
  });

  canvas.addEventListener('pointerdown', handleAnnotationPointerDown);
  canvas.addEventListener('pointermove', handleAnnotationPointerMove);
  canvas.addEventListener('pointerup', handleAnnotationPointerUp);
  canvas.addEventListener('pointerleave', handleAnnotationPointerUp);
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('keydown', handleAnnotationKeydown, true);
  window.addEventListener('pointerdown', handleAnnotationGlobalPointerDown, true);
  window.addEventListener('blur', handleAnnotationWindowBlur, true);
  window.addEventListener('wheel', handleAnnotationScrollIntent, { passive: true, capture: true });
  window.addEventListener('touchmove', handleAnnotationScrollIntent, { passive: true, capture: true });
}

function handleAnnotationGlobalPointerDown(event) {
  if (!annotationState?.activeTextBox) return;
  if (event.target === annotationState.activeTextBox) return;
  commitAnnotationTextBox(true);
}

function handleAnnotationPointerDown(event) {
  if (!annotationState) return;
  event.preventDefault();
  const { ctx, tool } = annotationState;
  const x = event.pageX;
  const y = event.pageY;

  if (tool === 'text') {
    createAnnotationTextBox(x, y);
    return;
  }

  if (tool === 'clip') {
    annotationState.clipStart = { x, y };
    annotationState.drawing = true;
    annotationState.clipRect = { x, y, width: 0, height: 0 };
    updateClipRectElement();
    return;
  }

  annotationState.drawing = true;
  annotationState.lastX = x;
  annotationState.lastY = y;
  ctx.beginPath();
  applyAnnotationStrokeStyle();
  ctx.moveTo(x, y);
}

function handleAnnotationPointerMove(event) {
  if (!annotationState?.drawing) return;
  event.preventDefault();
  const { ctx, tool } = annotationState;
  if (tool === 'clip') {
    const start = annotationState.clipStart;
    if (!start) return;
    annotationState.clipRect = normalizeAnnotationRect(start.x, start.y, event.pageX, event.pageY);
    updateClipRectElement();
    return;
  }

  ctx.lineTo(event.pageX, event.pageY);
  ctx.stroke();
  annotationState.lastX = event.pageX;
  annotationState.lastY = event.pageY;
}

function handleAnnotationPointerUp(event) {
  if (!annotationState) return;
  event.preventDefault();
  const wasDrawing = annotationState.drawing;
  annotationState.drawing = false;
  annotationState.ctx.globalAlpha = 1;
  annotationState.ctx.globalCompositeOperation = 'source-over';
  if (wasDrawing) {
    if (annotationState.tool === 'clip') {
      if (!annotationState.clipRect || annotationState.clipRect.width < 8 || annotationState.clipRect.height < 8) {
        annotationState.clipRect = null;
      } else {
        annotationState.toolUsage.clip += 1;
      }
      updateClipRectElement();
    } else {
      if (annotationState.toolUsage[annotationState.tool] !== undefined) {
        annotationState.toolUsage[annotationState.tool] += 1;
      }
      pushAnnotationHistory();
    }
  }
}

function handleAnnotationKeydown(event) {
  if (annotationState?.activeTextBox) {
    if (event.key === 'Escape') {
      event.preventDefault();
      commitAnnotationTextBox(false);
      return;
    }
    if (event.ctrlKey && event.key === 'Enter') {
      event.preventDefault();
      commitAnnotationTextBox(true);
      return;
    }
    return;
  }
  if (event.ctrlKey && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    undoAnnotation();
    return;
  }
  if (event.ctrlKey && event.key.toLowerCase() === 'y') {
    event.preventDefault();
    redoAnnotation();
    return;
  }
  if (event.key === 'Escape') {
    event.preventDefault();
    stopPageAnnotation();
  }
}

function handleAnnotationWindowBlur() {
  commitAnnotationTextBox(true);
}

function handleAnnotationScrollIntent() {
  if (!annotationState) return;
  commitAnnotationTextBox(true);
  requestAnimationFrame(() => annotationState?.resizeCanvas?.());
}

function getAnnotationDocumentSize() {
  const body = document.body;
  const html = document.documentElement;
  return {
    width: Math.max(
      window.innerWidth,
      body?.scrollWidth || 0,
      html?.scrollWidth || 0,
      body?.offsetWidth || 0,
      html?.offsetWidth || 0
    ),
    height: Math.max(
      window.innerHeight,
      body?.scrollHeight || 0,
      html?.scrollHeight || 0,
      body?.offsetHeight || 0,
      html?.offsetHeight || 0
    )
  };
}

function applyAnnotationStrokeStyle() {
  if (!annotationState) return;
  const { ctx, tool } = annotationState;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (tool === 'highlight') {
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth = Math.max(12, annotationState.lineWidth * 2.2);
  } else if (tool === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = Math.max(14, annotationState.lineWidth * 2.4);
  } else {
    ctx.strokeStyle = annotationState.penColor;
    ctx.lineWidth = annotationState.lineWidth;
  }
}

function createAnnotationTextBox(x, y) {
  if (!annotationState) return;
  commitAnnotationTextBox(true);
  const textarea = document.createElement('textarea');
  textarea.className = 'cc-text-note';
  textarea.placeholder = at('textPlaceholder');
  textarea.style.left = `${x}px`;
  textarea.style.top = `${y}px`;
  textarea.style.color = annotationState.textColor;
  annotationState.overlay.appendChild(textarea);
  annotationState.activeTextBox = textarea;
  textarea.focus();
  textarea.addEventListener('blur', () => commitAnnotationTextBox(true), { once: true });
}

function commitAnnotationTextBox(shouldDraw) {
  if (!annotationState?.activeTextBox) return;
  const textarea = annotationState.activeTextBox;
  annotationState.activeTextBox = null;
  const text = textarea.value.trim();
  const rect = textarea.getBoundingClientRect();
  textarea.remove();
  if (!shouldDraw || !text) return;
  const { ctx } = annotationState;
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.font = '16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = annotationState.textColor;
  const pageLeft = Number.parseFloat(textarea.style.left) || (rect.left + window.scrollX);
  const pageTop = Number.parseFloat(textarea.style.top) || (rect.top + window.scrollY);
  const lines = wrapAnnotationText(ctx, text, Math.max(120, rect.width - 16));
  lines.forEach((line, index) => {
    ctx.fillText(line, pageLeft + 8, pageTop + 24 + index * 20);
  });
  ctx.restore();
  annotationState.textNotes.push(text);
  pushAnnotationHistory();
}

function wrapAnnotationText(ctx, text, maxWidth) {
  const lines = [];
  text.split(/\r?\n/).forEach(paragraph => {
    let line = '';
    [...paragraph].forEach(char => {
      const test = line + char;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = char;
      } else {
        line = test;
      }
    });
    lines.push(line);
  });
  return lines;
}

function normalizeAnnotationRect(x1, y1, x2, y2) {
  return {
    x: Math.min(x1, x2),
    y: Math.min(y1, y2),
    width: Math.abs(x2 - x1),
    height: Math.abs(y2 - y1)
  };
}

function updateClipRectElement() {
  if (!annotationState) return;
  const el = annotationState.overlay.querySelector('.cc-clip-rect');
  if (!el) return;
  const rect = annotationState.clipRect;
  if (!rect) {
    el.hidden = true;
    return;
  }
  el.hidden = false;
  el.style.left = `${rect.x}px`;
  el.style.top = `${rect.y}px`;
  el.style.width = `${rect.width}px`;
  el.style.height = `${rect.height}px`;
}

function pushAnnotationHistory() {
  if (!annotationState?.canvas) return;
  const dataUrl = annotationState.canvas.toDataURL('image/png');
  const history = annotationState.history;
  if (history[history.length - 1] === dataUrl) return;
  history.push(dataUrl);
  if (history.length > 30) history.shift();
  annotationState.redoStack = [];
}

function restoreAnnotationSnapshot(dataUrl) {
  if (!annotationState || !dataUrl) return;
  const image = new Image();
  image.onload = () => {
    const { ctx, canvas, dpr } = annotationState;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  image.src = dataUrl;
}

function undoAnnotation() {
  if (!annotationState || annotationState.history.length <= 1) return;
  const current = annotationState.history.pop();
  annotationState.redoStack.push(current);
  restoreAnnotationSnapshot(annotationState.history[annotationState.history.length - 1]);
}

function redoAnnotation() {
  if (!annotationState || !annotationState.redoStack.length) return;
  const snapshot = annotationState.redoStack.pop();
  annotationState.history.push(snapshot);
  restoreAnnotationSnapshot(snapshot);
}

function buildAnnotationSummary(pageTitle = '') {
  if (!annotationState) return pageTitle || location.hostname || location.href;
  const textSummary = annotationState.textNotes
    .map(text => text.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('；');
  if (textSummary) {
    return truncateAnnotationText(textSummary, 48);
  }

  const usageLabels = [];
  const usage = annotationState.toolUsage || {};
  if (usage.pen) usageLabels.push(`${at('pen')}×${usage.pen}`);
  if (usage.highlight) usageLabels.push(`${at('highlight')}×${usage.highlight}`);
  if (usage.eraser) usageLabels.push(at('eraser'));
  if (usage.clip || annotationState.clipRect) usageLabels.push(at('clip'));
  if (usageLabels.length) {
    return truncateAnnotationText(usageLabels.join('、'), 48);
  }

  return truncateAnnotationText(pageTitle || location.hostname || location.href, 48);
}

function truncateAnnotationText(text, maxLength) {
  const value = String(text || '').trim();
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value;
}

async function savePageAnnotation(collectionId) {
  if (!annotationState) return;
  const { canvas, overlay } = annotationState;
  commitAnnotationTextBox(true);
  hideAnnotationCollectionPanel();
  hideAnnotationUpgradePanel();

  const merged = await captureFullAnnotationResult(canvas, annotationState.clipRect);
  const pageMeta = getPageMetadata();
  const summary = buildAnnotationSummary(pageMeta.title);
  const item = {
    type: 'annotation',
    title: at('annotationTitle', { summary }),
    url: `annotation://${Date.now()}`,
    sourceUrl: location.href,
    content: location.href,
    note: `${at('annotationSummary', { summary })}\n${at('sourceNote', { url: location.href })}`,
    thumbnail: merged || canvas.toDataURL('image/png'),
    favicon: pageMeta.favicon,
    fileUrl: '',
    storageMode: 'local-data-url'
  };

  safeRuntimeSendMessage({ type: 'SAVE_ANNOTATION_ITEM', item, collectionId }, (response) => {
    if (response?.ok) {
      stopPageAnnotation();
    } else if (response?.requiresUpgrade) {
      showAnnotationUpgradePanel();
    } else {
      window.alert(at('saveFailed'));
    }
  });
}

function waitForAnnotationRepaint() {
  return new Promise(resolve => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setTimeout(resolve, 60));
    });
  });
}

async function showAnnotationCollectionPanel() {
  if (!annotationState) return;
  hideAnnotationUpgradePanel();
  const panel = annotationState.overlay.querySelector('.cc-collection-panel');
  const list = annotationState.overlay.querySelector('.cc-collection-list');
  if (!panel || !list) return;

  list.innerHTML = '';
  const response = await requestAnnotationCollections();
  const collections = response?.collections || [];
  if (!collections.length) {
    const empty = document.createElement('p');
    empty.textContent = at('noCollections');
    list.appendChild(empty);
  } else {
    collections.forEach(collection => {
      const item = document.createElement('div');
      item.className = 'cc-collection-item';
      const name = document.createElement('div');
      name.className = 'cc-collection-name';
      const dot = document.createElement('span');
      dot.className = 'cc-collection-dot';
      dot.style.background = collection.color || '#2563eb';
      const text = document.createElement('span');
      text.className = 'cc-collection-text';
      text.textContent = collection.name || '';
      name.appendChild(dot);
      name.appendChild(text);
      const button = document.createElement('button');
      button.textContent = at('choose');
      button.addEventListener('click', async (event) => {
        event.stopPropagation();
        hideAnnotationCollectionPanel();
        await savePageAnnotation(collection._id);
      });
      item.appendChild(name);
      item.appendChild(button);
      list.appendChild(item);
    });
  }
  panel.hidden = false;
}

function hideAnnotationCollectionPanel() {
  if (!annotationState) return;
  const panel = annotationState.overlay.querySelector('.cc-collection-panel');
  if (panel) panel.hidden = true;
}

function requestAnnotationCollections() {
  return new Promise((resolve) => {
    safeRuntimeSendMessage({ type: 'GET_COLLECTIONS_FOR_ANNOTATION' }, (response) => {
      if (!response?.ok) {
        resolve({ collections: [] });
      } else {
        resolve(response);
      }
    });
  });
}

function showAnnotationUpgradePanel() {
  if (!annotationState) return;
  const panel = annotationState.overlay.querySelector('.cc-upgrade-panel');
  if (panel) panel.hidden = false;
}

function hideAnnotationUpgradePanel() {
  if (!annotationState) return;
  const panel = annotationState.overlay.querySelector('.cc-upgrade-panel');
  if (panel) panel.hidden = true;
}

function requestAnnotationScreenshot() {
  return new Promise((resolve) => {
    safeRuntimeSendMessage({ type: 'CAPTURE_TAB_FOR_ANNOTATION' }, (response) => {
      if (!response?.screenshot) {
        resolve('');
      } else {
        resolve(response.screenshot);
      }
    });
  });
}

async function captureFullAnnotationResult(annotationCanvas, clipRect = null) {
  if (!annotationState) return '';
  const annotationBounds = clipRect?.width > 0 && clipRect?.height > 0
    ? clipRect
    : getAnnotationCanvasBounds(annotationCanvas, annotationState.dpr);
  if (!annotationBounds) {
    return '';
  }

  const padding = clipRect ? 0 : 24;
  const docSize = getAnnotationDocumentSize();
  const target = {
    x: Math.max(0, Math.floor(annotationBounds.x - padding)),
    y: Math.max(0, Math.floor(annotationBounds.y - padding)),
    width: Math.ceil(annotationBounds.width + padding * 2),
    height: Math.ceil(annotationBounds.height + padding * 2)
  };
  target.width = Math.min(target.width, docSize.width - target.x);
  target.height = Math.min(target.height, docSize.height - target.y);

  const dpr = annotationState.dpr || window.devicePixelRatio || 1;
  const output = document.createElement('canvas');
  output.width = Math.max(1, Math.ceil(target.width * dpr));
  output.height = Math.max(1, Math.ceil(target.height * dpr));
  const outCtx = output.getContext('2d');
  outCtx.fillStyle = '#ffffff';
  outCtx.fillRect(0, 0, output.width, output.height);

  const originalScrollX = window.scrollX || document.documentElement.scrollLeft || 0;
  const originalScrollY = window.scrollY || document.documentElement.scrollTop || 0;
  const previousDisplay = annotationState.overlay.style.display;
  const positions = buildAnnotationCapturePositions(target);
  const captured = new Set();

  try {
    annotationState.overlay.style.display = 'none';
    await waitForAnnotationRepaint();

    for (const position of positions) {
      window.scrollTo(position.x, position.y);
      await waitForAnnotationRepaint();
      const actualX = window.scrollX || document.documentElement.scrollLeft || 0;
      const actualY = window.scrollY || document.documentElement.scrollTop || 0;
      const key = `${Math.round(actualX)}:${Math.round(actualY)}`;
      if (captured.has(key)) continue;
      captured.add(key);
      const screenshot = await requestAnnotationScreenshot();
      const image = await loadAnnotationImage(screenshot);
      if (!image) continue;
      outCtx.drawImage(
        image,
        Math.round((actualX - target.x) * dpr),
        Math.round((actualY - target.y) * dpr),
        image.naturalWidth || image.width,
        image.naturalHeight || image.height
      );
    }
  } finally {
    window.scrollTo(originalScrollX, originalScrollY);
    annotationState.overlay.style.display = previousDisplay;
    await waitForAnnotationRepaint();
  }

  outCtx.drawImage(
    annotationCanvas,
    Math.floor(target.x * dpr),
    Math.floor(target.y * dpr),
    output.width,
    output.height,
    0,
    0,
    output.width,
    output.height
  );

  return output.toDataURL('image/jpeg', 0.86);
}

function buildAnnotationCapturePositions(target) {
  const maxX = Math.max(0, getAnnotationDocumentSize().width - window.innerWidth);
  const maxY = Math.max(0, getAnnotationDocumentSize().height - window.innerHeight);
  const xs = buildAnnotationAxisPositions(target.x, target.x + target.width, window.innerWidth, maxX);
  const ys = buildAnnotationAxisPositions(target.y, target.y + target.height, window.innerHeight, maxY);
  const positions = [];
  ys.forEach(y => xs.forEach(x => positions.push({ x, y })));
  return positions;
}

function buildAnnotationAxisPositions(start, end, viewportSize, maxScroll) {
  const values = [];
  const step = Math.max(1, Math.floor(viewportSize * 0.82));
  let current = Math.min(Math.max(0, start), maxScroll);
  values.push(current);
  while (current + viewportSize < end && current < maxScroll) {
    current = Math.min(current + step, maxScroll);
    values.push(current);
  }
  values.push(Math.min(Math.max(0, end - viewportSize), maxScroll));
  return [...new Set(values.map(value => Math.round(value)))];
}

function getAnnotationCanvasBounds(canvas, dpr) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const imageData = ctx.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  const step = 4;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const alpha = imageData[(y * width + x) * 4 + 3];
      if (alpha > 8) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }
  if (maxX < 0 || maxY < 0) return null;
  return {
    x: minX / dpr,
    y: minY / dpr,
    width: Math.max(1, (maxX - minX + step) / dpr),
    height: Math.max(1, (maxY - minY + step) / dpr)
  };
}

function loadAnnotationImage(dataUrl) {
  return new Promise((resolve) => {
    if (!dataUrl) {
      resolve(null);
      return;
    }
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = dataUrl;
  });
}

function mergeScreenshotAndAnnotation(screenshot, annotationCanvas, clipRect = null) {
  return new Promise((resolve) => {
    if (!screenshot) {
      resolve('');
      return;
    }
    const image = new Image();
    image.onload = () => {
      const output = document.createElement('canvas');
      output.width = image.naturalWidth || image.width;
      output.height = image.naturalHeight || image.height;
      const outCtx = output.getContext('2d');
      outCtx.drawImage(image, 0, 0, output.width, output.height);
      const dpr = annotationState?.dpr || window.devicePixelRatio || 1;
      const scrollX = window.scrollX || document.documentElement.scrollLeft || 0;
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      outCtx.drawImage(
        annotationCanvas,
        Math.floor(scrollX * dpr),
        Math.floor(scrollY * dpr),
        output.width,
        output.height,
        0,
        0,
        output.width,
        output.height
      );
      if (clipRect?.width > 0 && clipRect?.height > 0) {
        const sx = Math.max(0, Math.floor((clipRect.x - scrollX) * dpr));
        const sy = Math.max(0, Math.floor((clipRect.y - scrollY) * dpr));
        const sw = Math.min(output.width - sx, Math.floor(clipRect.width * dpr));
        const sh = Math.min(output.height - sy, Math.floor(clipRect.height * dpr));
        if (sw > 0 && sh > 0) {
          const cropped = document.createElement('canvas');
          cropped.width = sw;
          cropped.height = sh;
          cropped.getContext('2d').drawImage(output, sx, sy, sw, sh, 0, 0, sw, sh);
          resolve(cropped.toDataURL('image/jpeg', 0.86));
          return;
        }
      }
      resolve(output.toDataURL('image/jpeg', 0.82));
    };
    image.onerror = () => resolve('');
    image.src = screenshot;
  });
}

function stopPageAnnotation() {
  if (!annotationState) return;
  commitAnnotationTextBox(true);
  annotationState.overlay.remove();
  annotationState.style.remove();
  window.removeEventListener('resize', annotationState.resizeCanvas);
  window.removeEventListener('keydown', handleAnnotationKeydown, true);
  window.removeEventListener('pointerdown', handleAnnotationGlobalPointerDown, true);
  window.removeEventListener('blur', handleAnnotationWindowBlur, true);
  window.removeEventListener('wheel', handleAnnotationScrollIntent, true);
  window.removeEventListener('touchmove', handleAnnotationScrollIntent, true);
  annotationState = null;
}

async function initHoverSaveControls() {
  if (hoverSaveState || window.top !== window) return;
  const locale = await getAnnotationLocale();
  const dict = HOVER_SAVE_I18N[locale] || HOVER_SAVE_I18N.en;
  const button = document.createElement('button');
  button.id = 'cloud-collections-hover-save';
  button.type = 'button';
  button.textContent = dict.add;
  button.style.cssText = [
    'position:fixed',
    'z-index:2147483647',
    'display:none',
    'padding:6px 10px',
    'border:0',
    'border-radius:6px',
    'background:#0078D4',
    'color:#fff',
    'font:12px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif',
    'box-shadow:0 4px 12px rgba(0,0,0,.24)',
    'cursor:pointer',
    'pointer-events:auto'
  ].join(';');
  (document.body || document.documentElement).appendChild(button);
  hoverSaveState = { button, target: null, dict };

  document.addEventListener('pointermove', handleHoverSavePointerMove, true);
  document.addEventListener('scroll', repositionHoverSaveButton, true);
  window.addEventListener('resize', hideHoverSaveButton);
  button.addEventListener('pointerdown', saveHoveredMedia);
  button.addEventListener('click', saveHoveredMedia);
}

function handleHoverSavePointerMove(event) {
  if (!hoverSaveState || annotationState) return;
  if (event.target === hoverSaveState.button) return;
  const target = findHoverMediaTarget(event);
  if (!target) {
    if (hoverSaveState.button.style.display !== 'none') {
      const buttonRect = hoverSaveState.button.getBoundingClientRect();
      const nearButton = event.clientX >= buttonRect.left - 12 && event.clientX <= buttonRect.right + 12 &&
        event.clientY >= buttonRect.top - 12 && event.clientY <= buttonRect.bottom + 12;
      if (!nearButton) hideHoverSaveButton();
    }
    return;
  }
  const rect = target.getBoundingClientRect();
  if (rect.width < 48 || rect.height < 48) return;
  const mediaUrl = getHoverMediaUrl(target);
  if (!mediaUrl) return;
  hoverSaveState.target = target;
  const button = hoverSaveState.button;
  const isVideo = target instanceof HTMLVideoElement;
  button.dataset.mediaUrl = mediaUrl;
  button.dataset.mediaType = isVideo ? 'video' : 'image';
  button.dataset.mediaTitle = target.getAttribute('alt') || target.getAttribute('title') || '';
  button.dataset.mediaPoster = isVideo ? absoluteUrl(target.poster || '') : mediaUrl;
  button.textContent = hoverSaveState.dict.add;
  button.style.left = `${Math.max(4, rect.left + 8)}px`;
  button.style.top = `${Math.max(4, rect.top + 8)}px`;
  button.style.display = 'block';
}

function repositionHoverSaveButton() {
  if (!hoverSaveState?.target || hoverSaveState.button.style.display === 'none') return;
  const target = hoverSaveState.target;
  const rect = target.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) {
    hideHoverSaveButton();
    return;
  }
  hoverSaveState.button.style.left = `${Math.max(4, rect.left + 8)}px`;
  hoverSaveState.button.style.top = `${Math.max(4, rect.top + 8)}px`;
}

function findHoverMediaTarget(event) {
  const path = event.composedPath?.() || [];
  for (const node of path) {
    if (node instanceof HTMLImageElement || node instanceof HTMLVideoElement) return node;
  }
  const el = document.elementFromPoint(event.clientX, event.clientY);
  if (!el) return null;
  return el.closest?.('img,video') || null;
}

function hideHoverSaveButton() {
  if (!hoverSaveState) return;
  hoverSaveState.button.style.display = 'none';
  hoverSaveState.target = null;
}

function getHoverMediaUrl(target) {
  if (target instanceof HTMLImageElement) {
    return absoluteUrl(target.currentSrc || target.src);
  }
  if (target instanceof HTMLVideoElement) {
    return absoluteUrl(target.currentSrc || target.src || target.querySelector('source')?.src);
  }
  return '';
}

async function saveHoveredMedia(event) {
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation?.();
  if (!hoverSaveState?.button) return;
  const button = hoverSaveState.button;
  const target = hoverSaveState.target;
  const mediaUrl = button.dataset.mediaUrl || (target ? getHoverMediaUrl(target) : '');
  if (!mediaUrl) return;
  const pageMeta = getPageMetadata();
  const isVideo = button.dataset.mediaType === 'video' || target instanceof HTMLVideoElement;
  button.disabled = true;
  button.textContent = '保存中...';
  const item = {
    type: isVideo ? 'video' : 'image',
    title: button.dataset.mediaTitle || pageMeta.title || (isVideo ? '视频' : '图片'),
    url: mediaUrl,
    sourceUrl: location.href,
    content: location.href,
    note: pageMeta.title || '',
    thumbnail: isVideo ? (button.dataset.mediaPoster || pageMeta.thumbnail || '') : mediaUrl,
    favicon: pageMeta.favicon,
    fileUrl: '',
    storageMode: 'linked'
  };
  let responded = false;
  const fallbackTimer = setTimeout(() => {
    if (responded) return;
    button.disabled = false;
    button.textContent = hoverSaveState.dict.failed;
  }, 3500);
  safeRuntimeSendMessage({ type: 'SAVE_HOVER_ITEM', item }, (response) => {
    responded = true;
    clearTimeout(fallbackTimer);
    button.disabled = false;
    if (!response?.ok) {
      button.textContent = hoverSaveState.dict.failed;
    } else {
      button.textContent = hoverSaveState.dict.saved;
    }
    setTimeout(hideHoverSaveButton, 1200);
  });
}

if (isExtensionContextValid()) chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PAGE_METADATA') {
    sendResponse(getPageMetadata());
    return true;
  }
  if (message.type === 'START_PAGE_ANNOTATION') {
    startPageAnnotation().then(() => sendResponse({ ok: true }));
    return true;
  }
});
