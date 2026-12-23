// A toy model of the idea behind PhantomMotion (NDSS 2026).
// A PIR motion sensor sees heat through alternating + and - zones. A steady warm
// spot cancels out; a warm spot that MOVES between zones swings the voltage.
// Cross the threshold and the camera wakes and records.
'use strict';

const $ = id => document.getElementById(id);
const view = $('view'), scene = $('scene'), ctx = scene.getContext('2d');

const CELL = 2;          // CSS pixels per thermal pixel
const ZONE = 34;         // width of one sensor zone, in thermal pixels
const THRESHOLD = 1;     // volts, arbitrary units
const COOLING = 0.8;     // seconds for a heated spot to fade
const RECORD_FOR = 3.5;  // seconds the camera keeps recording after a trigger
const STEP = 1 / 30;     // simulation step, seconds
const SAMPLES = 150;     // points kept in each trace

// Thermal colour scale, cold to hot.
const STOPS = [[0, 8, 5, 32], [.2, 34, 12, 92], [.4, 122, 16, 122], [.6, 216, 53, 47], [.8, 250, 155, 30], [1, 255, 246, 205]];
const PALETTE = Array.from({ length: 256 }, (_, i) => {
  const t = i / 255, k = Math.max(1, STOPS.findIndex(s => s[0] >= t));
  const a = STOPS[k - 1], b = STOPS[k], f = (t - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map(c => a[c] + (b[c] - a[c]) * f);
});

let W, H, base, solid, heat, image;
let laser = null, sweep = null;
let last = null, volts = 0, prevSignal = 0, recordLeft = 0, quiet = 0;
let running = false, visible = true, clock = 0, before = 0;
let voltLog = Array(SAMPLES).fill(0);

// Draw the yard as temperatures: grey level = heat, transparent = sky.
function drawYard(g, w, h, ground) {
  const u = h * .56;
  const X = f => w * f, grey = v => { const n = Math.round(v * 255); return `rgb(${n},${n},${n})`; };
  const box = (v, x, y, bw, bh) => { g.fillStyle = grey(v); g.fillRect(x, y, bw, bh); };
  const poly = (v, ...p) => { g.fillStyle = grey(v); g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); };
  const disc = (v, x, y, r, ry = r) => { g.fillStyle = grey(v); g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); };

  // Far hedge line, then lawn
  for (let i = 0; i <= 26; i++) disc(.13, X(i / 26), ground, w / 34, u * (.07 + .035 * Math.sin(i * 2.3)));
  const lawn = g.createLinearGradient(0, ground, 0, h);
  lawn.addColorStop(0, grey(.17)); lawn.addColorStop(1, grey(.27));
  g.fillStyle = lawn; g.fillRect(0, ground, w, h);

  // House
  const hw = u * 1.15, hx = X(.94) - hw, hy = ground - u * .5;
  poly(.15, [hx - u * .09, hy], [hx + hw * .22, hy - u * .34], [hx + hw * .78, hy - u * .34], [hx + hw + u * .09, hy]);
  box(.17, hx + hw * .68, hy - u * .44, u * .11, u * .26);
  box(.52, hx + hw * .68, hy - u * .46, u * .11, u * .04);
  box(.25, hx, hy, hw, u * .53);
  box(.19, hx, hy, hw, u * .035);
  for (const f of [.09, .66]) {
    box(.18, hx + hw * f - 1, hy + u * .13 - 1, u * .28 + 2, u * .2 + 2);
    box(.47, hx + hw * f, hy + u * .13, u * .28, u * .2);
    box(.25, hx + hw * f + u * .135, hy + u * .13, 1, u * .2);
    box(.25, hx + hw * f, hy + u * .225, u * .28, 1);
  }
  box(.34, hx + hw * .43, hy + u * .14, u * .18, u * .39);
  disc(.62, hx + hw * .43 + u * .23, hy + u * .17, u * .016, u * .022);

  // Path from the door
  poly(.33, [hx + hw * .43, ground + u * .03], [hx + hw * .43 + u * .18, ground + u * .03], [hx + hw * .5, h], [hx + hw * .1, h]);

  // Tree beside the house
  const tx = hx - u * .38;
  box(.23, tx - u * .025, ground - u * .28, u * .05, u * .36);
  disc(.17, tx, ground - u * .45, u * .2, u * .23);
  disc(.17, tx - u * .13, ground - u * .33, u * .14);
  disc(.2, tx + u * .1, ground - u * .36, u * .15);

  // Parked car, engine still warm
  const cx = X(.05), cy = ground + u * .2, c = u * .74;
  disc(.12, cx + c * .5, cy + c * .3, c * .55, c * .045);
  g.fillStyle = grey(.3); g.beginPath();
  g.moveTo(cx, cy + c * .27); g.lineTo(cx, cy + c * .13);
  g.quadraticCurveTo(cx + c * .02, cy + c * .08, cx + c * .14, cy + c * .07);
  g.quadraticCurveTo(cx + c * .24, cy - c * .09, cx + c * .36, cy - c * .09);
  g.lineTo(cx + c * .54, cy - c * .09);
  g.quadraticCurveTo(cx + c * .62, cy - c * .08, cx + c * .73, cy + c * .07);
  g.quadraticCurveTo(cx + c * .97, cy + c * .09, cx + c, cy + c * .17);
  g.lineTo(cx + c, cy + c * .27); g.fill();
  poly(.14, [cx + c * .2, cy + c * .07], [cx + c * .29, cy - c * .05], [cx + c * .42, cy - c * .05], [cx + c * .42, cy + c * .07]);
  poly(.14, [cx + c * .45, cy + c * .07], [cx + c * .45, cy - c * .05], [cx + c * .55, cy - c * .05], [cx + c * .66, cy + c * .07]);
  const engine = g.createRadialGradient(cx + c * .85, cy + c * .15, 0, cx + c * .85, cy + c * .15, c * .13);
  engine.addColorStop(0, grey(.58)); engine.addColorStop(1, 'rgba(77,77,77,0)');
  g.fillStyle = engine; g.fillRect(cx + c * .72, cy + c * .09, c * .27, c * .17);
  for (const f of [.2, .8]) { disc(.13, cx + c * f, cy + c * .27, c * .085); disc(.42, cx + c * f, cy + c * .27, c * .042); }
}

