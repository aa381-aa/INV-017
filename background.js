setupSidePanelBehavior();

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({ text: '' });
  setupSidePanelBehavior();
  updateBrowserCompatibility();
  createContextMenus();
});

chrome.runtime.onStartup.addListener(() => {
  setupSidePanelBehavior();
  updateBrowserCompatibility();
  createContextMenus();
});

chrome.action.onClicked.addListener((tab) => {
  openSidePanelForTab(tab);
});

function hasSidePanelApi() {
  return !!chrome.sidePanel?.open && !!chrome.sidePanel?.setPanelBehavior;
}

async function setupSidePanelBehavior() {
  if (!hasSidePanelApi()) {
    await updateBrowserCompatibility();
    return;
  }
  try {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  } catch (error) {
    console.warn('[Background] sidePanel 行为设置失败:', error);
  }
}

async function openSidePanelForTab(tab) {
  if (hasSidePanelApi() && tab?.id) {
    try {
      await chrome.sidePanel.open({ tabId: tab.id });
      return;
    } catch (error) {
      console.warn('[Background] 打开 sidePanel 失败，改用扩展页面兜底:', error);
    }
  }
  await chrome.tabs.create({ url: chrome.runtime.getURL('sidepanel.html'), active: true });
}

async function updateBrowserCompatibility() {
  const compatibility = getBrowserCompatibility();
  await chrome.storage.local.set({ browserCompatibility: compatibility });
  return compatibility;
}

function getBrowserCompatibility() {
  const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const edgeMatch = userAgent.match(/Edg\/(\d+)/);
  const chromeMatch = userAgent.match(/Chrome\/(\d+)/);
  const browser = edgeMatch ? 'edge' : (chromeMatch ? 'chrome' : 'chromium');
  const majorVersion = Number(edgeMatch?.[1] || chromeMatch?.[1] || 0);
  const sidePanelSupported = hasSidePanelApi();
  return {
    browser,
    majorVersion,
    sidePanelSupported,
    target: browser === 'edge' ? 'primary' : (browser === 'chrome' ? 'secondary' : 'unsupported'),
    checkedAt: new Date().toISOString()
  };
}

const BG_I18N = {
  'zh-CN': {
    savePage: '添加此页到云集锦',
    saveSelection: '添加选中内容到云集锦',
    saveImage: '添加图片到云集锦',
    annotate: '标注页面并保存到云集锦',
    image: '图片',
    uncategorized: '未分类',
    upgradeAnnotation: '页面标注保存是会员功能，请升级到 Pro 或 Team 后使用。'
  },
  'zh-TW': {
    savePage: '新增此頁到雲集錦',
    saveSelection: '新增選取內容到雲集錦',
    saveImage: '新增圖片到雲集錦',
    annotate: '標註頁面並保存到雲集錦',
    image: '圖片',
    uncategorized: '未分類',
    upgradeAnnotation: '頁面標註保存是會員功能，請升級到 Pro 或 Team 後使用。'
  },
  en: {
    savePage: 'Add this page to Cloud Collections',
    saveSelection: 'Add selection to Cloud Collections',
    saveImage: 'Add image to Cloud Collections',
    annotate: 'Annotate page and save to Cloud Collections',
    image: 'Image',
    uncategorized: 'Uncategorized',
    upgradeAnnotation: 'Saving page annotations is a member feature. Please upgrade to Pro or Team.'
  },
  ja: {
    savePage: 'このページをクラウドコレクションに追加',
    saveSelection: '選択内容をクラウドコレクションに追加',
    saveImage: '画像をクラウドコレクションに追加',
    annotate: 'ページに注釈を付けて保存',
    image: '画像',
    uncategorized: '未分類',
    upgradeAnnotation: 'ページ注釈の保存はメンバー機能です。Pro または Team にアップグレードしてください。'
  }
};

