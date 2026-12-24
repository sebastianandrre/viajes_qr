const deck = () => document.querySelector('#panel-mapa .continent-deck');

export function resetAllContinentZooms() {
  const sheets = document.querySelectorAll('#panel-mapa .continent-sheet');
  sheets.forEach((sheet) => {
    sheet.dataset.scale = '1';
    sheet.dataset.tx = '0';
    sheet.dataset.ty = '0';
    const svg = sheet.querySelector('svg');
    if (!svg) return;
    svg.classList.remove('is-zoomed');
    svg.style.transform = 'translate(0px, 0px) scale(1)';
  });
}

export function initContinentZoomReset() {
  const panel = document.getElementById('panel-mapa');
  if (!panel || panel.dataset.zoomResetBound === '1') return;
  panel.dataset.zoomResetBound = '1';

  panel.addEventListener('click', (e) => {
    if (e.target.closest('.regions button, .region-arrow')) {
      resetAllContinentZooms();
    }
  });

  const container = deck();
  if (container) {
    let scrollTimeout = null;
    let lastSheet = -1;
    container.addEventListener('scroll', () => {
      const idx = Math.round(container.scrollLeft / Math.max(1, container.clientWidth));
      if (idx !== lastSheet) {
        lastSheet = idx;
        resetAllContinentZooms();
      }
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(resetAllContinentZooms, 140);
    }, { passive: true });
  }
}

window.resetAllContinentZooms = resetAllContinentZooms;