function build() {
  const box = view.getBoundingClientRect();
  W = Math.ceil(box.width / CELL); H = Math.ceil(box.height / CELL);
  scene.width = W; scene.height = H;
  const ground = H * .64;

  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const g = off.getContext('2d', { willReadFrequently: true });
  drawYard(g, W, H, ground);
  const px = g.getImageData(0, 0, W, H).data;
  base = new Float32Array(W * H); solid = new Float32Array(W * H); heat = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const a = px[i * 4 + 3] / 255, sky = .02 + .07 * Math.min(1, Math.floor(i / W) / ground);
    solid[i] = a;
    base[i] = sky * (1 - a) + px[i * 4] / 255 * a + (Math.random() - .5) * .012;
  }
  image = ctx.createImageData(W, H);
  prevSignal = 0; last = null;
  render();
}

// Warm the surface around a point. The sky has nothing to warm.
const R = 9;
function warm(x, y) {
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const px = Math.round(x) + dx, py = Math.round(y) + dy;
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    const i = py * W + px, v = Math.exp(-(dx * dx + dy * dy) / 14) * solid[i];
    if (v > heat[i]) heat[i] = v;
  }
}

function step() {
  const cool = Math.exp(-STEP / COOLING);
  for (let i = 0; i < heat.length; i++) heat[i] *= cool;

  let spot = laser;
  if (sweep) {
    sweep.t += STEP / 4.2;
    if (sweep.t >= 1) { sweep = null; spot = laser = null; }
    else spot = laser = { x: W * (.12 + .78 * sweep.t), y: H * (.86 + .06 * Math.sin(sweep.t * 13)) };
  }
  if (spot) {
    const from = last || spot, n = Math.min(60, Math.ceil(Math.hypot(spot.x - from.x, spot.y - from.y) / 3)) || 1;
    for (let k = 1; k <= n; k++) warm(from.x + (spot.x - from.x) * k / n, from.y + (spot.y - from.y) * k / n);
  }
  last = spot;

  // Sensor: + and - zones side by side, then a high-pass filter, as in a real PIR.
  let signal = 0, warmth = 0;
  for (let i = 0; i < heat.length; i++) {
    if (heat[i] < .01) continue;
    warmth += heat[i];
    signal += Math.floor((i % W) / ZONE) % 2 ? heat[i] : -heat[i];
  }
  signal /= 48;
  volts = Math.max(-2.4, Math.min(2.4, .9 * (volts + signal - prevSignal)));
  prevSignal = signal;

  if (Math.abs(volts) > THRESHOLD) recordLeft = RECORD_FOR;
  else recordLeft = Math.max(0, recordLeft - STEP);

  voltLog.push(volts); voltLog.shift();

  const calm = !recordLeft && !sweep && warmth < 1 && Math.abs(volts) < .02;
  quiet = calm ? quiet + STEP : 0;
}

