'use strict';
/* A tear-off calendar, a countdown and a letter. The words live in note.js. */
(() => {
const $ = id => document.getElementById(id);
const cv = $('scene'), cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const WEEK = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const IVORY = '#fff3e0', WINE = '#3a0418';
/* one jewel-coloured paper per month; the silk behind is always a different family */
const PAPERS = ['#96093a','#a5126e','#b00d66','#5f1ca6','#0d55b5','#a00d1c','#a5126e','#006876','#7d0a35','#451a9c','#057048','#005e6b'];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const rnd = (a, b) => a + Math.random() * (b - a);
const inOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

/* her pages, as days counted from the earliest one; one sheet of paper per real day */
const stamp = md => { const [m, d] = md.split('-').map(Number); return Date.UTC(2026, m - 1, d); };
const FIRST = Math.min(...NOTE.pages.map(p => stamp(p.date)));
const stops = NOTE.pages.map(p => ({ ...p, i: Math.round((stamp(p.date) - FIRST) / 864e5) }));
const DAYS = Math.max(...stops.map(s => s.i)) + 1;
const dateOf = i => { const d = new Date(FIRST); return new Date(2026, d.getUTCMonth(), d.getUTCDate() + i); };
const sayAt = i => stops[stop].i === i ? stops[stop] : null;

let W, H, D, pad, targets;
let phase = 'ready';          /* ready | flurry | naming | named | hold | midnight | leaving | done */
let day = stops[0].i, stop = 0;
let lift = 0, sway = 0, dragging = null, idle = 0;
let flecks = [];
let swing = calm ? 0 : .34, swingV = 0, hung = calm ? 1 : 0;       /* the calendar on its nail */
const FROM = 5;
let counting = 0, count = FROM, spin = 0, flash = 0, midT = 0;     /* the countdown */
let motes = [], since = 0;                                          /* embers and glitter that suit the day */
let sparks = [], rockets = [], nextRocket = 0;
let leaves = [], loose = null, flurry = null, nameT = 0, last = 0, raf = 0;

/* ---------- sound: paper, and one note per letter of her name ---------- */
let ac, out, on = true;
function wake() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = on ? .8 : 0; out.connect(ac.destination); tuneUp();
  }
  if (ac.state === 'suspended') ac.resume();
}
function paper(len, vol, freq, at = 0) {
  if (!ac) return;
  const n = Math.floor(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  let grit = 1;
  for (let i = 0; i < n; i++) {
    if (i % 90 === 0) grit = Math.random() < .55 ? Math.random() : .15;
    d[i] = (Math.random() * 2 - 1) * grit * Math.sin(Math.PI * Math.min(1, i / n * 1.02)) ;
  }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .7; g.gain.value = vol * .5;
  s.connect(f).connect(g).connect(out); s.start(ac.currentTime + at);
}
function note(freq, at = 0, vol = .16) {
  if (!ac) return;
  for (const [r, v, len] of [[1, 1, 2.6], [2, .35, 1.5], [3.01, .1, .7]]) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.frequency.value = freq * r;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .012);
    g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len);
  }
}

function thump(at = 0, vol = .5) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(44, t + .13);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .26);
  o.connect(g).connect(out); o.start(t); o.stop(t + .3);
}
function boom(vol) {
  if (!ac) return;
  const n = Math.floor(ac.sampleRate * 1.1), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = rnd(260, 520); g.gain.value = vol * .4; s.connect(f).connect(g).connect(out); s.start();
}
/* ---------- the music: "story" loops gently, "midnight" holds five seconds of build-up and then the new year ---------- */
const TRACKS = { story: 'newyear/music/story.mp3', midnight: 'newyear/music/midnight.mp3' };
const LOOP = 53.3333, FINALE = 71;
const files = {}, tunes = {};
for (const k in TRACKS) files[k] = fetch(TRACKS[k]).then(f => f.ok ? f.arrayBuffer() : Promise.reject(f.status)).catch(() => null);
let bed = null, bedAt = 0, bedTimer = 0, tuned = false;
async function tuneUp() {
  if (tuned) return; tuned = true;
  for (const k in TRACKS) {
    const data = await files[k]; if (!data) continue;
    try { tunes[k] = await new Promise((yes, no) => ac.decodeAudioData(data, yes, no)); } catch (e) { continue; }
    if (k === 'story' && !counting && phase !== 'midnight') startBed(.1, .5, 1.5);
  }
}
/* each pass of the loop overlaps the last by a second, so the join cannot be heard */
function startBed(delay, level, fade) {
  if (!tunes.story) return;
  stopBed(.5);
  const g = ac.createGain(); g.connect(out); bed = g; bedAt = ac.currentTime + delay;
  g.gain.setValueAtTime(.0001, bedAt); g.gain.linearRampToValueAtTime(level, bedAt + fade);
  let pass = 0;
  const lay = () => {
    while (bed === g && bedAt + pass * LOOP < ac.currentTime + 20) {
      const s = ac.createBufferSource(), f = ac.createGain(), t = bedAt + pass * LOOP;
      s.buffer = tunes.story; s.connect(f).connect(g);
      f.gain.setValueAtTime(pass ? 0 : 1, t); f.gain.linearRampToValueAtTime(1, t + 1);
      f.gain.setValueAtTime(1, t + LOOP); f.gain.linearRampToValueAtTime(0, t + LOOP + 1);
      s.start(t); s.stop(t + LOOP + 1.1); pass++;
    }
  };
  lay(); clearInterval(bedTimer); bedTimer = setInterval(lay, 5000);
}
function stopBed(fade) {
  if (!bed) return;
  const g = bed, t = ac.currentTime; bed = null; clearInterval(bedTimer);
  if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(t); else { const v = g.gain.value; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v, t); }
  g.gain.linearRampToValueAtTime(0, t + fade); setTimeout(() => g.disconnect(), fade * 1000 + 200);
}
function playMidnight() {
  if (!ac || !tunes.midnight) return;
  const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .85;
  s.buffer = tunes.midnight; s.connect(g).connect(out); s.start();
  stopBed(1.4); startBedAfter = setTimeout(() => startBed(0, .36, 4), FINALE * 1000);
}
let startBedAfter = 0;

/* ---------- drawing paper ---------- */
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }

