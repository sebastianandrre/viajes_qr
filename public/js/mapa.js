const TIERRAS = [
  '-78,8 -72,12 -62,11 -52,5 -50,0 -35,-6 -39,-14 -41,-22 -48,-26 -53,-34 -58,-35 -57,-38 -62,-39 -65,-43 -68,-50 -68,-55 -72,-54 -75,-50 -73,-42 -73,-37 -71,-30 -70,-18 -76,-14 -81,-5 -80,1 -77,4',
  '-168,66 -156,71 -128,70 -95,72 -82,68 -94,59 -82,52 -78,62 -64,60 -55,52 -66,45 -70,42 -76,35 -81,31 -80,25 -84,30 -90,29 -97,27 -97,21 -94,18 -87,21 -88,16 -83,15 -83,9 -78,9 -81,7 -86,11 -92,14 -105,20 -110,24 -115,30 -112,29 -117,33 -124,40 -124,48 -135,58 -152,60 -165,54 -158,58',
  '-73,78 -20,82 -22,70 -44,60 -54,67',
  '-85,22 -80,23 -74,20 -82,22', '-74,19 -68,19 -71,18',
  '-9,37 -9,43 -2,43 -5,48 3,51 9,54 8,57 12,55 20,55 24,60 22,65 14,56 6,58 5,62 16,69 28,71 40,66 68,69 74,73 105,77 140,73 180,68 180,65 162,60 156,51 142,59 135,54 141,48 130,42 127,35 122,40 122,30 110,20 109,12 105,9 100,13 104,1 98,8 94,16 87,22 80,13 77,8 72,20 66,25 57,26 59,22 52,16 43,13 35,28 36,36 27,37 26,41 23,37 19,42 14,45 18,40 16,38 8,44 3,43 0,39 -5,36',
  '-5,50 1,51 -2,58 -6,56', '130,31 141,36 142,45 137,37',
  '-17,15 -10,31 -6,36 10,37 11,34 32,31 43,12 51,12 40,-3 40,-15 33,-26 20,-35 17,-29 12,-17 13,-6 9,4 -8,5',
  '49,-12 47,-25 44,-23 44,-16',
  '114,-22 122,-17 131,-12 136,-12 140,-17 142,-11 146,-19 153,-27 150,-37 140,-38 132,-32 115,-34',
  '167,-46 174,-41 178,-38 173,-35 174,-39', '131,-1 141,-3 150,-10 141,-9',
  '95,5 106,-6 98,-2', '105,-7 120,-9 106,-8', '109,1 117,7 119,1 114,-3'
];

