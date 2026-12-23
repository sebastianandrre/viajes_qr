const STORAGE_KEY = 'viajes_valentina_v1';
const DATA_URL = './data/continents-svg.json';
const REGION_ORDER = [
  'Sudamérica',
  'Centroamérica',
  'Norteamérica',
  'Europa',
  'África',
  'Asia',
  'Oceanía'
];

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = 0.35;

let mounted = false;

function loadState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignorar en modo privado o si se excede la cuota
  }
}

function ensureVerticalScrubber() {
  let rail = document.getElementById('side-scroll-rail');
  if (rail) return rail;

  rail = document.createElement('div');
  rail.id = 'side-scroll-rail';
  rail.className = 'side-scroll-rail';
  rail.setAttribute('aria-label', 'Desplazamiento vertical');
  rail.innerHTML = `
    <div class="side-scroll-track">
      <div id="side-scroll-thumb" class="side-scroll-thumb" role="slider" tabindex="0" aria-label="Subir o bajar"></div>
    </div>`;
  document.body.append(rail);
  return rail;
}

function initVerticalScrubber() {
  const rail = ensureVerticalScrubber();
  const track = rail.querySelector('.side-scroll-track');
  const thumb = rail.querySelector('#side-scroll-thumb');
  let dragging = false;

  const getMaxScroll = () =>
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  const syncThumb = () => {
    const maxScroll = getMaxScroll();
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    const trackH = track.clientHeight || 1;
    const thumbH = thumb.offsetHeight || 60;
    const top = ratio * Math.max(0, trackH - thumbH);
    thumb.style.transform = `translateY(${top.toFixed(1)}px)`;
    thumb.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    rail.classList.toggle('is-idle', maxScroll <= 24);
  };

  const scrollFromClientY = (clientY) => {
    const rect = track.getBoundingClientRect();
    const thumbH = thumb.offsetHeight || 60;
    const usable = Math.max(1, rect.height - thumbH);
    const pos = Math.max(0, Math.min(usable, clientY - rect.top - thumbH / 2));
    const ratio = pos / usable;
    window.scrollTo({ top: ratio * getMaxScroll(), behavior: 'auto' });
  };

  const onPointerDown = (e) => {
    e.preventDefault();
    dragging = true;
    thumb.setPointerCapture?.(e.pointerId);
    rail.classList.add('is-dragging');
    scrollFromClientY(e.clientY);
  };

  thumb.addEventListener('pointerdown', onPointerDown);
  track.addEventListener('pointerdown', (e) => {
    if (e.target === thumb) return;
    onPointerDown(e);
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    scrollFromClientY(e.clientY);
  }, { passive: true });

  const stopDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    if (e?.pointerId != null && thumb.hasPointerCapture?.(e.pointerId)) {
      thumb.releasePointerCapture(e.pointerId);
    }
    rail.classList.remove('is-dragging');
  };

  window.addEventListener('pointerup', stopDrag);
  window.addEventListener('pointercancel', stopDrag);
  window.addEventListener('scroll', syncThumb, { passive: true });
  window.addEventListener('resize', syncThumb, { passive: true });

  requestAnimationFrame(syncThumb);
}

