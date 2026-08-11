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
  saidYes: false,
  answeredNo: false,
  date: null,
  slot: null,
  bothPicked: false,
  placeSent: false
};

/* ============================================================
   audio — see js/audio.js. Silent until she touches the screen.
   ============================================================ */
const muteBtn = $('#mute');
function renderMute() { muteBtn.textContent = Sound.muted ? '🔇' : '🔊'; }

muteBtn.addEventListener('click', e => {
  e.stopPropagation();
  Sound.unlock();
  Sound.setMuted(!Sound.muted);
  renderMute();
});
renderMute();

/* the audio context can only start inside a real gesture */
let audioStarted = false;
function wakeAudio() {
  if (audioStarted) return;
  audioStarted = true;
  Sound.unlock();
  if (!Sound.muted) { Sound.startAmbient(); Sound.envelopeAppear(); }
}
['pointerdown', 'touchstart', 'keydown'].forEach(ev =>
  addEventListener(ev, wakeAudio, { once: true, passive: true }));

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
  if (id === 'scene-question') {
    $('#scene-question').classList.add('play');
    Sound.questionAppear();          /* ambient drops, two soft low pulses */
  }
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
  Sound.envelopeOpen();
  envelope.classList.add('open');
  setTimeout(() => {
    const r = envelope.getBoundingClientRect();
    sparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 46);
  }, 620);
  setTimeout(() => {
    /* only advance if she is still here — a pending timer must never
       drag her back from a scene she has already moved on to */
    if ($('#scene-arrival').classList.contains('active')) goTo('scene-letter');
  }, REDUCED ? 700 : 1300);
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
    let n = 0;
    for (const ch of para) {
      caret.before(document.createTextNode(ch));
      if (!state.skipType) {
        let d = 24;
        if ('.!?'.includes(ch)) d = 280;
        else if (',;—'.includes(ch)) d = 140;
        /* a tick on roughly every 4th character, and never on a space —
           any more than this and it becomes a typewriter, which it isn't */
        if (ch.trim() && ++n % 4 === 0) Sound.type();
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
  if (!state.skipType) { T.event('letter_skip', { atMs: T.sceneMs() }); Sound.skip(); }
  state.skipType = true;
});
$('#letter-continue').addEventListener('click', () => {
  Sound.sceneRise();
  goTo('scene-stars');
});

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
  Sound.starFound(state.found);
  const r = btn.getBoundingClientRect();
  sparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 14);
  $('#star-count').textContent = `${state.found} / ${SCATTER.length}`;
  showToast(CONFIG.REASONS[i]);
  if (state.found === SCATTER.length) completeConstellation();
}