async function createContextMenus() {
  const locale = await getAppLocale();
  const t = (key) => BG_I18N[locale]?.[key] || BG_I18N.en[key] || key;
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'cloud-collections-save-page',
      title: t('savePage'),
      contexts: ['page']
    });
    chrome.contextMenus.create({
      id: 'cloud-collections-save-selection',
      title: t('saveSelection'),
      contexts: ['selection']
    });
    chrome.contextMenus.create({
      id: 'cloud-collections-save-image',
      title: t('saveImage'),
      contexts: ['image']
    });
    chrome.contextMenus.create({
      id: 'cloud-collections-annotate-page',
      title: t('annotate'),
      contexts: ['page', 'selection', 'image', 'link']
    });
  });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab?.id || !tab?.url) return;
  if (info.menuItemId === 'cloud-collections-annotate-page') {
    await startAnnotationInTab(tab.id);
    return;
  }
  if (!info.menuItemId?.startsWith('cloud-collections-save-')) return;

  try {
    const pageMeta = await getPageMetadataFromTab(tab.id);
    const pageThumbnail = pageMeta.thumbnail || await captureTabThumbnail(tab.windowId);
    let item;
    if (info.menuItemId === 'cloud-collections-save-selection') {
      const selectedText = info.selectionText || pageMeta.selectedText || '';
      item = {
        type: 'text',
        title: selectedText.slice(0, 80) || pageMeta.title || tab.title || tab.url,
        url: tab.url,
        content: selectedText,
        note: selectedText,
        thumbnail: pageThumbnail,
        favicon: pageMeta.favicon || getFaviconUrl(tab.url),
        fileUrl: '',
        storageMode: 'linked'
      };
    } else if (info.menuItemId === 'cloud-collections-save-image') {
      item = {
        type: 'image',
        title: pageMeta.title || tab.title || info.srcUrl || '图片',
        url: info.srcUrl || tab.url,
        sourceUrl: tab.url,
        content: tab.url,
        note: pageMeta.title || '',
        thumbnail: info.srcUrl || pageMeta.thumbnail || '',
        favicon: pageMeta.favicon || getFaviconUrl(tab.url),
        fileUrl: '',
        storageMode: 'linked'
      };
    } else {
      item = {
        type: 'page',
        title: pageMeta.title || tab.title || tab.url,
        url: tab.url,
        content: pageMeta.description || '',
        note: pageMeta.description || '',
        thumbnail: pageThumbnail,
        favicon: pageMeta.favicon || getFaviconUrl(tab.url),
        fileUrl: '',
        storageMode: 'linked'
      };
    }

    const result = await saveCapturedItem(item);
    chrome.runtime.sendMessage({ type: 'CLOUD_COLLECTIONS_ITEM_SAVED', result }).catch(() => {});
  } catch (error) {
    console.error('[Background] 右键保存失败:', error);
  }
});

async function isAnnotationAllowed() {
  const result = await chrome.storage.local.get(['subscription', 'userInfo']);
  const tier = result.subscription?.tier || (result.userInfo ? 'free' : 'guest');
  return ['pro', 'team'].includes(tier);
}

async function startAnnotationInTab(tabId) {
  const started = await sendStartAnnotationMessage(tabId);
  if (started) return;

  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content_script.js']
    });
    await sendStartAnnotationMessage(tabId);
  } catch (error) {
    console.error('[Background] 打开标注工具失败:', error);
  }
}

function sendStartAnnotationMessage(tabId) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, { type: 'START_PAGE_ANNOTATION' }, (response) => {
      if (chrome.runtime.lastError) {
        resolve(false);
        return;
      }
      resolve(!!response?.ok);
    });
  });
}

async function getPageMetadataFromTab(tabId) {
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tabId, { type: 'GET_PAGE_METADATA' }, (response) => {
      if (chrome.runtime.lastError || !response) {
        resolve({});
      } else {
        resolve(response);
      }
    });
  });
}

async function captureTabThumbnail(windowId) {
  return new Promise((resolve) => {
    chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality: 55 }, (dataUrl) => {
      if (chrome.runtime.lastError) {
        resolve('');
      } else {
        resolve(dataUrl || '');
      }
    });
  });
}