function render() {
  const d = image.data;
  for (let i = 0, j = 0; i < base.length; i++, j += 4) {
    const c = PALETTE[Math.max(0, Math.min(255, (base[i] + heat[i] * .85) * 255 | 0))];
    d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  if (laser) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(laser.x, laser.y, 1.3, 0, 7); ctx.fill(); }

  $('sim').classList.toggle('recording', recordLeft > 0);
  const text = recordLeft ? 'Recording. Nobody is there.' : 'Camera on standby';
  if ($('state').textContent !== text) $('state').textContent = text;

  trace($('volts'), (c, w, h) => {
    const y = v => h / 2 - v / 2.6 * h / 2;
    c.strokeStyle = '#77718c'; c.setLineDash([4, 4]);
    for (const t of [THRESHOLD, -THRESHOLD]) { c.beginPath(); c.moveTo(0, y(t)); c.lineTo(w, y(t)); c.stroke(); }
    c.setLineDash([]); c.strokeStyle = '#ffe08a'; c.lineWidth = 2; c.beginPath();
    voltLog.forEach((v, i) => c.lineTo(i / (SAMPLES - 1) * w, y(v)));
    c.stroke();
  });
}

function trace(canvas, draw) {
  const r = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) {
    canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
  }
  const c = canvas.getContext('2d');
  c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); c.lineWidth = 1;
  draw(c, w, h);
}

// Runs only while something is happening and the scene is on screen.
function frame(now) {
  if (!visible || quiet > 1.5) { running = false; return; }
  clock += Math.min(.1, (now - before) / 1000); before = now;
  let stepped = false;
  while (clock >= STEP) { step(); clock -= STEP; stepped = true; }
  if (stepped) render();
  requestAnimationFrame(frame);
}
function wake() {
  quiet = 0;
  if (running || !visible) return;
  running = true; before = performance.now(); requestAnimationFrame(frame);
}

view.addEventListener('pointermove', e => {
  const b = view.getBoundingClientRect();
  sweep = null;
  laser = { x: (e.clientX - b.left) / CELL, y: (e.clientY - b.top) / CELL };
  wake();
});
for (const type of ['pointerleave', 'pointercancel']) view.addEventListener(type, () => { if (!sweep) laser = null; });
$('sweep').addEventListener('click', () => { last = null; sweep = { t: 0 }; wake(); });

new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); }).observe(view);
let size = '';
new ResizeObserver(() => {
  const now = view.clientWidth + 'x' + view.clientHeight;
  if (now !== size) { size = now; build(); }
}).observe(view);

build();
// One demonstration sweep on arrival, unless the visitor prefers less motion.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { sweep = { t: 0 }; wake(); }
