const PAGES = 3, EMPTY_PER_PAGE = 6;
// Pega aquí el enlace de Spotify de su canción, o una ruta como './audio/cancion.mp3'
const CANCION = 'https://open.spotify.com/intl-es/track/5LQtm0sJK8IgIlweuu4yD3?si=6f1e5b8f72e645b6';

function songCard(url) {
  const box = document.createElement('aside');
  box.className = 'song';
  box.innerHTML = '<div class="disco"></div><h3>Nuestra canción</h3>';
  const id = url.match(/spotify\.com\/(?:intl-\w+\/)?track\/(\w+)/)?.[1];
  if (id) {
    const frame = document.createElement('iframe');
    Object.assign(frame, { src: 'https://open.spotify.com/embed/track/' + id, title: 'Nuestra canción', allow: 'encrypted-media' });
    box.append(frame);
  } else if (url) {
    const audio = Object.assign(document.createElement('audio'), { src: url, controls: true, loop: true });
    audio.onplay = () => box.classList.add('playing');
    audio.onpause = () => box.classList.remove('playing');
    box.append(audio);
  } else box.append('Aquí irá su canción favorita.');
  return box;
}

export function initAlbum(photos = [], song) {
  const root = document.getElementById('album-grid');
  const box = document.createElement('dialog');
  box.innerHTML = '<figure><img id="lightbox-img" alt=""><figcaption id="lightbox-caption"></figcaption></figure><form method="dialog"><button>Cerrar</button></form>';
  document.body.append(box);
  const img = box.querySelector('img'), cap = box.querySelector('figcaption');
  box.addEventListener('click', e => { if (e.target === box) box.close(); });

  const el = (tag, cls, text = '') => Object.assign(document.createElement(tag), { className: cls, textContent: text });

  function card(f) {
    const o = typeof f === 'string' ? { src: f } : f;
    let src = o.src || o.archivo || o.file || o.url || '';
    if (src && !src.includes('/')) src = './fotos/' + src;
    const title = o.titulo || o.title || o.caption || o.pie || '';
    const b = el('button', 'polaroid'); b.type = 'button';
    if (!src) { b.append(el('div', 'hueco'), el('span', '', title)); b.disabled = true; return b; }
    const pic = Object.assign(new Image(), { loading: 'lazy', alt: title || 'Recuerdo', src });
    b.append(pic, el('span', '', title));
    b.onclick = () => { img.src = src; img.alt = pic.alt; cap.textContent = title; box.showModal(); };
    return b;
  }

  const list = photos.length ? photos
    : Array.from({ length: PAGES * EMPTY_PER_PAGE }, (_, i) => ({ titulo: 'Foto ' + (i + 1) }));
  const per = Math.ceil(list.length / PAGES);

  const book = el('div', 'book');
  const cover = el('button', 'sheet cover'); cover.type = 'button';
  cover.append(el('strong', '', 'El inicio de nuestra Historia'), el('small', '', 'Toca para abrir'));
  const sheets = [cover];
  for (let i = 0; i < PAGES; i++) {
    const page = el('div', 'sheet page'), grid = el('div', `page-grid layout-${i + 1}`);
    grid.append(...list.slice(i * per, (i + 1) * per).map(card));
    page.append(grid, el('small', 'folio', `Página ${i + 1} de ${PAGES}`));
    sheets.push(page);
  }
  book.append(...sheets);

  const nav = el('div', 'book-nav');
  const prev = el('button', '', 'Anterior'), next = el('button', '', 'Siguiente');
  prev.type = next.type = 'button';
  nav.append(prev, next);
  const left = el('div', 'album-book');
  left.append(book, nav);
  root.replaceChildren(left, songCard(song || CANCION));

  let at = 0; // 0 = portada cerrada
  function go(n) {
    at = Math.max(0, Math.min(PAGES, n));
    sheets.forEach((s, i) => {
      s.style.zIndex = sheets.length - i;
      s.classList.toggle('turned', i < at);
      s.inert = i !== at;
    });
    nav.style.visibility = at ? 'visible' : 'hidden';
    prev.textContent = at === 1 ? 'Cerrar álbum' : 'Anterior';
    next.disabled = at === PAGES;
  }
  cover.onclick = () => go(1);
  prev.onclick = () => go(at - 1);
  next.onclick = () => go(at + 1);
  let x0 = null; // deslizar con el dedo
  book.addEventListener('pointerdown', e => { x0 = e.clientX; });
  book.addEventListener('pointerup', e => {
    const dx = x0 === null ? 0 : e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) go(at + (dx < 0 ? 1 : -1));
  });
  go(0);
}