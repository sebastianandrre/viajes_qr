const DATA_URLS = ['./data.json', './data/fotos/manifest.json'];
const TOTAL_PHOTOS = 30;
const PER_PAGE = 5;
const LAYOUT_CLASSES = ['', 'layout-2', 'layout-3'];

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

function resolvePhotoSrc(entry) {
  const raw = String(entry?.src || entry?.url || entry?.path || entry?.file || '').trim();
  if (!raw) return '';
  if (
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('data:') ||
    raw.startsWith('/') ||
    raw.startsWith('./')
  ) {
    return raw;
  }
  return `./fotos/${raw.replace(/^\/+/, '')}`;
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
      if (list && list.length > 0) return list;
    } catch {
      // Continuar con el siguiente origen o fallback
    }
  }
  return DEFAULT_PHOTOS;
}

function groupByPage(photos) {
  const map = new Map();

  photos.forEach((item, index) => {
    const pageNum = Number(item?.page) > 0
      ? Math.floor(Number(item.page))
      : Math.floor(index / PER_PAGE) + 1;
    if (!map.has(pageNum)) map.set(pageNum, []);
    map.get(pageNum).push({
      src: resolvePhotoSrc(item),
      caption: item?.caption || `Recuerdo ${index + 1}`
    });
  });

  const maxPage = Math.max(
    Math.ceil(TOTAL_PHOTOS / PER_PAGE),
    ...Array.from(map.keys())
  );

  const pages = [];
  for (let p = 1; p <= maxPage; p++) {
    pages.push({ page: p, items: map.get(p) || [] });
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
        <img id="album-dlg-img" alt="" />
        <figcaption id="album-dlg-cap"></figcaption>
      </figure>
      <div style="margin-top:.75rem">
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

export async function initAlbum() {
  const { panel, book } = ensureAlbumContainers();

  const rawPhotos = await loadAlbumPhotos();
  const pages = groupByPage(rawPhotos);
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
    book.after(nav);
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

  // Portada
  const coverSheet = document.createElement('div');
  coverSheet.className = 'sheet is-active';
  coverSheet.innerHTML = `
    <div class="cover">
      <span class="eyebrow">18 años</span>
      <strong>Álbum de Valentina</strong>
      <span class="eyebrow">${rawPhotos.length} recuerdos · ${totalPages} hojas</span>
    </div>`;
  sheets.push(coverSheet);

  // Hojas 1..6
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

      if (photo.src) {
        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.caption;
        img.decoding = 'async';
        if (pageIdx > 0 || idx > 1) img.loading = 'lazy';
        img.addEventListener('error', () => {
          const hueco = document.createElement('div');
          hueco.className = 'hueco';
          img.replaceWith(hueco);
        }, { once: true });
        card.append(img);
      } else {
        const hueco = document.createElement('div');
        hueco.className = 'hueco';
        card.append(hueco);
      }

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

  const syncBook = () => {
    sheets.forEach((sheet, i) => {
      const isActive = i === turnedCount;
      const isTurned = i < turnedCount;
      sheet.classList.toggle('is-active', isActive);
      sheet.classList.toggle('turned', isTurned);
      sheet.style.display = isActive ? 'block' : 'none';
      sheet.style.opacity = isActive ? '1' : '0';
      sheet.style.visibility = isActive ? 'visible' : 'hidden';
      sheet.style.pointerEvents = isActive ? 'auto' : 'none';
      sheet.style.transform = isTurned ? 'rotateY(-100deg)' : 'rotateY(0deg)';
      sheet.style.zIndex = isActive ? String(totalSheets + 2) : String(totalSheets - i);
    });

    if (indicator) {
      indicator.textContent = turnedCount === 0
        ? 'Portada'
        : `Hoja ${turnedCount} de ${totalPages}`;
    }
    if (prevBtn) prevBtn.disabled = turnedCount === 0;
    if (nextBtn) nextBtn.disabled = turnedCount >= totalSheets - 1;
  };

  if (prevBtn) {
    prevBtn.onclick = () => {
      if (turnedCount > 0) {
        turnedCount -= 1;
        syncBook();
      }
    };
  }

  if (nextBtn) {
    nextBtn.onclick = () => {
      if (turnedCount < totalSheets - 1) {
        turnedCount += 1;
        syncBook();
      }
    };
  }

  let touchStartX = 0;
  book.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0]?.clientX || 0;
  }, { passive: true });

  book.addEventListener('touchend', (e) => {
    const endX = e.changedTouches[0]?.clientX || 0;
    const dx = endX - touchStartX;
    if (Math.abs(dx) < 45) return;
    if (dx < 0 && turnedCount < totalSheets - 1) {
      turnedCount += 1;
      syncBook();
    } else if (dx > 0 && turnedCount > 0) {
      turnedCount -= 1;
      syncBook();
    }
  }, { passive: true });

  syncBook();
}

export const initAlbumView = initAlbum;
export const renderAlbum = initAlbum;
export default initAlbum;