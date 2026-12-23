// Cada sección se carga por separado: si una falla, las demás siguen funcionando
function start(file, fn, ...args) {
  return import(`./${file}.js`)
    .then(module => module[fn](...args))
    .catch(error => console.error(`Falló ${file}.js:`, error));
}

async function loadData() {
  try {
    const response = await fetch('./data.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return await response.json();
  } catch (error) {
    console.error('No se pudo cargar data.json:', error);
    return {};
  }
}

start('intro', 'initIntro');

loadData().then(async data => {
  const config = data.config || data;
  await start('mapa', 'initMapa', data.viajes || {});
  await start('tabs', 'initTabs');

  start('album', 'initAlbum', data.photos || data.fotos?.fotos || data.fotos || data.album || [], config.cancion);
  start('carta', 'initCarta', data.carta_md ?? data.carta ?? '');
  start('counter', 'initCounter', config.fechaInicio || config.startDate || config.fecha);
});