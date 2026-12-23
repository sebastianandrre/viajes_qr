const TAU = Math.PI * 2, BOW_Y = .4, BUILD = 5;

// Dibuja una vez en un lienzo aparte y luego se reutiliza (rápido en celulares)
function sprite(paint, shade = true) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.translate(128, 128); paint(g);
  if (shade) {
    g.shadowBlur = 0; g.globalCompositeOperation = 'destination-over';
    const d = g.createRadialGradient(0, 0, 60, 0, 0, 128);
    d.addColorStop(0, '#14030acc'); d.addColorStop(1, '#14030a00');
    g.fillStyle = d; g.fillRect(-128, -128, 256, 256);
  }
  return c;
}
function petal(g, angle, len, wide, inner, outer, tip = 0) {
  g.save(); g.rotate(angle);
  const fill = g.createLinearGradient(0, 0, 0, -len);
  fill.addColorStop(0, inner); fill.addColorStop(1, outer);
  g.fillStyle = fill; g.strokeStyle = '#ffffff44'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(0, 0);
  g.bezierCurveTo(-wide, -len * .25, -wide, -len * (1 - tip), 0, -len);
  g.bezierCurveTo(wide, -len * (1 - tip), wide, -len * .25, 0, 0);
  g.fill(); g.stroke(); g.restore();
}
const rose = (dark, light) => sprite(g => {
  [[7, 118, 72], [6, 92, 60], [5, 68, 46], [4, 46, 34], [3, 28, 22]].forEach(([n, len, wide], ring) => {
    g.shadowColor = '#3a0718aa'; g.shadowBlur = 10;
    for (let i = 0; i < n; i++) petal(g, i / n * TAU + ring * .7, len, wide, dark, light);
  });
});
const lily = () => sprite(g => {
  for (let i = 0; i < 6; i++) petal(g, i * TAU / 6, 122, i % 2 ? 36 : 48, '#f2c4cf', '#fffaf6', .5);
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5 + .3, x = Math.cos(a) * 46, y = Math.sin(a) * 46;
    g.strokeStyle = '#a9bd7a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke();
    g.fillStyle = '#e2952f'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill();
  }
});

