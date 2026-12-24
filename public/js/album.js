const DATA_URLS = [
  '/data/fotos/manifest.json',
  './data/fotos/manifest.json',
  '/data.json',
  './data.json'
];
const TOTAL_PHOTOS = 30;
const PER_PAGE = 5;
const LAYOUT_CLASSES = ['', 'layout-2', 'layout-3'];
const SHUFFLE_ORDER = false;
const TURN_MS = 680;

const DEFAULT_PHOTOS = Array.from({ length: TOTAL_PHOTOS }, (_, idx) => {
  const num = idx + 1;
  const padded = String(num).padStart(2, '0');
  const ext = num <= 15 ? 'jpg' : 'jpeg';
  return {
    file: `album/foto-${padded}.${ext}`,
    caption: `Recuerdo ${num}`,
    page: Math.floor(idx / PER_PAGE) + 1
  };
});

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function resolvePhotoSrc(entry) {
  const raw = String(entry?.src || entry?.url || entry?.path || entry?.file || '').trim();
  if (!raw) return '';
  if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('data:')) {
    return raw;
  }
  const clean = raw.replace(/^(\.\/|\/)+/, '');
  if (clean.startsWith('fotos/')) return `/${clean}`;
  return `/fotos/${clean}`;
}

function buildFallbackCandidates(src) {
  if (!src || src.startsWith('data:') || /^https?:/i.test(src)) return [];
  const match = src.match(/^(.*)\.(jpe?g|png|webp)$/i);
  if (!match) return [];
  const base = match[1];
  const currentExt = match[2].toLowerCase();
  return ['jpg', 'jpeg', 'webp']
    .filter((ext) => ext !== currentExt)
    .map((ext) => `${base}.${ext}`);
}

function hasValidPhotoPaths(list) {
  return Array.isArray(list) && list.some((item) => {
    const raw = String(item?.src || item?.url || item?.path || item?.file || '').trim();
    return raw.length > 0;
  });
}

async function loadAlbumPhotos() {
  for (const url of DATA_URLS) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) continue;
      const data = await res.json();
      const list = Array.isArray(data?.photos)
        ? data.photos
        : Array.isArray(data?.album)
          ? data.album
          : null;
      if (hasValidPhotoPaths(list)) return list;
    } catch {
      // Siguiente origen o fallback
    }
  }
  return DEFAULT_PHOTOS;
}

function normalizeAndOrderPhotos(rawPhotos) {
  const base = rawPhotos.length > 0 ? rawPhotos : DEFAULT_PHOTOS;
  const hasExplicitOrder = base.some((item) => typeof item?.order === 'number');
  const ordered = hasExplicitOrder
    ? base
        .map((item, idx) => ({ item, idx, order: typeof item?.order === 'number' ? item.order : idx }))
        .sort((a, b) => a.order - b.order || a.idx - b.idx)
        .map((x) => x.item)
    : base;

  const finalList = SHUFFLE_ORDER ? shuffleArray(ordered) : ordered;

  return finalList.map((item, idx) => ({
    src: resolvePhotoSrc(item),
    caption: String(item?.caption || `Recuerdo ${idx + 1}`).trim(),
    page: Number(item?.page) > 0 ? Math.floor(Number(item.page)) : undefined
  }));
}

function groupIntoPages(photos) {
  const hasExplicitPages = photos.some((p) => typeof p.page === 'number');
  if (hasExplicitPages) {
    const map = new Map();
    photos.forEach((photo, idx) => {
      const pageNum = photo.page || Math.floor(idx / PER_PAGE) + 1;
      if (!map.has(pageNum)) map.set(pageNum, []);
      map.get(pageNum).push(photo);
    });
    const maxPage = Math.max(Math.ceil(TOTAL_PHOTOS / PER_PAGE), ...Array.from(map.keys()));
    const pages = [];
    for (let p = 1; p <= maxPage; p += 1) {
      pages.push({ page: p, items: map.get(p) || [] });
    }
    return pages;
  }

  const totalPages = Math.max(1, Math.ceil(photos.length / PER_PAGE));
  const pages = [];
  for (let p = 0; p < totalPages; p += 1) {
    pages.push({
      page: p + 1,
      items: photos.slice(p * PER_PAGE, (p + 1) * PER_PAGE)
    });
  }
  return pages;
}

