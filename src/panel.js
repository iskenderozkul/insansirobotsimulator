// src/panel.js
// Bileşen bilgi paneli: COMPONENT_INFO kaydını bir kapsayıcı öğeye render eder.
// Düz DOM kullanır, framework gerektirmez, global listener eklemez.
//
// Kullanım:
//   import { renderPanel, escapeHtml } from './panel.js';
//   renderPanel(containerEl, info, { instanceName, onClose, onFocus, extraActions });

/** Türkçe bölüm başlıkları */
const SECTION_TITLES = {
  whatItDoes: 'Ne işe yarar',
  technical: 'Teknik Detaylar',
  exampleProducts: 'Örnek Ürünler',
  notes: 'Notlar',
  anatomy: 'Anatomi Karşılığı',
};

/** Kategori anahtarlarının Türkçe karşılıkları (src/componentTypes.js CATEGORY_LABELS ile uyumlu) */
const CATEGORY_LABELS_TR = {
  structure: 'Yapı / Anatomi',
  actuator: 'Aktüatör',
  reducer: 'Redüktör',
  electronic: 'Elektronik',
  comm: 'İletişim',
  sensor: 'Sensör',
  hand: 'El',
};

/** Bilgi bulunamadığında gösterilen Türkçe yer tutucu mesaj */
const EMPTY_MESSAGE = 'Bu bileşen için bilgi bulunamadı.';

/** Bilinmeyen başlık için Türkçe yedek */
const UNKNOWN_TITLE = 'Bilinmeyen bileşen';

/**
 * HTML özel karakterlerini kaçırır (& < > " ').
 * @param {*} value kaçırılacak değer (null/undefined -> '')
 * @returns {string}
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Herhangi bir değeri güvenli metin kısmına çevirir.
 * Nesneler JSON'a dönüştürülür; dönüştürülemezse String() kullanılır.
 */
function stringify(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/** Değerin görüntülenebilir bir içerik taşıdığını kontrol eder. */
function isPresent(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
}

/** Bir DOM düğümü mü? */
function isDomNode(value) {
  return typeof Node !== 'undefined' && value instanceof Node;
}

/** "Ne işe yarar" içeriğini render eder (metin, paragraf veya liste). */
function renderWhatItDoes(whatItDoes) {
  if (Array.isArray(whatItDoes)) {
    const items = whatItDoes
      .filter((item) => isPresent(item))
      .map((item) => `<li>${escapeHtml(stringify(item))}</li>`)
      .join('');
    return `<ul class="panel-list panel-what-list">${items}</ul>`;
  }
  const text = stringify(whatItDoes).trim();
  return `<p class="panel-what-text">${escapeHtml(text)}</p>`;
}

/** Teknik Detaylar tablosunu render eder: [{label, value}]. */
function renderTechnical(technical) {
  const rows = (Array.isArray(technical) ? technical : [])
    .filter((entry) => entry !== null && entry !== undefined)
    .map((entry) => {
      if (typeof entry !== 'object') {
        return `<tr><th scope="row"></th><td>${escapeHtml(stringify(entry))}</td></tr>`;
      }
      const label = entry.label ?? entry.name ?? '';
      const value = entry.value ?? entry.text ?? '';
      return (
        `<tr>` +
        `<th scope="row" class="panel-tech-label">${escapeHtml(stringify(label))}</th>` +
        `<td class="panel-tech-value">${escapeHtml(stringify(value))}</td>` +
        `</tr>`
      );
    })
    .join('');
  return `<table class="panel-table panel-technical-table"><tbody>${rows}</tbody></table>`;
}

/** Örnek Ürünler çiplerini render eder. */
function renderExampleProducts(exampleProducts) {
  const list = Array.isArray(exampleProducts)
    ? exampleProducts
    : (isPresent(exampleProducts) ? [exampleProducts] : []);
  const chips = list
    .filter((item) => isPresent(item))
    .map((item) => `<li class="panel-chip">${escapeHtml(stringify(item))}</li>`)
    .join('');
  return `<ul class="panel-chips">${chips}</ul>`;
}

/** Notlar listesini render eder. */
function renderNotes(notes) {
  const list = Array.isArray(notes)
    ? notes
    : (isPresent(notes) ? [notes] : []);
  const items = list
    .filter((item) => isPresent(item))
    .map((item) => `<li>${escapeHtml(stringify(item))}</li>`)
    .join('');
  return `<ul class="panel-list panel-notes-list">${items}</ul>`;
}

/** Anatomi Karşılığı değerini render eder (metin, liste veya nesne). */
function renderAnatomyValue(anatomy) {
  if (typeof anatomy === 'string' || typeof anatomy === 'number' || typeof anatomy === 'boolean') {
    return `<p class="panel-anatomy-text">${escapeHtml(String(anatomy))}</p>`;
  }
  if (Array.isArray(anatomy)) {
    const items = anatomy
      .filter((item) => isPresent(item))
      .map((item) => `<li>${renderAnatomyItem(item)}</li>`)
      .join('');
    return `<ul class="panel-list panel-anatomy-list">${items}</ul>`;
  }
  if (typeof anatomy === 'object') {
    const pairs = Object.entries(anatomy)
      .filter(([, value]) => isPresent(value))
      .map(([key, value]) =>
        `<li><strong class="panel-anatomy-key">${escapeHtml(key)}</strong>` +
        `<span class="panel-anatomy-value">${escapeHtml(stringify(value))}</span></li>`
      )
      .join('');
    return `<ul class="panel-list panel-anatomy-list">${pairs}</ul>`;
  }
  return `<p class="panel-anatomy-text">${escapeHtml(stringify(anatomy))}</p>`;
}

/** Anatomi listesindeki tek bir öğe. */
function renderAnatomyItem(item) {
  if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') {
    return escapeHtml(String(item));
  }
  if (item && typeof item === 'object') {
    const label = item.label ?? item.name ?? item.title ?? null;
    const value = item.value ?? item.text ?? null;
    if (label !== null || value !== null) {
      return (
        (label !== null ? `<strong class="panel-anatomy-key">${escapeHtml(stringify(label))}</strong>` : '') +
        (value !== null ? `<span class="panel-anatomy-value">${escapeHtml(stringify(value))}</span>` : '')
      );
    }
    return escapeHtml(stringify(item));
  }
  return escapeHtml(stringify(item));
}