const CATALOGO_REGIONES = {
  'Latinoamérica': [
    ['AR', 'Argentina', -63.6, -38.4], ['BO', 'Bolivia', -64.7, -16.3], ['BR', 'Brasil', -51.9, -14.2],
    ['CL', 'Chile', -71.5, -35.7], ['CO', 'Colombia', -74.3, 4.6], ['EC', 'Ecuador', -78.2, -1.8],
    ['GY', 'Guyana', -58.9, 4.9], ['PY', 'Paraguay', -58.4, -23.4], ['PE', 'Perú', -75.0, -9.2],
    ['SR', 'Surinam', -56.0, 3.9], ['UY', 'Uruguay', -55.8, -32.5], ['VE', 'Venezuela', -66.6, 6.4]
  ],
  'Centroamérica y Caribe': [
    ['AG', 'Antigua y Barbuda', -61.8, 17.1], ['BS', 'Bahamas', -77.4, 25.0], ['BB', 'Barbados', -59.5, 13.2],
    ['BZ', 'Belice', -88.5, 17.2], ['CR', 'Costa Rica', -83.8, 9.7], ['CU', 'Cuba', -77.8, 21.5],
    ['DM', 'Dominica', -61.4, 15.4], ['SV', 'El Salvador', -88.9, 13.8], ['GD', 'Granada', -61.7, 12.1],
    ['GT', 'Guatemala', -90.2, 15.8], ['HT', 'Haití', -72.3, 18.9], ['HN', 'Honduras', -86.2, 15.2],
    ['JM', 'Jamaica', -77.3, 18.1], ['NI', 'Nicaragua', -85.2, 12.9], ['PA', 'Panamá', -80.8, 8.5],
    ['DO', 'Rep. Dominicana', -70.2, 18.7], ['KN', 'San Cristóbal y Nieves', -62.8, 17.4],
    ['VC', 'San Vicente y las Granadinas', -61.3, 13.2], ['LC', 'Santa Lucía', -61.0, 13.9], ['TT', 'Trinidad y Tobago', -61.2, 10.7]
  ],
  'Norteamérica': [
    ['CA', 'Canadá', -106.3, 56.1], ['US', 'Estados Unidos', -95.7, 37.1], ['MX', 'México', -102.6, 23.6]
  ],
  'Europa': [
    ['AL', 'Albania', 20.2, 41.2], ['DE', 'Alemania', 10.5, 51.2], ['AD', 'Andorra', 1.5, 42.5],
    ['AT', 'Austria', 14.6, 47.5], ['BE', 'Bélgica', 4.5, 50.5], ['BY', 'Bielorrusia', 28.0, 53.7],
    ['BA', 'Bosnia y Herzegovina', 17.7, 43.9], ['BG', 'Bulgaria', 25.5, 42.7], ['CY', 'Chipre', 33.4, 35.1],
    ['HR', 'Croacia', 15.2, 45.1], ['DK', 'Dinamarca', 9.5, 56.3], ['SK', 'Eslovaquia', 19.7, 48.7],
    ['SI', 'Eslovenia', 15.0, 46.2], ['ES', 'España', -3.7, 40.5], ['EE', 'Estonia', 25.0, 58.6],
    ['FI', 'Finlandia', 25.7, 61.9], ['FR', 'Francia', 2.2, 46.2], ['GR', 'Grecia', 21.8, 39.1],
    ['HU', 'Hungría', 19.5, 47.2], ['IE', 'Irlanda', -8.2, 53.4], ['IS', 'Islandia', -19.0, 65.0],
    ['IT', 'Italia', 12.6, 41.9], ['LV', 'Letonia', 24.6, 56.9], ['LI', 'Liechtenstein', 9.6, 47.2],
    ['LT', 'Lituania', 23.9, 55.2], ['LU', 'Luxemburgo', 6.1, 49.8], ['MK', 'Macedonia del Norte', 21.7, 41.6],
    ['MT', 'Malta', 14.4, 35.9], ['MD', 'Moldavia', 28.4, 47.4], ['MC', 'Mónaco', 7.4, 43.7],
    ['ME', 'Montenegro', 19.4, 42.7], ['NO', 'Noruega', 8.5, 60.5], ['NL', 'Países Bajos', 5.3, 52.1],
    ['PL', 'Polonia', 19.1, 51.9], ['PT', 'Portugal', -8.2, 39.4], ['GB', 'Reino Unido', -3.4, 55.4],
    ['CZ', 'Rep. Checa', 15.5, 49.8], ['RO', 'Rumanía', 25.0, 45.9], ['RU', 'Rusia', 105.3, 61.5],
    ['SM', 'San Marino', 12.5, 43.9], ['RS', 'Serbia', 21.0, 44.0], ['SE', 'Suecia', 18.6, 60.1],
    ['CH', 'Suiza', 8.2, 46.8], ['UA', 'Ucrania', 31.2, 48.4], ['VA', 'Vaticano', 12.5, 41.9]
  ],
  'Asia': [
    ['AF', 'Afganistán', 67.7, 33.9], ['SA', 'Arabia Saudita', 45.1, 23.9], ['AM', 'Armenia', 45.0, 40.1],
    ['AZ', 'Azerbaiyán', 47.6, 40.1], ['BH', 'Baréin', 50.6, 26.1], ['BD', 'Bangladés', 90.4, 23.7],
    ['BN', 'Brunéi', 114.7, 4.5], ['BT', 'Bután', 90.4, 27.5], ['KH', 'Camboya', 104.9, 12.6],
    ['QA', 'Catar', 51.2, 25.3], ['CN', 'China', 104.2, 35.9], ['KP', 'Corea del Norte', 127.5, 40.3],
    ['KR', 'Corea del Sur', 127.8, 35.9], ['AE', 'Emiratos Árabes', 53.8, 23.4], ['PH', 'Filipinas', 121.8, 12.9],
    ['GE', 'Georgia', 43.4, 42.3], ['IN', 'India', 79.0, 20.6], ['ID', 'Indonesia', 113.9, -0.8],
    ['IQ', 'Irak', 43.7, 33.2], ['IR', 'Irán', 53.7, 32.4], ['IL', 'Israel', 34.9, 31.0],
    ['JP', 'Japón', 138.3, 36.2], ['JO', 'Jordania', 36.2, 30.6], ['KZ', 'Kazajistán', 66.9, 48.0],
    ['KG', 'Kirguistán', 74.8, 41.2], ['KW', 'Kuwait', 47.5, 29.3], ['LA', 'Laos', 102.5, 19.9],
    ['LB', 'Líbano', 35.9, 33.9], ['MY', 'Malasia', 101.9, 4.2], ['MV', 'Maldivas', 73.2, 3.2],
    ['MN', 'Mongolia', 103.8, 46.9], ['MM', 'Myanmar', 96.2, 21.9], ['NP', 'Nepal', 84.1, 28.4],
    ['OM', 'Omán', 55.9, 21.5], ['PK', 'Pakistán', 69.3, 30.4], ['PS', 'Palestina', 35.2, 31.9],
    ['SG', 'Singapur', 103.8, 1.4], ['SY', 'Siria', 39.0, 34.8], ['LK', 'Sri Lanka', 80.8, 7.9],
    ['TH', 'Tailandia', 100.9, 15.9], ['TJ', 'Tayikistán', 71.3, 38.9], ['TL', 'Timor Oriental', 125.7, -8.9],
    ['TM', 'Turkmenistán', 59.6, 39.0], ['TR', 'Turquía', 35.2, 39.0], ['UZ', 'Uzbekistán', 64.6, 41.4],
    ['VN', 'Vietnam', 108.3, 14.1], ['YE', 'Yemen', 48.5, 15.6]
  ],
  'Oceanía': [
    ['AU', 'Australia', 133.8, -25.3], ['FJ', 'Fiyi', 178.1, -17.7], ['MH', 'Islas Marshall', 171.2, 7.1],
    ['SB', 'Islas Salomón', 160.2, -9.6], ['KI', 'Kiribati', -157.4, 1.9], ['FM', 'Micronesia', 158.2, 6.9],
    ['NR', 'Nauru', 166.9, -0.5], ['NZ', 'Nueva Zelanda', 174.9, -40.9], ['PW', 'Palaos', 134.6, 7.5],
    ['PG', 'Papúa Nueva Guinea', 143.9, -6.3], ['WS', 'Samoa', -172.1, -13.8], ['TO', 'Tonga', -175.2, -21.2],
    ['TV', 'Tuvalu', 177.6, -7.1], ['VU', 'Vanuatu', 166.9, -15.4]
  ],
  'África': [
    ['DZ', 'Argelia', 1.7, 28.0], ['AO', 'Angola', 17.9, -11.2], ['BJ', 'Benín', 2.3, 9.3],
    ['BW', 'Botsuana', 24.7, -22.3], ['BF', 'Burkina Faso', -1.6, 12.2], ['BI', 'Burundi', 29.9, -3.4],
    ['CV', 'Cabo Verde', -23.6, 16.0], ['CM', 'Camerún', 12.4, 7.4], ['TD', 'Chad', 18.7, 15.5],
    ['KM', 'Comoras', 43.9, -11.9], ['CG', 'Congo', 15.8, -0.2], ['CD', 'RD del Congo', 21.8, -4.0],
    ['CI', 'Costa de Marfil', -5.5, 7.5], ['EG', 'Egipto', 30.8, 26.8], ['ER', 'Eritrea', 39.8, 15.2],
    ['SZ', 'Esuatini', 31.5, -26.5], ['ET', 'Etiopía', 40.5, 9.1], ['GA', 'Gabón', 11.6, -0.8],
    ['GM', 'Gambia', -15.3, 13.4], ['GH', 'Ghana', -1.0, 7.9], ['GN', 'Guinea', -9.7, 9.9],
    ['GW', 'Guinea-Bisáu', -15.2, 11.8], ['GQ', 'Guinea Ecuatorial', 10.3, 1.7], ['KE', 'Kenia', 37.9, -0.02],
    ['LS', 'Lesoto', 28.2, -29.6], ['LR', 'Liberia', -9.4, 6.4], ['LY', 'Libia', 17.2, 26.3],
    ['MG', 'Madagascar', 46.9, -18.8], ['MW', 'Malaui', 34.3, -13.3], ['ML', 'Malí', -4.0, 17.6],
    ['MA', 'Marruecos', -7.1, 31.8], ['MU', 'Mauricio', 57.6, -20.3], ['MR', 'Mauritania', -10.9, 21.0],
    ['MZ', 'Mozambique', 35.5, -18.7], ['NA', 'Namibia', 18.5, -22.9], ['NE', 'Níger', 8.1, 17.6],
    ['NG', 'Nigeria', 8.7, 9.1], ['CF', 'Rep. Centroafricana', 20.9, 6.6], ['RW', 'Ruanda', 29.9, -1.9],
    ['ST', 'Santo Tomé y Príncipe', 6.6, 0.2], ['SN', 'Senegal', -14.5, 14.5], ['SC', 'Seychelles', 55.5, -4.7],
    ['SL', 'Sierra Leona', -11.8, 8.5], ['SO', 'Somalia', 46.2, 5.2], ['ZA', 'Sudáfrica', 22.9, -30.6],
    ['SD', 'Sudán', 30.2, 12.9], ['SS', 'Sudán del Sur', 31.3, 6.9], ['TZ', 'Tanzania', 34.9, -6.4],
    ['TG', 'Togo', 0.8, 8.6], ['TN', 'Túnez', 9.5, 33.9], ['UG', 'Uganda', 32.3, 1.4],
    ['DJ', 'Yibuti', 42.6, 11.8], ['ZM', 'Zambia', 27.8, -13.1], ['ZW', 'Zimbabue', 29.2, -19.0]
  ]
};