/* gold foil: a hard-edged metallic gradient whose bright band can be moved with `shift` */
function foil(g, w, h, shift = 0) {
  const x = (shift - .5) * w * 1.1, f = g.createLinearGradient(x, 0, x + w, h);
  [[0,'#e3ab48'],[.18,'#efbf5e'],[.34,'#ffe9a6'],[.42,'#fffdf0'],[.5,'#ffdf8e'],[.68,'#d99a35'],[.84,'#f7d27a'],[1,'#e3ab48']].forEach(c => f.addColorStop(...c));
  return f;
}
const memo = new Map();
const once = (key, make) => { if (!memo.has(key)) memo.set(key, make()); return memo.get(key); };
/* the numeral in foil, laid over the month's paper */
const numeral = (n, small) => once(`n${n}${small}`, () => {
  const w = small ? 44 : 220, h = w * 1.25, c = canvas(w, h), g = c.getContext('2d');
  g.fillStyle = foil(g, w, h, .3); g.font = `${w * .74}px Rozha, Georgia, serif`; g.textAlign = 'center';
  g.fillText(n, w / 2, h * .7); g.fillRect(w * .2, h * .1, w * .6, h * .035); return c;
});
/* the gold back of a page, at one of 12 angles to the light, with the date pressed into it */
const GLINTS = 12;
const gilt = (n, k, small) => once(`g${n}${k}${small}`, () => {
  const w = small ? 44 : 160, h = w * 1.25, c = canvas(w, h), g = c.getContext('2d');
  const v = .5 - .5 * Math.cos(k / GLINTS * Math.PI * 2), tone = (a, b) => a.map((q, i) => Math.round(mix(q, b[i], v)));
  const f = g.createLinearGradient(0, 0, w, h);
  f.addColorStop(0, `rgb(${tone([214,150,48],[255,246,206])})`); f.addColorStop(.5, `rgb(${tone([240,184,78],[255,252,236])})`); f.addColorStop(1, `rgb(${tone([176,108,24],[250,206,110])})`);
  g.fillStyle = f; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(110,40,10,.42)'; g.font = `${w * .66}px Rozha, Georgia, serif`; g.textAlign = 'center'; g.fillText(n, w / 2, h * .7);
  return c;
});

function wrap(g, text, max) {
  const lines = ['']; 
  for (const word of text.split(' ')) {
    const t = lines[lines.length - 1] + (lines[lines.length - 1] ? ' ' : '') + word;
    if (g.measureText(t).width > max && lines[lines.length - 1]) lines.push(word); else lines[lines.length - 1] = t;
  }
  return lines;
}

const pageCache = new Map();
function paint(c, i, shine) {
  const w = c.width, h = c.height, g = c.getContext('2d'), d = dateOf(i); let gold = foil(g, w, h, shine);
  const say = sayAt(i), rich = say && say.golden;       /* one page is solid gold, with wine lettering */
  if (rich) { gold = WINE; g.fillStyle = foil(g, w, h, shine); } else g.fillStyle = PAPERS[d.getMonth()];
  g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(w * .4, h * .3, 0, w * .5, h * .5, h * .8);
  glow.addColorStop(0, 'rgba(255,190,150,.2)'); glow.addColorStop(.55, 'rgba(0,0,0,0)'); glow.addColorStop(1, rich ? 'rgba(150,60,0,.35)' : 'rgba(20,0,20,.42)');
  g.fillStyle = glow; g.fillRect(0, 0, w, h);
  g.strokeStyle = gold; g.lineWidth = w * .009; g.strokeRect(w * .04, w * .055, w * .92, h - w * .095);
  g.lineWidth = w * .003; g.strokeRect(w * .06, w * .075, w * .88, h - w * .135);
  g.textAlign = 'center'; g.fillStyle = gold;
  g.font = `${w * .1}px Rozha, Georgia, serif`; g.fillText(MONTHS[d.getMonth()], w / 2, h * .135);
  g.font = `${w * (say ? .5 : .66)}px Rozha, Georgia, serif`; g.fillText(d.getDate(), w / 2, h * (say ? .43 : .62));
  if (!say) return c;
  const s = w * .108;
  g.save(); g.translate(w / 2, h * .56); g.scale(s, s); g.strokeStyle = g.fillStyle = rich ? WINE : foil(g, 2, 2, .5 + (shine - .3) * .5); g.lineWidth = .1; g.lineJoin = g.lineCap = 'round';
  (Icons[say.icon] || Icons.heart)(g, calm ? 4.9 : since); g.restore();
  g.fillStyle = rich ? WINE : IVORY;
  let size = w * .098, lines;
  do { g.font = `${size}px Kalam, cursive`; lines = wrap(g, say.text, w * .79); size *= .96; } while (lines.length * size * 1.25 > h * .235);
  /* even out the lines, so none is left holding a single word */
  for (let m = w * .77; m > w * .4; m -= w * .02) { const t = wrap(g, say.text, m); if (t.length > lines.length) break; lines = t; }
  const lh = size * 1.3, top = h * .81 - (lines.length - 1) * lh / 2;
  g.save(); g.translate(w / 2, 0); g.rotate(-.018);
  lines.forEach((l, k) => g.fillText(l, 0, top + k * lh + size * .3)); g.restore();
  return c;
}
function page(i) {
  const key = i + (sayAt(i) ? 'say' : '');
  if (!pageCache.has(key)) {
    if (pageCache.size > 6) pageCache.delete(pageCache.keys().next().value);
    pageCache.set(key, paint(canvas(pad.w * D, pad.h * D), i, .3));
  }
  return pageCache.get(key);
}

/* One sheet, hinged at its top edge and bent toward you. `k` is how far it is lifted. */
function sheet(img, k, sx, w, h) {
  const n = k < .004 ? 1 : 44, f = h * 2.6;
  let y = 0, z = 0;
  const step = h / n;
  for (let s = 0; s < n; s++) {
    const u = (s + .5) / n, a = k * 2.5 * Math.pow(u, 1.35);
    const y0 = y, z0 = z;
    y += Math.cos(a) * step; z += Math.sin(a) * step;
    const p0 = f / (f - z0), p1 = f / (f - z), top = y0 * p0, bot = y * p1;
    const wide = w * (p0 + p1) / 2, x = -wide / 2 + sx * u * u;
    const back = bot < top, t = Math.min(top, bot), hh = Math.abs(bot - top) + .8;
    if (back) { cx.fillStyle = `rgb(${[214,150,48].map((q, c) => Math.round(mix(q, [255,240,190][c], Math.pow(Math.sin(a), 2))))})`; cx.fillRect(x, t, wide, hh); }
    else cx.drawImage(img, 0, s / n * img.height, img.width, img.height / n, x, t, wide, hh);
    const shade = back ? 0 : .3 * Math.sin(a) * k;
    if (shade > .004) { cx.fillStyle = `rgba(20,0,16,${shade})`; cx.fillRect(x, t, wide, hh); }
  }
}

/* ---------- layout ---------- */
function layout() {
  const ow = W, oh = H;
  W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * D; cv.height = H * D; Silk.size();
  const w = Math.min(W * .76, H * .355, 380), h = w * 1.42, head = w * .36;
  pad = { w, h, head, x: W / 2, y: (H - h - head) * .5 + head };
  pageCache.clear();
  Object.assign($('pull').style, { left: pad.x - w / 2 + 'px', top: pad.y + 'px', width: w + 'px', height: h + 'px' });
  targets = spell(NOTE.name.toUpperCase());
  if (ow) for (const l of leaves) { l.x *= W / ow; l.y *= H / oh; l.fx *= W / ow; l.fy *= H / oh; }
}