function openLightbox(photo) {
  let dlg = document.getElementById('album-photo-dialog');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'album-photo-dialog';
    dlg.innerHTML = `
      <figure style="margin:0">
        <img id="album-dlg-img" alt="" style="max-width:100%;max-height:72dvh;object-fit:contain;border-radius:8px" />
        <figcaption id="album-dlg-cap" style="margin-top:.5rem;text-align:center"></figcaption>
      </figure>
      <div style="margin-top:.75rem;display:flex;justify-content:center">
        <button type="button" id="album-dlg-close">Cerrar</button>
      </div>`;
    dlg.querySelector('#album-dlg-close').onclick = () => dlg.close();
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
    document.body.append(dlg);
  }
  dlg.querySelector('#album-dlg-img').src = photo.src;
  dlg.querySelector('#album-dlg-img').alt = photo.caption;
  dlg.querySelector('#album-dlg-cap').textContent = photo.caption;
  dlg.showModal();
}

function ensureAlbumContainers() {
  let panel =
    document.getElementById('panel-album') ||
    document.querySelector('[data-panel="album"]');

  if (!panel) {
    const app = document.querySelector('.app-screen') || document.body;
    panel = document.createElement('section');
    panel.id = 'panel-album';
    panel.className = 'panel active';
    app.append(panel);
  }

  let book = panel.querySelector('.book');
  if (!book) {
    const grid = document.createElement('div');
    grid.className = 'album-grid';
    const wrap = document.createElement('div');
    wrap.className = 'album-book';
    book = document.createElement('div');
    book.className = 'book';
    wrap.append(book);
    grid.append(wrap);
    panel.append(grid);
  }

  return { panel, book };
}

function attachImageWithFallback(card, photo, pageIdx, idx) {
  const candidates = [photo.src, ...buildFallbackCandidates(photo.src)].filter(Boolean);
  if (candidates.length === 0) {
    const hueco = document.createElement('div');
    hueco.className = 'hueco';
    card.append(hueco);
    return;
  }

  const img = document.createElement('img');
  let attempt = 0;
  img.src = candidates[0];
  img.alt = photo.caption;
  img.decoding = 'async';
  if (pageIdx > 0 || idx > 1) img.loading = 'lazy';

  img.addEventListener('error', () => {
    attempt += 1;
    if (attempt < candidates.length) {
      img.src = candidates[attempt];
      return;
    }
    const hueco = document.createElement('div');
    hueco.className = 'hueco';
    img.replaceWith(hueco);
  });

  card.append(img);
}