const MICRO_CODES = new Set([
  'AD', 'MC', 'SM', 'VA', 'LI', 'LU',
  'AG', 'BB', 'DM', 'GD', 'KN', 'LC', 'VC', 'TT'
]);

const WORLD_BOUNDS = [-180, -60, 180, 82];
const CAMERA_PRESETS = {
  'Mundo': WORLD_BOUNDS,
  'Latinoamérica': [-95, -57, -25, 15],
  'Centroamérica y Caribe': [-95, 5, -63, 25],
  'Norteamérica': [-170, 12, -50, 75],
  'Europa': [-18, 34, 44, 72],
  'Asia': [32, -12, 152, 66],
  'Oceanía': [108, -50, 182, 12],
  'África': [-24, -37, 56, 39]
};

const STORAGE_KEY = 'viaje_confirmados_v1';

function flagEmoji(code) {
  const clean = (code || '').replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase();
  if (clean.length !== 2) return '🏳️';
  return String.fromCodePoint(...[...clean].map(ch => 127397 + ch.charCodeAt(0)));
}

let database;
const run = async (mode, action) => {
  database ||= new Promise((ok, fail) => {
    const open = indexedDB.open('viaje', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('fotos', { autoIncrement: true });
    open.onsuccess = () => ok(open.result);
    open.onerror = () => fail(open.error);
  });
  const request = action((await database).transaction('fotos', mode).objectStore('fotos'));
  return new Promise((ok, fail) => {
    request.onsuccess = () => ok(request.result);
    request.onerror = () => fail(request.error);
  });
};

let worldData = null;
async function tryLoadWorldData() {
  if (worldData) return worldData;
  const sources = [
    'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json',
    'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',
  ];
  try {
    const topoMod = await import('https://cdn.jsdelivr.net/npm/topojson-client@3/+esm');
    for (const url of sources) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const topo = await res.json();
        const geo = topoMod.feature(topo, topo.objects.countries);
        const borders = topoMod.mesh(topo, topo.objects.countries, (a, b) => a !== b);
        const coast = topoMod.mesh(topo, topo.objects.countries, (a, b) => a === b);
        worldData = { geo, borders, coast };
        return worldData;
      } catch {
        // Intenta siguiente resolución
      }
    }
    return null;
  } catch {
    return null;
  }
}