function ensureScaffold(panel) {
  let regionsBar = panel.querySelector('.regions');
  if (!regionsBar) {
    regionsBar = document.createElement('div');
    regionsBar.className = 'regions';
    panel.querySelector('.map-note')?.after(regionsBar);
  }

  let stage = panel.querySelector('.map-stage');
  if (!stage) {
    stage = document.createElement('div');
    stage.className = 'map-stage';
    stage.innerHTML = `
      <div class="map-paper">
        <div id="continent-deck" class="continent-deck" aria-live="polite"></div>
        <button id="prev-region-btn" class="region-arrow prev" type="button" aria-label="Continente anterior">←</button>
        <button id="next-region-btn" class="region-arrow next" type="button" aria-label="Siguiente continente">→</button>
        <div class="map-controls" aria-label="Controles de zoom">
          <button id="zoom-in-btn" type="button" aria-label="Acercar mapa">+</button>
          <button id="zoom-out-btn" type="button" aria-label="Alejar mapa">−</button>
          <button id="zoom-reset-btn" type="button" aria-label="Restablecer zoom">1x</button>
        </div>
      </div>`;
    regionsBar.after(stage);
  } else {
    const paper = stage.querySelector('.map-paper');
    if (paper && !paper.querySelector('.map-controls')) {
      const controls = document.createElement('div');
      controls.className = 'map-controls';
      controls.setAttribute('aria-label', 'Controles de zoom');
      controls.innerHTML = `
        <button id="zoom-in-btn" type="button" aria-label="Acercar mapa">+</button>
        <button id="zoom-out-btn" type="button" aria-label="Alejar mapa">−</button>
        <button id="zoom-reset-btn" type="button" aria-label="Restablecer zoom">1x</button>`;
      paper.append(controls);
    }
  }

  let directory = panel.querySelector('.countries-directory');
  if (!directory) {
    directory = document.createElement('div');
    directory.className = 'countries-directory';
    stage.after(directory);
  }

  return {
    regionsBar,
    deck: panel.querySelector('#continent-deck'),
    prevBtn: panel.querySelector('#prev-region-btn'),
    nextBtn: panel.querySelector('#next-region-btn'),
    zoomInBtn: panel.querySelector('#zoom-in-btn'),
    zoomOutBtn: panel.querySelector('#zoom-out-btn'),
    zoomResetBtn: panel.querySelector('#zoom-reset-btn'),
    directory
  };
}

