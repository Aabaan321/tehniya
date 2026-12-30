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
const PAPERS = ['#96093a','#a5126e','#b00d66','#5f1ca6','#0d55b5','#006876','#057048','#a00d1c','#86107a','#045f40','#3523ab','#005e6b'];
const DAYS = 365;
const dateOf = i => new Date(2026, 0, 1 + i);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;
const rnd = (a, b) => a + Math.random() * (b - a);
const inOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

/* her six pages, spread evenly through the 365 sheets */
const stops = NOTE.pages.map((p, k, all) => ({ i: Math.round(k * (DAYS - 1) / (all.length - 1)), ...p }));
const noteAt = new Map(stops.map(s => [s.i, s]));

let W, H, D, pad, targets;
let phase = 'ready';          /* ready | flurry | naming | named | hold | midnight | leaving | done */
let day = stops[0].i, stop = 0;
let lift = 0, sway = 0, dragging = null, idle = 0;
let flecks = [];
let swing = calm ? 0 : .34, swingV = 0, hung = calm ? 1 : 0;       /* the calendar on its nail */
let holding = false, count = 10, spin = 0, flash = 0, midT = 0;     /* the countdown */
let sparks = [], rockets = [], nextRocket = 0;
let leaves = [], loose = null, flurry = null, nameT = 0, last = 0, raf = 0;

/* ---------- sound: paper, and one note per letter of her name ---------- */
let ac, out, on = true;
function wake() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination);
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
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .7; g.gain.value = vol;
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
  s.buffer = b; f.type = 'lowpass'; f.frequency.value = rnd(260, 520); g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start();
}
/* Auld Lang Syne on a music box: [semitones from F4, beats] */
const TUNE = [[-5,1],[0,1.5],[0,.5],[0,1],[4,1],[2,1.5],[0,.5],[2,1],[4,1],[0,1.5],[0,.5],[4,1],[7,1],[9,3],[9,1],
  [7,1.5],[4,.5],[4,1],[0,1],[2,1.5],[0,.5],[2,1],[4,1],[0,1.5],[-3,.5],[-3,1],[-5,1],[0,3]];