function geoToSvgPolygons(geo) {
  const rings = [];
  const pushRing = ring => {
    if (!Array.isArray(ring) || ring.length < 3) return;
    const pts = ring.map(([lon, lat]) => `${lon},${-lat}`).join(' ');
    rings.push(`<polygon points="${pts}"/>`);
  };
  for (const feat of geo.features || []) {
    const g = feat.geometry;
    if (!g) continue;
    if (g.type === 'Polygon') g.coordinates.forEach(pushRing);
    if (g.type === 'MultiPolygon') g.coordinates.forEach(poly => poly.forEach(pushRing));
  }
  return rings.join('');
}

function meshToSvgPaths(mesh) {
  if (!mesh?.coordinates?.length) return '';
  return mesh.coordinates
    .map(line => {
      if (!Array.isArray(line) || line.length < 2) return '';
      const d = line.map(([lon, lat], i) => `${i ? 'L' : 'M'}${lon} ${-lat}`).join(' ');
      return `<path d="${d}"/>`;
    })
    .join('');
}

function graticulePaths(w, s, e, n) {
  const lines = [];
  const stepLon = 20;
  const stepLat = 15;
  for (let lon = Math.ceil(w / stepLon) * stepLon; lon <= e; lon += stepLon) {
    lines.push(`<line x1="${lon}" y1="${-n}" x2="${lon}" y2="${-s}"/>`);
  }
  for (let lat = Math.ceil(s / stepLat) * stepLat; lat <= n; lat += stepLat) {
    lines.push(`<line x1="${w}" y1="${-lat}" x2="${e}" y2="${-lat}"/>`);
  }
  return lines.join('');
}

