/* ============================================================
   ✦ WRITTEN IN THE STARS — main
   ============================================================ */
'use strict';

/* ---------- tiny helpers ---------- */
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rand  = (a, b) => a + Math.random() * (b - a);
const dist  = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
const wait  = ms => new Promise(r => setTimeout(r, ms));
const pick  = arr => arr[Math.floor(Math.random() * arr.length)];

const REDUCED =
  matchMedia('(prefers-reduced-motion: reduce)').matches ||
  new URLSearchParams(location.search).has('calm');
document.documentElement.classList.toggle('reduced', REDUCED);

/* storage that never throws (in-app browsers can block localStorage) */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* analytics — a no-op shim if track.js isn't loaded, so the site
   never depends on it */
const T = (typeof Track !== 'undefined') ? Track
  : { event() {}, scene() {}, sceneMs() { return 0; }, start() {} };

const state = {
  opened: false,
  letterStarted: false,
  skipType: REDUCED,
  found: 0,
  dodges: 0,
  lastDodge: 0,
  fled: false,
  saidYes: false,
  date: null,
  slot: null
};

/* ============================================================
   audio — tiny generated sounds, no files, no copyright
   ============================================================ */
const AudioFX = {
  ctx: null,
  muted: store.get('wits_muted') === '1',

  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch (e) { return null; }
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(freq, { t = 0, dur = .3, type = 'sine', vol = .07, slide = 0 } = {}) {
    const c = this.ensure(); if (!c || this.muted) return;
    const o = c.createOscillator(), g = c.createGain();
    const now = c.currentTime + t;
    o.type = type;
    o.frequency.setValueAtTime(freq, now);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, now + dur);
    g.gain.setValueAtTime(.0001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + .02);
    g.gain.exponentialRampToValueAtTime(.0001, now + dur);
    o.connect(g).connect(c.destination);
    o.start(now); o.stop(now + dur + .05);
  },

  noise({ t = 0, dur = .15, vol = .05, freq = 700 } = {}) {
    const c = this.ensure(); if (!c || this.muted) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq;
    const g = c.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(c.destination);
    src.start(c.currentTime + t);
  },

  pop(i = 0)  { this.tone(520 + i * 70, { type: 'triangle', dur: .18, vol: .055 });
                this.tone(1040 + i * 70, { t: .03, dur: .14, vol: .028 }); },
  chime()     { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
                  this.tone(f, { t: i * .09, dur: .55, vol: .05 }));
                this.tone(1567.98, { t: .42, dur: .8, vol: .03 }); },
  thunk()     { this.tone(150, { slide: 52, dur: .22, vol: .13 });
                this.noise({ dur: .12, vol: .09, freq: 320 }); },
  whoosh()    { this.noise({ dur: .45, vol: .045, freq: 1400 }); },
  squeak()    { this.tone(880, { slide: 1500, dur: .16, type: 'triangle', vol: .05 }); },
  tick(n = 0) { this.tone(620 + n * 45, { type: 'triangle', dur: .09, vol: .03 }); }
};

const muteBtn = $('#mute');
function renderMute() { muteBtn.textContent = AudioFX.muted ? '🔇' : '🔊'; }
muteBtn.addEventListener('click', () => {
  AudioFX.muted = !AudioFX.muted;
  store.set('wits_muted', AudioFX.muted ? '1' : '0');
  renderMute();
});
renderMute();

/* ============================================================
   canvases — night sky + fx layer
   ============================================================ */
const sky = $('#sky'), skyCtx = sky.getContext('2d');
const fx  = $('#fx'),  fxCtx  = fx.getContext('2d');
let W = 0, H = 0;
let skyStars = [], shots = [], nextShot = 0;
let parts = [], fxDirty = false;

function resize() {
  const DPR = clamp(devicePixelRatio || 1, 1, 2);
  W = innerWidth; H = innerHeight;
  for (const c of [sky, fx]) {
    c.width = W * DPR; c.height = H * DPR;
    c.style.width = W + 'px'; c.style.height = H + 'px';
    c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  buildSkyStars();
  if (REDUCED) drawSky(0, true);
  if (constellationDone) drawConstellation(false);
}

function buildSkyStars() {
  const n = clamp(Math.round(W * H / 9000), 70, 240);
  skyStars = Array.from({ length: n }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    r: rand(.4, 1.5), a: rand(.25, .9),
    ph: rand(0, 6.28), spd: rand(.0004, .0012), depth: rand(.3, 1)
  }));
}