const BASS = [[1,-12],[5,-17],[9,-12],[13,-7],[17,-12],[21,-17],[25,-10],[27,-17],[29,-12]];
function musicBox(at) {
  const beat = .74, hz = st => 349.23 * Math.pow(2, st / 12), loop = 33 * beat;
  for (let k = 0; k < 3; k++) {
    let b = 0;
    for (const [st, len] of TUNE) { note(hz(st + 12), at + k * loop + b * beat, .1); b += len; }
    for (const [when, st] of BASS) [0, 7, 12].forEach((up, j) => note(hz(st + up), at + k * loop + (when + j * .66) * beat, .045));
  }
}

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
  const w = c.width, h = c.height, g = c.getContext('2d'), d = dateOf(i), gold = foil(g, w, h, shine);
  g.fillStyle = PAPERS[d.getMonth()]; g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(w * .4, h * .3, 0, w * .5, h * .5, h * .8);
  glow.addColorStop(0, 'rgba(255,190,150,.2)'); glow.addColorStop(.55, 'rgba(0,0,0,0)'); glow.addColorStop(1, 'rgba(20,0,20,.42)');
  g.fillStyle = glow; g.fillRect(0, 0, w, h);
  g.strokeStyle = gold; g.lineWidth = w * .009; g.strokeRect(w * .04, w * .055, w * .92, h - w * .095);
  g.lineWidth = w * .003; g.strokeRect(w * .06, w * .075, w * .88, h - w * .135);
  g.textAlign = 'center'; g.fillStyle = gold;
  const say = noteAt.get(i);
  if (!say) { g.font = `${w * .66}px Rozha, Georgia, serif`; g.fillText(d.getDate(), w / 2, h * .66); return c; }
  /* the gold words, set as large as the page allows */
  const words = say.big.split(' ');
  g.font = `100px Rozha, Georgia, serif`;
  const big = Math.min(w * .34, ...words.map(t => w * .8 * 100 / g.measureText(t).width));
  g.font = `${big}px Rozha, Georgia, serif`;
  words.forEach((t, k) => g.fillText(t, w / 2, h * .37 + (k - (words.length - 1) / 2) * big * .98 + big * .3));
  g.fillRect(w * .36, h * .665, w * .28, w * .006);
  g.fillStyle = IVORY;
  let size = w * .112, lines;
  do { g.font = `${size}px Kalam, cursive`; lines = wrap(g, say.text, w * .78); size *= .95; } while (lines.length * size * 1.25 > h * .25);
  const lh = size * 1.3, top = h * .815 - (lines.length - 1) * lh / 2;
  g.save(); g.translate(w / 2, 0); g.rotate(-.018);
  lines.forEach((l, k) => g.fillText(l, 0, top + k * lh + size * .25)); g.restore();
  return c;
}
function page(i) {
  if (!pageCache.has(i)) {
    if (pageCache.size > 6) pageCache.delete(pageCache.keys().next().value);
    pageCache.set(i, paint(canvas(pad.w * D, pad.h * D), i, .3));
  }
  return pageCache.get(i);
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
  const w = Math.min(W * .74, H * .37, 380), h = w * 1.3, head = w * .36;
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
  const chars = [...word].filter(c => GLYPH[c]), gap = .4;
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
  const total = segs.reduce((s, g) => s + g.len, 0), gapPx = total * 2 / DAYS, res = [];
  /* share the 365 pages between strokes by length, largest remainder first */
  segs.forEach(s => { const e = DAYS * s.len / total; s.n = Math.floor(e); s.r = e - s.n; });
  let left = DAYS - segs.reduce((s, g) => s + g.n, 0);
  [...segs].sort((a, b) => b.r - a.r).forEach(s => { if (left-- > 0) s.n++; });
  for (const s of segs) {
    const nx = -(s.y1 - s.y0) / s.len, ny = (s.x1 - s.x0) / s.len;
    for (let k = 0; k < s.n; k++) {
      const u = s.n > 1 ? k / (s.n - 1) : .5, side = (k % 2 ? 1 : -1) * gapPx * .42;
      res.push({ x: mix(s.x0, s.x1, u) + nx * side, y: mix(s.y0, s.y1, u) + ny * side, li: s.li, size: gapPx * 1.22 });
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
  } else if (l.mode === 'orbit') {
    /* rings of gold around the countdown, closing in and speeding up */
    const o = ring(), k = calm ? 1 : clamp(l.age += dt / 1.6, 0, 1), e = inOut(k), near = 1 - (1 - count / 10) * .3;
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

const FIRE = [['#fff3c4','#ffc24a'],['#ffd9ec','#ff4fa0'],['#d5fff4','#2fe0c0'],['#ead9ff','#a05cff'],['#ffe0c9','#ff7a3a'],['#fff','#ffe08a']];
function burst(x, y, kind, power = 1) {
  const [hot, col] = FIRE[Math.floor(Math.random() * FIRE.length)], n = kind === 'ball' ? 150 : 110, v = Math.min(W, H) * .62 * power;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2; let vx, vy;
    if (kind === 'heart') { const h = Math.sin(a); vx = 16 * h * h * h / 16 * v * .62; vy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * v * .62; }
    else { const s = kind === 'ring' ? .8 : Math.sqrt(Math.random()); vx = Math.cos(a) * s * v; vy = Math.sin(a) * s * v; }
    sparks.push({ x, y, px: x, py: y, vx, vy, t: 0, life: rnd(1.3, 2.2) * (kind === 'willow' ? 1.5 : 1), hot, col: kind === 'heart' ? '#ff5a8f' : kind === 'willow' ? '#ffbe4d' : col, drag: kind === 'willow' ? 1.5 : 2, g: kind === 'willow' ? .3 : .13 });
  }
  flash = Math.max(flash, .22); boom(.55 * power);
}
function fireworks(dt) {
  midT += dt; nextRocket -= dt;
  if (nextRocket <= 0) {
    const early = midT < 7; nextRocket = early ? rnd(.28, .6) : rnd(1.1, 2.2);
    for (let n = early ? 2 : 1; n--;) rockets.push({ x: rnd(W * .12, W * .88), y: H + 5, to: rnd(H * .1, H * .42), vy: -H * rnd(.95, 1.2), kind: ['ball','ball','ring','willow','heart'][Math.floor(Math.random() * 5)] });
  }
  cx.setTransform(D, 0, 0, D, 0, 0); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
  rockets = rockets.filter(k => {
    const y = k.y; k.y += k.vy * dt; k.vy *= 1 - .5 * dt;
    cx.strokeStyle = '#ffd98a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(k.x, y + 16); cx.lineTo(k.x, k.y); cx.stroke();
    if (k.y < k.to) { burst(k.x, k.y, k.kind, rnd(.7, 1.05)); return false; } return true;
  });
  /* a slow phone gets fewer sparks, not a slower show */
  if (sparks.length > 1500) sparks.splice(0, sparks.length - 1500);
  sparks = sparks.filter(p => {
    p.t += dt; if (p.t > p.life) return false;
    p.vx *= 1 - p.drag * dt; p.vy = p.vy * (1 - p.drag * dt) + H * p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    p.px += (p.x - p.px) * Math.min(1, dt * 5); p.py += (p.y - p.py) * Math.min(1, dt * 5);
    const k = p.t / p.life, a = (1 - k) * (k > .6 ? rnd(.35, 1) : 1);
    cx.globalAlpha = a * .8; cx.strokeStyle = p.col; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(p.px, p.py); cx.lineTo(p.x, p.y); cx.stroke();
    cx.globalAlpha = a; cx.fillStyle = p.hot; cx.beginPath(); cx.arc(p.x, p.y, 2.1 * (1 - k * .5), 0, 7); cx.fill();
    return true;
  });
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
  const under = phase === 'tearing' ? day + 1 : day, remain = Math.ceil((DAYS - 1 - under) / 60);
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
  if (loose) {
    loose.t += dt; const k = loose.t;
    loose.vy += H * 2.1 * dt; loose.y += loose.vy * dt; loose.x += loose.vx * dt; loose.rot += loose.vr * dt;
    loose.lift = mix(loose.from, .35, Math.min(1, k * 2));
    if (loose.y > H * 1.1 || calm) { loose = null; }
  }
  if (flurry) {
    flurry.t += dt;
    const k = calm ? 1 : clamp(flurry.t / flurry.len, 0, 1), to = Math.round(mix(flurry.from, flurry.to, inOut(k)));
    while (day < to) { drop(day); day++; if (day % 4 === 0) paper(.07, .22, rnd(2200, 4200)); }
    if (k >= 1) {
      flurry = null; lift = sway = 0; idle = 0; phase = 'ready';
      $('spoken').textContent = `${stops[stop].big}: ${stops[stop].text}`;
    }
  }
  const over = phase === 'naming' || phase === 'named' || phase === 'hold' || phase === 'midnight' || phase === 'leaving';
  const want = phase === 'midnight' ? Silk.NIGHT : over ? Silk.RUBY : Silk.YEAR[Math.min(5, Math.round(stop * 5 / (stops.length - 1)))];
  Silk.draw(calm ? 3 : t, want, Math.min(1, dt * 1.8));
  if (phase === 'ready' && !calm) paint(page(day), day, (now * .16) % 2.4 - .6);
  if (phase === 'naming') {
    nameT += dt; padAway = calm ? 1 : clamp(nameT / .9, 0, 1);
    if (nameT > (calm ? .2 : 6)) { phase = 'named'; $('named').hidden = false; }
    if (!calm && nameT > 4.4 && !flecks.length) flecks = Array.from({ length: 70 }, () => ({ x: rnd(0, W), y: rnd(-H, 0), v: rnd(28, 80), a: rnd(0, 6), s: rnd(1.5, 5), r: rnd(1.2, 3.4) }));
  } else if (phase === 'named') nameT += dt;
  if (phase === 'hold') {
    spin += dt * (.25 + (holding ? .5 + (10 - count) * .24 : 0));
    if (holding) {
      const was = Math.ceil(count); count = Math.max(0, count - real);
      if (Math.ceil(count) !== was) tick();
      if (count <= 0) midnight();
    }
  }

  cx.setTransform(D, 0, 0, D, 0, 0);
  cx.clearRect(0, 0, W, H);
  const o = ring();
  if (phase === 'naming' || phase === 'named') glow(W / 2, H * .33, Math.max(W * .7, 320), clamp((nameT - 1) / 4, 0, 1) * .34);
  if (phase === 'hold') glow(o.x, o.y, o.r * (1.3 + (10 - count) * .07), .16 + (10 - count) * .06);
  for (const l of leaves) moveLeaf(l, dt, t);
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
function rest(ms) { if (!calm) requestAnimationFrame(rest); if (odd = !odd) Silk.draw(calm ? 3 : ms / 1000, Silk.RUBY, .1); }

/* ---------- tearing ---------- */
function tear(vx = rnd(-60, 60)) {
  if (phase !== 'ready') return;
  wake(); paper(.34, 1.1, 2600); $('opening').style.opacity = 0;
  loose = { img: page(day), x: pad.x, y: pad.y, vx: vx + sway, vy: -H * .28, rot: 0, vr: (vx < 0 ? -1 : 1) * rnd(.5, 1.1), t: 0, from: lift, lift, sway };
  const torn = day; lift = sway = 0; if (!calm) swingV += (vx < 0 ? 1 : -1) * .5;
  leaves.push({ i: torn, d: dateOf(torn), mode: 'rest', x: rnd(W * .2, W * .8), y: H * 1.1, size: restSize(), rot: rnd(-2, 2), flip: 0, fx: 0, fy: 0, fr: 0, fs: 0 });
  day++;
  if (stop < stops.length - 1) {
    stop++; phase = 'flurry';
    flurry = { from: day, to: stops[stop].i, t: -.12, len: 2.5 - stop * .24 };
  } else finish();
}
function finish() {
  phase = 'naming'; nameT = calm ? 0 : -1.1; $('pull').hidden = true;
  leaves.sort((a, b) => a.i - b.i);
  leaves.forEach((l, k) => {
    Object.assign(l, { mode: 'form', k, fx: l.x, fy: Math.min(l.y, H + 40), fr: l.rot % 6.283, fs: l.size, side: k % 2 ? 1 : -1, lean: rnd(-.09, .09) });
    l.delay = calm ? 0 : targets[k].li * .5 + rnd(0, .55);
  });
  if (!calm) [261.63, 329.63, 392, 440, 523.25, 587.33, 783.99].forEach((f, i) => note(f, 1.1 + i * .5 + 1.5));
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
  phase = 'hold'; $('named').hidden = true; $('hold').hidden = false; $('count').hidden = false; paper(.8, .4, 2400);
  const small = targets[0].size;
  leaves.forEach((l, k) => {
    const band = k % 5;
    Object.assign(l, { mode: 'orbit', age: -(k / DAYS) * .5, a: k / DAYS * Math.PI * 2 * 5 + band * .3, rad: .8 + band * .055, w: (band % 2 ? -1 : 1) * (1 - band * .1), to: Math.max(9, small * .82), fx: l.x, fy: l.y, fr: l.rot, fs: l.size });
  });
  $('hold-go').focus({ preventScroll: true });
});
const holdGo = $('hold-go');
function grab() {
  if (phase !== 'hold' || holding) return;
  wake(); holding = true; holdGo.classList.add('on'); $('hold-line').textContent = NOTE.holdOn; thump(); thump(.2, .3);
}
function letGo() {
  if (!holding || phase !== 'hold') return;
  holding = false; holdGo.classList.remove('on'); $('hold-line').textContent = NOTE.holdLost;
}
function tick() {
  const n = Math.ceil(count); if (!n) return;
  const c = $('count'); c.textContent = n; c.classList.remove('beat'); void c.offsetWidth; c.classList.add('beat');
  thump(0, .7); thump(.22, .4); note(523.25 * Math.pow(2, (10 - n) / 12), 0, .07);
  if (navigator.vibrate) navigator.vibrate([18, 160, 12]);
}
holdGo.addEventListener('pointerdown', e => { e.preventDefault(); holdGo.setPointerCapture(e.pointerId); grab(); });
for (const e of ['pointerup', 'pointercancel']) holdGo.addEventListener(e, letGo);
holdGo.addEventListener('contextmenu', e => e.preventDefault());
let keyed = false;
holdGo.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); keyed = true; grab(); } });
holdGo.addEventListener('keyup', e => { if (keyed) { e.preventDefault(); keyed = false; letGo(); } });
holdGo.addEventListener('blur', letGo);
/* a screen reader's click has no hold, so one press runs the whole countdown */
holdGo.addEventListener('click', e => { if (e.detail === 0) grab(); });