function buildExtrusionSvg(region, continent, state, onSelect) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', continent.viewBox);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Mapa de ${region}`);

  const shadowGroup = document.createElementNS(ns, 'g');
  shadowGroup.setAttribute('transform', 'translate(0,16)');
  shadowGroup.setAttribute('opacity', '0.32');
  for (const item of continent.shapes) {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', item.d);
    p.setAttribute('fill', '#11161c');
    shadowGroup.append(p);
  }
  svg.append(shadowGroup);

  const steps = 7;
  for (let s = steps; s >= 1; s--) {
    const layer = document.createElementNS(ns, 'g');
    const dy = (s * 1.6).toFixed(1);
    const tone = Math.round(92 + (steps - s) * 14);
    layer.setAttribute('transform', `translate(0,${dy})`);
    layer.setAttribute('fill', `rgb(${tone},${tone + 4},${tone + 8})`);
    for (const item of continent.shapes) {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', item.d);
      layer.append(p);
    }
    svg.append(layer);
  }

  const surfaceGroup = document.createElementNS(ns, 'g');
  surfaceGroup.setAttribute('class', 'land');

  const labelGroup = document.createElementNS(ns, 'g');

  for (const item of continent.shapes) {
    const status = state[item.code]?.status || 'none';

    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', `country status-${status}`);
    g.setAttribute('data-country', item.code);
    g.style.cursor = 'pointer';

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', item.d);
    g.append(path);
    g.addEventListener('click', (e) => {
      if (g.dataset.dragged === '1') {
        g.dataset.dragged = '0';
        return;
      }
      e.stopPropagation();
      onSelect(item);
    });
    surfaceGroup.append(g);

    const label = document.createElementNS(ns, 'text');
    const compact = item.name.length > 12;
    label.setAttribute('class', `map-label status-${status}${compact ? ' is-compact' : ''}`);
    label.setAttribute('x', item.x);
    label.setAttribute('y', item.y);
    label.textContent = item.name;
    labelGroup.append(label);
  }

  svg.append(surfaceGroup, labelGroup);
  return svg;
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export async function initMap() {
  const panel = document.getElementById('panel-mapa');
  if (!panel) return;
  if (mounted && panel.querySelector('.continent-sheet')) return;

  const {
    regionsBar,
    deck,
    prevBtn,
    nextBtn,
    zoomInBtn,
    zoomOutBtn,
    zoomResetBtn,
    directory
  } = ensureScaffold(panel);

  let continentsData = null;
  try {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (res.ok) continentsData = await res.json();
  } catch {
    continentsData = null;
  }

  if (!continentsData) {
    deck.innerHTML =
      '<p style="padding:2rem;color:#1f2429">Genera <code>public/data/continents-svg.json</code> con <code>python3 scripts/build_continents_svg.py</code> para ver los continentes con costas reales.</p>';
    return;
  }

  const state = loadState();
  const jsonRegions = Object.keys(continentsData).filter(
    (r) => Array.isArray(continentsData[r]?.shapes) && continentsData[r].shapes.length > 0
  );
  const regions = [
    ...REGION_ORDER.filter((r) => jsonRegions.includes(r)),
    ...jsonRegions.filter((r) => !REGION_ORDER.includes(r))
  ];
  let activeIndex = 0;

  const viewTransforms = regions.map(() => ({ scale: 1, tx: 0, ty: 0 }));

  const clampPan = (sheet, vt) => {
    if (vt.scale <= 1) {
      vt.scale = 1;
      vt.tx = 0;
      vt.ty = 0;
      return;
    }
    const maxX = (sheet.clientWidth * (vt.scale - 1)) / 2;
    const maxY = (sheet.clientHeight * (vt.scale - 1)) / 2;
    vt.tx = Math.max(-maxX, Math.min(maxX, vt.tx));
    vt.ty = Math.max(-maxY, Math.min(maxY, vt.ty));
  };

  const applyTransform = (index = activeIndex) => {
    const sheets = Array.from(deck.children);
    sheets.forEach((sheet, i) => {
      const svg = sheet.querySelector('svg');
      const vt = viewTransforms[i] || { scale: 1, tx: 0, ty: 0 };
      clampPan(sheet, vt);
      if (svg) {
        svg.style.transformOrigin = '50% 50%';
        svg.style.transform = `translate(${vt.tx.toFixed(1)}px, ${vt.ty.toFixed(1)}px) scale(${vt.scale.toFixed(2)})`;
        svg.classList.toggle('is-zoomed', vt.scale > 1);
      }
    });
    const currentZoom = viewTransforms[activeIndex]?.scale || 1;
    deck.style.scrollSnapType = currentZoom > 1 ? 'none' : 'x mandatory';
    if (zoomOutBtn) zoomOutBtn.disabled = currentZoom <= ZOOM_MIN;
    if (zoomInBtn) zoomInBtn.disabled = currentZoom >= ZOOM_MAX;
    if (zoomResetBtn) zoomResetBtn.textContent = `${currentZoom.toFixed(1).replace(/\.0$/, '')}x`;
  };

  const setZoom = (deltaOrExact) => {
    const vt = viewTransforms[activeIndex];
    const sheet = deck.children[activeIndex];
    if (!vt || !sheet) return;
    const next = deltaOrExact === 1
      ? 1
      : Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, vt.scale + deltaOrExact));
    vt.scale = Number(next.toFixed(2));
    if (vt.scale === 1) {
      vt.tx = 0;
      vt.ty = 0;
    }
    applyTransform(activeIndex);
  };

  let dialog = document.getElementById('country-trip-dialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'country-trip-dialog';
    dialog.className = 'mini';
    dialog.innerHTML = `
      <div class="country-modal-head">
        <span class="country-flag" id="m-flag"></span>
        <h3 id="m-title"></h3>
      </div>
      <p class="confirm-question">¿Cómo marcamos este destino?</p>
      <div class="confirm-actions">
        <button type="button" data-status="none">Sin marcar</button>
        <button type="button" data-status="wishlist">Pendiente</button>
        <button type="button" data-status="visited">Visitado</button>
      </div>
      <label class="trip-note-label" for="m-note">Recuerdo o plan</label>
      <textarea id="m-note" class="trip-note-input" rows="3" placeholder="Escribe una nota..."></textarea>
      <div style="margin-top:.75rem">
        <label class="add-photo">
          Agregar foto
          <input id="m-photo-input" type="file" accept="image/*" multiple hidden />
        </label>
      </div>
      <div id="m-photos" class="trip-photos"></div>
      <div style="margin-top:.85rem;display:flex;gap:.5rem;justify-content:center">
        <button type="button" id="m-save">Guardar</button>
        <button type="button" id="m-close">Cerrar</button>
      </div>`;
    document.body.append(dialog);
  }

  let currentCode = null;
  let draftPhotos = [];

  const renderDialogPhotos = () => {
    const container = dialog.querySelector('#m-photos');
    container.replaceChildren(...draftPhotos.map((src, idx) => {
      const fig = document.createElement('figure');
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'Foto del destino';
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = 'Quitar';
      del.onclick = () => {
        draftPhotos.splice(idx, 1);
        renderDialogPhotos();
      };
      fig.append(img, del);
      return fig;
    }));
  };

  const openCountryModal = (item) => {
    currentCode = item.code;
    dialog.querySelector('#m-flag').textContent = item.flag;
    dialog.querySelector('#m-title').textContent = item.name;
    const entry = state[item.code] || { status: 'none', note: '', photos: [] };
    dialog.querySelector('#m-note').value = entry.note || '';
    draftPhotos = Array.isArray(entry.photos) ? [...entry.photos] : [];
    renderDialogPhotos();
    dialog.querySelectorAll('[data-status]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.status === (entry.status || 'none'));
      btn.onclick = () => {
        dialog.querySelectorAll('[data-status]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      };
    });
    dialog.showModal();
  };

  const photoInput = dialog.querySelector('#m-photo-input');
  photoInput.onchange = async () => {
    const files = Array.from(photoInput.files || []);
    for (const file of files) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        if (dataUrl) draftPhotos.push(dataUrl);
      } catch {
        // Ignorar archivo ilegible
      }
    }
    photoInput.value = '';
    renderDialogPhotos();
  };

  dialog.querySelector('#m-close').onclick = () => dialog.close();
  dialog.querySelector('#m-save').onclick = () => {
    if (!currentCode) return;
    const chosen = dialog.querySelector('[data-status].is-active')?.dataset.status || 'none';
    const note = dialog.querySelector('#m-note').value.trim();
    state[currentCode] = { status: chosen, note, photos: draftPhotos };
    saveState(state);
    dialog.close();
    renderAll();
  };

  const updateControls = () => {
    regionsBar.querySelectorAll('button').forEach((btn, i) => {
      btn.classList.toggle('on', i === activeIndex);
    });
    if (prevBtn) prevBtn.disabled = activeIndex === 0;
    if (nextBtn) nextBtn.disabled = activeIndex === regions.length - 1;
    applyTransform(activeIndex);
  };

  const goToRegion = (index, smooth = true) => {
    activeIndex = Math.max(0, Math.min(regions.length - 1, index));
    const sheet = deck.children[activeIndex];
    if (sheet) {
      deck.scrollTo({ left: sheet.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
    }
    updateControls();
  };

  const attachSheetPan = (sheet, index) => {
    const pointers = new Map();
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let baseTx = 0;
    let baseTy = 0;

    let pinching = false;
    let initialPinchDist = 0;
    let initialScale = 1;
    let initialMidX = 0;
    let initialMidY = 0;

    const getPinchMetrics = () => {
      const pts = Array.from(pointers.values());
      const [a, b] = pts;
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      return { dist, midX, midY };
    };

    const markCountriesDragged = () => {
      sheet.querySelectorAll('.country').forEach(c => {
        c.dataset.dragged = '1';
        setTimeout(() => { c.dataset.dragged = '0'; }, 120);
      });
    };

    sheet.addEventListener('pointerdown', (e) => {
      activeIndex = index;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      sheet.setPointerCapture?.(e.pointerId);

      const vt = viewTransforms[index] || { scale: 1, tx: 0, ty: 0 };

      if (pointers.size === 2) {
        dragging = false;
        pinching = true;
        moved = true;
        const { dist, midX, midY } = getPinchMetrics();
        initialPinchDist = Math.max(1, dist);
        initialScale = vt.scale;
        initialMidX = midX;
        initialMidY = midY;
        baseTx = vt.tx;
        baseTy = vt.ty;
        deck.style.scrollSnapType = 'none';
        return;
      }

      if (pointers.size === 1 && vt.scale > 1) {
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        baseTx = vt.tx;
        baseTy = vt.ty;
      }
    });

    sheet.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const vt = viewTransforms[index];
      if (!vt) return;

      if (pinching && pointers.size >= 2) {
        e.preventDefault();
        const { dist, midX, midY } = getPinchMetrics();
        const rawScale = initialScale * (dist / initialPinchDist);
        vt.scale = Number(Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, rawScale)).toFixed(2));
        vt.tx = baseTx + (midX - initialMidX);
        vt.ty = baseTy + (midY - initialMidY);
        applyTransform(index);
        return;
      }

      if (dragging && vt.scale > 1) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 6) moved = true;
        vt.tx = baseTx + dx;
        vt.ty = baseTy + dy;
        applyTransform(index);
      }
    }, { passive: false });

    const endPointer = (e) => {
      if (sheet.hasPointerCapture?.(e.pointerId)) {
        sheet.releasePointerCapture(e.pointerId);
      }
      pointers.delete(e.pointerId);

      if (pointers.size < 2) {
        pinching = false;
      }

      const vt = viewTransforms[index];
      if (pointers.size === 1 && vt && vt.scale > 1) {
        const remaining = Array.from(pointers.values())[0];
        dragging = true;
        startX = remaining.x;
        startY = remaining.y;
        baseTx = vt.tx;
        baseTy = vt.ty;
      } else {
        dragging = false;
      }

      if (moved) {
        markCountriesDragged();
        if (pointers.size === 0) moved = false;
      }

      if (pointers.size === 0) {
        deck.style.scrollSnapType = (vt?.scale || 1) > 1 ? 'none' : 'x mandatory';
      }
    };

    sheet.addEventListener('pointerup', endPointer);
    sheet.addEventListener('pointercancel', endPointer);

    sheet.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 4) return;
      e.preventDefault();
      activeIndex = index;
      setZoom(e.deltaY < 0 ? 0.25 : -0.25);
    }, { passive: false });
  };

  const renderAll = () => {
    regionsBar.replaceChildren(...regions.map((region, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = region;
      btn.onclick = () => goToRegion(idx);
      return btn;
    }));

    deck.replaceChildren(...regions.map((region, idx) => {
      const sheet = document.createElement('div');
      sheet.className = 'continent-sheet';
      sheet.dataset.region = region;
      sheet.append(buildExtrusionSvg(region, continentsData[region], state, openCountryModal));
      attachSheetPan(sheet, idx);
      return sheet;
    }));

    directory.replaceChildren(...regions.map(region => {
      const block = document.createElement('section');
      block.className = 'region-block';
      const h3 = document.createElement('h3');
      h3.textContent = region;
      const grid = document.createElement('div');
      grid.className = 'country-grid';

      for (const item of continentsData[region].shapes) {
        const status = state[item.code]?.status || 'none';
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `country-chip status-${status}`;
        chip.innerHTML = `<span class="chip-flag">${item.flag}</span><span class="chip-name">${item.name}</span><span class="chip-status">${status === 'visited' ? 'Listo' : status === 'wishlist' ? 'Meta' : ''}</span>`;
        chip.onclick = () => openCountryModal(item);
        grid.append(chip);
      }

      block.append(h3, grid);
      return block;
    }));

    goToRegion(activeIndex, false);
  };

  prevBtn?.addEventListener('click', () => goToRegion(activeIndex - 1));
  nextBtn?.addEventListener('click', () => goToRegion(activeIndex + 1));
  zoomInBtn?.addEventListener('click', () => setZoom(ZOOM_STEP));
  zoomOutBtn?.addEventListener('click', () => setZoom(-ZOOM_STEP));
  zoomResetBtn?.addEventListener('click', () => setZoom(1));

  let scrollTimer = null;
  deck.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const width = deck.clientWidth || 1;
      activeIndex = Math.max(0, Math.min(regions.length - 1, Math.round(deck.scrollLeft / width)));
      updateControls();
    }, 80);
  }, { passive: true });

  initVerticalScrubber();
  renderAll();
  mounted = true;
}

export const initMapa = initMap;
export const renderMapa = initMap;
export const mountMapa = initMap;
export default initMap;