function drawSky(now, still) {
  skyCtx.clearRect(0, 0, W, H);
  for (const s of skyStars) {
    const tw = still ? .8 : .55 + .45 * Math.sin(s.ph + now * s.spd);
    skyCtx.globalAlpha = s.a * tw;
    skyCtx.fillStyle = '#ffffff';
    skyCtx.beginPath();
    skyCtx.arc(s.x + (still ? 0 : Math.sin(now * .00005 + s.ph) * 6 * s.depth), s.y, s.r, 0, 6.283);
    skyCtx.fill();
  }
  skyCtx.globalAlpha = 1;
  if (still) return;

  if (now > nextShot) {
    shots.push({ x: rand(W * .1, W * .9), y: rand(0, H * .3), vx: rand(4, 7), vy: rand(1.6, 3.2), life: 1 });
    nextShot = now + rand(4000, 9000);
  }
  for (const sh of shots) {
    sh.x += sh.vx; sh.y += sh.vy; sh.life -= .022;
    const g = skyCtx.createLinearGradient(sh.x, sh.y, sh.x - sh.vx * 14, sh.y - sh.vy * 14);
    g.addColorStop(0, `rgba(255,255,255,${Math.max(0, .9 * sh.life)})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    skyCtx.strokeStyle = g; skyCtx.lineWidth = 1.6;
    skyCtx.beginPath();
    skyCtx.moveTo(sh.x, sh.y);
    skyCtx.lineTo(sh.x - sh.vx * 14, sh.y - sh.vy * 14);
    skyCtx.stroke();
  }
  shots = shots.filter(s => s.life > 0 && s.x < W + 60 && s.y < H + 60);
}

/* ---------- fx particles ---------- */
function sparkleBurst(x, y, n = 24) {
  if (REDUCED) return;
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.283), sp = rand(.6, 4.2);
    parts.push({
      kind: 'spark', x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - .8,
      life: rand(.5, 1), size: rand(1, 2.6),
      col: pick(['#ffffff', '#ffe9a8', '#ffd166', '#c9b8ff'])
    });
  }
}

let lastTrail = 0;
function trailSpark(x, y) {
  if (REDUCED) return;
  const now = performance.now();
  if (now - lastTrail < 50) return;
  lastTrail = now;
  parts.push({
    kind: 'spark', x, y,
    vx: rand(-.4, .4), vy: rand(-.2, .6),
    life: rand(.3, .6), size: rand(.8, 1.8),
    col: pick(['#ffffff', '#ffe9a8', '#c9b8ff'])
  });
}

function spawnConfetti() {
  if (REDUCED) return;
  const N = W < 520 ? 110 : 170;
  const cols = ['#ffd166', '#ff8fa3', '#a78bfa', '#7ce0dd', '#ffffff', '#ffe9a8'];
  for (let i = 0; i < N; i++) {
    const side = i % 3;
    const x = side === 0 ? W / 2 : side === 1 ? -10 : W + 10;
    const y = side === 0 ? H * .3 : H * .8;
    const ang = side === 0 ? rand(0, 6.283) : side === 1 ? rand(-1.3, -.5) : rand(-2.6, -1.8);
    const sp = side === 0 ? rand(2, 8) : rand(7, 13);
    const kind = Math.random() < .22 ? 'heart' : 'rect';
    parts.push({
      kind, x, y,
      vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (side === 0 ? 2 : 0),
      rot: rand(0, 6.283), vr: rand(-.18, .18),
      w: rand(4, 8), h: rand(7, 13), size: rand(4, 7),
      life: 1, col: pick(cols)
    });
  }
}

function drawHeartShape(c, s) {
  c.beginPath();
  c.moveTo(0, s * .32);
  c.bezierCurveTo(0, 0, -s * .55, 0, -s * .55, s * .32);
  c.bezierCurveTo(-s * .55, s * .62, 0, s * .8, 0, s);
  c.bezierCurveTo(0, s * .8, s * .55, s * .62, s * .55, s * .32);
  c.bezierCurveTo(s * .55, 0, 0, 0, 0, s * .32);
  c.fill();
}

function drawFx() {
  if (!parts.length) {
    if (fxDirty) { fxCtx.clearRect(0, 0, W, H); fxDirty = false; }
    return;
  }
  fxDirty = true;
  fxCtx.clearRect(0, 0, W, H);
  for (const p of parts) {
    p.vy += p.kind === 'spark' ? .02 : .11;
    p.vx *= .992; p.vy *= .996;
    p.x += p.vx; p.y += p.vy;
    if (p.vr) p.rot += p.vr;
    p.life -= p.kind === 'spark' ? .022 : .0075;
    fxCtx.globalAlpha = clamp(p.life * 1.3, 0, 1);
    fxCtx.fillStyle = p.col;
    if (p.kind === 'spark') {
      fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.size, 0, 6.283); fxCtx.fill();
    } else {
      fxCtx.save(); fxCtx.translate(p.x, p.y); fxCtx.rotate(p.rot);
      if (p.kind === 'rect') fxCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      else drawHeartShape(fxCtx, p.size);
      fxCtx.restore();
    }
  }
  fxCtx.globalAlpha = 1;
  parts = parts.filter(p => p.life > 0 && p.y < H + 60);
}

/* ---------- master loop ---------- */
let paused = false;
function tickLoop(now) {
  if (paused) return;
  drawSky(now, false);
  drawFx();
  requestAnimationFrame(tickLoop);
}
document.addEventListener('visibilitychange', () => {
  if (REDUCED) return;
  paused = document.hidden;
  if (!paused) requestAnimationFrame(tickLoop);
});

/* cursor stardust (fine pointers only) + tap sparkles */
if (!REDUCED) {
  if (matchMedia('(pointer:fine)').matches) {
    document.addEventListener('pointermove', e => trailSpark(e.clientX, e.clientY));
  }
  document.addEventListener('pointerdown', e => sparkleBurst(e.clientX, e.clientY, 7));
}

/* ============================================================
   scene manager
   ============================================================ */
function goTo(id) {
  $$('.scene').forEach(s => s.classList.toggle('active', s.id === id));
  T.scene(id);
  if (id === 'scene-letter') startLetter();
  if (id === 'scene-question') $('#scene-question').classList.add('play');
}

/* the Yes/No buttons fade in 3.5s into the question scene and finish
   at ~4.3s — hesitation is measured from the moment she could act */
const BTNS_VISIBLE_AT = 4300;

/* ============================================================
   scene 1 — envelope
   ============================================================ */
const envelope = $('#envelope');
envelope.addEventListener('click', () => {
  if (state.opened) return;
  state.opened = true;
  T.event('envelope_open', { waitedMs: T.sceneMs() });
  AudioFX.whoosh();
  envelope.classList.add('open');
  setTimeout(() => {
    const r = envelope.getBoundingClientRect();
    sparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 46);
  }, 620);
  setTimeout(() => goTo('scene-letter'), REDUCED ? 700 : 1300);
});

/* ============================================================
   scene 2 — the letter
   ============================================================ */
async function startLetter() {
  if (state.letterStarted) return;
  state.letterStarted = true;
  const body = $('#letter-body');
  for (const para of CONFIG.LETTER) {
    const p = document.createElement('p');
    body.appendChild(p);
    const caret = document.createElement('span');
    caret.className = 'caret';
    p.appendChild(caret);
    for (const ch of para) {
      caret.before(document.createTextNode(ch));
      if (!state.skipType) {
        let d = 24;
        if ('.!?'.includes(ch)) d = 280;
        else if (',;—'.includes(ch)) d = 140;
        await wait(d);
      }
    }
    caret.remove();
    if (!state.skipType) await wait(300);
  }
  $('#letter-continue').classList.add('show');
}
$('#letter-card').addEventListener('click', e => {
  if (e.target.id === 'letter-continue') return;
  if (!state.skipType) T.event('letter_skip', { atMs: T.sceneMs() });
  state.skipType = true;
});
$('#letter-continue').addEventListener('click', () => goTo('scene-stars'));

/* ============================================================
   scene 3 — the constellation
   ============================================================ */
const SCATTER = [
  { x: 16, y: 26 }, { x: 82, y: 18 }, { x: 30, y: 64 },
  { x: 68, y: 72 }, { x: 48, y: 42 }, { x: 86, y: 50 }
];
/* heart shape: dip, left lobe, left side, bottom tip, right side, right lobe */
const HEART = [
  { x: 50, y: 34 }, { x: 31, y: 20 }, { x: 18, y: 46 },
  { x: 50, y: 82 }, { x: 82, y: 46 }, { x: 69, y: 20 }
];
const starBtns = [];
let constellationDone = false;
let toastTimer = 0;

function initStars() {
  const field = $('#starfield');
  SCATTER.forEach((pos, i) => {
    const b = document.createElement('button');
    b.className = 'star-btn';
    b.textContent = '✦';
    b.setAttribute('aria-label', 'a hidden star');
    b.style.left = pos.x + '%';
    b.style.top = pos.y + '%';
    b.style.animationDelay = (i * .37) + 's';
    b.addEventListener('click', () => foundStar(i, b));
    field.appendChild(b);
    starBtns.push(b);
  });
}

function showToast(text) {
  const t = $('#reason-toast');
  t.textContent = text;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
}

function foundStar(i, btn) {
  if (btn.classList.contains('found')) {
    T.event('star_reread', { index: i + 1 });
    showToast(CONFIG.REASONS[i]);
    return;
  }
  btn.classList.add('found');
  state.found++;
  T.event('star_found', { index: i + 1, total: state.found, atMs: T.sceneMs() });
  AudioFX.pop(state.found);
  const r = btn.getBoundingClientRect();
  sparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 14);
  $('#star-count').textContent = `${state.found} / ${SCATTER.length}`;
  showToast(CONFIG.REASONS[i]);
  if (state.found === SCATTER.length) completeConstellation();
}

async function completeConstellation() {
  T.event('constellation_complete', { ms: T.sceneMs() });
  await wait(900);
  starBtns.forEach((b, i) => {
    b.style.transitionDelay = (i * 90) + 'ms';
    b.style.left = HEART[i].x + '%';
    b.style.top = HEART[i].y + '%';
  });
  await wait(REDUCED ? 900 : 1500);
  constellationDone = true;
  drawConstellation(true);
  AudioFX.chime();
  await wait(REDUCED ? 400 : 1300);
  $('#const-label').classList.add('show');
  $('#stars-continue').classList.add('show');
}

function drawConstellation(animate) {
  const field = $('#starfield');
  const r = field.getBoundingClientRect();
  const svg = $('#constellation-svg');
  svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
  let path = svg.querySelector('path');
  if (!path) {
    path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.appendChild(path);
  }
  const pts = HEART.map(p => `${(p.x / 100 * r.width).toFixed(1)},${(p.y / 100 * r.height).toFixed(1)}`);
  path.setAttribute('d', `M${pts.join(' L')} Z`);
  if (animate && !REDUCED) {
    const len = path.getTotalLength();
    path.style.transition = 'none';
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    path.getBoundingClientRect();          /* flush */
    path.style.transition = 'stroke-dashoffset 1.9s ease';
    path.style.strokeDashoffset = '0';
  } else {
    path.style.transition = 'none';
    path.style.strokeDasharray = 'none';
    path.style.strokeDashoffset = '0';
  }
}
$('#stars-continue').addEventListener('click', () => goTo('scene-question'));

/* ============================================================
   scene 4 — the question & the fleeing No
   ============================================================ */
const yesBtn = $('#yes-btn');
const noBtn = $('#no-btn');
const dodgeCap = $('#dodge-cap');

function randTarget(from) {
  const bw = noBtn.offsetWidth || 90, bh = noBtn.offsetHeight || 48, pad = 16;
  const maxX = Math.max(pad, W - bw - pad);
  const maxY = Math.max(pad, H - bh - pad);
  const yr = yesBtn.getBoundingClientRect();
  let best = { x: pad, y: pad }, bestD = -1;
  for (let i = 0; i < 26; i++) {
    const x = rand(pad, maxX), y = rand(pad, maxY);
    const cx = x + bw / 2, cy = y + bh / 2;
    if (cx > yr.left - 50 && cx < yr.right + 50 && cy > yr.top - 50 && cy < yr.bottom + 50) continue;
    const d = from ? dist(cx, cy, from.x, from.y) : 999;
    if (d > bestD) { bestD = d; best = { x, y }; }
    if (d > 180) return { x, y };
  }
  return best;
}

function dodge(from) {
  if (state.fled || state.saidYes) return;
  const now = performance.now();
  if (now - state.lastDodge < 220) return;
  state.lastDodge = now;

  if (!noBtn.classList.contains('fleeting')) {
    const r = noBtn.getBoundingClientRect();
    noBtn.style.left = r.left + 'px';
    noBtn.style.top = r.top + 'px';
    noBtn.classList.add('fleeting');
  }
  state.dodges++;
  const t = randTarget(from);
  noBtn.style.left = t.x + 'px';
  noBtn.style.top = t.y + 'px';
  noBtn.style.setProperty('--s', Math.max(.42, Math.pow(.88, state.dodges)).toFixed(3));
  yesBtn.style.setProperty('--ys', Math.min(1.45, 1 + state.dodges * .06).toFixed(3));
  dodgeCap.textContent = CONFIG.DODGE_LINES[Math.min(state.dodges - 1, CONFIG.DODGE_LINES.length - 1)];
  AudioFX.tick(state.dodges);
  T.event('no_dodge', { n: state.dodges, atMs: T.sceneMs() });
  if (state.dodges >= 7) flee();
}

function flee() {
  state.fled = true;
  T.event('no_fled', { atMs: T.sceneMs() });
  AudioFX.squeak();
  dodgeCap.textContent = CONFIG.GIVE_UP_LINE;
  noBtn.classList.add('flee');
  setTimeout(() => {
    noBtn.style.display = 'none';
    yesBtn.classList.add('solo');
    if (CONFIG.ALLOW_REAL_NO) $('#real-no').classList.add('show');
  }, REDUCED ? 600 : 1500);
}

noBtn.addEventListener('pointerdown', e => { e.preventDefault(); dodge({ x: e.clientX, y: e.clientY }); });
noBtn.addEventListener('touchstart', e => {
  e.preventDefault();
  const t = e.touches[0];
  dodge(t ? { x: t.clientX, y: t.clientY } : null);
}, { passive: false });
noBtn.addEventListener('click', e => { e.preventDefault(); dodge(null); });
noBtn.addEventListener('contextmenu', e => e.preventDefault());

document.addEventListener('mousemove', e => {
  if (!$('#scene-question').classList.contains('active')) return;
  if (state.fled || state.saidYes || !matchMedia('(pointer:fine)').matches) return;
  const r = noBtn.getBoundingClientRect();
  if (!r.width) return;
  if (dist(e.clientX, e.clientY, r.left + r.width / 2, r.top + r.height / 2) < 95) {
    dodge({ x: e.clientX, y: e.clientY });
  }
});

$('#real-no').addEventListener('click', () => {
  T.event('real_no');
  $('.q-wrap').innerHTML =
    `<p class="q-line q1" style="opacity:1;transform:none">${CONFIG.REAL_NO_MESSAGE}</p>`;
});

yesBtn.addEventListener('click', () => {
  if (state.saidYes) return;
  state.saidYes = true;
  T.event('yes', {
    hesitationMs: Math.max(0, T.sceneMs() - BTNS_VISIBLE_AT),
    dodgesFirst: state.dodges
  });
  AudioFX.chime();
  spawnConfetti();
  goTo('scene-party');
  setTimeout(() => spawnConfetti(), 900);
  setTimeout(() => {
    if ($('#scene-party').classList.contains('active')) goTo('scene-plan');
  }, REDUCED ? 2200 : 3200);
});

/* ============================================================
   scene 6 — the reservation
   ============================================================ */
function fmtDate(d) {
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
}

function buildPlan() {
  $('#plan-cafe').textContent =
    CONFIG.CAFE_NAME + (CONFIG.CAFE_AREA ? ' · ' + CONFIG.CAFE_AREA : '');
  const dg = $('#date-grid');
  for (let i = 0; i < CONFIG.DAYS_AHEAD; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const b = document.createElement('button');
    b.className = 'chip' + (i === 0 ? ' today' : '');
    b.innerHTML =
      `<span class="wk">${i === 0 ? 'today' : d.toLocaleDateString('en-US', { weekday: 'short' })}</span>` +
      `<span class="num">${d.getDate()}</span>` +
      `<span class="mon">${d.toLocaleDateString('en-US', { month: 'short' })}</span>`;
    b.addEventListener('click', () => {
      state.date = d;
      dg.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel');
      T.event('date_pick', { date: fmtDate(d), daysOut: i });
      AudioFX.pop(2);
      updatePreview();
    });
    dg.appendChild(b);
  }
  const tg = $('#time-grid');
  CONFIG.TIME_SLOTS.forEach(slot => {
    const b = document.createElement('button');
    b.className = 'pill';
    b.textContent = slot;
    b.addEventListener('click', () => {
      state.slot = slot;
      tg.querySelectorAll('.sel').forEach(x => x.classList.remove('sel'));
      b.classList.add('sel');
      T.event('time_pick', { slot });
      AudioFX.pop(4);
      updatePreview();
    });
    tg.appendChild(b);
  });
}

function updatePreview() {
  const ok = state.date && state.slot;
  $('#preview').textContent = ok
    ? `${fmtDate(state.date)} · ${state.slot}`
    : state.date ? `${fmtDate(state.date)} · pick a time ✨`
    : state.slot ? `pick a day ✨ · ${state.slot}`
    : 'pick a day & a time ✨';
  $('#book-btn').disabled = !ok;
}

/* ============================================================
   scene 7 — the ticket
   ============================================================ */
function buildTicketConst() {
  const svg = $('#t-const');
  const NS = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '';
  const pts = HEART.map(p => ({ x: p.x * 1.2, y: p.y }));
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', 'M' + pts.map(p => `${p.x},${p.y}`).join(' L') + ' Z');
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', '#ffe9a8');
  path.setAttribute('stroke-width', '.9');
  path.setAttribute('opacity', '.75');
  svg.appendChild(path);
  pts.forEach(p => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', '2');
    c.setAttribute('fill', '#ffd166');
    svg.appendChild(c);
  });
}

$('#book-btn').addEventListener('click', () => {
  $('#t-cafe').textContent = CONFIG.CAFE_NAME;
  $('#t-when').textContent = `${fmtDate(state.date)} · ${state.slot}`;
  if (CONFIG.CAFE_AREA) $('#t-where').textContent = CONFIG.CAFE_AREA;
  else $('#t-where-row').style.display = 'none';
  buildTicketConst();
  T.event('booked', {
    date: fmtDate(state.date),
    slot: state.slot,
    decidedInMs: T.sceneMs()
  });
  AudioFX.pop(5);
  goTo('scene-ticket');
  setTimeout(() => {
    $('#ticket').classList.add('stamped');
    AudioFX.thunk();
    const tr = $('#ticket').getBoundingClientRect();
    sparkleBurst(tr.right - 80, tr.bottom - 70, 20);
    if (!REDUCED) {
      $('#shell').classList.add('shake');
      setTimeout(() => $('#shell').classList.remove('shake'), 420);
    }
  }, 750);
});

$('#replay').addEventListener('click', () => {
  T.event('replay');
  setTimeout(() => location.reload(), 120);
});

/* ============================================================
   boot
   ============================================================ */
function boot() {
  $$('.her-name').forEach(el => el.textContent = CONFIG.HER_NAME);
  $('#q-line-2').textContent = CONFIG.QUESTION_LINES[CONFIG.QUESTION_LINES.length - 1];
  $('#q-big').textContent = CONFIG.QUESTION;
  $('#party-title').textContent = CONFIG.CELEBRATE_TITLE;
  $('#party-sub').textContent = CONFIG.CELEBRATE_SUB;
  $('#nudge-main').textContent = CONFIG.NUDGE_MAIN;
  $('#nudge-sub').textContent = CONFIG.NUDGE_SUB;

  initStars();
  buildPlan();
  resize();
  window.addEventListener('resize', resize);
  if (!REDUCED) requestAnimationFrame(tickLoop);

  T.start();
  T.scene('scene-arrival');
}
boot();