export async function initAlbum() {
  const { panel, book } = ensureAlbumContainers();

  const rawPhotos = await loadAlbumPhotos();
  const photos = normalizeAndOrderPhotos(rawPhotos);
  const pages = groupIntoPages(photos);
  const totalPages = pages.length;

  let nav =
    panel.querySelector('.book-nav') ||
    book.parentElement?.querySelector('.book-nav');
  if (!nav) {
    nav = document.createElement('div');
    nav.className = 'book-nav';
    nav.innerHTML = `
      <button type="button" id="album-prev-btn">Anterior</button>
      <span class="book-indicator" id="album-indicator">Portada</span>
      <button type="button" id="album-next-btn">Siguiente</button>`;
    book.parentElement?.append(nav) || book.after(nav);
  }

  const prevBtn = nav.querySelector('#album-prev-btn') || nav.firstElementChild;
  const nextBtn = nav.querySelector('#album-next-btn') || nav.lastElementChild;
  let indicator = nav.querySelector('#album-indicator') || nav.querySelector('.book-indicator');
  if (!indicator && prevBtn && nextBtn) {
    indicator = document.createElement('span');
    indicator.className = 'book-indicator';
    prevBtn.after(indicator);
  }

  const sheets = [];

  const coverSheet = document.createElement('div');
  coverSheet.className = 'sheet is-active';
  coverSheet.innerHTML = `
    <div class="cover">
      <span class="eyebrow">18 años</span>
      <strong>Álbum de Valentina</strong>
      <span class="eyebrow">${photos.length} recuerdos · ${totalPages} hojas</span>
    </div>`;
  sheets.push(coverSheet);

  pages.forEach((pageObj, pageIdx) => {
    const sheet = document.createElement('div');
    sheet.className = 'sheet';

    const pageEl = document.createElement('div');
    pageEl.className = 'page';

    const grid = document.createElement('div');
    const layoutMod = LAYOUT_CLASSES[pageIdx % LAYOUT_CLASSES.length];
    grid.className = layoutMod ? `page-grid ${layoutMod}` : 'page-grid';

    pageObj.items.forEach((photo, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'polaroid';

      attachImageWithFallback(card, photo, pageIdx, idx);

      const cap = document.createElement('span');
      cap.textContent = photo.caption;
      card.append(cap);

      card.addEventListener('click', () => {
        if (photo.src) openLightbox(photo);
      });

      grid.append(card);
    });

    const folio = document.createElement('div');
    folio.className = 'folio';
    folio.textContent = `Página ${pageObj.page} de ${totalPages}`;

    pageEl.append(grid, folio);
    sheet.append(pageEl);
    sheets.push(sheet);
  });

  const totalSheets = sheets.length;
  book.replaceChildren(...sheets);

  let turnedCount = 0;
  let turnTimer = null;

  const syncBook = (prevIndex = turnedCount) => {
    clearTimeout(turnTimer);
    sheets.forEach((sheet, i) => {
      const isActive = i === turnedCount;
      const isTurned = i < turnedCount;
      const wasLeaving = i === prevIndex && prevIndex !== turnedCount;

      sheet.classList.toggle('is-active', isActive);
      sheet.classList.toggle('turned', isTurned);
      sheet.classList.toggle('is-turning', wasLeaving);
      sheet.style.zIndex = isActive
        ? String(totalSheets + 2)
        : wasLeaving
          ? String(totalSheets + 1)
          : String(totalSheets - i);
    });

    turnTimer = setTimeout(() => {
      sheets.forEach((sheet) => sheet.classList.remove('is-turning'));
    }, TURN_MS);

    if (indicator) {
      indicator.textContent = turnedCount === 0
        ? 'Portada'
        : `Hoja ${turnedCount} de ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = turnedCount === 0;
    if (nextBtn) nextBtn.disabled = turnedCount >= totalSheets - 1;
  };

  const goTo = (nextIndex) => {
    const clamped = Math.max(0, Math.min(totalSheets - 1, nextIndex));
    if (clamped === turnedCount) return;
    const prev = turnedCount;
    turnedCount = clamped;
    syncBook(prev);
  };

  if (prevBtn) prevBtn.onclick = () => goTo(turnedCount - 1);
  if (nextBtn) nextBtn.onclick = () => goTo(turnedCount + 1);

  let touchStartX = 0;
  book.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0]?.clientX || 0;
  }, { passive: true });

  book.addEventListener('touchend', (e) => {
    const endX = e.changedTouches[0]?.clientX || 0;
    const dx = endX - touchStartX;
    if (Math.abs(dx) < 45) return;
    if (dx < 0) goTo(turnedCount + 1);
    else goTo(turnedCount - 1);
  }, { passive: true });

  syncBook(0);
}

export const initAlbumView = initAlbum;
export const renderAlbum = initAlbum;
export default initAlbum;