/* Her name as straight strokes (every letter in it is made of straight lines). */
const GLYPH = {
  T: [.8, [[0,0,.8,0],[.4,.08,.4,1]]],
  E: [.62, [[0,0,0,1],[.1,0,.62,0],[.1,.5,.55,.5],[.1,1,.62,1]]],
  H: [.74, [[0,0,0,1],[.1,.5,.64,.5],[.74,0,.74,1]]],
  N: [.8, [[0,1,0,0],[.08,.1,.72,.9],[.8,1,.8,0]]],
  I: [.02, [[.01,0,.01,1]]],
  Y: [.84, [[0,0,.42,.52],[.84,0,.46,.46],[.42,.6,.42,1]]],
  A: [.86, [[0,1,.43,0],[.47,.1,.86,1],[.2,.68,.66,.68]]]
};
function spell(word) {
  const chars = [...word].filter(c => GLYPH[c]), gap = .5;
  const units = chars.reduce((s, c) => s + GLYPH[c][0], 0) + gap * (chars.length - 1);
  const sx = Math.min(W * .86, 1050) / units, sy = Math.min(sx * 2.5, H * .27);
  const segs = []; let ox = (W - sx * units) / 2; const oy = H * .33 - sy / 2;
  chars.forEach((c, li) => {
    for (const [a, b, e, f] of GLYPH[c][1]) {
      const s = { x0: ox + a * sx, y0: oy + b * sy, x1: ox + e * sx, y1: oy + f * sy, li };
      s.len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0); segs.push(s);
    }
    ox += (GLYPH[c][0] + gap) * sx;
  });
  const total = segs.reduce((s, g) => s + g.len, 0), gapPx = total / DAYS, res = [];
  /* share the pages between strokes by length, largest remainder first */
  segs.forEach(s => { const e = DAYS * s.len / total; s.n = Math.floor(e); s.r = e - s.n; });
  let left = DAYS - segs.reduce((s, g) => s + g.n, 0);
  [...segs].sort((a, b) => b.r - a.r).forEach(s => { if (left-- > 0) s.n++; });
  for (const s of segs) {
    const nx = -(s.y1 - s.y0) / s.len, ny = (s.x1 - s.x0) / s.len;
    for (let k = 0; k < s.n; k++) {
      const u = s.n > 1 ? k / (s.n - 1) : .5, side = 0;
      res.push({ x: mix(s.x0, s.x1, u) + nx * side, y: mix(s.y0, s.y1, u) + ny * side, li: s.li, size: gapPx * 1.32 });
    }
  }
  res.sort((a, b) => a.li - b.li);
  return res;
}

/* ---------- the pages in the air ---------- */
function drop(i) {
  const ang = rnd(-1, 1);
  leaves.push({
    i, d: dateOf(i), mode: calm ? 'rest' : 'fall', x: calm ? rnd(0, W) : pad.x, y: calm ? H - rnd(-4, H * .075) : pad.y + pad.h * .5,
    vx: ang * W * rnd(.35, 1.1), vy: -H * rnd(.1, .75), size: calm ? 0 : pad.w * .9, age: 0,
    rot: 0, vr: rnd(-5, 5), flip: 0, vf: rnd(3, 9), floor: H - rnd(-6, H * .085), fx: 0, fy: 0, fr: 0, fs: 0
  });
}
/* a page flying back up onto the calendar */
function restore(i) {
  if (calm) return;
  leaves.push({ i, d: dateOf(i), mode: 'back', age: 0, x: 0, y: H * 2, fx: rnd(-.1, 1.1) * W, fy: H + 40, bend: rnd(-.35, .35) * W, fs: restSize(), size: restSize(), rot: 0, fr: rnd(-5, 5), flip: 0, ff: Math.round(rnd(1, 4)) * Math.PI * 2 });
}
const restSize = () => clamp(W * .075, 26, 54);

function moveLeaf(l, dt, t) {
  if (l.mode === 'fall') {
    l.age += dt;
    l.vy += H * 1.5 * dt; l.vy = Math.min(l.vy, H * .75);
    l.vx *= 1 - 1.1 * dt;
    l.x += (l.vx + Math.sin(l.age * 5 + l.i) * 60) * dt; l.y += l.vy * dt;
    l.size += (restSize() - l.size) * Math.min(1, dt * 4.5);
    l.rot += l.vr * dt; l.flip += l.vf * dt;
    if (l.x < 0 || l.x > W) { l.x = clamp(l.x, 0, W); l.vx *= -.5; }
    if (l.y > l.floor) { l.mode = 'rest'; l.y = l.floor; }
  } else if (l.mode === 'rest') {
    l.size += (restSize() - l.size) * Math.min(1, dt * 8);
    const flat = Math.round(l.flip / Math.PI) * Math.PI; l.flip += (flat + .6 - l.flip) * Math.min(1, dt * 8);
  } else if (l.mode === 'form') {
    const g = targets[l.k], k = clamp((nameT - l.delay) / (calm ? .01 : 1.5), 0, 1), e = inOut(k);
    const lift = Math.sin(Math.PI * k) * W * .16 * l.side;
    l.x = mix(l.fx, g.x, e) + lift; l.y = mix(l.fy, g.y, e) - Math.sin(Math.PI * k) * H * .06;
    l.size = mix(l.fs, g.size, e); l.rot = mix(l.fr, l.lean, e);
    l.flip = Math.PI + (1 - e) * l.side * 9 + (calm ? 0 : Math.sin(t * 1.7 - g.x * .011) * .38 * e);
    if (finger.f > .01 && k === 1) {                                 /* the pages part around her finger and close again */
      const dx = l.x - finger.x, dy = l.y - finger.y, r = clamp(W * .17, 64, 150), d = Math.hypot(dx, dy) || 1, q = Math.exp(-d * d / (r * r)) * finger.f;
      l.x += dx / d * q * r * .75; l.y += dy / d * q * r * .75; l.rot += q * l.side * 1.6; l.flip += q * l.side * 5;
    }
  } else if (l.mode === 'back') {
    l.age += dt / .62; const k = Math.min(1, l.age), e = k * k * (3 - 2 * k);
    l.x = mix(l.fx, pad.x, e) + Math.sin(Math.PI * k) * l.bend; l.y = mix(l.fy, pad.y + pad.h * .5, e);
    l.size = mix(l.fs, pad.w * .92, e * e); l.rot = l.fr * (1 - e); l.flip = l.ff * (1 - e);
  } else if (l.mode === 'orbit') {
    /* rings of gold around the countdown, closing in and speeding up */
    const o = ring(), k = calm ? 1 : clamp(l.age += dt / 1.6, 0, 1), e = inOut(k), near = 1 - (1 - count / FROM) * .32;
    const a = l.a + spin * l.w, rad = o.r * l.rad * near, x = o.x + Math.cos(a) * rad, y = o.y + Math.sin(a) * rad;
    l.x = mix(l.fx, x, e); l.y = mix(l.fy, y, e); l.size = mix(l.fs, l.to, e);
    l.rot = mix(l.fr, a + 1.57, e); l.flip = Math.PI + Math.sin(a * 3 + t * 2) * .7 * e;
  } else if (l.mode === 'blast') {
    l.vx *= 1 - 1.5 * dt; l.vy = l.vy * (1 - 1.5 * dt) + H * .5 * dt;
    l.x += l.vx * dt; l.y += l.vy * dt; l.rot += l.vr * dt; l.flip += l.vf * dt;
  } else if (l.mode === 'out') {
    l.age += dt; if (l.age < 0) return;
    l.vy -= H * 1.9 * dt; l.y += l.vy * dt; l.x += l.vx * dt; l.rot += l.vr * dt; l.flip += l.vf * dt;
    l.size *= 1 + dt * 1.4;
  }
}
function drawLeaf(l) {
  const c = Math.cos(l.flip), w = l.size, h = w * 1.25;
  if (l.y < -h || l.y > H + h) return;
  const near = l.mode === 'form' ? 1 : l.size / 6;
  const co = Math.cos(l.rot), si = Math.sin(l.rot), sy = Math.max(.08, Math.abs(c));
  cx.setTransform(D * co, D * si, -D * si * sy, D * co * sy, D * l.x, D * l.y);
  cx.fillStyle = 'rgba(16,0,14,.3)'; cx.fillRect(-w / 2 + near * .6, -h / 2 + near, w, h);
  const small = w * D < 60, n = l.d.getDate();
  if (c >= 0) { cx.fillStyle = PAPERS[l.d.getMonth()]; cx.fillRect(-w / 2, -h / 2, w, h); cx.drawImage(numeral(n, small), -w / 2, -h / 2, w, h); }
  else {
    /* light travels across the gold in waves, with every sheet catching it slightly differently */
    const wave = l.mode === 'form' || l.mode === 'orbit' ? now * .22 - l.x / W * .8 + l.y / H * .5 + (l.i * .618 % 1) * .3 : l.i * .618 + l.flip * .3;
    cx.drawImage(gilt(n, Math.floor((wave % 1 + 1) % 1 * GLINTS), small), -w / 2, -h / 2, w, h);
  }
}

