// Pega aquí el enlace de Spotify de su canción, o una ruta como './audio/cancion.mp3'
const CANCION = 'https://open.spotify.com/intl-es/track/5LQtm0sJK8IgIlweuu4yD3?si=6f1e5b8f72e645b6';

// Corona de flores dibujada en SVG
function wreath() {
  const colors = ['#e0466f', '#ffc2cf', '#fff6f2', '#b51d4c'];
  let art = '<circle cx="150" cy="150" r="122" fill="none" stroke="#6f9270" stroke-width="3"/>';
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2, x = 150 + Math.cos(a) * 122, y = 150 + Math.sin(a) * 122;
    const size = i % 4 === 0 ? 1.4 : .9;
    art += `<ellipse rx="13" ry="5" fill="#7fa574" transform="translate(${x} ${y}) rotate(${i * 360 / 28 + 55})"/>`;
    art += `<g transform="translate(${x} ${y}) scale(${size}) rotate(${i * 37})">` +
      [0, 72, 144, 216, 288].map(r => `<ellipse cy="-7" rx="6" ry="8" fill="${colors[i % 4]}" transform="rotate(${r})"/>`).join('') +
      '<circle r="4" fill="#f0b84e"/></g>';
  }
  return `<svg class="wreath" viewBox="0 0 300 300" aria-hidden="true">${art}</svg>`;
}
const butterfly = '<div class="orbit" aria-hidden="true"><svg viewBox="-30 -22 60 44"><g class="wings" fill="#4b9dff" stroke="#10162e" stroke-width="2"><path d="M0 0C6-24 34-22 26-6 22 2 8 2 0 0C18 2 22 20 8 16 4 14 1 8 0 3C-1 8-4 14-8 16-22 20-18 2 0 0C-8 2-22 2-26-6-34-22-6-24 0 0Z"/></g></svg></div>';

function songCard(url) {
  const box = document.createElement('aside');
  box.className = 'song';
  box.innerHTML = '<div class="disco"></div><h3>Nuestra canción</h3>';
  const id = url.match(/spotify\.com\/(?:intl-\w+\/)?track\/(\w+)/)?.[1];
  if (id) {
    const frame = document.createElement('iframe');
    Object.assign(frame, {
      src: 'https://open.spotify.com/embed/track/' + id,
      title: 'Nuestra canción',
      allow: 'encrypted-media'
    });
    box.append(frame);
  } else if (url) {
    const audio = Object.assign(document.createElement('audio'), { src: url, controls: true, loop: true });
    audio.onplay = () => box.classList.add('playing');
    audio.onpause = () => box.classList.remove('playing');
    box.append(audio);
  } else {
    box.append('Aquí irá su canción favorita.');
  }
  return box;
}

export function initCounter(start = '2026-03-08', song) {
  const from = new Date(start.length === 10 ? start + 'T00:00:00' : start);
  const grid = document.getElementById('counter-grid');
  grid.innerHTML = [['days', 'días juntos'], ['hours', 'horas'], ['minutes', 'minutos'], ['seconds', 'segundos']]
    .map(([id, label]) => `<div class="counter-item"><strong id="${id}"></strong><span>${label}</span></div>`).join('');
  grid.firstElementChild.insertAdjacentHTML('beforeend', wreath() + butterfly);
  const since = document.getElementById('counter-since');
  const long = { day: 'numeric', month: 'long' };
  const set = (id, v) => { document.getElementById(id).textContent = v; };

  const card = songCard(song || CANCION);
  const songSlot = document.getElementById('counter-song');
  if (songSlot) {
    songSlot.replaceChildren(card);
  } else {
    grid.closest('.counter-card')?.append(card);
  }

  function nextMonth() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let months = Math.max(1, (today.getFullYear() - from.getFullYear()) * 12 + today.getMonth() - from.getMonth());
    const dateOf = n => new Date(from.getFullYear(), from.getMonth() + n, from.getDate());
    if (dateOf(months) < today) months++;
    const left = Math.round((dateOf(months) - today) / 86400000);
    const name = months === 1 ? '1 mes' : months + ' meses';
    if (!left) return `¡Hoy cumplimos ${name}!`;
    return `${left === 1 ? 'Falta 1 día' : `Faltan ${left} días`} para cumplir ${name}, el ${dateOf(months).toLocaleDateString('es-CL', long)}.`;
  }

  const tick = () => {
    const s = Math.max(0, Math.floor((Date.now() - from) / 1000));
    set('days', Math.floor(s / 86400));
    set('hours', String(Math.floor(s / 3600) % 24).padStart(2, '0'));
    set('minutes', String(Math.floor(s / 60) % 60).padStart(2, '0'));
    set('seconds', String(s % 60).padStart(2, '0'));
    since.textContent = `Desde el ${from.toLocaleDateString('es-CL', { ...long, year: 'numeric' })}. ${nextMonth()}`;
  };
  tick(); setInterval(tick, 1000);
}