export function initMapa(viajesData = {}) {
  const tabsNav = document.querySelector('.tabs');
  const appScreen = document.getElementById('app-screen');
  if (!tabsNav || !appScreen) return;

  if (!tabsNav.querySelector('[data-tab="mapa"]')) {
    const cartaTab = tabsNav.querySelector('[data-tab="carta"]');
    const mapaBtn = document.createElement('button');
    mapaBtn.className = 'tab';
    mapaBtn.dataset.tab = 'mapa';
    mapaBtn.role = 'tab';
    mapaBtn.ariaSelected = 'false';
    mapaBtn.textContent = 'Mapa';
    if (cartaTab) cartaTab.before(mapaBtn);
    else tabsNav.append(mapaBtn);
  }

  let panel = document.getElementById('panel-mapa');
  if (!panel) {
    panel = document.createElement('section');
    panel.id = 'panel-mapa';
    panel.className = 'panel';
    panel.role = 'tabpanel';
    panel.innerHTML = `
      <h2>Nuestro viaje</h2>
      <p class="map-note">Un solo mapa mundial: desliza, pellizca para acercar y toca un país.</p>
      <div class="regions"></div>
      <div class="map-stage">
        <div class="map-paper"></div>
        <div class="map-controls" aria-label="Controles del mapa">
          <button type="button" data-zoom="in" title="Acercar">+</button>
          <button type="button" data-zoom="out" title="Alejar">−</button>
          <button type="button" data-zoom="reset" title="Ver todo el mundo">Mundo</button>
        </div>
      </div>
      <div class="countries-directory"></div>
    `;
    const cartaPanel = document.getElementById('panel-carta');
    if (cartaPanel) cartaPanel.before(panel);
    else appScreen.append(panel);
  }

  const originCode = viajesData.origin || 'CL';
  const baseByCode = Object.fromEntries(
    (Array.isArray(viajesData.countries) ? viajesData.countries : []).map(c => [c.code, c])
  );
  const savedOverrides = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  const persistOverrides = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(savedOverrides));

  const getStatus = code => savedOverrides[code]?.status || baseByCode[code]?.status || (code === originCode ? 'visited' : 'unvisited');
  const getNote = code => (typeof savedOverrides[code]?.note === 'string' ? savedOverrides[code].note : (baseByCode[code]?.note || ''));
  const setStatus = (code, status) => {
    savedOverrides[code] = { ...(savedOverrides[code] || {}), status, updatedAt: new Date().toISOString().slice(0, 10) };
    persistOverrides();
  };
  const setNote = (code, note) => {
    savedOverrides[code] = { ...(savedOverrides[code] || {}), note, updatedAt: new Date().toISOString().slice(0, 10) };
    persistOverrides();
  };

  const allCountries = Object.entries(CATALOGO_REGIONES).flatMap(([region, list]) =>
    list.map(([code, name, lon, lat]) => ({ code, name, region, lon, lat }))
  );
  const byCode = Object.fromEntries(allCountries.map(c => [c.code, c]));

  const $ = q => panel.querySelector(q);
  const box = document.querySelector('dialog.mini') || document.createElement('dialog');
  box.className = 'mini';
  box.innerHTML = `
    <div class="country-modal-head">
      <span class="country-flag" aria-hidden="true"></span>
      <h3></h3>
    </div>
    <p class="confirm-question">¿Ya está confirmado este viaje?</p>
    <div class="confirm-actions" role="group" aria-label="Confirmación de viaje">
      <button type="button" data-confirm="visited">Sí, confirmado</button>
      <button type="button" data-confirm="wishlist">Por decidir</button>
      <button type="button" data-confirm="unvisited">Aún no</button>
    </div>
    <p class="trip-meta"></p>
    <label class="trip-note-label" for="country-note-input">Descripción del país</label>
    <textarea id="country-note-input" class="trip-note-input" rows="3" placeholder="Escribe un recuerdo, plan o dato de este país..."></textarea>
    <div class="trip-photos"></div>
    <label class="add-photo">Agregar fotos<input type="file" accept="image/*" multiple hidden></label>
    <p role="status"></p>
    <form method="dialog"><button>Cerrar</button></form>
  `;
  if (!box.isConnected) document.body.append(box);

  const q = s => box.querySelector(s);
  const noteInput = q('#country-note-input');
  let activeCode = originCode;
  let activeFilter = 'Mundo';
  let viewBox = [...WORLD_BOUNDS];
  let urls = [];

  noteInput.addEventListener('input', () => setNote(activeCode, noteInput.value));

  async function album() {
    let saved = [];
    try {
      const [values, keys] = await Promise.all([
        run('readonly', s => s.getAll()),
        run('readonly', s => s.getAllKeys()),
      ]);
      saved = values.map((v, i) => ({ ...v, key: keys[i] })).filter(v => v.cc === activeCode);
    } catch {
      q('[role="status"]').textContent = 'Este navegador no permite guardar fotos.';
    }
    urls.forEach(u => URL.revokeObjectURL(u));
    urls = [];

    const figure = (src, key) => {
      const f = document.createElement('figure');
      f.append(Object.assign(new Image(), { src, alt: `Recuerdo en ${byCode[activeCode]?.name || activeCode}` }));
      if (key !== undefined) {
        f.append(Object.assign(document.createElement('button'), {
          type: 'button',
          textContent: 'Quitar',
          onclick: () => run('readwrite', s => s.delete(key)).then(album),
        }));
      }
      return f;
    };

    const staticPhotos = baseByCode[activeCode]?.photos || [];
    q('.trip-photos').replaceChildren(
      ...staticPhotos.map(src => figure(src)),
      ...saved.map(v => {
        const u = URL.createObjectURL(v.blob);
        urls.push(u);
        return figure(u, v.key);
      })
    );
    if (!q('.trip-photos').children.length) {
      q('.trip-photos').textContent = 'Aún no hay fotos de este país.';
    }
  }

  q('input[type="file"]').onchange = async e => {
    try {
      for (const blob of e.target.files) {
        await run('readwrite', s => s.add({ cc: activeCode, blob }));
      }
    } catch {
      q('[role="status"]').textContent = 'No se pudo guardar la foto.';
    }
    e.target.value = '';
    album();
  };

  function syncModalState() {
    const info = byCode[activeCode] || { name: activeCode };
    const status = getStatus(activeCode);
    const labelMap = { visited: 'Viaje confirmado', wishlist: 'Por decidir', unvisited: 'Sin confirmar' };
    q('.country-flag').textContent = flagEmoji(activeCode);
    q('h3').textContent = info.name;
    q('.trip-meta').textContent = `Estado actual: ${labelMap[status]}`;
    noteInput.value = getNote(activeCode);
    box.querySelectorAll('[data-confirm]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.confirm === status);
    });
  }

  box.querySelectorAll('[data-confirm]').forEach(btn => {
    btn.onclick = () => {
      setStatus(activeCode, btn.dataset.confirm);
      syncModalState();
      renderWorldScene();
      renderDirectory();
    };
  });

  function openCountry(code) {
    activeCode = code;
    q('[role="status"]').textContent = '';
    q('.trip-photos').replaceChildren();
    syncModalState();
    if (!box.open) box.showModal();
    album();
  }

  function applyViewBox(svg) {
    const [w, s, e, n] = viewBox;
    svg.setAttribute('viewBox', `${w} ${-n} ${e - w} ${n - s}`);
    updateLabelScale(svg);
  }

  function updateLabelScale(svg) {
    const [vw, , ve] = viewBox;
    const zoomRatio = (ve - vw) / (WORLD_BOUNDS[2] - WORLD_BOUNDS[0]);
    const showMicro = zoomRatio < 0.34;
    const showAllLabels = zoomRatio < 0.52;

    svg.querySelectorAll('.map-label').forEach(el => {
      const code = el.dataset.cc;
      const st = getStatus(code);
      const isMicro = MICRO_CODES.has(code);
      const visible = (!isMicro && (showAllLabels || st !== 'unvisited')) || (isMicro && showMicro);
      el.style.display = visible ? '' : 'none';
      const baseFont = Number(el.dataset.baseFont || 2.2);
      el.setAttribute('font-size', Math.max(0.65, baseFont * Math.max(0.28, zoomRatio * 1.45)));
    });
  }

  function clampBox(boxArr) {
    let [nw, ns, ne, nn] = boxArr;
    const worldW = WORLD_BOUNDS[2] - WORLD_BOUNDS[0];
    const spanW = Math.min(worldW * 1.15, Math.max(worldW * 0.06, ne - nw));
    const spanH = (nn - ns) * (spanW / Math.max(1, ne - nw));
    const cx = (nw + ne) / 2;
    const cy = (ns + nn) / 2;
    nw = cx - spanW / 2;
    ne = cx + spanW / 2;
    ns = cy - spanH / 2;
    nn = cy + spanH / 2;

    if (nw < -200) { nw = -200; ne = nw + spanW; }
    if (ne > 200) { ne = 200; nw = ne - spanW; }
    if (ns < -85) { ns = -85; nn = ns + spanH; }
    if (nn > 88) { nn = 88; ns = nn - spanH; }
    return [nw, ns, ne, nn];
  }

  function zoomBy(factor, cx = null, cy = null) {
    const [w, s, e, n] = viewBox;
    const curW = e - w;
    const curH = n - s;
    const nextW = curW * factor;
    const nextH = curH * factor;
    const px = cx ?? (w + e) / 2;
    const py = cy ?? (s + n) / 2;
    const rx = (px - w) / curW;
    const ry = (py - s) / curH;
    viewBox = clampBox([px - rx * nextW, py - (1 - ry) * nextH, px + (1 - rx) * nextW, py + ry * nextH]);
    const svg = $('.map-paper svg');
    if (svg) applyViewBox(svg);
  }

  function flyToPreset(presetName) {
    activeFilter = presetName;
    const target = CAMERA_PRESETS[presetName] || WORLD_BOUNDS;
    viewBox = clampBox([...target]);
    const svg = $('.map-paper svg');
    if (svg) applyViewBox(svg);
    renderDirectory();
  }

  function renderWorldScene() {
    const W = WORLD_BOUNDS[2] - WORLD_BOUNDS[0];
    const u = W / 100;

    const land = worldData?.geo
      ? geoToSvgPolygons(worldData.geo)
      : TIERRAS.map(t => `<polygon points="${t.split(' ').map(p => {
          const [x, y] = p.split(',');
          return `${x},${-y}`;
        }).join(' ')}"/>`).join('');

    const coast = worldData?.coast
      ? `<g class="coast" stroke-width="${u * 0.22}">${meshToSvgPaths(worldData.coast)}</g>`
      : '';
    const borders = worldData?.borders
      ? `<g class="borders" stroke-width="${u * 0.34}">${meshToSvgPaths(worldData.borders)}</g>`
      : '';

    const confirmed = allCountries
      .filter(c => getStatus(c.code) === 'visited')
      .sort((a, b) => (baseByCode[a.code]?.routeOrder ?? 999) - (baseByCode[b.code]?.routeOrder ?? 999));

    const routes = confirmed.slice(1).map((dest, idx) => {
      const prev = confirmed[idx];
      const cx = (prev.lon + dest.lon) / 2;
      const cy = -(prev.lat + dest.lat) / 2 - W * 0.03;
      return `<path class="route visited" d="M${prev.lon} ${-prev.lat} Q${cx} ${cy} ${dest.lon} ${-dest.lat}" stroke-width="${u * 0.26}"/>`;
    }).join('');

    const labels = allCountries.map(c => {
      const st = getStatus(c.code);
      const baseFont = c.region === 'Centroamérica y Caribe' ? 1.05 : c.region === 'Europa' ? 1.35 : 2.1;
      return `<text class="map-label status-${st}" x="${c.lon}" y="${-c.lat}" data-base-font="${baseFont}" font-size="${baseFont}" data-cc="${c.code}">${c.name}</text>`;
    }).join('');

    const [vw, vs, ve, vn] = viewBox;
    $('.map-paper').innerHTML = `
      <svg viewBox="${vw} ${-vn} ${ve - vw} ${vn - vs}" aria-label="Mapa mundial interactivo">
        <defs>
          <linearGradient id="atlasOcean" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#1d3547"/>
            <stop offset="55%" stop-color="#27465b"/>
            <stop offset="100%" stop-color="#182c3b"/>
          </linearGradient>
        </defs>
        <rect x="-220" y="-110" width="440" height="220" fill="url(#atlasOcean)"/>
        <g class="graticule" stroke-width="${u * 0.12}">${graticulePaths(-180, -80, 180, 85)}</g>
        <g class="land" stroke-width="${u * 0.16}">${land}</g>
        ${coast}
        ${borders}
        ${routes}
        <g class="map-labels">${labels}</g>
      </svg>`;

    const svg = $('.map-paper svg');
    updateLabelScale(svg);

    const activePointers = new Map();
    let dragState = null;
    let pinchState = null;

    const getPinchDist = () => {
      const pts = [...activePointers.values()];
      return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    };
    const getPinchMid = () => {
      const pts = [...activePointers.values()];
      return { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    };

    svg.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      svg.setPointerCapture(e.pointerId);

      if (activePointers.size === 2) {
        dragState = null;
        pinchState = { dist: Math.max(10, getPinchDist()), box: [...viewBox] };
      } else if (activePointers.size === 1) {
        dragState = { x: e.clientX, y: e.clientY, moved: false, box: [...viewBox] };
      }
    });

    svg.addEventListener('pointermove', e => {
      if (!activePointers.has(e.pointerId)) return;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2 && pinchState) {
        const nextDist = Math.max(10, getPinchDist());
        const scale = pinchState.dist / nextDist;
        const [bw0, bs0, be0, bn0] = pinchState.box;
        const curW = be0 - bw0;
        const curH = bn0 - bs0;
        const nextW = curW * scale;
        const nextH = curH * scale;
        const mid = getPinchMid();
        const rect = svg.getBoundingClientRect();
        const rx = (mid.x - rect.left) / Math.max(1, rect.width);
        const ry = (mid.y - rect.top) / Math.max(1, rect.height);
        const cx = bw0 + rx * curW;
        const cy = bn0 - ry * curH;
        viewBox = clampBox([cx - rx * nextW, cy - (1 - ry) * nextH, cx + (1 - rx) * nextW, cy + ry * nextH]);
        applyViewBox(svg);
        return;
      }

      if (!dragState) return;
      const dx = e.clientX - dragState.x;
      const dy = e.clientY - dragState.y;
      if (Math.hypot(dx, dy) > 6) dragState.moved = true;
      if (!dragState.moved) return;

      const rect = svg.getBoundingClientRect();
      const [bw0, bs0, be0, bn0] = dragState.box;
      const spanX = (dx / Math.max(1, rect.width)) * (be0 - bw0);
      const spanY = (dy / Math.max(1, rect.height)) * (bn0 - bs0);
      viewBox = clampBox([bw0 - spanX, bs0 + spanY, be0 - spanX, bn0 + spanY]);
      applyViewBox(svg);
    });

    const finishDrag = e => {
      const wasDrag = dragState?.moved || pinchState !== null;
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) pinchState = null;
      if (activePointers.size === 0) dragState = null;
      if (svg.hasPointerCapture?.(e.pointerId)) svg.releasePointerCapture(e.pointerId);
      if (!wasDrag && e.type === 'pointerup') {
        const label = e.target.closest?.('[data-cc]');
        if (label) openCountry(label.dataset.cc);
      }
    };
    svg.addEventListener('pointerup', finishDrag);
    svg.addEventListener('pointercancel', finishDrag);

    svg.addEventListener('wheel', e => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const [vw0, vs0, ve0, vn0] = viewBox;
      const cx = vw0 + ((e.clientX - rect.left) / Math.max(1, rect.width)) * (ve0 - vw0);
      const cy = vn0 - ((e.clientY - rect.top) / Math.max(1, rect.height)) * (vn0 - vs0);
      zoomBy(e.deltaY > 0 ? 1.18 : 0.84, cx, cy);
    }, { passive: false });
  }

  panel.querySelectorAll('[data-zoom]').forEach(btn => {
    btn.onclick = () => {
      const mode = btn.dataset.zoom;
      if (mode === 'in') zoomBy(0.75);
      else if (mode === 'out') zoomBy(1.32);
      else {
        regionsBox?.querySelectorAll('button').forEach((x, idx) => x.classList.toggle('on', idx === 0));
        flyToPreset('Mundo');
      }
    };
  });

  function renderDirectory() {
    const regionsToShow = activeFilter === 'Mundo'
      ? Object.keys(CATALOGO_REGIONES)
      : [activeFilter];

    $('.countries-directory').innerHTML = regionsToShow.map(reg => {
      const items = (CATALOGO_REGIONES[reg] || []).map(([code, name]) => {
        const st = getStatus(code);
        const badge = st === 'visited' ? 'Confirmado' : st === 'wishlist' ? 'Por decidir' : 'Sin confirmar';
        return `
          <button type="button" class="country-chip status-${st}" data-cc="${code}">
            <span class="chip-flag" aria-hidden="true">${flagEmoji(code)}</span>
            <span class="chip-name">${name}</span>
            <small class="chip-status">${badge}</small>
          </button>`;
      }).join('');
      return `
        <div class="region-block">
          <h3>${reg}</h3>
          <div class="country-grid">${items}</div>
        </div>`;
    }).join('');

    $('.countries-directory').querySelectorAll('[data-cc]').forEach(btn => {
      btn.onclick = () => openCountry(btn.dataset.cc);
    });
  }

  const regionsBox = $('.regions');
  regionsBox.replaceChildren();
  Object.keys(CAMERA_PRESETS).forEach((name, i) => {
    const b = Object.assign(document.createElement('button'), {
      type: 'button',
      textContent: name,
      className: i === 0 ? 'on' : '',
    });
    b.onclick = () => {
      regionsBox.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      flyToPreset(name);
    };
    regionsBox.append(b);
  });

  renderWorldScene();
  renderDirectory();
  tryLoadWorldData().then(loaded => {
    if (loaded) renderWorldScene();
  });
}