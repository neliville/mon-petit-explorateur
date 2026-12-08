// Animations de fête légères, sans dépendance : confettis (canvas), arc-en-ciel et étoiles (SVG/CSS).
// Désactivées si l'appareil demande moins d'animations (prefers-reduced-motion) ou si le parent les coupe.

let enabled = true;
export function setCelebrationsEnabled(value) {
  enabled = value !== false;
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const active = () => enabled && !reducedMotion() && typeof document !== 'undefined';

const COLORS = ['#F28B82', '#FFC857', '#2DAA85', '#3979D9', '#6759D1', '#EE94B6', '#FF9F43'];

let canvas = null;
let particles = [];
let raf = 0;

function ensureCanvas() {
  if (canvas) return canvas;
  canvas = document.createElement('canvas');
  canvas.className = 'celebration-layer';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);
  return canvas;
}

function drawStar(g, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r / 2.2;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  g.closePath();
  g.fill();
}

function loop() {
  const g = canvas.getContext('2d');
  g.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const now = performance.now();
  particles = particles.filter((p) => now - p.born < p.life);
  for (const p of particles) {
    p.vx *= 0.985;
    p.vy = p.vy * 0.985 + p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    const age = (now - p.born) / p.life;
    g.save();
    g.globalAlpha = age > 0.75 ? Math.max(0, (1 - age) / 0.25) : 1;
    g.translate(p.x, p.y);
    g.rotate(p.rot);
    g.fillStyle = p.color;
    if (p.shape === 'rect') g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    else if (p.shape === 'circle') { g.beginPath(); g.arc(0, 0, p.size / 2.5, 0, Math.PI * 2); g.fill(); }
    else drawStar(g, p.size / 1.6);
    g.restore();
  }
  if (particles.length) raf = requestAnimationFrame(loop);
  else {
    raf = 0;
    g.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

/**
 * Lance des confettis depuis un point (par défaut : bas du centre de l'écran).
 * @param {{x?:number, y?:number, count?:number, spread?:number, power?:number}} o
 */
export function confetti(o = {}) {
  if (!active()) return;
  ensureCanvas();
  const x = o.x ?? window.innerWidth / 2;
  const y = o.y ?? window.innerHeight * 0.7;
  const count = o.count ?? 70;
  const spread = o.spread ?? 70;
  const power = o.power ?? 13;
  const now = performance.now();
  for (let i = 0; i < count; i++) {
    const angle = ((-90 + (Math.random() - 0.5) * spread) * Math.PI) / 180;
    const speed = power * (0.55 + Math.random() * 0.6);
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      gravity: 0.32 + Math.random() * 0.12,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      size: 8 + Math.random() * 8,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: ['rect', 'rect', 'circle', 'star'][Math.floor(Math.random() * 4)],
      born: now,
      life: 1800 + Math.random() * 900,
    });
  }
  if (!raf) raf = requestAnimationFrame(loop);
}

/** Pluie de confettis depuis le haut de l'écran (fin de mission). */
export function confettiRain(count = 120) {
  if (!active()) return;
  ensureCanvas();
  const now = performance.now();
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * window.innerHeight * 0.5,
      vx: (Math.random() - 0.5) * 2,
      vy: 2 + Math.random() * 3,
      gravity: 0.06,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.2,
      size: 8 + Math.random() * 9,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: ['rect', 'circle', 'star'][Math.floor(Math.random() * 3)],
      born: now,
      life: 3500 + Math.random() * 1500,
    });
  }
  if (!raf) raf = requestAnimationFrame(loop);
}

/** Arc-en-ciel qui se dessine puis s'efface, avec deux nuages. */
export function rainbow() {
  if (!active()) return;
  const colors = ['#F28B82', '#FF9F43', '#FFC857', '#2DAA85', '#3979D9', '#6759D1'];
  const arcs = colors
    .map((c, i) => {
      const r = 130 - i * 14;
      return `<path d="M ${160 - r} 160 A ${r} ${r} 0 0 1 ${160 + r} 160" stroke="${c}" stroke-width="15" fill="none" stroke-linecap="round" pathLength="1" style="animation-delay:${i * 60}ms"/>`;
    })
    .join('');
  const cloud = (cx) => `<g class="rainbow-cloud" fill="#fff" stroke="#e3e6f0" stroke-width="2"><circle cx="${cx - 18}" cy="160" r="18"/><circle cx="${cx + 2}" cy="150" r="24"/><circle cx="${cx + 24}" cy="162" r="16"/><rect x="${cx - 36}" y="160" width="76" height="18" rx="9"/></g>`;
  const el = document.createElement('div');
  el.className = 'rainbow-layer';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<svg viewBox="-25 0 370 190" width="370" height="190">${arcs}${cloud(30)}${cloud(290)}</svg>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

/** « +1 ⭐ » qui s'envole depuis un point. */
export function floatingStar(x, y, label = '+1') {
  if (!active()) return;
  const el = document.createElement('div');
  el.className = 'floating-star';
  el.setAttribute('aria-hidden', 'true');
  el.textContent = `${label} ⭐`;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

/** Centre d'un élément à l'écran (point de départ des effets). */
export function centerOf(el) {
  if (!el) return { x: window.innerWidth / 2, y: window.innerHeight * 0.6 };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