async function saveCapturedItem(item, options = {}) {
  const result = await chrome.storage.local.get(['collections', 'items', 'lastSelectedCollectionId', 'appSettings']);
  const collections = result.collections || [];
  const items = result.items || [];
  const preferredCollectionId = result.appSettings?.defaultCollectionId || result.lastSelectedCollectionId;
  let target = options.collectionId
    ? collections.find(c => c._id === options.collectionId)
    : (collections.find(c => c._id === preferredCollectionId) || collections[0]);

  if (!target) {
    if (options.requireExistingCollection) {
      throw new Error('请选择有效的集锦');
    }
    target = {
      _id: generateId(),
      name: '未分类',
      color: '#2563eb',
      icon: '',
      sort_order: 0,
      is_default: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    collections.push(target);
  }

  const url = (item.url || '').trim();
  if (!url) return { added: false, collectionName: target.name };

  const existing = items.find(i => i.collection_id === target._id && i.url === url);
  if (existing) {
    let changed = false;
    ['title', 'content', 'note', 'thumbnail', 'favicon', 'sourceUrl', 'fileUrl', 'storageMode'].forEach(key => {
      if (!existing[key] && item[key]) {
        existing[key] = item[key];
        changed = true;
      }
    });
    if (changed) existing.updatedAt = new Date().toISOString();
    await chrome.storage.local.set({ collections, items });
    return { added: false, updated: changed, collectionName: target.name };
  }

  items.push({
    _id: generateId(),
    user_id: 'local',
    collection_id: target._id,
    type: item.type || 'page',
    title: item.title || url,
    url,
    content: item.content || '',
    thumbnail: item.thumbnail || '',
    favicon: item.favicon || getFaviconUrl(url),
    sourceUrl: item.sourceUrl || '',
    fileUrl: item.fileUrl || '',
    storageMode: item.storageMode || inferStorageMode(item),
    note: item.note || '',
    sort_order: Date.now(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });

  await chrome.storage.local.set({ collections, items });
  return { added: true, collectionName: target.name };
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function getFaviconUrl(url) {
  try {
    const parsedUrl = new URL(url);
    return `${parsedUrl.origin}/favicon.ico`;
  } catch {
    return '';
  }
}

function inferStorageMode(item) {
  if (item?.fileUrl) return 'uploaded';
  if (String(item?.thumbnail || '').startsWith('data:image/')) return 'local-data-url';
  return 'linked';
}

async function getBingSavesUrl() {
  const result = await chrome.storage.local.get(['appSettings']);
  const locales = [
    result.appSettings?.language,
    chrome.i18n?.getUILanguage?.(),
    typeof navigator !== 'undefined' ? navigator.language : '',
    'en-US'
  ].filter(Boolean);
  const config = getBingLocaleConfig(locales);
  const url = new URL('/saves', config.host);
  url.searchParams.set('mkt', config.mkt);
  url.searchParams.set('setlang', config.setLang);
  return url.toString();
}

function getBingLocaleConfig(locales) {
  const marketMap = {
    'es-ar': 'es-AR', 'en-au': 'en-AU', 'de-at': 'de-AT', 'nl-be': 'nl-BE', 'fr-be': 'fr-BE',
    'pt-br': 'pt-BR', 'en-ca': 'en-CA', 'fr-ca': 'fr-CA', 'es-cl': 'es-CL', 'da-dk': 'da-DK',
    'fi-fi': 'fi-FI', 'fr-fr': 'fr-FR', 'de-de': 'de-DE', 'zh-hk': 'zh-HK', 'en-in': 'en-IN',
    'en-id': 'en-ID', 'it-it': 'it-IT', 'ja-jp': 'ja-JP', 'ko-kr': 'ko-KR', 'en-my': 'en-MY',
    'es-mx': 'es-MX', 'nl-nl': 'nl-NL', 'en-nz': 'en-NZ', 'no-no': 'no-NO', 'nb-no': 'no-NO',
    'zh-cn': 'zh-CN', 'pl-pl': 'pl-PL', 'en-ph': 'en-PH', 'ru-ru': 'ru-RU', 'en-za': 'en-ZA',
    'es-es': 'es-ES', 'sv-se': 'sv-SE', 'fr-ch': 'fr-CH', 'de-ch': 'de-CH', 'zh-tw': 'zh-TW',
    'tr-tr': 'tr-TR', 'en-gb': 'en-GB', 'en-us': 'en-US', 'es-us': 'es-US'
  };
  const languageFallbackMap = {
    ar: 'en-US', bg: 'en-US', ca: 'es-ES', cs: 'en-GB', da: 'da-DK', de: 'de-DE',
    el: 'en-GB', en: 'en-US', es: 'es-ES', et: 'en-GB', eu: 'es-ES', fi: 'fi-FI',
    fr: 'fr-FR', gl: 'es-ES', he: 'en-US', hi: 'en-IN', hr: 'en-GB', hu: 'en-GB',
    id: 'en-ID', it: 'it-IT', ja: 'ja-JP', ko: 'ko-KR', lt: 'en-GB', lv: 'en-GB',
    ms: 'en-MY', nb: 'no-NO', nl: 'nl-NL', no: 'no-NO', pl: 'pl-PL', pt: 'pt-BR',
    ro: 'en-GB', ru: 'ru-RU', sk: 'en-GB', sl: 'en-GB', sr: 'en-GB', sv: 'sv-SE',
    th: 'en-US', tr: 'tr-TR', uk: 'en-GB', vi: 'en-US', zh: 'zh-CN'
  };

  const normalizedLocales = (Array.isArray(locales) ? locales : [locales])
    .map(locale => String(locale || '').replace('_', '-').toLowerCase())
    .filter(Boolean);

  for (const locale of normalizedLocales) {
    if (locale.startsWith('zh-hans')) return buildBingLocaleConfig('zh-CN');
    if (locale.startsWith('zh-hant')) return buildBingLocaleConfig('zh-TW');
    if (marketMap[locale]) return buildBingLocaleConfig(marketMap[locale]);
    const language = locale.split('-')[0];
    if (languageFallbackMap[language]) return buildBingLocaleConfig(languageFallbackMap[language]);
  }

  return buildBingLocaleConfig('en-US');
}

function buildBingLocaleConfig(mkt) {
  const setLangMap = {
    'zh-CN': 'zh-hans',
    'zh-TW': 'zh-hant',
    'zh-HK': 'zh-hant',
    'pt-BR': 'pt-br',
    'pt-PT': 'pt-pt'
  };
  const language = mkt.split('-')[0];
  return {
    host: mkt === 'zh-CN' ? 'https://cn.bing.com' : 'https://www.bing.com',
    mkt,
    setLang: setLangMap[mkt] || mkt || language || 'en-US'
  };
}

async function getAppLocale() {
  const result = await chrome.storage.local.get(['appSettings']);
  const saved = result.appSettings?.language;
  const candidates = [
    saved && saved !== 'auto' ? saved : '',
    chrome.i18n?.getUILanguage?.(),
    typeof navigator !== 'undefined' ? navigator.language : '',
    'en'
  ].filter(Boolean);
  return resolveAppLocale(candidates);
}

function resolveAppLocale(candidates) {
  const list = (Array.isArray(candidates) ? candidates : [candidates])
    .map(value => String(value || '').replace('_', '-').toLowerCase())
    .filter(Boolean);
  for (const locale of list) {
    if (locale === 'zh-cn' || locale.startsWith('zh-hans')) return 'zh-CN';
    if (locale === 'zh-tw' || locale === 'zh-hk' || locale.startsWith('zh-hant')) return 'zh-TW';
    if (locale === 'ja' || locale.startsWith('ja-')) return 'ja';
    if (locale === 'en' || locale.startsWith('en-')) return 'en';
  }
  return 'en';
}

// 用于接收 content script 提取的数据（兼容旧模式）
let pendingBingSavesResolve = null;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'BING_SAVES_EXTRACTED') {
    console.log('[Background] 收到 Bing Saves 提取结果:', message.collections?.length || 0, '个集锦');
    if (pendingBingSavesResolve) {
      pendingBingSavesResolve(message.collections || []);
      pendingBingSavesResolve = null;
    }
    return;
  }
  if (message.type === 'LOCALE_CHANGED') {
    createContextMenus();
    sendResponse({ ok: true });
    return true;
  }

  switch (message.type) {
    case 'GET_COLLECTIONS_FOR_ANNOTATION':
      chrome.storage.local.get(['collections'], (result) => {
        const collections = (result.collections || [])
          .slice()
          .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
          .map(collection => ({
            _id: collection._id,
            name: collection.name || '未分类',
            color: collection.color || '#2563eb'
          }));
        sendResponse({ ok: true, collections });
      });
      return true;

    case 'CAPTURE_TAB_FOR_ANNOTATION':
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const windowId = sender.tab?.windowId || tabs[0]?.windowId;
        if (!windowId) {
          sendResponse({ screenshot: '' });
          return;
        }
        chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality: 80 }, (dataUrl) => {
          if (chrome.runtime.lastError) {
            sendResponse({ screenshot: '' });
          } else {
            sendResponse({ screenshot: dataUrl || '' });
          }
        });
      });
      return true;

    case 'SAVE_ANNOTATION_ITEM':
      (async () => {
        try {
          const allowed = await isAnnotationAllowed();
          if (!allowed) {
            sendResponse({
              ok: false,
              requiresUpgrade: true,
              message: '页面标注保存是会员功能，请升级到 Pro 或 Team 后使用。'
            });
            return;
          }
          const result = await saveCapturedItem(message.item || {}, {
            collectionId: message.collectionId,
            requireExistingCollection: true
          });
          chrome.runtime.sendMessage({ type: 'CLOUD_COLLECTIONS_ITEM_SAVED', result }).catch(() => {});
          sendResponse({ ok: true, result });
        } catch (error) {
          sendResponse({ ok: false, error: error.message });
        }
      })();
      return true;

    case 'SAVE_HOVER_ITEM':
      (async () => {
        try {
          const item = message.item || {};
          const result = await saveCapturedItem(item);
          chrome.runtime.sendMessage({ type: 'CLOUD_COLLECTIONS_ITEM_SAVED', result }).catch(() => {});
          sendResponse({ ok: true, result });
        } catch (error) {
          sendResponse({ ok: false, error: error.message });
        }
      })();
      return true;

    case 'GET_CURRENT_TAB':
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs.length > 0) {
          sendResponse(tabs[0]);
        } else {
          sendResponse(null);
        }
      });
      return true;

    case 'CAPTURE_TAB_THUMBNAIL':
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const windowId = sender.tab?.windowId || tabs[0]?.windowId;
        if (!windowId) {
          sendResponse({ thumbnail: '' });
          return;
        }
        chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality: 55 }, (dataUrl) => {
          if (chrome.runtime.lastError) {
            sendResponse({ thumbnail: '' });
          } else {
            sendResponse({ thumbnail: dataUrl || '' });
          }
        });
      });
      return true;

    case 'FETCH_SAVES_NAMES':
      (async () => {
        const debug = [];
        try {
          debug.push('开始 fetch saves 页面');
          const savesUrl = await getBingSavesUrl();
          debug.push('Saves URL: ' + savesUrl);
          const resp = await fetch(savesUrl, { credentials: 'include' });
          debug.push('HTTP 状态: ' + resp.status);

          if (!resp.ok) {
            sendResponse({ names: [], debug });
            return;
          }

          const html = await resp.text();
          debug.push('HTML 长度: ' + html.length);
          debug.push('包含 collection_title: ' + html.includes('collection_title'));
          debug.push('包含 TrueCollections: ' + html.includes('TrueCollections'));
          debug.push('包含 ServerSideRendering: ' + html.includes('ServerSideRendering'));
          debug.push('包含 aria-label: ' + html.includes('aria-label'));
          debug.push('包含 collection: ' + html.includes('collection'));

          const result = [];
          const seen = new Set();

          // === 策略1: TrueCollections JSON ===
          const markers = [
            'ServerSideRenderingDataManager.set("TrueCollections",',
            "ServerSideRenderingDataManager.set('TrueCollections',",
            'TrueCollections'
          ];
          for (const marker of markers) {
            const idx = html.indexOf(marker);
            if (idx === -1) continue;
            debug.push('找到标记: ' + marker);

            let braceIdx = html.indexOf('{', idx);
            if (braceIdx === -1) continue;
            let depth = 0, jsonEnd = braceIdx;
            for (let i = braceIdx; i < html.length; i++) {
              if (html[i] === '{') depth++;
              else if (html[i] === '}') depth--;
              if (depth === 0) { jsonEnd = i + 1; break; }
            }
            const jsonStr = html.substring(braceIdx, jsonEnd);
            debug.push('JSON 长度: ' + jsonStr.length);
            try {
              const parsed = JSON.parse(jsonStr);
              for (const c of (parsed.Collections || [])) {
                const title = decodeURIComponent(c.Title || '').replace(/\+/g, ' ');
                if (title && !seen.has(title)) {
                  seen.add(title);
                  const items = (c.Cards || []).map(card => ({
                    title: card.MainTitle || '',
                    url: card.ClickthroughLink?.Url || ''
                  })).filter(item => item.url);
                  result.push({
                    title,
                    itemCount: c.ItemCount || items.length,
                    itemsLoaded: items.length,
                    hasAllItemsFetched: c.HasAllItemsFetched || false,
                    items
                  });
                }
              }
              if (result.length > 0) { break; }
            } catch (e) {
              debug.push('JSON 解析失败: ' + e.message);
            }
          }

          // === 策略2: collection_title 标签 ===
          if (result.length === 0) {
            debug.push('策略2: collection_title 标签');
            const titleRegex = /<span\s+class="collection_title">([^<]+)<\/span>/g;
            let match;
            while ((match = titleRegex.exec(html)) !== null) {
              const title = match[1].trim();
              if (title && title !== '集锦' && !seen.has(title)) {
                seen.add(title);
                result.push({ title, itemCount: 0, itemsLoaded: 0, items: [] });
              }
            }
          }

          // === 策略3: aria-label ===
          if (result.length === 0) {
            debug.push('策略3: aria-label');
            const ariaRegex = /aria-label="([^"]+)"\s+title="([^"]+)"/g;
            let match;
            while ((match = ariaRegex.exec(html)) !== null) {
              const name = match[1].trim();
              if (name && name !== '集锦' && !seen.has(name) && !name.includes('搜索') && !name.includes('必应')) {
                seen.add(name);
                const countMatch = match[2].match(/(\d+)\s*$/);
                result.push({ title: name, itemCount: countMatch ? parseInt(countMatch[1]) : 0, itemsLoaded: 0, items: [] });
              }
            }
          }

          // === 策略4: title="名称 数量" ===
          if (result.length === 0) {
            debug.push('策略4: title 属性');
            const titleAttrRegex = /title="([^"]+\s+\d+)"/g;
            let match;
            while ((match = titleAttrRegex.exec(html)) !== null) {
              const parts = match[1].match(/^(.+?)\s+(\d+)$/);
              if (parts) {
                const name = parts[1].trim();
                if (name && name !== '集锦' && !seen.has(name) && !name.includes('搜索') && !name.includes('必应')) {
                  seen.add(name);
                  result.push({ title: name, itemCount: parseInt(parts[2]), itemsLoaded: 0, items: [] });
                }
              }
            }
          }

          if (result.length === 0) {
            debug.push('所有策略失败');
            // 输出 collection 上下文
            const colIdx = html.indexOf('collection');
            if (colIdx !== -1) {
              debug.push('collection 上下文: ' + html.substring(Math.max(0, colIdx - 30), colIdx + 80));
            }
          } else {
            debug.push('成功: ' + result.length + '个集锦');
          }

          sendResponse({ names: result, debug });
        } catch (e) {
          debug.push('异常: ' + e.message);
          sendResponse({ names: [], debug });
        }
      })();
      return true;

    case 'GET_BOOKMARKS':
      chrome.bookmarks.getTree((tree) => {
        sendResponse(tree);
      });
      return true;

    case 'FETCH_BING_SAVES':
      (async () => {
        let tab = null;

        try {
          console.log('[Background] 打开 Bing Saves 页面...');
          const savesUrl = await getBingSavesUrl();
          tab = await chrome.tabs.create({
            url: savesUrl,
            active: true
          });

          // 等待页面加载到 complete 状态
          await new Promise((resolve) => {
            const listener = (tabId, info) => {
              if (tabId === tab.id && info.status === 'complete') {
                chrome.tabs.onUpdated.removeListener(listener);
                console.log('[Background] 页面加载完成');
                resolve();
              }
            };
            chrome.tabs.onUpdated.addListener(listener);
            // 30秒兜底
            setTimeout(() => {
              chrome.tabs.onUpdated.removeListener(listener);
              console.log('[Background] 页面加载监听超时，继续执行');
              resolve();
            }, 30000);
          });

          // 额外等待 SPA 渲染
          console.log('[Background] 等待 SPA 渲染...');
          await new Promise(r => setTimeout(r, 5000));

          // 主策略：使用 executeScript 直接注入提取脚本（最可靠）
          let collections = [];
          let executeScriptWorked = false;

          try {
            console.log('[Background] 使用 executeScript 提取集锦标签...');
            const tabResult = await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: () => {
                const buttons = Array.from(document.querySelectorAll('button, [role="tab"], a, span'));
                const names = [];
                const seen = new Set();
                for (const btn of buttons) {
                  const text = btn.textContent.trim();
                  if (!text || text.length > 30 || text.length < 1) continue;
                  if (text === '集锦' || text.includes('必应') || text.includes('搜索')) continue;
                  if (['图片','视频','学术','词典','地图','翻译','新闻','最近保存的内容','全部','新建集锦','新建'].includes(text)) continue;
                  if (seen.has(text)) continue;
                  seen.add(text);
                  names.push(text);
                }
                return names;
              }
            });

            const tabNames = tabResult[0]?.result || [];
            console.log('[Background] executeScript 找到 Tab:', tabNames);

            if (tabNames.length === 0) {
              // 直接提取页面所有链接
              console.log('[Background] 未找到集锦标签，直接提取页面链接...');
              const fallbackResult = await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                func: () => {
                  return Array.from(document.querySelectorAll('a[href^="http"]'))
                    .filter(a =>
                      a.href &&
                      !a.href.includes('bing.com') &&
                      !a.href.includes('microsoft.com') &&
                      !a.href.includes('go.microsoft') &&
                      !a.href.includes('javascript:') &&
                      a.href.length < 500
                    )
                    .map(a => ({
                      title: a.textContent.trim() || a.title || a.href,
                      url: a.href
                    }));
                }
              });

              const fallbackLinks = fallbackResult[0]?.result || [];
              console.log('[Background] 直接提取到', fallbackLinks.length, '条链接');
              if (fallbackLinks.length > 0) {
                collections.push({ name: 'Bing Saves 导入', items: fallbackLinks });
              }
            } else {
              for (const name of tabNames.slice(0, 20)) {
                console.log('[Background] 点击集锦:', name);
                // 点击指定名称的 Tab
                await chrome.scripting.executeScript({
                  target: { tabId: tab.id },
                  func: (tabName) => {
                    const buttons = Array.from(document.querySelectorAll('button, [role="tab"], a, span'));
                    for (const btn of buttons) {
                      if (btn.textContent.trim() === tabName) {
                        btn.click();
                        break;
                      }
                    }
                  },
                  args: [name]
                });

                // 等待内容加载
                await new Promise(r => setTimeout(r, 2500));

                // 提取链接
                const linkResult = await chrome.scripting.executeScript({
                  target: { tabId: tab.id },
                  func: () => {
                    return Array.from(document.querySelectorAll('a[href^="http"]'))
                      .filter(a =>
                        a.href &&
                        !a.href.includes('bing.com') &&
                        !a.href.includes('microsoft.com') &&
                        !a.href.includes('go.microsoft') &&
                        !a.href.includes('javascript:') &&
                        a.href.length < 500
                      )
                      .map(a => ({
                        title: a.textContent.trim() || a.title || a.href,
                        url: a.href
                      }));
                  }
                });

                const links = linkResult[0]?.result || [];
                console.log('[Background] 集锦 "' + name + '" 提取到 ' + links.length + ' 条链接');
                if (links.length > 0) {
                  collections.push({ name, items: links });
                }
              }
            }
            executeScriptWorked = true;
          } catch (execErr) {
            console.error('[Background] executeScript 失败:', execErr.message);
          }

          // 辅助策略：如果 executeScript 失败，尝试向 content script 请求数据
          if (!executeScriptWorked) {
            console.log('[Background] 尝试向 content script 请求数据...');
            try {
              const response = await new Promise((resolve, reject) => {
                chrome.tabs.sendMessage(tab.id, { type: 'REQUEST_BING_SAVES' }, (resp) => {
                  if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                  } else {
                    resolve(resp);
                  }
                });
                setTimeout(() => reject(new Error('content script 无响应')), 10000);
              });

              if (response && response.collections) {
                collections = response.collections;
                console.log('[Background] content script 返回', collections.length, '个集锦');
              }
            } catch (csErr) {
              console.error('[Background] content script 也失败了:', csErr.message);
            }
          }

          console.log('[Background] 提取完成:', collections.length, '个集锦');

          // 关闭标签页
          if (tab) {
            try { await chrome.tabs.remove(tab.id); } catch (e) {}
          }

          sendResponse({ collections });
        } catch (err) {
          console.error('[Background] FETCH_BING_SAVES 错误:', err);
          if (tab) {
            try { await chrome.tabs.remove(tab.id); } catch (e) {}
          }
          sendResponse({ error: err.message });
        }
      })();
      return true;

    default:
      sendResponse({ error: 'Unknown message type' });
  }
});