/* ---------- her finger, moving through the pages of her name ---------- */
const finger = { x: 0, y: 0, tx: 0, ty: 0, f: 0, on: false };
function touchName(e) {
  if (calm || (phase !== 'naming' && phase !== 'named')) return;
  if (!finger.on && finger.f < .05) { finger.x = e.clientX; finger.y = e.clientY; }
  if (!finger.on && phase === 'named') { paper(.12, .3, 3000); tell('play', 'Her name', 'Ran a finger through her name'); }
  finger.on = true; finger.tx = e.clientX; finger.ty = e.clientY;
}
cv.addEventListener('pointerdown', touchName);
cv.addEventListener('pointermove', e => { if (finger.on || e.pointerType === 'mouse') touchName(e); });
for (const k of ['pointerup', 'pointercancel', 'pointerleave']) cv.addEventListener(k, () => { finger.on = false; });
function moveFinger(dt) {
  finger.f += ((finger.on ? 1 : 0) - finger.f) * Math.min(1, dt * (finger.on ? 10 : 3));
  finger.x += (finger.tx - finger.x) * Math.min(1, dt * 14); finger.y += (finger.ty - finger.y) * Math.min(1, dt * 14);
}
/* for visits.js: what she played with, in words */
const tell = (kind, on, what, more) => dispatchEvent(new CustomEvent('ny:did', { detail: { kind, on, what, more } }));

/* ---------- the frame ---------- */
let now = 0;
/* loose flakes of foil, shaken off when her name comes together */
function drawFlecks(dt) {
  cx.setTransform(D, 0, 0, D, 0, 0);
  for (const f of flecks) {
    f.y += f.v * dt; f.a += f.s * dt; if (f.y > H + 10) { f.y = -10; f.x = rnd(0, W); }
    const c = Math.cos(f.a); if (f.y < 0) continue;
    cx.fillStyle = c > .75 ? '#fff8d8' : c > 0 ? '#eebc55' : '#a86a1a';
    cx.beginPath(); cx.ellipse(f.x + Math.sin(f.a * .5) * 14, f.y, f.r, f.r * Math.max(.12, Math.abs(c)), f.a * .3, 0, 7); cx.fill();
  }
}

const ring = () => ({ x: W / 2, y: H * .31, r: Math.min(W * .43, H * .235) });
function glow(x, y, r, a, c = '255,150,70') {
  if (a < .01) return;
  const g = cx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.4, `rgba(${c},${a * .35})`); g.addColorStop(1, `rgba(${c},0)`);
  cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); cx.globalCompositeOperation = 'source-over';
}

/* embers rise behind the barbecue page, glitter falls for her birthday and the golden day */
function drawMotes(dt) {
  const kind = phase === 'ready' || phase === 'flurry' ? stops[stop].icon : '';
  if (!calm && ['grill', 'cake', 'gift'].includes(kind) && motes.length < (kind === 'gift' ? 170 : 90) && Math.random() < dt * (kind === 'gift' ? 60 : 40)) {
    const up = kind === 'grill';
    motes.push({ up, x: rnd(0, W), y: up ? H + 8 : -8, v: (up ? -1 : 1) * H * rnd(.1, .32), r: rnd(1.2, 3.2), a: rnd(0, 6), s: rnd(2, 6) });
  }
  cx.setTransform(D, 0, 0, D, 0, 0);
  motes = motes.filter(m => {
    m.y += m.v * dt; m.a += m.s * dt; const x = m.x + Math.sin(m.a * .6) * 16;
    if (m.up) {
      const life = clamp(m.y / H, 0, 1); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = life * (.6 + .4 * Math.sin(m.a * 2));
      cx.fillStyle = 'rgba(255,110,20,.3)'; cx.beginPath(); cx.arc(x, m.y, m.r * 3.2, 0, 7); cx.fill();
      cx.fillStyle = '#ffd27a'; cx.beginPath(); cx.arc(x, m.y, m.r * .8, 0, 7); cx.fill();
      cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
    } else { const c = Math.cos(m.a); cx.fillStyle = c > .5 ? '#fff8d8' : c > -.2 ? '#ffc95e' : '#ff8fb4'; cx.beginPath(); cx.ellipse(x, m.y, m.r * 1.3, m.r * 1.3 * Math.max(.15, Math.abs(c)), m.a * .4, 0, 7); cx.fill(); }
    return m.y > -12 && m.y < H + 12;
  });
}