export function initIntro() {
  const intro = document.getElementById('intro-screen'), app = document.getElementById('app-screen');
  const cv = document.getElementById('intro-canvas'), ctx = cv.getContext('2d');
  const open = document.getElementById('open-gift-btn');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const art = [rose('#8c0a30', '#ff4f7b'), rose('#d9628a', '#ffdbe4'), lily()];
  const leaf = sprite(g => petal(g, 0, 124, 66, '#27452f', '#7fa574', .3), false);
  // [x, y, z, dibujo, tamaño] en orden de floración
  const flowers = [[-.36,-.2,.24,0,.23],[.08,-.1,.4,1,.22],[.42,-.34,.22,2,.27],[.14,-.58,.06,0,.21],
    [-.26,-.58,.14,2,.26],[-.45,-.34,-.12,1,.2],[-.14,-.3,-.38,0,.23],[.4,-.22,-.22,1,.21],[.02,-.55,-.28,2,.25],
    [-.16,-.14,.42,0,.19],[.3,-.08,.36,0,.17],[-.52,-.08,.04,1,.17],[.54,-.1,0,0,.18],
    [-.14,-.42,.3,1,.2],[.24,-.38,.28,1,.18],[-.36,-.5,.2,0,.18],[.4,-.5,.04,0,.19],
    [-.08,-.74,-.04,1,.17],[.26,-.7,-.12,2,.19],[-.34,-.66,-.14,0,.17],[.1,-.34,-.44,1,.21],
    [.44,-.42,-.3,2,.2],[-.4,-.16,-.36,0,.2]];
  // Florecitas blancas de relleno (gypsophila)
  const tiny = Array.from({ length: 70 }, (_, i) => {
    const a = i * 2.4, r = .25 + (i * .618 % 1) * .4;
    return [Math.sin(a) * r, -.12 - (i * .377 % 1) * .65, Math.cos(a) * r * .8];
  });
  let w, h, s, raf, t0, last, yaw = 0, spin = 0, lastX = 0, dragging = false;
  const fly = { x: -1.3, y: -.8 };

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    ({ clientWidth: w, clientHeight: h } = cv);
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s = Math.min(w / 1.6, h / 2.2);
  }
  const project = (x, y, z) => {
    const c = Math.cos(yaw), n = Math.sin(yaw), d = z * c - x * n, k = 3 / (3 - d);
    return { x: w / 2 + (x * c + z * n) * k * s, y: h * .53 + y * k * s, z: d, k };
  };
  const stamp = (img, p, size, angle = 0) => {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(angle);
    const d = size * s * p.k;
    ctx.drawImage(img, -d, -d, d * 2, d * 2); ctx.restore();
  };
  const shape = (pts, color) => {
    ctx.fillStyle = color; ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.closePath(); ctx.fill();
  };

  // Papel apretado por la cinta: ancho arriba, estrangulado en BOW_Y y con vuelo abajo
  const ring = (a, r, y, grow) => project(Math.sin(a) * r * grow, .9 - (.9 - y) * grow, Math.cos(a) * r * grow);
  function paper(front, grow) {
    const faces = [];
    for (let i = 0; i < 24; i++) {
      const a = i / 24 * TAU, b = (i + 1) / 24 * TAU, m = (a + b) / 2;
      const wr = i % 2 ? .14 : .175; // pliegues fruncidos en la cintura
      const at = (ang, r, y) => ring(ang, r, y, grow);
      const pts = [at(a, .34, .88), at(a, .17, BOW_Y + .06), at(a, wr, BOW_Y - .04), at(a, .42, .18), at(a, .58, .05),
        at(m, .66, i % 2 ? -.1 : -.02), at(b, .58, .05), at(b, .42, .18), at(b, wr, BOW_Y - .04), at(b, .17, BOW_Y + .06), at(b, .34, .88)];
      faces.push({ pts, m, z: pts[5].z });
    }
    faces.filter(f => (f.z > 0) === front).sort((a, b) => a.z - b.z).forEach(f => {
      const light = Math.round((front ? 70 : 56) + Math.cos(f.m + yaw - .6) * 8);
      shape(f.pts, `hsl(343 62% ${light}%)`);
      ctx.strokeStyle = '#fff4f488'; ctx.lineWidth = 1.2;
      ctx.beginPath(); f.pts.slice(0, 6).forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke();
    });
  }
  // Cinta que rodea y aprieta el papel
  function band(grow) {
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU, b = (i + 1.15) / 32 * TAU;
      const pts = [ring(a, .185, BOW_Y - .055, grow), ring(b, .185, BOW_Y - .055, grow), ring(b, .185, BOW_Y + .055, grow), ring(a, .185, BOW_Y + .055, grow)];
      if (pts[0].z + pts[1].z > 0) shape(pts, Math.cos(a + yaw - .6) > .5 ? '#b51d4c' : '#8f123a');
    }
  }

  function bow(grow) {
    const p = (x, y) => project(x * grow, BOW_Y + y * grow, .2);
    const c = p(0, 0);
    for (const i of [-1, 1]) {
      const loop = (a, b, d, color) => {
        ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(c.x, c.y);
        ctx.bezierCurveTo(a.x, a.y, b.x, b.y, d.x, d.y); ctx.fill();
      };
      shape([c, p(i * .34, .48), p(i * .25, .43), p(i * .18, .5)], '#8f123a');
      loop(p(i * .5, -.32), p(i * .95, .02), p(i * .55, .13), '#b51d4c');
      loop(p(i * .3, -.1), p(i * .55, .04), p(i * .55, .13), '#8f123a');
    }
  }

  function butterfly(t, resting) {
    const flap = still ? 1 : Math.abs(Math.cos(t * (resting ? 2.5 : 11))) * .8 + .2;
    ctx.save(); ctx.translate(w / 2 + fly.x * s, h * .53 + fly.y * s); ctx.rotate(.15);
    ctx.scale(s / 560, s / 560);
    for (const i of [-1, 1]) {
      ctx.save(); ctx.scale(i * flap, 1);
      const fill = ctx.createRadialGradient(0, 0, 5, 40, -20, 120);
      fill.addColorStop(0, '#0d2f8f'); fill.addColorStop(.55, '#2f9bff'); fill.addColorStop(.85, '#7fd4ff'); fill.addColorStop(1, '#07112e');
      ctx.fillStyle = fill; ctx.strokeStyle = '#07112e'; ctx.lineWidth = 5; ctx.shadowColor = '#4b9dff'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.bezierCurveTo(35, -95, 135, -105, 115, -35); ctx.bezierCurveTo(105, 0, 40, 5, 0, 0);
      ctx.bezierCurveTo(75, 5, 95, 55, 55, 70); ctx.bezierCurveTo(30, 80, 8, 35, 0, 10); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = ctx.fillStyle = '#10162e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 5, 7, 36, 0, 0, TAU); ctx.fill();
    for (const i of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(i * 8, -60, i * 28, -70); ctx.stroke(); }
    ctx.restore();
  }

  const ease = k => { k = Math.min(Math.max(k, 0), 1) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k ** 2; }; // rebote suave

  function draw(now) {
    const t = still ? 20 : (now - t0) / 1000, dt = Math.min((now - last) / 1000, .05); last = now;
    if (!dragging) spin *= Math.exp(-dt * .8);
    yaw = (still ? 0 : Math.sin(t * .5) * .5) + spin;
    ctx.clearRect(0, 0, w, h);
    const grow = ease((t - .5) / 1.4), step = BUILD / flowers.length;
    if (grow > 0) paper(false, grow);

    const heads = flowers.map(([x, y, z, img, size], i) => {
      const born = 1.4 + i * step;
      return { p: project(x, y, z), img, size, born, bloom: ease((t - born) / 1.1), i };
    });
    for (const f of heads) if (t > f.born - .4) { // tallo y hojas
      const base = project(0, BOW_Y, 0), g = Math.min((t - f.born + .4) / .6, 1);
      ctx.strokeStyle = '#4f7750'; ctx.lineWidth = s * .018; ctx.beginPath(); ctx.moveTo(base.x, base.y);
      ctx.lineTo(base.x + (f.p.x - base.x) * g, base.y + (f.p.y - base.y) * g); ctx.stroke();
      stamp(leaf, f.p, .26 * Math.max(0, f.bloom), (f.i % 2 ? 1 : -1) * 1.4 + yaw * .2);
    }
    tiny.forEach(([x, y, z], i) => {
      const g = ease((t - 2 - i * BUILD / 100) / .7);
      if (g <= 0) return;
      const p = project(x, y, z);
      ctx.fillStyle = i % 4 ? '#fff6f2' : '#f6c3cf';
      for (let j = 0; j < 3; j++) {
        ctx.beginPath(); ctx.arc(p.x + Math.cos(j * 2.1 + i) * s * .022, p.y + Math.sin(j * 2.1 + i) * s * .022, s * .012 * g * p.k, 0, TAU); ctx.fill();
      }
    });
    [...heads].sort((a, b) => a.p.z - b.p.z).forEach(f => {
      if (f.bloom > 0) stamp(art[f.img], f.p, f.size * 1.12 * f.bloom, (1 - f.bloom) * -2 + Math.sin(t * 1.3 + f.i) * .05);
    });
    if (grow > 0) { paper(true, grow); band(grow); }
    if (t > BUILD + 1) bow(ease((t - BUILD - 1) / .8));

    // La mariposa vuela hacia la flor que está abriendo y al final se posa
    const done = t > BUILD + 1.8;
    const next = heads[Math.min(flowers.length - 1, Math.max(0, Math.floor((t - 1) / step)))].p;
    const gx = done ? .62 : (next.x - w / 2) / s + Math.sin(t * 4) * .1;
    const gy = done ? -.9 : (next.y - h * .53) / s - .16 + Math.cos(t * 5) * .07;
    const k = still ? 1 : 1 - Math.exp(-dt * 4);
    fly.x += (gx - fly.x) * k; fly.y += (gy - fly.y) * k;
    butterfly(t, done);

    if (!still) for (let i = 0; i < 12; i++) { // pétalos que caen
      const y = (i * .37 + t * (.03 + i % 3 * .012)) % 1;
      ctx.save(); ctx.globalAlpha = .5; ctx.translate((i * .618 % 1) * w + Math.sin(t + i) * 18, y * h); ctx.rotate(t * .7 + i);
      ctx.fillStyle = '#e39aaa'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, TAU); ctx.fill(); ctx.restore();
    }

    const knot = project(0, BOW_Y, .2);
    open.style.left = cv.offsetLeft + knot.x + 'px';
    open.style.top = cv.offsetTop + knot.y + 'px';
    if (done) open.classList.add('ready');
    raf = requestAnimationFrame(draw);
  }

  function start() {
    cancelAnimationFrame(raf);
    app.classList.add('hidden');
    intro.classList.remove('hidden', 'leaving');
    open.classList.remove('ready');
    Object.assign(fly, { x: -1.3, y: -.8 });
    spin = 0; t0 = last = performance.now();
    resize(); raf = requestAnimationFrame(draw);
  }

  open.addEventListener('click', () => {
    app.classList.remove('hidden'); intro.classList.add('leaving');
    setTimeout(() => { cancelAnimationFrame(raf); intro.classList.add('hidden'); }, still ? 0 : 850);
  });
  document.getElementById('replay-intro-btn').addEventListener('click', start);
  cv.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (dragging) { spin += (e.clientX - lastX) * .012; lastX = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { dragging = false; }));
  addEventListener('resize', () => { if (!intro.classList.contains('hidden')) resize(); });
  start();
}