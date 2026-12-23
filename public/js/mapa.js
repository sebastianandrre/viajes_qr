const STORAGE_KEY = 'viajes_valentina_v1';

const REGION_ORDER = [
  'Sudamérica',
  'Centroamérica',
  'Norteamérica',
  'Europa'
];

const DEFAULT_CONTINENTS = {
  Sudamérica: {
    viewBox: '0 0 420 520',
    shapes: [
      { code: 'CL', name: 'Chile', flag: '🇨🇱', x: 145, y: 390, d: 'M158 250 L170 250 L152 478 L138 476 Z' },
      { code: 'AR', name: 'Argentina', flag: '🇦🇷', x: 195, y: 385, d: 'M170 250 L238 278 L212 458 L152 478 Z' },
      { code: 'BR', name: 'Brasil', flag: '🇧🇷', x: 278, y: 215, d: 'M182 110 L315 112 L382 195 L320 315 L238 278 L175 190 Z' },
      { code: 'PE', name: 'Perú', flag: '🇵🇪', x: 138, y: 220, d: 'M116 155 L175 190 L165 265 L112 225 Z' },
      { code: 'CO', name: 'Colombia', flag: '🇨🇴', x: 148, y: 120, d: 'M122 65 L192 85 L175 155 L116 135 Z' },
      { code: 'UY', name: 'Uruguay', flag: '🇺🇾', x: 256, y: 368, d: 'M238 345 L275 352 L264 388 L232 378 Z' }
    ]
  },
  Centroamérica: {
    viewBox: '0 0 520 360',
    shapes: [
      { code: 'GT', name: 'Guatemala', flag: '🇬🇹', x: 135, y: 135, d: 'M85 110 L165 95 L168 155 L112 162 Z' },
      { code: 'BZ', name: 'Belice', flag: '🇧🇿', x: 185, y: 105, d: 'M165 95 L198 92 L202 142 L168 145 Z' },
      { code: 'HN', name: 'Honduras', flag: '🇭🇳', x: 225, y: 150, d: 'M168 145 L285 132 L272 178 L195 174 Z' },
      { code: 'SV', name: 'El Salvador', flag: '🇸🇻', x: 175, y: 185, d: 'M148 165 L198 168 L192 198 L145 192 Z' },
      { code: 'NI', name: 'Nicaragua', flag: '🇳🇮', x: 265, y: 205, d: 'M208 178 L312 176 L295 236 L225 228 Z' },
      { code: 'CR', name: 'Costa Rica', flag: '🇨🇷', x: 325, y: 265, d: 'M295 236 L362 252 L352 292 L288 278 Z' },
      { code: 'PA', name: 'Panamá', flag: '🇵🇦', x: 415, y: 302, d: 'M362 272 L478 286 L468 322 L354 306 Z' }
    ]
  },
  Norteamérica: {
    viewBox: '0 0 540 420',
    shapes: [
      { code: 'CA', name: 'Canadá', flag: '🇨🇦', x: 245, y: 120, d: 'M75 75 L340 42 L410 120 L355 195 L130 185 Z' },
      { code: 'US', name: 'Estados Unidos', flag: '🇺🇸', x: 255, y: 245, d: 'M110 190 L425 195 L408 292 L152 288 Z' },
      { code: 'MX', name: 'México', flag: '🇲🇽', x: 215, y: 338, d: 'M152 288 L285 302 L322 365 L235 376 Z' }
    ]
  },
  Europa: {
    viewBox: '0 0 520 420',
    shapes: [
      { code: 'IS', name: 'Islandia', flag: '🇮🇸', x: 105, y: 92, d: 'M72 78 L138 74 L132 112 L78 108 Z' },
      { code: 'GB', name: 'Reino Unido', flag: '🇬🇧', x: 175, y: 185, d: 'M150 142 L202 138 L208 228 L152 224 Z' },
      { code: 'ES', name: 'España', flag: '🇪🇸', x: 145, y: 315, d: 'M102 278 L192 276 L186 348 L104 342 Z' },
      { code: 'FR', name: 'Francia', flag: '🇫🇷', x: 218, y: 255, d: 'M186 222 L262 218 L256 292 L192 286 Z' },
      { code: 'IT', name: 'Italia', flag: '🇮🇹', x: 295, y: 318, d: 'M268 272 L308 278 L338 356 L306 364 Z' },
      { code: 'DE', name: 'Alemania', flag: '🇩🇪', x: 278, y: 212, d: 'M252 178 L312 178 L308 248 L254 246 Z' }
    ]
  }
};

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
    // Ignorar en modo privado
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

  const shadowGroup = document.createElementNS(ns, 'g');
  shadowGroup.setAttribute('class', 'map-shadow-layer');

  const extrudeGroup = document.createElementNS(ns, 'g');
  extrudeGroup.setAttribute('class', 'extrusion-layer');

  const surfaceGroup = document.createElementNS(ns, 'g');
  surfaceGroup.setAttribute('class', 'land');

  const labelGroup = document.createElementNS(ns, 'g');

  for (const item of continent.shapes) {
    const status = state[item.code]?.status || 'none';

    const extPath = document.createElementNS(ns, 'path');
    extPath.setAttribute('d', item.d);
    extrudeGroup.append(extPath);

    const countryG = document.createElementNS(ns, 'g');
    countryG.setAttribute('class', `country status-${status}`);
    countryG.setAttribute('data-country', item.code);
    countryG.style.cursor = 'pointer';

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', item.d);
    countryG.append(path);
    countryG.addEventListener('click', () => onSelect(item));
    surfaceGroup.append(countryG);

    const label = document.createElementNS(ns, 'text');
    label.setAttribute('class', `map-label status-${status}`);
    label.setAttribute('x', item.x);
    label.setAttribute('y', item.y);
    label.textContent = item.name;
    labelGroup.append(label);
  }

  shadowGroup.append(extrudeGroup, surfaceGroup);
  svg.append(shadowGroup, labelGroup);
  return svg;
}

export function initMap() {
  const panel = document.getElementById('panel-mapa');
  if (!panel) return;
  if (mounted && panel.querySelector('.continent-sheet')) return;

  const { regionsBar, deck, prevBtn, nextBtn, directory } = ensureScaffold(panel);
  const state = loadState();
  const regions = REGION_ORDER.filter(r => DEFAULT_CONTINENTS[r]);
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
      </div>
    `;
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
    regionsBar.querySelectorAll('button').forEach((btn, i) => {
      btn.classList.toggle('on', i === activeIndex);
    });
    if (prevBtn) prevBtn.disabled = activeIndex === 0;
    if (nextBtn) nextBtn.disabled = activeIndex === regions.length - 1;
  };

  const goToRegion = (index, smooth = true) => {
    activeIndex = Math.max(0, Math.min(regions.length - 1, index));
    const sheet = deck.children[activeIndex];
    if (sheet) {
      deck.scrollTo({ left: sheet.offsetLeft, behavior: smooth ? 'smooth' : 'auto' });
    }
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
      sheet.append(buildExtrusionSvg(region, DEFAULT_CONTINENTS[region], state, openCountryModal));
      return sheet;
    }));

    directory.replaceChildren(...regions.map(region => {
      const block = document.createElement('section');
      block.className = 'region-block';
      const h3 = document.createElement('h3');
      h3.textContent = region;
      const grid = document.createElement('div');
      grid.className = 'country-grid';

      for (const item of DEFAULT_CONTINENTS[region].shapes) {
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