const FIRE = [['#fff3c4','#ffc24a'],['#ffd9ec','#ff4fa0'],['#d5fff4','#2fe0c0'],['#ead9ff','#a05cff'],['#ffe0c9','#ff7a3a'],['#fff','#ffe08a']];
function burst(x, y, kind, power = 1) {
  const [hot, col] = FIRE[Math.floor(Math.random() * FIRE.length)], n = kind === 'ball' ? 150 : 110, v = Math.min(W, H) * .62 * power;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2; let vx, vy;
    if (kind === 'heart') { const h = Math.sin(a); vx = 16 * h * h * h / 16 * v * .62; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * v * .62; }
    else { const s = kind === 'ring' ? .8 : Math.sqrt(Math.random()); vx = Math.cos(a) * s * v; vy = Math.sin(a) * s * v; }
    sparks.push({ x, y, px: x, py: y, vx, vy, t: 0, life: rnd(1.3, 2.2) * (kind === 'willow' ? 1.5 : 1), hot, col: kind === 'heart' ? '#ff5a8f' : kind === 'willow' ? '#ffbe4d' : col, pop: kind === 'crackle' && i % 2 === 0, drag: kind === 'willow' ? 1.5 : 2, g: kind === 'willow' ? .3 : .13 });
  }
  flash = Math.max(flash, .22); boom(.55 * power);
}
function fireworks(dt) {
  midT += dt; nextRocket -= dt;
  if (nextRocket <= 0) {
    const early = midT < 7; nextRocket = early ? rnd(.22, .48) : rnd(.8, 1.7);
    for (let n = early ? 2 : 1; n--;) rockets.push({ x: rnd(W * .12, W * .88), y: H + 5, to: rnd(H * .1, H * .42), vy: -H * rnd(.95, 1.2), kind: ['ball','ball','ring','willow','heart','crackle'][Math.floor(Math.random() * 6)] });
  }
  cx.setTransform(D, 0, 0, D, 0, 0); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
  rockets = rockets.filter(k => {
    const y = k.y; k.y += k.vy * dt; k.vy *= 1 - .5 * dt;
    cx.strokeStyle = '#ffd98a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(k.x, y + 16); cx.lineTo(k.x, k.y); cx.stroke();
    if (k.y < k.to) { burst(k.x, k.y, k.kind, rnd(.7, 1.05)); return false; } return true;
  });
  /* a slow phone gets fewer sparks, not a slower show */
  if (sparks.length > 1500) sparks.splice(0, sparks.length - 1500);
  const fresh = [];
  sparks = sparks.filter(p => {
    p.t += dt;
    if (p.t > p.life) {
      /* some shells break a second time into tiny gold stars */
      if (p.pop) for (let i = 0; i < 5; i++) { const a = rnd(0, 6.283), v = rnd(30, 110); fresh.push({ x: p.x, y: p.y, px: p.x, py: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(.25, .6), hot: '#fff', col: '#ffd76a', drag: 3, g: .1 }); }
      return false;
    }
    p.vx *= 1 - p.drag * dt; p.vy = p.vy * (1 - p.drag * dt) + H * p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    p.px += (p.x - p.px) * Math.min(1, dt * 5); p.py += (p.y - p.py) * Math.min(1, dt * 5);
    const k = p.t / p.life, a = (1 - k) * (k > .6 ? rnd(.35, 1) : 1);
    cx.globalAlpha = a * .8; cx.strokeStyle = p.col; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(p.px, p.py); cx.lineTo(p.x, p.y); cx.stroke();
    cx.globalAlpha = a; cx.fillStyle = p.hot; cx.beginPath(); cx.arc(p.x, p.y, 2.1 * (1 - k * .5), 0, 7); cx.fill();
    return true;
  });
  sparks.push(...fresh);
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}

let padAway = 0;
function drawPad() {
  if (padAway >= 1) return;
  const { w, h, head } = pad;
  cx.save(); cx.translate(pad.x, pad.y - head + padAway * padAway * H * 1.2 - Math.pow(1 - hung, 3) * H); cx.rotate(swing + padAway * .5); cx.translate(0, head);
  cx.save(); cx.shadowColor = 'rgba(10,0,10,.65)'; cx.shadowBlur = w * .16 * D; cx.shadowOffsetY = w * .07 * D; cx.shadowOffsetX = w * .03 * D;
  cx.fillStyle = WINE; cx.fillRect(-w * .53, -head, w * 1.06, head + h + w * .03); cx.restore();
  /* the lacquered card it hangs from */
  const shine = calm ? .3 : (now * .16) % 2.4 - .6, gold = foil(cx, w, head, shine);
  cx.save(); cx.beginPath(); cx.rect(-w * .53, -head, w * 1.06, head); cx.clip();
  cx.translate(-w / 2, 0); cx.strokeStyle = gold; cx.lineWidth = w * .004; cx.globalAlpha = .75; cx.beginPath();
  for (let i = 1; i < 40; i++) { const a = Math.PI * (1 + i / 40); cx.moveTo(w / 2 + Math.cos(a) * w * .36, Math.sin(a) * w * .36 * .72); cx.lineTo(w / 2 + Math.cos(a) * w, Math.sin(a) * w); }
  cx.stroke(); cx.restore();
  cx.save(); cx.translate(-w / 2, -head); cx.fillStyle = foil(cx, w, head, shine); cx.textAlign = 'center';
  cx.font = `${w * .235}px Rozha, Georgia, serif`; cx.fillText('2026', w / 2, head * .86); cx.restore();
  cx.save(); cx.translate(-w * .53, -head); cx.strokeStyle = foil(cx, w * 1.06, h, shine); cx.lineWidth = w * .009; cx.strokeRect(0, 0, w * 1.06, head + h + w * .03); cx.restore();
  cx.fillStyle = '#fff1bd'; cx.beginPath(); cx.arc(0, -head + w * .045, w * .016, 0, 7); cx.fill();
  /* the pages still left, seen as thickness */
  const under = phase === 'tearing' ? day + 1 : day, remain = Math.ceil((DAYS - 1 - under) / 35);
  for (let k = remain; k > 0; k--) { cx.fillStyle = k % 2 ? '#b87820' : '#f6d27c'; cx.fillRect(-w / 2, 0, w, h + k * 1.6); }
  if (under < DAYS) {
    if (lift > .004 && under + 1 <= DAYS - 1 && phase !== 'flurry') {
      cx.drawImage(page(under + 1), -w / 2, 0, w, h);
      cx.fillStyle = `rgba(20,0,16,${.4 * (1 - lift)})`; cx.fillRect(-w / 2, 0, w, h);
    }
    if (under + 1 <= DAYS - 1 || lift <= .004 || phase !== 'tearing') sheet(page(under), phase === 'tearing' ? 0 : lift, sway, w, h);
  }
  cx.restore();
}