function midnight() {
  phase = 'midnight'; holding = false; flash = calm ? 0 : 1.5; midT = 0; nextRocket = .5;
  $('hold').hidden = true; $('count').hidden = true; $('midnight').hidden = false;
  if (navigator.vibrate) navigator.vibrate(220);
  const o = ring();
  if (calm) leaves = [];
  for (const l of leaves) {
    const a = Math.atan2(l.y - o.y, l.x - o.x) + rnd(-.3, .3), v = Math.max(W, H) * rnd(.5, 1.9);
    Object.assign(l, { mode: 'blast', vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: rnd(-6, 6), vf: rnd(5, 13), size: Math.max(l.size, 13) });
  }
  if (!calm) { burst(o.x, o.y, 'heart', 1.25); burst(o.x, o.y, 'ring', 1.5); }
  boom(1); [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(f, i * .07, .16)); musicBox(1.6);
  setTimeout(() => { $('midnight-go').classList.add('in'); }, calm ? 0 : 3600);
}
$('midnight-go').addEventListener('click', () => {
  if (phase !== 'midnight') return;
  phase = 'leaving'; $('midnight').hidden = true; paper(.8, .5, 2400);
  document.body.classList.add('open'); $('after').hidden = false; $('stage').classList.add('gone');
  document.querySelector('meta[name=theme-color]').content = '#5a0420';
  scrollTo(0, 0); $('letter').focus({ preventScroll: true }); inkIn();
  setTimeout(() => { cancelAnimationFrame(raf); phase = 'done'; $('stage').hidden = true; requestAnimationFrame(rest); }, 1000);
});
/* the handwriting is inked in, a paragraph at a time, as she reaches it */
function inkIn() {
  const all = [...$('letter-body').children];
  if (calm || !('IntersectionObserver' in window)) return;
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
$('named-line').textContent = NOTE.nameLine;
$('named-go').textContent = NOTE.nameButton;
$('hold-line').textContent = NOTE.holdLine;
holdGo.textContent = NOTE.holdButton;
$('midnight-line').textContent = NOTE.midnight;
$('midnight-go').textContent = NOTE.letterButton;
$('letter-body').append(para(NOTE.greeting, 'hello'), ...NOTE.letter.map(t => para(t)), para(NOTE.signOff, 'bye'));
$('year-title').textContent = NOTE.yearTitle;
$('year-line').textContent = NOTE.yearLine;
$('closing').textContent = NOTE.closing;

let bag = [];
const said = new Map();
function promise(key) {
  if (!said.has(key)) {
    if (!bag.length) bag = NOTE.promises.map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    said.set(key, bag.pop());
  }
  return said.get(key);
}
MONTHS.forEach((name, m) => {
  const box = document.createElement('div'), h = document.createElement('h3'), grid = document.createElement('div');
  box.className = 'm'; box.style.setProperty('--paper-m', PAPERS[m]); h.textContent = name;
  const n = new Date(2027, m + 1, 0).getDate();
  for (let d = 1; d <= n; d++) {
    const b = document.createElement('button'), wd = new Date(2027, m, d).getDay();
    b.textContent = d; b.setAttribute('aria-label', `${d} ${name}`);
    if (d === 1) b.style.gridColumnStart = wd + 1; else b.tabIndex = -1;
    if (wd === 0) b.className = 'sun';
    b.onclick = () => {
      wake(); paper(.22, .7, 2900); b.classList.add('seen');
      const [mo, nu, we] = $('leaf-date').children;
      mo.textContent = name; nu.textContent = d; we.textContent = WEEK[wd];
      $('leaf-text').textContent = promise(m + '-' + d); $('leaf').style.setProperty('--paper-m', PAPERS[m]); $('leaf').showModal();
    };
    b.onkeydown = e => {
      const to = { ArrowRight: d, ArrowLeft: d - 2, ArrowDown: d + 6, ArrowUp: d - 8 }[e.key];
      if (to !== undefined && grid.children[to]) { e.preventDefault(); grid.children[to].focus(); }
    };
    grid.append(b);
  }
  box.append(h, grid); $('months').append(box);
});
$('leaf-close').onclick = () => $('leaf').close();
$('leaf').addEventListener('click', e => { if (e.target === $('leaf')) $('leaf').close(); });
$('again').onclick = () => { scrollTo(0, 0); location.reload(); };
$('sound').onclick = () => {
  on = !on; wake(); if (out) out.gain.value = on ? .5 : 0;
  $('sound').textContent = on ? 'Sound on' : 'Sound off'; $('sound').setAttribute('aria-pressed', on);
};

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('pointermove', e => { if (!calm) Silk.touch(e.clientX, e.clientY); }, { passive: true });
addEventListener('pointerdown', e => { if (!calm) Silk.touch(e.clientX, e.clientY); }, { passive: true });
addEventListener('resize', () => { if (phase !== 'done') layout(); else { Silk.size(); if (calm) { odd = false; rest(0); } } });
const fonts = document.fonts ? Promise.all(['40px Rozha', '20px Kalam', '20px Hind'].map(f => document.fonts.load(f))) : Promise.resolve();
Promise.race([fonts.catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(() => {
  layout(); raf = requestAnimationFrame(frame);
});
})();
