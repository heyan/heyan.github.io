// Seven small puzzles, one per paper. Each keeps the core idea of its paper and
// drops the hard parts. Everything runs on this page: no real devices, no network.
'use strict';

const $ = id => document.getElementById(id);
const board = $('board'), c = board.getContext('2d');
const W = 480, H = 360;
const C = { night: '#17103a', line: '#4a3c80', lav: '#ad9bf5', pale: '#c9bdf2', white: '#fff', hot: '#ff5a45', sun: '#ffe08a', dim: '#8f84b8' };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = list => list[Math.floor(Math.random() * list.length)];
const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* Drawing helpers */
function dot(x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ring(x, y, r, stroke, width = 2) { c.strokeStyle = stroke; c.lineWidth = width; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); }
function box(x, y, w, h, fill, r = 0) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function line(x1, y1, x2, y2, stroke, width = 2) { c.strokeStyle = stroke; c.lineWidth = width; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function word(text, x, y, fill = C.white, size = 20, align = 'center') {
  c.fillStyle = fill; c.font = `600 ${size}px "Segoe UI", system-ui, sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillText(text, x, y);
}
// The camera from the home page, s = scale. mood: open, happy or shut
function camera(x, y, s, mood = 'open', look = { x: 0, y: 0 }) {
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(-32, -36);
  c.fillStyle = '#0d0726'; c.beginPath(); c.moveTo(13, 27); c.lineTo(51, 27); c.lineTo(51, 32); c.arc(32, 32, 19, 0, Math.PI); c.fill();
  dot(21, 41.5, 2, '#ff8f85'); dot(43, 41.5, 2, '#ff8f85');
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = C.white; c.lineWidth = 2.6;
  if (mood === 'open') { box(22.5 + look.x, 31 + look.y, 5.5, 9, C.white, 2.75); box(36 + look.x, 31 + look.y, 5.5, 9, C.white, 2.75); }
  else {
    c.beginPath();
    if (mood === 'happy') { c.moveTo(21.5, 37); c.quadraticCurveTo(25, 32, 28.5, 37); c.moveTo(35.5, 37); c.quadraticCurveTo(39, 32, 42.5, 37); }
    else { c.moveTo(22, 32.5); c.lineTo(27.5, 35.7); c.lineTo(22, 38.9); c.moveTo(42, 32.5); c.lineTo(36.5, 35.7); c.lineTo(42, 38.9); }
    c.stroke();
  }
  box(9, 15, 46, 14, C.white, 7); dot(47, 22, 2.6, C.hot);
  c.restore();
}
function chart(samples, x, y, w, h, top) {
  line(x, y + h, x + w, y + h, C.line);
  const bw = w / samples.length;
  samples.forEach((v, i) => { if (v != null) box(x + i * bw, y + h - v / top * h, Math.max(1, bw - 1), v / top * h, v > .5 ? C.hot : C.dim); });
}

/* Each start() returns the level's handlers: tick(dt), draw(), down(p), move(p), up(p) */

// MASS 2020. Three evenly spaced taps place an invisible pad. Silence means 0.
function stepPad() {
  const spots = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
  spots.splice(pick([1, 2, 3]), 0, 0);
  const pin = spots, sensors = [[40, 330], [440, 330], [240, 30]];
  let taps = [], pad = null, shown = 0, entered = 0, silent = 0, rings = [];
  const keyAt = n => ({ x: pad.x + ((n - 1) % 3 - 1) * pad.d, y: pad.y + (Math.floor((n - 1) / 3) - 1) * pad.d });
  function good() { entered++; silent = 0; if (entered === 4) game.win(); else game.say(`${entered} of 4 digits in.`); }
  function wrong(text) { game.miss(text); entered = 0; silent = 0; shown = 2.2; }
  return {
    pin, keyAt, get placed() { return !!pad; }, get shown() { return shown; },
    down(p) {
      rings.push({ x: p.x, y: p.y, t: 0 });
      if (!pad) {
        taps.push(p);
        if (taps.length < 3) return;
        const [a, b, d] = taps, d1 = dist(a, b), d2 = dist(b, d);
        taps = [];
        if (d1 < 50 || Math.abs(d1 - d2) > 30 || dist(a, d) < (d1 + d2) * .93) return game.miss('Those taps were not evenly spaced in a line. Try again.');
        const size = clamp((d1 + d2) / 2, 78, 98);
        pad = { d: size, x: clamp(b.x, size * 1.5 + 8, W - size * 1.5 - 8), y: clamp(b.y, size * 1.5 + 34, H - size * 1.5 - 4) };
        shown = 2.6;
        game.say('The pad is live. Remember it, then enter the PIN.');
        return;
      }
      if (shown > .4) return;
      if (pin[entered] === 0) return wrong('That digit was 0: stay still for two seconds. Start the PIN again.');
      const k = keyAt(pin[entered]);
      if (Math.max(Math.abs(p.x - k.x), Math.abs(p.y - k.y)) <= pad.d / 2) good();
      else wrong('Wrong spot. Look again, then restart the PIN.');
    },
    tick(dt) {
      rings.forEach(r => r.t += dt); rings = rings.filter(r => r.t < 1.2);
      if (!pad) return;
      if (shown > 0) { shown -= dt; return; }
      if (pin[entered] === 0) { silent += dt; if (silent >= 2) good(); }
    },
    draw() {
      for (let y = 0; y < H; y += 45) line(0, y, W, y, '#20174a', 1);
      sensors.forEach(([x, y]) => { box(x - 9, y - 9, 18, 18, C.lav, 4); dot(x, y, 4, C.night); });
      rings.forEach(r => { for (const lag of [0, .15]) if (r.t > lag) { c.globalAlpha = clamp(1 - r.t / 1.2, 0, 1); ring(r.x, r.y, (r.t - lag) * 330, C.pale); c.globalAlpha = 1; } });
      taps.forEach(t => dot(t.x, t.y, 8, C.sun));
      if (pad) {
        c.globalAlpha = clamp(shown / .8, 0, 1);
        for (let n = 1; n <= 9; n++) { const k = keyAt(n); box(k.x - pad.d / 2 + 3, k.y - pad.d / 2 + 3, pad.d - 6, pad.d - 6, '#35266f', 8); word(n, k.x, k.y, C.white, 26); }
        c.globalAlpha = 1;
        pin.forEach((n, i) => word(n, 32 + i * 28, 24, i < entered ? C.lav : i === entered ? C.sun : C.white, 26));
        if (!shown || shown < 0) if (pin[entered] === 0) { c.strokeStyle = C.sun; c.lineWidth = 6; c.beginPath(); c.arc(240, 180, 26, -1.57, -1.57 + silent / 2 * 6.28); c.stroke(); }
      } else if (!taps.length) for (const x of [150, 240, 330]) ring(x, 190, 14, C.line);
    },
  };
}

// MobiSys 2021 and TMC 2024. Walk past; the camera sits over the middle of its zone.
function compass(always) {
  const cam = rand(105, 375), half = 72, floor = 150;
  let x = 24, goal = 24, guess = null, facing = 1, log = Array(90).fill(null), clock = 0, moving = 0, prints = [], over = 0;
  const seen = () => Math.abs(x - cam) < half;
  return {
    cam,
    move(p) { if (p.y > 70) goal = clamp(p.x, 14, W - 14); },
    down(p) {
      if (p.y > 70) return this.move(p);
      if (!prints.length) return game.say('Walk through the room first.');
      guess = p.x;
      const off = Math.abs(p.x - cam);
      if (off <= 26) { over = 1; game.win(); }
      else game.miss(off < 70 ? 'Close. Aim for the middle of the busy stretch.' : 'Not there. Find both edges of the busy stretch first.');
    },
    tick(dt) {
      const gap = goal - x, stepBy = clamp(gap, -170 * dt, 170 * dt);
      x += stepBy; if (Math.abs(stepBy) > .2) { moving = .35; facing = Math.sign(stepBy); }
      moving = Math.max(0, moving - dt);
      const busy = seen() && moving > 0;
      if ((clock += dt) > .07) {
        clock = 0;
        const v = always ? (busy ? rand(.76, .95) : rand(.38, .5)) : (busy ? rand(.7, .95) : Math.random() < .1 ? .1 : .03);
        log.push(v); log.shift();
        if (moving && !(prints.length && Math.abs(prints.at(-1).x - x) < 7)) { prints.push({ x, busy }); if (prints.length > 160) prints.shift(); }
      }
    },
    draw() {
      box(0, 0, W, 62, '#2b1f55'); line(0, 62, W, 62, C.lav, 3);
      word('Wall', 14, 18, C.pale, 16, 'left');
      if (over) { c.fillStyle = 'rgba(255,90,69,.22)'; c.beginPath(); c.moveTo(cam, 58); c.lineTo(cam - half, floor); c.lineTo(cam + half, floor); c.fill(); camera(cam, 38, .85, 'happy'); }
      else if (guess != null) { line(guess - 7, 30, guess + 7, 44, C.hot, 3); line(guess + 7, 30, guess - 7, 44, C.hot, 3); }
      prints.forEach(p => dot(p.x, floor + 22, 3, !always && p.busy ? C.hot : C.line));
      const swing = moving ? Math.sin(x / 7) * 8 : 4;
      dot(x, floor - 22, 9, C.sun); line(x, floor - 12, x, floor + 4, C.sun, 5);
      line(x, floor + 3, x + swing, floor + 19, C.sun, 4); line(x, floor + 3, x - swing, floor + 19, C.sun, 4); line(x, floor - 8, x + 9 * facing, floor - 1, C.sun, 4);
      word('Wi-Fi traffic', 14, 214, C.pale, 16, 'left');
      chart(log, 14, 228, W - 28, 116, 1);
    },
  };
}

// CCS 2023. Read the traffic after motion: does this camera save anything?
function weakCam() {
  const kinds = shuffle(['cloud', 'alert', 'live']);
  const why = {
    cloud: 'Yes: traffic keeps flowing right after the alert, for as long as the motion lasts.',
    alert: 'Yes: one short burst for the alert, then silence. Nothing was saved.',
    live: 'Yes: a pause of a few seconds, then a stream. Someone opened the app.',
  };
  let round = 0, t = 0, log = [], pause = 0;
  const level = kind => t < 1 ? 0 : t < 1.8 ? (kind === 'cloud' ? .5 : .35) : kind === 'cloud' && t < 8 ? .8 : kind === 'live' && t > 5.4 ? .7 : 0;
  const answer = kind => {
    if (pause) return;
    if (kind !== kinds[round]) return game.miss('Not this one. Watch what follows the first burst.');
    game.say(why[kind]); round++;
    if (round === 3) game.win(why[kind]); else pause = 2.4;
  };
  return {
    kinds, answer, buttons: [['Saving to the cloud', () => answer('cloud')], ['Alert only', () => answer('alert')], ['Owner watching live', () => answer('live')]],
    tick(dt) {
      if (pause) { pause = Math.max(0, pause - dt); if (!pause) { t = 0; log = []; game.say(`Camera ${round + 1} of 3.`); } return; }
      if (round > 2) return;
      t += dt * 1.6;
      if (t > 11) { t = 0; log = []; }
      const n = Math.floor(t / 11 * 100);
      while (log.length < n) { const v = level(kinds[round]); log.push(v ? v * rand(.82, 1.12) : .02); }
    },
    draw() {
      const i = Math.min(round, 2);
      camera(400, 66, 1.5, round > 2 ? 'happy' : 'open', { x: t > 1 && t < 8 ? -2 : 0, y: 0 });
      const walk = clamp((t - 1) / 7, 0, 1), x = 30 + walk * 260, sw = Math.sin(t * 9) * 8;
      if (t > .6 && t < 8.2) { dot(x, 44, 9, C.sun); line(x, 54, x, 74, C.sun, 5); line(x, 73, x + sw, 92, C.sun, 4); line(x, 73, x - sw, 92, C.sun, 4); }
      line(20, 96, 320, 96, C.line);
      word(`Camera ${i + 1} of 3`, 14, 138, C.white, 20, 'left');
      word('Wi-Fi traffic', W - 14, 138, C.pale, 16, 'right');
      chart(Array.from({ length: 100 }, (_, k) => log[k] ?? null), 14, 156, W - 28, 160, 1);
      const m0 = 14 + (W - 28) / 11, m1 = 14 + (W - 28) * 8 / 11;
      line(m0, 332, m1, 332, C.sun, 4); word('someone is moving', (m0 + m1) / 2, 347, C.sun, 15);
    },
  };
}

// RAID 2025. Only the hand is visible; its path has to fit the keypad.
const KEY = n => n === 0 ? { x: 1, y: 3 } : { x: (n - 1) % 3, y: Math.floor((n - 1) / 3) };
const shape = pin => pin.slice(1).map((n, i) => { const a = KEY(pin[i]), b = KEY(n); return [b.x - a.x, b.y - a.y].join(); }).join(' ');
function candidates(pin) {
  const want = shape(pin), found = [];
  for (let n = 0; n < 10000; n++) { const p = [...String(n).padStart(4, '0')].map(Number); if (shape(p) === want) found.push(p); }
  return found;
}
function decipher() {
  let pin;
  do pin = Array.from({ length: 4 }, () => Math.floor(Math.random() * 10));
  while (pin.some((n, i) => i && n === pin[i - 1]) || candidates(pin).length > 1);
  const off = { x: rand(150, 200), y: rand(80, 110) };
  // On the headset keypad, rows are 3/5 as far apart as columns.
  const at = n => { const k = KEY(n); return { x: off.x + k.x * 80, y: off.y + k.y * 48 }; };
  let t = 0, typed = [];
  const LEG = 1.1;
  const press = n => {
    typed.push(n);
    if (typed.length < 4) return;
    const guess = typed; typed = [];
    if (guess.join() === pin.join()) { typed = guess; game.win(); }
    else { const same = guess.filter((n, i) => n === pin[i]).length; game.miss(`${guess.join('')} does not fit. ${same} of 4 digits are right.`); t = 0; }
  };
  return {
    pin, press, pad: true, buttons: [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => [String(n), () => press(n)]).concat([['Replay', () => { t = 0; }], ['Clear', () => { typed = []; }]]),
    tick(dt) { t += dt; if (t > LEG * 5.6) t = 0; },
    draw() {
      const i = Math.min(3, Math.floor(t / LEG)), f = clamp((t - i * LEG) / .6, 0, 1), e = f * f * (3 - 2 * f);
      const b = at(pin[i]), a = i ? at(pin[i - 1]) : b, p = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
      for (let k = 0; k <= i; k++) {
        const q = at(pin[k]); if (k === i && f < 1) break;
        if (k) { const o = at(pin[k - 1]); line(o.x, o.y, q.x, q.y, C.line, 3); }
        ring(q.x, q.y, 13, C.lav);
      }
      const pressing = f === 1 && t - i * LEG < .95;
      if (pressing) ring(p.x, p.y, 13 + (t - i * LEG - .6) * 60, C.sun, 3);
      // Hand and controller
      c.lineCap = 'round'; line(p.x + 6, p.y + 14, p.x + 34, p.y + 74, C.pale, 20); dot(p.x + 4, p.y + 8, 15, C.white); dot(p.x, p.y, 6, pressing ? C.hot : C.night);
      word(`Press ${i + 1} of 4`, 14, 24, C.white, 20, 'left');
      for (let k = 0; k < 4; k++) { box(W - 142 + k * 33, 10, 28, 34, '#2b1f55', 5); word(typed[k] ?? '', W - 128 + k * 33, 28, C.sun, 22); }
      // Key spacing, so the path can be measured
      for (let k = 0; k < 10; k++) { const q = KEY(k); box(16 + q.x * 20, 262 + q.y * 20, 17, 17, '#35266f', 3); word(k, 24.5 + q.x * 20, 271 + q.y * 20, C.pale, 13); }
    },
  };
}

// NDSS 2026. Heat a spot to body temperature. Materials warm at different speeds.
function phantom() {
  const spots = [{ name: 'Brick', rate: 13, colour: '#6b3550' }, { name: 'Stone', rate: 9.5, colour: '#4b4870' }, { name: 'Wood', rate: 6.5, colour: '#5c4058' }];
  let i = 0, temp = 20, hot = false, wait = 0;
  const X = k => 90 + k * 150;
  return {
    get temp() { return temp; }, get spot() { return i; },
    down() { if (!wait && i < 3) hot = true; },
    up() {
      if (!hot) return; hot = false;
      if (temp < 35) game.say(`${temp.toFixed(0)} °C. Too cool for the sensor to notice.`);
      else if (temp > 39) { game.miss(`${temp.toFixed(0)} °C. Too hot to pass for a person. Let it cool.`); wait = 1; }
      else { spots[i].done = true; game.say(`${temp.toFixed(0)} °C. The sensor saw a warm body on ${spots[i].name.toLowerCase()}.`); wait = 1; }
    },
    tick(dt) {
      if (hot) { temp += spots[i].rate * dt; if (temp > 48) this.up(); return; }
      if (wait) { wait = Math.max(0, wait - dt); if (!wait) { if (spots[i].done) i++; temp = 20; if (i === 3) game.win(); } return; }
      temp = Math.max(20, temp - 9 * dt);
    },
    draw() {
      const f = clamp((temp - 20) / 25, 0, 1);
      spots.forEach((s, k) => {
        box(X(k) - 66, 96, 132, 150, s.colour, 8);
        word(s.name, X(k), 226, C.white, 18);
        const live = k === i, h = live ? f : s.done ? .68 : 0;
        if (h > .02) { const g = c.createRadialGradient(X(k), 156, 0, X(k), 156, 16 + 34 * h); g.addColorStop(0, h > .8 ? '#fff6cd' : '#fa9b1e'); g.addColorStop(1, 'rgba(216,53,47,0)'); c.fillStyle = g; c.fillRect(X(k) - 60, 100, 120, 112); }
        if (live) { ring(X(k), 156, 12, C.white); if (hot) line(X(k) + 66, 262, X(k), 156, C.hot, 3); box(X(k) + 56, 256, 20, 14, C.lav, 4); }
      });
      camera(240, 48, 1.15, 'open', { x: i < 3 ? (i - 1) * 2.4 : 0, y: 1 });
      if (spots.some(s => s.done)) word('recording nobody', 334, 44, C.hot, 16, 'left');
      box(40, 290, 400, 20, '#2b1f55', 10); box(40, 290, 400 * clamp((temp - 20) / 30, .025, 1), 20, C.hot, 10);
      const mark = 40 + 400 * 17 / 30; line(mark, 282, mark, 318, C.sun, 4);
      word('37 °C body heat', mark, 334, C.sun, 16); word(`${temp.toFixed(0)} °C`, 40, 272, C.white, 18, 'left');
    },
  };
}

// CCS 2026. Keep a small light on a moving lens.
function blinder() {
  let t = 0, aim = { x: 60, y: 300 }, charge = 0, done = false;
  const lens = () => ({ x: 240 + Math.sin(t * .9) * 145, y: 165 + Math.sin(t * 1.5 + 1) * 75 });
  return {
    lens, get charge() { return charge; },
    move(p) { aim = p; }, down(p) { aim = p; },
    tick(dt) {
      if (done) return;
      t += dt;
      const on = dist(aim, lens()) < 36;
      charge = clamp(charge + (on ? dt / 3 : -dt / 8), 0, 1);
      if (charge >= 1) { done = true; game.win(); }
    },
    draw() {
      const l = lens(), on = done || dist(aim, l) < 36;
      line(240, 0, l.x, l.y - 34, C.line, 8);
      camera(l.x, l.y, 2, on ? 'shut' : 'open', { x: clamp((aim.x - l.x) / 60, -2.5, 2.5), y: clamp((aim.y - l.y) / 80, -1, 1) });
      if (!done) line(240, 380, aim.x, aim.y, 'rgba(255,90,69,.55)', 2);
      dot(aim.x, aim.y, 6, C.hot); dot(aim.x, aim.y, 2.5, C.sun);
      if (charge > 0) { c.fillStyle = `rgba(255,246,205,${charge * .5})`; c.fillRect(0, 0, W, H); }
      box(40, 326, 400, 14, '#2b1f55', 7); if (charge > .02) box(40, 326, 400 * charge, 14, C.sun, 7);
    },
  };
}

const LEVELS = [
  { name: 'Invisible PIN pad', venue: 'IEEE MASS 2020', short: 'MASS 2020', pdf: 'MASS.pdf', start: stepPad,
    task: 'Tap three evenly spaced spots in a row to place the pad. It fades, so remember it. Then tap in the PIN. For 0, stay still.',
    finding: 'Virtual Step PIN Pad reads foot taps through sensors on the floor. People entered 4-digit PINs correctly 96.5% of the time.' },
  { name: 'Hidden camera', venue: 'ACM MobiSys 2021', short: 'MobiSys 2021', pdf: 'MobiSys.pdf', start: () => compass(false),
    task: 'Drag to walk across the room. Traffic jumps while the camera sees you. Then tap the wall where the camera must be.',
    finding: 'MotionCompass finds a hidden camera the same way, to within about 5 cm, using only a phone.' },
  { name: 'Is it recording?', venue: 'ACM CCS 2023', short: 'CCS 2023', pdf: 'CCS.pdf', start: weakCam,
    task: 'Someone walks past three cameras. Read the traffic to tell what each one is doing.',
    finding: 'WeakCamID spots cameras that save nothing with about 95% accuracy, in under 19 seconds.' },
  { name: 'Always on', venue: 'IEEE TMC 2024', short: 'TMC 2024', pdf: 'TMC.pdf', start: () => compass(true),
    task: 'This camera never sleeps, so its traffic is always high. Walk, look for the extra bump, then tap the wall.',
    finding: 'Video with movement takes more data than a still scene, so even an always-on camera gives itself away.' },
  { name: 'Read the hand', venue: 'RAID 2025', short: 'RAID 2025', pdf: 'RAID25.pdf', start: decipher,
    task: 'Someone types a PIN in VR. You see the hand, not the keypad. Work out which keys fit the path.',
    finding: 'MotionDecipher does this from ordinary video. In its user study, over half of 6-digit PINs were found within 200 guesses.' },
  { name: 'Phantom motion', venue: 'NDSS 2026', short: 'NDSS 2026', pdf: 'ndss.pdf', start: phantom,
    task: 'Press and hold to heat the spot. Let go near 37 °C so the sensor takes it for a person.',
    finding: 'PhantomMotion fooled all 18 security systems tested, in 12.8 seconds on average, from up to 120 meters away.' },
  { name: 'Camera blinder', venue: 'ACM CCS 2026', short: 'CCS 2026', start: blinder,
    task: 'Keep the low-power laser on the lens until the camera is dazzled.',
    finding: 'CameraBlinder shows that a low-power laser can blind a wireless security camera.' },
];

const game = {
  at: 0, play: null, won: false, solved: new Set(), misses: 0,
  say(text) { $('status').textContent = text; },
  miss(text) { this.misses++; this.say(text); },
  win(text) {
    if (this.won) return;
    this.won = true; this.solved.add(this.at);
    const all = this.solved.size === LEVELS.length;
    this.say(all ? `All seven solved, with ${this.misses} ${this.misses === 1 ? 'miss' : 'misses'}.` : text || 'Solved.');
    $('finding').textContent = LEVELS[this.at].finding;
    $('paper').hidden = !LEVELS[this.at].pdf;
    if (LEVELS[this.at].pdf) $('paper').href = LEVELS[this.at].pdf;
    $('result').hidden = false; $('next').hidden = false;
    $('next').textContent = all ? 'Play again' : 'Next puzzle';
    $('retry').hidden = true;
    marks();
  },
  load(n) {
    const l = LEVELS[n];
    this.at = n; this.won = false; this.play = l.start();
    $('name').textContent = l.name; $('venue').textContent = l.venue; $('task').textContent = l.task;
    this.say('');
    $('result').hidden = true; $('next').hidden = true; $('retry').hidden = false;
    $('controls').className = this.play.pad ? 'pad' : '';
    $('controls').replaceChildren(...(this.play.buttons || []).map(([label, act]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label;
      b.addEventListener('click', () => { if (!this.won) act(); }); return b;
    }));
    marks(); draw();
  },
};
function marks() {
  [...$('levels').children].forEach((li, i) => {
    li.className = game.solved.has(i) ? 'solved' : '';
    if (i === game.at) li.firstChild.setAttribute('aria-current', 'step'); else li.firstChild.removeAttribute('aria-current');
  });
}
$('levels').append(...LEVELS.map((l, i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.textContent = l.short; b.setAttribute('aria-label', `${l.name}, ${l.venue}`);
  b.addEventListener('click', () => game.load(i)); li.append(b); return li;
}));
$('next').addEventListener('click', () => {
  if (game.solved.size === LEVELS.length) { game.solved.clear(); game.misses = 0; return game.load(0); }
  let n = game.at; do n = (n + 1) % LEVELS.length; while (game.solved.has(n));
  game.load(n);
});
$('retry').addEventListener('click', () => game.load(game.at));

/* Input: pointer, or arrow keys plus space */
const cursor = { x: W / 2, y: H / 2, on: false }, held = new Set();
const send = (type, p) => { if (!game.won) game.play[type]?.(p); };
const place = e => { const r = board.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
board.addEventListener('pointerdown', e => { cursor.on = false; try { board.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } send('down', place(e)); });
board.addEventListener('pointermove', e => { cursor.on = false; send('move', place(e)); });
for (const type of ['pointerup', 'pointercancel']) board.addEventListener(type, e => send('up', place(e)));
board.addEventListener('contextmenu', e => e.preventDefault());
board.addEventListener('keydown', e => {
  if (e.key.startsWith('Arrow')) { e.preventDefault(); held.add(e.key); cursor.on = true; }
  else if (e.key === ' ') { e.preventDefault(); if (!e.repeat) { cursor.on = true; send('down', { x: cursor.x, y: cursor.y }); } }
});
board.addEventListener('keyup', e => { held.delete(e.key); if (e.key === ' ') send('up', { x: cursor.x, y: cursor.y }); });
board.addEventListener('blur', () => { held.clear(); send('up', { x: cursor.x, y: cursor.y }); });

function tick(dt) {
  if (held.size) {
    const go = k => held.has(k) ? 240 * dt : 0;
    cursor.x = clamp(cursor.x + go('ArrowRight') - go('ArrowLeft'), 4, W - 4);
    cursor.y = clamp(cursor.y + go('ArrowDown') - go('ArrowUp'), 4, H - 4);
    send('move', { x: cursor.x, y: cursor.y });
  }
  if (!game.won) game.play.tick(dt);
}
function draw() {
  const w = board.clientWidth * Math.min(2, devicePixelRatio || 1);
  if (w && Math.abs(board.width - w) > 1) { board.width = w; board.height = w * H / W; }
  c.setTransform(board.width / W, 0, 0, board.height / H, 0, 0);
  c.fillStyle = C.night; c.fillRect(0, 0, W, H); c.lineCap = 'butt';
  game.play.draw();
  if (cursor.on) { ring(cursor.x, cursor.y, 11, C.white); dot(cursor.x, cursor.y, 2.5, C.white); }
}
let before = 0;
function frame(now) { tick(Math.min(.05, (now - before) / 1000)); before = now; draw(); requestAnimationFrame(frame); }

// game.html#3 opens the third puzzle.
const fromLink = () => LEVELS[location.hash.slice(1) - 1] ? location.hash.slice(1) - 1 : 0;
addEventListener('hashchange', () => game.load(fromLink()));
game.load(fromLink());
requestAnimationFrame(now => { before = now; frame(now); });