function frame(ms) {
  raf = requestAnimationFrame(frame);
  const t = ms / 1000, real = Math.min(.25, t - last || .016), dt = Math.min(.033, real); last = t; now = t;

  if (phase === 'ready' && !dragging) {
    idle += dt;
    const peek = !calm && idle > 1.4 ? Math.pow(Math.max(0, Math.sin((idle - 1.4) * 1.9)), 3) * .16 : 0;
    lift += (peek - lift) * Math.min(1, dt * 9); sway += (0 - sway) * Math.min(1, dt * 9);
  }
  if (!calm) {
    hung = Math.min(1, hung + dt / .9);
    const pullTo = dragging ? -sway / W * .16 : 0;
    swingV += (-26 * (swing - pullTo) - 2.1 * swingV) * dt; swing += swingV * dt;
  }
  since += dt;
  if (loose) {
    loose.t += dt; const k = loose.t;
    loose.vy += H * 2.1 * dt; loose.y += loose.vy * dt; loose.x += loose.vx * dt; loose.rot += loose.vr * dt;
    loose.lift = mix(loose.from, .35, Math.min(1, k * 2));
    if (loose.y > H * 1.1 || calm) { loose = null; }
  }
  if (flurry) {
    flurry.t += dt;
    const k = calm ? 1 : clamp(flurry.t / flurry.len, 0, 1), to = Math.round(mix(flurry.from, flurry.to, inOut(k)));
    while (day < to) { drop(day); day++; if (day % 3 === 0) paper(.07, .24, rnd(2200, 4200)); }
    while (day > to) { day--; restore(day); if (day % 3 === 0) paper(.06, .2, rnd(3200, 5200)); }
    if (k >= 1) {
      flurry = null; lift = sway = 0; idle = 0; since = 0; phase = 'ready'; $('opening').style.opacity = 0;
      if (stops[stop].golden) { flash = calm ? 0 : .9; [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, n) => note(f, n * .11, .08)); }
      $('spoken').textContent = `${dateOf(day).getDate()} ${MONTHS[dateOf(day).getMonth()]}: ${stops[stop].text}`;
    }
  }
  const over = phase === 'naming' || phase === 'named' || phase === 'hold' || phase === 'midnight' || phase === 'leaving';
  const want = phase === 'midnight' ? Silk.NIGHT : over ? Silk.RUBY : Silk.YEAR[stop % Silk.YEAR.length];
  Silk.draw(calm ? 3 : t, want, Math.min(1, dt * 1.8));
  if (phase === 'ready' && !calm) paint(page(day), day, (now * .16) % 2.4 - .6);
  if (phase === 'naming') {
    nameT += dt; padAway = calm ? 1 : clamp(nameT / .9, 0, 1);
    if (nameT > (calm ? .2 : 6)) { phase = 'named'; $('named').hidden = false; }
    if (!calm && nameT > 4.4 && !flecks.length) flecks = Array.from({ length: 70 }, () => ({ x: rnd(0, W), y: rnd(-H, 0), v: rnd(28, 80), a: rnd(0, 6), s: rnd(1.5, 5), r: rnd(1.2, 3.4) }));
  } else if (phase === 'named') nameT += dt;
  if (phase === 'hold') {
    spin += dt * (.3 + (counting ? .8 + (FROM - count) * .75 : 0));
    if (counting) {
      const was = Math.ceil(count); count = Math.max(0, FROM - (performance.now() - counting) / 1000);
      if (Math.ceil(count) !== was) tick();
      if (count <= 0) midnight();
    }
  }

  cx.setTransform(D, 0, 0, D, 0, 0);
  cx.clearRect(0, 0, W, H);
  const o = ring();
  if (phase === 'naming' || phase === 'named') glow(W / 2, H * .33, Math.max(W * .7, 320), clamp((nameT - 1) / 4, 0, 1) * .34);
  if (phase === 'hold') glow(o.x, o.y, o.r * (1.3 + (FROM - count) * .16), .16 + (FROM - count) * .13);
  moveFinger(dt);
  for (const l of leaves) moveLeaf(l, dt, t);
  if (leaves.some(l => l.mode === 'back' && l.age >= 1)) leaves = leaves.filter(l => l.mode !== 'back' || l.age < 1);
  drawMotes(dt);
  for (const l of leaves) if (l.mode === 'rest') drawLeaf(l);
  cx.setTransform(D, 0, 0, D, 0, 0); drawPad();
  if (loose) {
    cx.save(); cx.translate(loose.x, loose.y); cx.rotate(loose.rot); sheet(loose.img, loose.lift, loose.sway, pad.w, pad.h); cx.restore();
  }
  if (flecks.length) drawFlecks(dt);
  if (phase === 'midnight' && !calm) fireworks(dt);
  for (const l of leaves) if (l.mode !== 'rest') drawLeaf(l);
  if (flash > .01) { cx.setTransform(D, 0, 0, D, 0, 0); glow(o.x, o.y, Math.max(W, H) * 1.3, Math.min(1, flash), '255,214,150'); flash *= Math.exp(-dt * 2.6); }
}
/* once the letter is open only the silk keeps moving, at half the frame rate */
let odd = false;
let cloth = Silk.RUBY;
function rest(ms) { if (!calm) requestAnimationFrame(rest); if (odd = !odd) Silk.draw(calm ? 3 : ms / 1000, cloth, calm ? 1 : .045); }
/* every part of the page has its own silk */
function dress(c) { if (c === cloth) return; cloth = c; if (calm && phase === 'done') { odd = false; rest(0); } }

/* ---------- tearing ---------- */
function tear(vx = rnd(-60, 60)) {
  if (phase !== 'ready') return;
  wake(); paper(.34, 1.1, 2600); $('opening').style.opacity = 0;
  if (window.Dust) Dust(pad.x, pad.y, stops[stop].golden ? 60 : 22, pad.w * .5);
  loose = { img: page(day), x: pad.x, y: pad.y, vx: vx + sway, vy: -H * .28, rot: 0, vr: (vx < 0 ? -1 : 1) * rnd(.5, 1.1), t: 0, from: lift, lift, sway };
  if (!calm) swingV += (vx < 0 ? 1 : -1) * .5;
  const torn = day, next = stops[stop + 1], back = next && next.i < torn; lift = sway = 0;
  if (!back) {
    leaves.push({ i: torn, d: dateOf(torn), mode: 'rest', x: rnd(W * .2, W * .8), y: H * 1.1, size: restSize(), rot: rnd(-2, 2), flip: 0, fx: 0, fy: 0, fr: 0, fs: 0 });
    day++;
  }
  if (!next) return finish();
  stop++; phase = 'flurry';
  if (back) { $('opening').textContent = NOTE.rewind; $('opening').style.opacity = 1; }
  flurry = { from: day, to: next.i, t: back ? -1 : -.12, len: clamp(.55 + Math.abs(next.i - day) * .02, .6, 2.3) };
}
function finish() {
  phase = 'naming'; nameT = calm ? 0 : -1.1; $('pull').hidden = true;
  leaves.sort((a, b) => a.i - b.i);
  leaves.forEach((l, k) => {
    Object.assign(l, { mode: 'form', k, fx: l.x, fy: Math.min(l.y, H + 40), fr: l.rot % 6.283, fs: l.size, side: k % 2 ? 1 : -1, lean: rnd(-.05, .05) });
    l.delay = calm ? 0 : targets[k].li * .5 + rnd(0, .55);
  });
  if (!calm) [261.63, 329.63, 392, 440, 523.25, 587.33, 783.99].forEach((f, i) => note(f, 1.1 + i * .5 + 1.5, .06));
  if (!calm) for (let i = 0; i < 34; i++) paper(.09, .13, rnd(1800, 3800), 1.1 + i * .13);
}
const pull = $('pull');
pull.addEventListener('pointerdown', e => {
  if (phase !== 'ready') return;
  wake(); dragging = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0, from: lift }; pull.setPointerCapture(e.pointerId);
});
pull.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y, far = Math.hypot(dx, dy);
  dragging.far = Math.max(dragging.far, far);
  lift = clamp(dragging.from + far / (pad.h * .62), 0, 1); sway = clamp(dx * .7, -pad.w * .6, pad.w * .6);
  if (lift >= .92) { dragging = null; tear(dx * 1.5); }
});
let byPointer = 0;
function release(e) {
  if (!dragging) return;
  const tap = dragging.far < 9, dx = e.clientX - dragging.x; dragging = null; idle = 0; byPointer = performance.now();
  if (e.type === 'pointerup' && (tap || lift > .42)) { if (tap) lift = Math.max(lift, .3); tear(tap ? undefined : dx * 1.5); }
}
pull.addEventListener('pointerup', release);
pull.addEventListener('pointercancel', release);
/* keyboard and screen readers arrive here as a click with no pointer before it */
pull.addEventListener('click', e => { if (e.detail === 0 && performance.now() - byPointer > 400) tear(); });