/**
 * Bir eylem düğmesi için olası "click" işleyicisini bulur.
 */
function findActionHandler(action) {
  const candidates = ['onClick', 'onAction', 'handler', 'callback', 'onPress', 'action'];
  for (const key of candidates) {
    if (typeof action[key] === 'function') return action[key];
  }
  return null;
}

/**
 * extraActions ekler. Desteklenen şekiller:
 *  - { label|text|title|name, onClick|onAction|handler|callback|onPress|action, className?, title?, disabled? }
 *  - string (etiketli, işleyicisiz düğme)
 *  - DOM düğümü (olduğu gibi eklenir)
 *  - tek nesne veya dizi
 */
function appendExtraActions(footer, extraActions) {
  if (!footer || extraActions === null || extraActions === undefined) return;
  const list = Array.isArray(extraActions) ? extraActions : [extraActions];
  for (const action of list) {
    if (action === null || action === undefined) continue;
    if (isDomNode(action)) {
      footer.appendChild(action);
      continue;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'panel-btn panel-btn--extra';
    if (typeof action === 'string') {
      button.textContent = action;
      footer.appendChild(button);
      continue;
    }
    if (typeof action !== 'object') continue;
    const label = action.label ?? action.text ?? action.title ?? action.name ?? '';
    button.textContent = stringify(label); // textContent -> otomatik kaçış
    if (isPresent(action.className)) {
      for (const cls of stringify(action.className).split(/\s+/)) {
        if (cls) button.classList.add(cls);
      }
    }
    if (isPresent(action.title)) button.setAttribute('title', stringify(action.title));
    if (action.disabled) button.disabled = true;
    const handler = findActionHandler(action);
    if (handler) {
      button.addEventListener('click', (event) => handler(event, action));
    }
    footer.appendChild(button);
  }
}

/**
 * Bileşen bilgi panelini render eder.
 *
 * @param {HTMLElement} containerEl hedef kapsayıcı öğe
 * @param {object|null} info COMPONENT_INFO kaydı:
 *   { key, title, short, category, whatItDoes, technical: [{label, value}],
 *     exampleProducts, notes, anatomy }
 *   null/undefined -> Türkçe yer tutucu mesaj
 * @param {object} [options]
 * @param {string} [options.instanceName] tıklanan spesifik obje adı
 *   (ör. "Sol Diz Eklemi · motor")
 * @param {Function} [options.onClose] "✕ Kapat" düğmesine basılınca çağrılır
 * @param {Function} [options.onFocus] "🎯 Odaklan" düğmesine basılınca çağrılır
 * @param {Array|object} [options.extraActions] ek eylem düğmeleri
 */
export function renderPanel(containerEl, info, options) {
  if (!containerEl) return;
  const opts = options || {};
  const onClose = typeof opts.onClose === 'function' ? opts.onClose : null;
  const onFocus = typeof opts.onFocus === 'function' ? opts.onFocus : null;
  const instanceName = isPresent(opts.instanceName) ? stringify(opts.instanceName) : null;

  // Kapsayıcıyı temizle (önceki içerik ve listener'lar kalksın)
  containerEl.innerHTML = '';

  let inner;
  let isEmpty = false;

  if (!info || typeof info !== 'object') {
    // Bilgi yok: Türkçe yer tutucu mesaj
    isEmpty = true;
    const instanceHtml = instanceName
      ? `<p class="panel-instance" data-instance-name="${escapeHtml(instanceName)}">${escapeHtml(instanceName)}</p>`
      : '';
    inner =
      `<header class="panel-header">` +
      `<h2 class="panel-title">${UNKNOWN_TITLE}</h2>` +
      instanceHtml +
      `</header>` +
      `<p class="panel-placeholder" role="status">${EMPTY_MESSAGE}</p>`;
  } else {
    const title = isPresent(info.title) ? stringify(info.title) : (isPresent(info.key) ? stringify(info.key) : UNKNOWN_TITLE);
    const short = isPresent(info.short) ? stringify(info.short) : '';
    const categoryRaw = isPresent(info.category) ? stringify(info.category).trim() : '';
    const categoryLabel = categoryRaw ? (CATEGORY_LABELS_TR[categoryRaw] || categoryRaw) : '';

    // ---- Başlık: başlık + kategori rozeti + örnek ad + kısa açıklama ----
    const badgeHtml = categoryLabel
      ? `<span class="panel-badge panel-category" data-category="${escapeHtml(categoryRaw)}">${escapeHtml(categoryLabel)}</span>`
      : '';
    const instanceHtml = instanceName
      ? `<p class="panel-instance" data-instance-name="${escapeHtml(instanceName)}">${escapeHtml(instanceName)}</p>`
      : '';
    const shortHtml = short ? `<p class="panel-short">${escapeHtml(short)}</p>` : '';

    const header =
      `<header class="panel-header">` +
      `<div class="panel-title-row">` +
      `<h2 class="panel-title">${escapeHtml(title)}</h2>` +
      badgeHtml +
      `</div>` +
      instanceHtml +
      shortHtml +
      `</header>`;

    // ---- Ne işe yarar ----
    const whatSection =
      `<section class="panel-section panel-what">` +
      `<h3 class="panel-section-title">${SECTION_TITLES.whatItDoes}</h3>` +
      renderWhatItDoes(info.whatItDoes) +
      `</section>`;

    // ---- Teknik Detaylar ----
    const technicalSection =
      `<section class="panel-section panel-technical">` +
      `<h3 class="panel-section-title">${SECTION_TITLES.technical}</h3>` +
      renderTechnical(info.technical) +
      `</section>`;

    // ---- Örnek Ürünler ----
    const productsSection =
      `<section class="panel-section panel-products">` +
      `<h3 class="panel-section-title">${SECTION_TITLES.exampleProducts}</h3>` +
      renderExampleProducts(info.exampleProducts) +
      `</section>`;

    // ---- Notlar ----
    const notesSection =
      `<section class="panel-section panel-notes">` +
      `<h3 class="panel-section-title">${SECTION_TITLES.notes}</h3>` +
      renderNotes(info.notes) +
      `</section>`;

    // ---- Anatomi Karşılığı (varsa) ----
    const anatomySection = isPresent(info.anatomy)
      ? `<section class="panel-section panel-anatomy">` +
        `<h3 class="panel-section-title">${SECTION_TITLES.anatomy}</h3>` +
        renderAnatomyValue(info.anatomy) +
        `</section>`
      : '';

    inner = header + whatSection + technicalSection + productsSection + notesSection + anatomySection;
  }

  // ---- Eylem düğmeleri ----
  const wrapper = document.createElement('section');
  wrapper.className = isEmpty ? 'component-panel component-panel--empty' : 'component-panel';
  wrapper.innerHTML =
    inner +
    `<footer class="panel-actions">` +
    `<button type="button" class="panel-btn panel-btn--focus" data-action="focus">🎯 Odaklan</button>` +
    `<button type="button" class="panel-btn panel-btn--close" data-action="close">✕ Kapat</button>` +
    `</footer>`;

  containerEl.appendChild(wrapper);

  const footer = wrapper.querySelector('.panel-actions');
  const focusButton = wrapper.querySelector('[data-action="focus"]');
  const closeButton = wrapper.querySelector('[data-action="close"]');

  // Düğmeler kapsam içinde bağlanır; global listener eklenmez.
  if (focusButton) {
    focusButton.addEventListener('click', (event) => {
      if (onFocus) onFocus(event);
    });
  }
  if (closeButton) {
    closeButton.addEventListener('click', (event) => {
      if (onClose) onClose(event);
    });
  }

  appendExtraActions(footer, opts.extraActions);
}

export default renderPanel;