async function completeConstellation() {
  T.event('constellation_complete', { ms: T.sceneMs() });
  await wait(900);
  Sound.constellationMove();
  starBtns.forEach((b, i) => {
    b.style.transitionDelay = (i * 90) + 'ms';
    b.style.left = HEART[i].x + '%';
    b.style.top = HEART[i].y + '%';
  });
  await wait(REDUCED ? 900 : 1500);
  constellationDone = true;
  drawConstellation(true);
  Sound.constellationComplete();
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
   scene 4 — the question

   The No button hops away a few times as a joke, then settles and
   becomes a completely normal, working button. She always gets a
   real answer — a gag that traps her into Yes isn't a gag, and an
   answer she couldn't refuse isn't worth having.
   ============================================================ */
const yesBtn = $('#yes-btn');
const noBtn = $('#no-btn');
const dodgeCap = $('#dodge-cap');

/* Live viewport, read at the moment of the jump. The cached canvas
   W/H go stale whenever a phone hides its address bar or rotates,
   and a stale height puts the button below the fold where she can
   never see it again. visualViewport is the accurate one on mobile. */
const vpW = () => Math.round(window.visualViewport?.width  || innerWidth);
const vpH = () => Math.round(window.visualViewport?.height || innerHeight);

/* Pick a landing spot anywhere on screen: as far from her finger as
   we can manage, never overlapping Yes, never past an edge. */
function randTarget(from) {
  const bw = noBtn.offsetWidth || 90, bh = noBtn.offsetHeight || 48;
  const pad = 12;
  const vw = vpW(), vh = vpH();
  const maxX = Math.max(pad, vw - bw - pad);
  const maxY = Math.max(pad, vh - bh - pad);
  const yr = yesBtn.getBoundingClientRect();
  const GUARD = 64;                 /* keep-out ring around Yes */

  let best = null, bestD = -1;
  for (let i = 0; i < 40; i++) {
    const x = rand(pad, maxX), y = rand(pad, maxY);
    const cx = x + bw / 2, cy = y + bh / 2;
    if (cx > yr.left - GUARD && cx < yr.right + GUARD &&
        cy > yr.top - GUARD && cy < yr.bottom + GUARD) continue;
    const d = from ? dist(cx, cy, from.x, from.y) : 1e9;
    if (d > bestD) { bestD = d; best = { x, y }; }
    /* far enough away to be uncatchable — take it and stop looking */
    if (d > Math.min(vw, vh) * 0.45) return { x, y };
  }
  /* every sample landed on Yes (a very small screen) — go to a corner */
  return best || { x: pad, y: maxY };
}

const DODGE_LIMIT = CONFIG.DODGE_LIMIT ?? 3;

/* After this many attempts it stops *evading* — but it keeps wandering
   the screen. It is then fully pressable: a tap lands wherever it is. */
const noHasSettled = () => state.dodges >= DODGE_LIMIT;

function settleNo() {
  noBtn.classList.add('settled');
  noBtn.removeAttribute('tabindex');        /* reachable by keyboard again */
  noBtn.style.transitionDuration = '';      /* back to the calm glide */
  dodgeCap.textContent = CONFIG.NO_SETTLE_LINE || '';
  $('#no-hint').textContent = CONFIG.NO_SETTLED_HINT || '';
  $('#no-hint').classList.add('show');
  startWander();
}

/* What she reads under the buttons on attempt n. The last stretch is a
   countdown so it's obviously a game with an ending, not a dead button. */
function dodgeCaption(n) {
  const left = DODGE_LIMIT - n;
  if (left <= 0) return CONFIG.NO_SETTLE_LINE || '';
  if (left <= 8) return `it gives up in ${left} more ${left === 1 ? 'try' : 'tries'} 😄`;
  const lines = CONFIG.DODGE_LINES;
  return lines[(n - 1) % lines.length];
}

/* It never stops moving and it never hides. Once settled it glides
   slowly between spots — slow enough to tap easily, but still clearly
   alive rather than parked in a corner. */
let wanderTimer = null;
function startWander() {
  if (wanderTimer || REDUCED) return;
  noBtn.classList.add('wandering');
  const step = () => {
    if (state.saidYes || state.answeredNo) { wanderTimer = null; return; }
    if ($('#scene-question').classList.contains('active')) {
      const t = randTarget(null);
      noBtn.style.left = t.x + 'px';
      noBtn.style.top = t.y + 'px';
    }
    wanderTimer = setTimeout(step, rand(950, 1500));
  };
  wanderTimer = setTimeout(step, 700);
}

function stopWander() {
  clearTimeout(wanderTimer);
  wanderTimer = null;
  noBtn.classList.remove('wandering');
}

function dodge(from) {
  if (state.saidYes || noHasSettled()) return;
  const t0 = performance.now();
  if (t0 - state.lastDodge < 45) return;    /* just enough to stop jitter */
  state.lastDodge = t0;

  /* First move: pin it to the viewport.

     It must be REPARENTED to <body> first. Its row (.q-btns) animates
     in with a transform, and a transformed ancestor becomes the
     containing block for position:fixed children — so left/top would
     be measured from that row instead of the screen, and the button
     would land hundreds of pixels off the bottom. */
  if (!noBtn.classList.contains('fleeting')) {
    const r = noBtn.getBoundingClientRect();
    document.body.appendChild(noBtn);
    noBtn.classList.add('fleeting');
    noBtn.style.left = r.left + 'px';
    noBtn.style.top = r.top + 'px';
  }

  state.dodges++;

  /* Every attempt makes it quicker off the mark: a 0.26s glide on the
     first try, down to a 0.07s snap by the twenty-fifth. */
  const speed = Math.max(0.07, 0.26 - state.dodges * 0.0076);
  noBtn.style.transitionDuration = speed.toFixed(3) + 's';

  const t = randTarget(from);
  noBtn.style.left = t.x + 'px';
  noBtn.style.top = t.y + 'px';

  dodgeCap.textContent = dodgeCaption(state.dodges);
  Sound.noTap();
  T.event('no_dodge', { n: state.dodges, atMs: T.sceneMs() });

  if (noHasSettled()) settleNo();
}

/* She chose No, and meant it. */
function acceptNo() {
  if (state.saidYes || state.answeredNo) return;
  state.answeredNo = true;
  stopWander();
  T.event('real_no', { atMs: T.sceneMs(), dodges: state.dodges });
  Sound.noTap();
  noBtn.remove();                 /* it now lives on <body>, so clear it away */
  $('.q-wrap').innerHTML =
    `<p class="q-line q1" style="opacity:1;transform:none">${CONFIG.REAL_NO_MESSAGE}</p>`;
}

/* While it's still joking, a press start makes it hop. Once it has
   settled these do nothing and the ordinary click below takes over. */
['pointerdown', 'touchstart'].forEach(ev => {
  noBtn.addEventListener(ev, e => {
    if (noHasSettled()) return;             /* let the real click through */
    e.preventDefault();
    const p = e.touches ? e.touches[0] : e;
    dodge(p ? { x: p.clientX, y: p.clientY } : null);
  }, { passive: false });
});

noBtn.addEventListener('click', e => {
  if (!noHasSettled()) { e.preventDefault(); return; }
  acceptNo();
});

/* Desktop: it shies away from the cursor, and the circle it bolts from
   widens the longer she chases — so it gets harder to corner too, not
   just faster. Stops entirely once it gives up. */
document.addEventListener('mousemove', e => {
  if (!$('#scene-question').classList.contains('active')) return;
  if (state.saidYes || noHasSettled() || !matchMedia('(pointer:fine)').matches) return;
  const r = noBtn.getBoundingClientRect();
  if (!r.width) return;
  const radius = 100 + Math.min(70, state.dodges * 3);
  if (dist(e.clientX, e.clientY, r.left + r.width / 2, r.top + r.height / 2) < radius) {
    dodge({ x: e.clientX, y: e.clientY });
  }
});

/* If the viewport changes mid-chase — rotation, or a phone hiding its
   address bar — pull the button back inside so it can never be
   stranded off screen. */
function keepNoOnScreen() {
  if (!noBtn.classList.contains('fleeting')) return;
  const bw = noBtn.offsetWidth, bh = noBtn.offsetHeight;
  noBtn.style.left = clamp(parseFloat(noBtn.style.left) || 0, 12, Math.max(12, vpW() - bw - 12)) + 'px';
  noBtn.style.top  = clamp(parseFloat(noBtn.style.top) || 0, 12, Math.max(12, vpH() - bh - 12)) + 'px';
}
addEventListener('resize', keepNoOnScreen);
addEventListener('orientationchange', () => setTimeout(keepNoOnScreen, 250));
window.visualViewport?.addEventListener('resize', keepNoOnScreen);

yesBtn.addEventListener('click', () => {
  if (state.saidYes || state.answeredNo) return;
  state.saidYes = true;
  stopWander();
  noBtn.remove();                 /* don't leave it floating over the party */
  T.event('yes', {
    hesitationMs: Math.max(0, T.sceneMs() - BTNS_VISIBLE_AT),
    dodgesFirst: state.dodges
  });
  Sound.yes();
  Sound.celebrate();
  spawnConfetti();
  Sound.confettiSparkle();
  goTo('scene-party');
  setTimeout(() => { spawnConfetti(); Sound.confettiSparkle(); }, 900);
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
      Sound.dayPick();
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
      Sound.timePick();
      updatePreview();
    });
    tg.appendChild(b);
  });
}