/* ---------- the letter and the new year ---------- */
$('named-go').addEventListener('click', () => {
  if (phase !== 'named') return;
  phase = 'hold'; $('named').hidden = true; $('count-line').hidden = false; $('count').hidden = false; paper(.8, .4, 2400);
  leaves.forEach((l, k) => {
    const band = k % 3;
    Object.assign(l, { mode: 'orbit', age: -(k / DAYS) * .5, a: Math.floor(k / 3) / Math.ceil(DAYS / 3) * Math.PI * 2 + band * .5, rad: .79 + band * .095, w: (band % 2 ? -1 : 1) * (1 - band * .12), to: ring().r * .088, fx: l.x, fy: l.y, fr: l.rot, fs: l.size });
  });
  setTimeout(() => { counting = performance.now(); playMidnight(); beat(); }, 1500);
});
function beat() { const c = $('count'); c.classList.remove('beat'); void c.offsetWidth; c.classList.add('beat'); thump(0, .6); thump(.22, .35); if (navigator.vibrate) navigator.vibrate([18, 160, 12]); }
function tick() { const n = Math.ceil(count); if (n) { $('count').textContent = n; beat(); } }

function midnight() {
  phase = 'midnight'; counting = 0; flash = calm ? 0 : 1.5; midT = 0; nextRocket = .5;
  $('count-line').hidden = true; $('count').hidden = true; $('midnight').hidden = false;
  if (navigator.vibrate) navigator.vibrate(220);
  const o = ring();
  if (calm) leaves = [];
  for (const l of leaves) {
    const a = Math.atan2(l.y - o.y, l.x - o.x) + rnd(-.3, .3), v = Math.max(W, H) * rnd(.5, 1.9);
    Object.assign(l, { mode: 'blast', vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: rnd(-6, 6), vf: rnd(5, 13), size: Math.max(l.size, 13) });
  }
  if (!calm) { burst(o.x, o.y, 'heart', 1.25); burst(o.x, o.y, 'ring', 1.5); }
  boom(1);
  setTimeout(() => { $('midnight-go').classList.add('in'); $('sky-hint').classList.add('in'); }, calm ? 0 : 3200);
}
const KINDS = ['ball', 'ring', 'willow', 'heart', 'crackle'];
$('midnight').addEventListener('pointerdown', e => {
  if (calm || phase !== 'midnight' || e.target.closest('button')) return;
  burst(e.clientX, e.clientY, KINDS[Math.floor(Math.random() * KINDS.length)], .85); tell('play', 'The fireworks', 'Set off a firework');
});
$('midnight-go').addEventListener('click', () => {
  if (phase !== 'midnight') return;
  phase = 'leaving'; $('midnight').hidden = true; paper(.8, .5, 2400);
  document.body.classList.add('open'); $('after').hidden = false; $('stage').classList.add('gone');
  document.querySelector('meta[name=theme-color]').content = '#5a0420';
  scrollTo(0, 0); $('letter').focus({ preventScroll: true }); inkIn(); dispatchEvent(new Event('ny:open'));
  setTimeout(() => { cancelAnimationFrame(raf); phase = 'done'; $('stage').hidden = true; requestAnimationFrame(rest); }, 1000);
});
/* fireworks over the open page: `auto` milliseconds of show, or just the one she tapped */
let show = null;
function sky(x, y, kind, auto = 0) {
  if (calm || phase !== 'done') return;
  const stage = $('stage'), t = performance.now();
  if (!show) {
    stage.hidden = false; stage.classList.remove('gone'); stage.classList.add('encore');
    W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
    sparks = []; rockets = []; show = { was: t, until: 0 }; requestAnimationFrame(skyFrame);
  }
  if (auto) { show.until = t + auto; midT = 0; nextRocket = .1; flash = .5; }
  burst(x, y, kind || KINDS[Math.floor(Math.random() * KINDS.length)], kind ? 1.2 : .85);
}
function skyFrame(ms) {
  const dt = clamp((ms - show.was) / 1000, 0, .033); show.was = ms;
  cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
  if (ms > show.until) nextRocket = 9;
  fireworks(dt);
  if (flash > .01) { cx.setTransform(D, 0, 0, D, 0, 0); glow(W / 2, H * .4, Math.max(W, H), Math.min(1, flash), '255,200,130'); flash *= Math.exp(-dt * 2.6); }
  if (ms < show.until || sparks.length || rockets.length) return requestAnimationFrame(skyFrame);
  show = null; const stage = $('stage'); stage.hidden = true; stage.classList.remove('encore'); stage.classList.add('gone');
}
/* the handwriting is inked in, a paragraph at a time, as she reaches it */
function inkIn() {
  const all = [...$('letter-body').children];
  if (calm || !('IntersectionObserver' in window)) return;
  const big = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { big.unobserve(e.target); e.target.classList.add('here'); } }), { rootMargin: '0px 0px -30% 0px' });
  document.querySelectorAll('#since, #stars, #everything, #end, #reply').forEach(x => { x.classList.add('soon'); big.observe(x); });
  all.forEach(p => p.classList.add('wet'));
  let free = performance.now() + 900;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const at = Math.max(performance.now(), free), len = clamp(e.target.textContent.length * 16, 500, 2200); free = at + len * .72;
    e.target.style.transitionDuration = len + 'ms'; setTimeout(() => e.target.classList.add('dry'), at - performance.now());
  }), { threshold: .15 });
  all.forEach(p => io.observe(p));
}

