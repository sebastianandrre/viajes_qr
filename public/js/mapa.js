const STORAGE_KEY = 'viajes_valentina_v1';
const DATA_URL = './data/continents-svg.json';
const REGION_ORDER = ['Sudamérica', 'Centroamérica', 'Norteamérica', 'Europa'];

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
    // Modo privado
  }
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
      </div>`;
    regionsBar.after(stage);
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
    directory
  };
}

function buildExtrusionSvg(region, continent, state, onSelect) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', continent.viewBox);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Mapa de ${region}`);

  // Sombra proyectada en el suelo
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

  // Grosor lateral extruido (capas apiladas en un solo bloque para no desfasar fronteras)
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

  // Tapa superior interactiva por país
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
    g.addEventListener('click', () => onSelect(item));
    surfaceGroup.append(g);

    const label = document.createElementNS(ns, 'text');
    label.setAttribute('class', `map-label status-${status}`);
    label.setAttribute('x', item.x);
    label.setAttribute('y', item.y);
    label.textContent = item.name;
    labelGroup.append(label);
  }

  svg.append(surfaceGroup, labelGroup);
  return svg;
}

export async function initMap() {
  const panel = document.getElementById('panel-mapa');
  if (!panel) return;
  if (mounted && panel.querySelector('.continent-sheet')) return;

  const { regionsBar, deck, prevBtn, nextBtn, directory } = ensureScaffold(panel);

  let continentsData = null;
  try {
    const res = await fetch(DATA_URL, { cache: 'no-store' });
    if (res.ok) continentsData = await res.json();
  } catch {
    continentsData = null;
  }

  if (!continentsData) {
    deck.innerHTML = '<p style="padding:2rem;color:#1f2429">Genera <code>public/data/continents-svg.json</code> con <code>python3 scripts/build_continents_svg.py</code> para ver los continentes con costas reales.</p>';
    return;
  }

  const state = loadState();
  const regions = REGION_ORDER.filter(r => continentsData[r]?.shapes?.length);
  let activeIndex = 0;

  let dialog = document.getElementById('country-trip-dialog');
  if (!dialog) {
    dialog = document.createElement('dialog');
    dialog.id = 'country-trip-dialog';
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
      <div style="margin-top:.8rem;display:flex;gap:.5rem;justify-content:center">
        <button type="button" id="m-save">Guardar</button>
        <button type="button" id="m-close">Cerrar</button>
      </div>`;
    document.body.append(dialog);
  }

  let currentCode = null;
  const openCountryModal = (item) => {
    currentCode = item.code;
    dialog.querySelector('#m-flag').textContent = item.flag;
    dialog.querySelector('#m-title').textContent = item.name;
    const entry = state[item.code] || { status: 'none', note: '' };
    dialog.querySelector('#m-note').value = entry.note || '';
    dialog.querySelectorAll('[data-status]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.status === (entry.status || 'none'));
      btn.onclick = () => {
        dialog.querySelectorAll('[data-status]').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      };
    });
    dialog.showModal();
  };

  dialog.querySelector('#m-close').onclick = () => dialog.close();
  dialog.querySelector('#m-save').onclick = () => {
    if (!currentCode) return;
    const chosen = dialog.querySelector('[data-status].is-active')?.dataset.status || 'none';
    const note = dialog.querySelector('#m-note').value.trim();
    state[currentCode] = { status: chosen, note };
    saveState(state);
    dialog.close();
    renderAll();
  };

  const updateControls = () => {
    regionsBar.querySelectorAll('button').forEach((btn, i) => btn.classList.toggle('on', i === activeIndex));
    if (prevBtn) prevBtn.disabled = activeIndex === 0;
    if (nextBtn) nextBtn.disabled = activeIndex === regions.length - 1;
  };

  const goToRegion = (index, smooth = true) => {
    activeIndex = Math.max(0, Math.min(regions.length - 1, index));
    const sheet = deck.children[activeIndex];
    if (sheet) deck.scrollTo({ left: sheet.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
    updateControls();
  };

  const renderAll = () => {
    regionsBar.replaceChildren(...regions.map((region, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = region;
      btn.onclick = () => goToRegion(idx);
      return btn;
    }));

    deck.replaceChildren(...regions.map(region => {
      const sheet = document.createElement('div');
      sheet.className = 'continent-sheet';
      sheet.dataset.region = region;
      sheet.append(buildExtrusionSvg(region, continentsData[region], state, openCountryModal));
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

  let scrollTimer = null;
  deck.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const width = deck.clientWidth || 1;
      activeIndex = Math.max(0, Math.min(regions.length - 1, Math.round(deck.scrollLeft / width)));
      updateControls();
    }, 80);
  }, { passive: true });

  renderAll();
  mounted = true;
}

export const initMapa = initMap;
export const renderMapa = initMap;
export const mountMapa = initMap;
export default initMap;