function updatePreview() {
  const ok = state.date && state.slot;
  /* the moment both halves are chosen, and only then */
  if (ok && !state.bothPicked) { state.bothPicked = true; Sound.bothPicked(); }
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
  Sound.ticketSlide();
  goTo('scene-ticket');
  setTimeout(() => {
    $('#ticket').classList.add('stamped');
    Sound.stamp();
    setTimeout(() => Sound.finalChime(), 420);
    const tr = $('#ticket').getBoundingClientRect();
    sparkleBurst(tr.right - 80, tr.bottom - 70, 20);
    if (!REDUCED) {
      $('#shell').classList.add('shake');
      setTimeout(() => $('#shell').classList.remove('shake'), 420);
    }
  }, 750);
});

/* ---------- scene 7b — she suggests the place ---------- */
function sendPlace() {
  if (state.placeSent) return;
  const raw = $('#place-input').value.trim().slice(0, 120);
  state.placeSent = true;

  T.event('place_suggest', { place: raw });

  if (raw) {
    /* put it straight onto the ticket — she picked it, so show it */
    $('#t-cafe').textContent = raw;
    $('#t-where-row').style.display = '';
    $('#t-where').textContent = 'her pick ✦';
    $('#place-done').textContent = CONFIG.PLACE_THANKS;
    Sound.bothPicked();
  } else {
    $('#place-done').textContent = CONFIG.PLACE_EMPTY;
    Sound.timePick();
  }
  $('#place-done').classList.add('show');
  $('#suggest-card').classList.add('sent');
}

$('#place-send').addEventListener('click', sendPlace);
$('#place-input').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); sendPlace(); }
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
  $('#place-eyebrow').textContent = CONFIG.PLACE_EYEBROW;
  $('#place-title').textContent = CONFIG.PLACE_TITLE;
  $('#place-sub').textContent = CONFIG.PLACE_SUB;
  $('#place-input').placeholder = CONFIG.PLACE_PLACEHOLDER;

  initStars();
  buildPlan();
  resize();
  window.addEventListener('resize', resize);
  if (!REDUCED) requestAnimationFrame(tickLoop);

  T.start();
  T.scene('scene-arrival');
}
boot();