function para(text, cls) { const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; return p; }
$('opening').textContent = NOTE.opening;
$('named-name').textContent = NOTE.name;
$('named-line').textContent = NOTE.nameLine.replace('{days}', DAYS);
$('named-go').textContent = NOTE.nameButton;
$('count-line').textContent = NOTE.countLine;
$('midnight-line').textContent = NOTE.midnight;
$('midnight-go').textContent = NOTE.letterButton;
$('letter-body').append(para(NOTE.greeting, 'hello'), ...NOTE.letter.map(t => para(t)));
$('named-hint').textContent = calm ? '' : NOTE.nameHint;
$('sky-hint').textContent = calm ? '' : NOTE.skyHint;
$('all').textContent = NOTE.everything;
$('more').textContent = NOTE.moreThan;
$('year-title').textContent = NOTE.yearTitle;
$('year-line').textContent = NOTE.yearLine;
$('closing').textContent = NOTE.closing;

let bag = [];
const said = new Map();
const two = n => String(n).padStart(2, '0');
function promise(key) {
  if (NOTE.ours[key]) return NOTE.ours[key];
  if (!said.has(key)) {
    if (!bag.length) bag = NOTE.promises.map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    said.set(key, bag.pop());
  }
  return said.get(key);
}
/* one page held up to look at. `year` is 2026 for a day that already happened */
function hold(m, d, text, year = 2027) {
  const [mo, nu, we] = $('leaf-date').children;
  mo.textContent = MONTHS[m]; nu.textContent = d; we.textContent = WEEK[new Date(year, m, d).getDay()] + (year === 2026 ? ', 2026' : '');
  $('leaf-text').textContent = text; $('leaf').style.setProperty('--paper-m', PAPERS[m]); if (!$('leaf').open) $('leaf').showModal();
}
function seen(b) { b.classList.add('seen'); const n = document.querySelectorAll('#months .seen').length; $('opened').textContent = `${n} of 365 opened`; }
MONTHS.forEach((name, m) => {
  const box = document.createElement('div'), h = document.createElement('h3'), grid = document.createElement('div');
  box.className = 'm'; box.style.setProperty('--paper-m', PAPERS[m]); h.textContent = name;
  const n = new Date(2027, m + 1, 0).getDate();
  for (let d = 1; d <= n; d++) {
    const b = document.createElement('button'), wd = new Date(2027, m, d).getDay();
    b.textContent = d; b.setAttribute('aria-label', `${d} ${name}`);
    if (d === 1) b.style.gridColumnStart = wd + 1; else b.tabIndex = -1;
    if (NOTE.ours[two(m + 1) + '-' + two(d)]) { b.className = 'ours'; b.tabIndex = 0; }
    b.onclick = () => {
      wake(); paper(.22, .7, 2900); seen(b); hold(m, d, promise(two(m + 1) + '-' + two(d)));
    };
    b.onkeydown = e => {
      const to = { ArrowRight: d, ArrowLeft: d - 2, ArrowDown: d + 6, ArrowUp: d - 8 }[e.key];
      if (to !== undefined && grid.children[to]) { e.preventDefault(); grid.children[to].focus(); }
    };
    grid.append(b);
  }
  box.append(h, grid); $('months').append(box);
});
/* "Pick a day for me": the year riffles past and stops on a day she hasn't opened */
$('lucky').textContent = NOTE.yearButton;
let riffle = 0;
$('lucky').onclick = () => {
  const left = [...document.querySelectorAll('#months button:not(.seen)')]; if (!left.length || riffle) return;
  const b = left[Math.floor(Math.random() * left.length)], m = [...$('months').children].indexOf(b.closest('.m')), d = +b.textContent;
  wake(); let k = calm ? 13 : 0;
  const flip = () => {
    if (k < 13) {
      const rm = Math.floor(Math.random() * 12); hold(rm, 1 + Math.floor(Math.random() * 28), ''); paper(.06, .3, rnd(2600, 4600));
      riffle = setTimeout(flip, 45 + k * k * 1.5); k++; return;
    }
    riffle = 0; const text = promise(two(m + 1) + '-' + two(d)); paper(.22, .7, 2900); note(783.99, 0, .07); note(1046.5, .1, .07);
    seen(b); hold(m, d, text); if (window.Dust) Dust(innerWidth / 2, innerHeight * .4, 40, 110);
    tell('date', `${d} ${MONTHS[m]} 2027`, `“${NOTE.yearButton}” landed on ${d} ${MONTHS[m]} 2027`, { say: text });
  };
  flip();
};
$('leaf').addEventListener('close', () => { clearTimeout(riffle); riffle = 0; });
/* the dates in the letter are tappable: each one lifts the page of that day */
for (const p of $('letter-body').children) {
  const bits = p.textContent.split(/(\d+(?:st|nd|rd|th) of [A-Z][a-z]+)/); if (bits.length < 2) continue;
  p.replaceChildren(...bits.map(t => {
    const q = t.match(/^(\d+)\w\w of (\w+)$/), m = q ? MONTHS.indexOf(q[2]) : -1, s = q && stops.find(s => s.date === two(m + 1) + '-' + two(q[1]));
    if (!s) return t;
    const a = document.createElement('span'); a.className = 'gilt'; a.role = 'button'; a.tabIndex = 0; a.setAttribute('role', 'button'); a.textContent = t;
    a.onclick = () => { wake(); paper(.22, .7, 2900); hold(m, +q[1], s.text, 2026); };
    a.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); a.click(); } };
    return a;
  }));
}
$('onward').onclick = () => $('since').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
$('leaf-close').onclick = () => $('leaf').close();
$('leaf').addEventListener('click', e => { if (e.target === $('leaf')) $('leaf').close(); });
$('again').onclick = () => { scrollTo(0, 0); location.reload(); };
$('sound').onclick = () => {
  on = !on; wake(); if (out) out.gain.value = on ? .8 : 0;
  $('sound').textContent = on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', on);
};

/* the music stops when she leaves the page and picks up when she comes back */
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('pointermove', e => { if (!calm) Silk.touch(e.clientX, e.clientY); }, { passive: true });
addEventListener('pointerdown', e => { if (!calm) Silk.touch(e.clientX, e.clientY); }, { passive: true });
addEventListener('resize', () => { if (phase !== 'done') layout(); else { Silk.size(); if (calm) { odd = false; rest(0); } } });
const fonts = document.fonts ? Promise.all(['40px Rozha', '20px Kalam', '20px Hind'].map(f => document.fonts.load(f))) : Promise.resolve();
Promise.race([fonts.catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => {
  layout(); raf = requestAnimationFrame(frame);
});
/* read-only, for visits.js */
const dayNames = stops.map(s => `${dateOf(s.i).getDate()} ${MONTHS[dateOf(s.i).getMonth()]}`);
window.calendarNow = () => ({ phase, stop, days: dayNames });
/* for play.js, which holds everything she can play with under the letter */
window.NY = { calm, paper, note, thump, wake, sky, dress, tell, para, PAPERS, MONTHS, stops, isOpen: () => phase === 'done' };
})();
