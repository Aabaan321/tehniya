'use strict';
/* Everything under the letter that she can play with: gold dust, the seconds,
   the stars, the gold to rub off, and the box where she can write back. The words live in note.js. */

/* ---------- gold dust: Dust(x, y, how many, how wide) ---------- */
const Dust = (() => {
  const cv = document.getElementById('dust'), cx = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TONES = ['#fff8d8', '#ffdf8e', '#eebc55', '#c98a2c', '#ff9dbd'];
  let bits = [], was = 0, busy = false, D = 1;
  function frame(ms) {
    const dt = Math.min(.033, (ms - was) / 1000); was = ms;
    cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter(b => {
      b.t += dt; b.vx *= 1 - 1.8 * dt; b.vy = b.vy * (1 - 1.8 * dt) + 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.s * dt;
      const k = 1 - b.t / b.life; if (k <= 0 || b.y > innerHeight + 10) return false;
      cx.globalAlpha = Math.min(1, k * 2.4); cx.fillStyle = b.c;
      cx.beginPath(); cx.ellipse(b.x, b.y, b.r, b.r * Math.max(.15, Math.abs(Math.cos(b.a))), b.a * .3, 0, 7); cx.fill(); return true;
    });
    if (bits.length) requestAnimationFrame(frame); else { busy = false; cv.style.display = 'none'; }
  }
  return (x, y, n, wide = 10) => {
    if (calm) return;
    if (!busy) { busy = true; cv.style.display = 'block'; D = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * D; cv.height = innerHeight * D; was = performance.now(); requestAnimationFrame(frame); }
    if (bits.length > 420) return;
    for (; n > 0; n--) {
      const a = Math.random() * 6.283, v = 40 + Math.random() * wide * 3;
      bits.push({ x: x + (Math.random() - .5) * wide, y: y + (Math.random() - .5) * wide * .6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, a, s: 3 + Math.random() * 9, r: 1.2 + Math.random() * 2.8, t: 0, life: .6 + Math.random() * 1.1, c: TONES[Math.floor(Math.random() * TONES.length)] });
    }
  };
})();
window.Dust = Dust;

(() => {
const $ = id => document.getElementById(id), { calm, paper, note, wake, sky, tell, PAPERS, MONTHS, stops } = NY;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const middle = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const smooth = calm ? 'auto' : 'smooth';

/* ---------- the seconds, each digit a page that tears off when it changes ---------- */
const metAt = new Date(...NOTE.since.split('-').map((v, k) => k === 1 ? v - 1 : +v)).getTime();
$('since-line').textContent = NOTE.sinceLine; $('since-more').textContent = NOTE.sinceMore;
let near = '';
function count() {
  const text = Math.max(0, Math.floor((Date.now() - metAt) / 1000)).toLocaleString('en'), box = $('since-num');
  if (box.children.length !== text.length) box.replaceChildren(...[...text].map(c => { const d = el('span', c === ',' ? 'comma' : 'digit'); d.append(el('span', 'leaf', c)); return d; }));
  [...text].forEach((c, k) => {
    const d = box.children[k], leaf = d.firstChild, old = leaf.textContent; if (old === c) return;
    leaf.textContent = c; if (calm || near !== 'since' || d.children.length > 2) return;
    /* the old page lifts and drops away; the new number is already underneath */
    const gone = el('span', 'leaf gone', old), way = Math.random() < .5 ? -1 : 1; d.append(gone);
    gone.animate([
      { transform: 'perspective(400px) rotateX(0)', opacity: 1 },
      { transform: 'perspective(400px) rotateX(42deg) translateY(-3%)', opacity: 1, offset: .25, easing: 'cubic-bezier(.5,0,1,.6)' },
      { transform: `perspective(400px) translate(${way * 40}%,150%) rotateX(20deg) rotate(${way * 38}deg)`, opacity: 0 }
    ], { duration: 950, easing: 'ease-out' }).onfinish = () => gone.remove();
  });
}

/* ---------- the stars: their dates, in order, joined into a heart ---------- */
const HEART = [[50, 92], [21, 65], [7, 36], [26, 10], [50, 27], [74, 10], [93, 36], [79, 65]];
const year = [...stops].sort((a, b) => a.i - b.i).slice(0, HEART.length), svg = $('sky').querySelector('svg'), lit = new Set();
const dayName = s => `${+s.date.slice(3)} ${MONTHS[s.date.slice(0, 2) - 1]}`;
$('stars-title').textContent = NOTE.starsTitle; $('stars-line').textContent = NOTE.starsLine;
for (let i = 0; i < 46; i++) { const s = el('i'); s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--s:${1 + Math.random() * 2}px;animation-delay:${-Math.random() * 5}s`; $('sky').append(s); }
const lines = year.map((_, k) => {
  const a = HEART[k], b = HEART[(k + 1) % year.length], l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); l.setAttribute('pathLength', 1); svg.append(l); return l;
});
const stars = year.map((s, k) => {
  const b = el('button', 'star' + (s.golden ? ' golden' : '')); b.type = 'button'; b.style.left = HEART[k][0] + '%'; b.style.top = HEART[k][1] + '%';
  b.dataset.log = `The ${dayName(s)} star`; b.setAttribute('aria-label', dayName(s));
  b.innerHTML = '<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10Q1.3-1.3 10 0 1.3 1.3 0 10-1.3 1.3-10 0-1.3-1.3 0-10Z"/></svg>';
  b.onclick = () => {
    wake(); const fresh = !lit.has(k); lit.add(k); b.classList.add('lit'); $('sky').classList.add('begun');
    note([523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51][k], 0, .1); Dust(...middle(b), s.golden ? 34 : 12, 40);
    stars.forEach((o, j) => o.classList.toggle('here', j === k));
    lines.forEach((l, j) => l.classList.toggle('on', lit.has(j) && lit.has((j + 1) % year.length)));
    say(dayName(s), s.text);
    if (fresh && lit.size === year.length) setTimeout(whole, 2600);
  };
  $('sky').append(b); return b;
});
function say(when, what) {
  const [a, b] = $('star-said').children; a.textContent = when; b.textContent = what;
  if (!calm) $('star-said').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' });
}
function whole() {
  $('sky').classList.add('whole'); stars.forEach(o => o.classList.remove('here')); say('', NOTE.starsDone);
  [523.25, 659.25, 783.99, 1046.5].forEach((f, n) => note(f, n * .12, .09)); tell('play', 'The heart of stars', 'Lit every star and finished the heart');
  if (near === 'stars') { const [x, y] = middle($('sky')); sky(x, y, 'heart'); }
}

/* ---------- gold to rub off ---------- */
let rubbed = calm;
function gild() {
  if (rubbed) return;
  const box = $('rub'), w = box.offsetWidth, h = box.offsetHeight, D = Math.min(devicePixelRatio || 1, 2), old = box.querySelector('canvas');
  if (!w || !h) return; if (old) old.remove();
  const c = el('canvas'), g = c.getContext('2d'); c.width = w * D; c.height = h * D; g.scale(D, D);
  const f = g.createLinearGradient(0, 0, w, h); [[0, '#dba040'], [.2, '#efbf5e'], [.36, '#ffeeb4'], [.44, '#fffdf0'], [.54, '#ffdb85'], [.74, '#d3932f'], [1, '#f7d27a']].forEach(s => f.addColorStop(...s));
  g.fillStyle = f; g.fillRect(0, 0, w, h);
  for (let i = w * h / 260; i > 0; i--) { g.fillStyle = Math.random() < .5 ? 'rgba(255,253,235,.5)' : 'rgba(140,78,12,.22)'; g.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); }
  g.strokeStyle = '#7d3a10'; g.lineWidth = 2; g.strokeRect(9, 9, w - 18, h - 18); g.lineWidth = 1; g.strokeRect(14, 14, w - 28, h - 28);
  g.fillStyle = '#5a0a22'; g.textAlign = 'center'; g.textBaseline = 'middle'; let size = Math.min(56, w * .12); g.font = `${size}px Rozha, Georgia, serif`; g.fillText(NOTE.rubHint, w / 2, h / 2);
  c.setAttribute('aria-hidden', 'true'); box.append(c);
  const COLS = 14, ROWS = 8, cells = new Set(), R = Math.max(24, Math.min(w, h * 1.6) * .1); let last = null, heard = 0, told = false;
  g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = R * 2;
  const rub = e => {
    if (rubbed) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) * w / r.width, y = (e.clientY - r.top) * h / r.height, from = last || { x: x - .1, y };
    g.beginPath(); g.moveTo(from.x, from.y); g.lineTo(x, y); g.stroke(); last = { x, y };
    const steps = Math.ceil(Math.hypot(x - from.x, y - from.y) / (R * .6)) || 1;
    for (let s = 0; s <= steps; s++) { const px = from.x + (x - from.x) * s / steps, py = from.y + (y - from.y) * s / steps;
      for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) if (Math.hypot((i + .5) * w / COLS - px, (j + .5) * h / ROWS - py) < R) cells.add(i * ROWS + j); }
    Dust(e.clientX, e.clientY, 2, 22);
    if (performance.now() - heard > 110) { heard = performance.now(); paper(.13, .35, 4200); }
    if (!told) { told = true; tell('play', 'The gold', 'Started rubbing the gold off'); }
    if (cells.size > COLS * ROWS * .42) reveal('Rubbed the gold off');
  };
  c.addEventListener('pointerdown', e => { wake(); last = null; rub(e); try { c.setPointerCapture(e.pointerId); } catch (x) {} });
  c.addEventListener('pointermove', e => { if (last && e.buttons) rub(e); });
  for (const k of ['pointerup', 'pointercancel']) c.addEventListener(k, () => { last = null; });
}
function reveal(how) {
  if (rubbed) return; rubbed = true;
  const c = $('rub').querySelector('canvas'), [x, y] = middle($('rub'));
  if (c) { c.style.pointerEvents = 'none'; c.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 700, easing: 'ease-out' }).onfinish = () => c.remove(); }
  $('everything').classList.add('shown'); $('again-sky').textContent = NOTE.skyHint; Dust(x, y, 90, 170);
  if (Math.abs(y - innerHeight / 2) < innerHeight) sky(innerWidth / 2, innerHeight * .32, 'heart', 6000);
  tell('play', 'The gold', how);
}
$('everything').addEventListener('click', e => { if (rubbed && !calm && !e.target.closest('canvas') && $('everything').classList.contains('shown')) { sky(e.clientX, e.clientY); tell('play', 'The fireworks', 'Set off a firework'); } });

/* ---------- the box where she can write back ---------- */
let sending = false, letterId = '';
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const SHEETS = [['Ruby', PAPERS[0]], ['Pink', PAPERS[2]], ['Violet', PAPERS[3]], ['Blue', PAPERS[4]], ['Peacock', PAPERS[7]], ['Emerald', PAPERS[10]]];
const SEALS = [['Heart', 'heart', 4.4], ['Cake', 'cake', 1], ['Gift', 'gift', 1], ['Barbecue', 'grill', 1], ['Pencil', 'sketch', 4.6]];
const picked = { paper: 'Ruby', seal: 'Heart' };
function wax(c, icon, at) {
  const g = c.getContext('2d'), s = c.width / 2; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s * 2, s * 2); g.translate(s, s); g.scale(s, s);
  const f = g.createRadialGradient(-.3, -.35, .05, 0, 0, 1); f.addColorStop(0, '#fff3c0'); f.addColorStop(.45, '#eebc55'); f.addColorStop(1, '#a9691a');
  g.fillStyle = f; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, r = .9 + Math.sin(a * 5 + 1) * .035 + Math.sin(a * 3) * .03; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
  g.strokeStyle = 'rgba(110,50,8,.55)'; g.lineWidth = .035; g.beginPath(); g.arc(0, 0, .72, 0, 7); g.stroke();
  g.scale(.46, .46); g.strokeStyle = g.fillStyle = '#5a0a22'; g.lineWidth = .13; g.lineJoin = g.lineCap = 'round'; Icons[icon](g, at);
}
function choose(kind, list, box, face) {
  list.forEach((item, k) => {
    const l = el('label', kind), i = el('input'); i.type = 'radio'; i.name = kind; i.value = item[0]; i.checked = !k; i.setAttribute('aria-label', item[0]);
    i.onchange = () => { picked[kind] = item[0]; dressSheet(); wake(); paper(.12, .4, 3200); tell('play', `${item[0]} ${kind}`, `Chose the ${item[0].toLowerCase()} ${kind} for her message`); };
    l.title = item[0]; l.append(i, face(item)); box.append(l);
  });
}
function dressSheet() {
  $('sheet').style.setProperty('--paper-m', SHEETS.find(p => p[0] === picked.paper)[1]);
  const s = SEALS.find(p => p[0] === picked.seal); wax($('wax'), s[1], s[2]);
}
function box() {
  if (typeof VISITS === 'undefined' || !VISITS.url || !VISITS.key) return;
  $('reply').hidden = false;
  $('reply-title').textContent = NOTE.replyTitle; $('reply-line').textContent = NOTE.replyLine; $('send').textContent = NOTE.replyButton; $('another').textContent = NOTE.replyAgain;
  const w = $('words'), d = new Date(); w.placeholder = NOTE.replyEmpty; w.setAttribute('aria-label', NOTE.replyLine);
  const [mo, nu] = $('sheet-date').children; mo.textContent = MONTHS[d.getMonth()]; nu.textContent = d.getDate();
  choose('paper', SHEETS, $('papers'), p => { const s = el('span', 'swatch'); s.style.background = p[1]; return s; });
  choose('seal', SEALS, $('seals'), p => { const c = el('canvas'); c.width = c.height = 104; wax(c, p[1], p[2]); return c; });
  for (const t of NOTE.replyStarts) { const b = el('button', '', t); b.type = 'button'; b.onclick = () => { w.value = (w.value.trim() ? w.value.trimEnd() + ' ' : '') + t; grow(); w.focus(); }; $('starts').append(b); }
  try { w.value = sessionStorage.getItem('ny_draft') || ''; } catch (e) {}
  const grow = () => { w.style.height = 'auto'; w.style.height = w.scrollHeight + 'px'; $('say-state').textContent = ''; try { sessionStorage.setItem('ny_draft', w.value); } catch (e) {} };
  w.oninput = grow; dressSheet(); if (w.value) grow();
  $('say').onsubmit = e => { e.preventDefault(); send(); };
  $('another').onclick = () => { $('sent').hidden = true; for (const id of ['say', 'reply-title', 'reply-line']) $(id).hidden = false; w.focus(); };
}
async function send() {
  const w = $('words'), body = w.value.trim(); if (sending) return;
  if (!body) { w.focus(); return; }
  sending = true; wake(); $('send').disabled = true; $('say-state').textContent = 'Sending…'; letterId = letterId || uuid();
  let device = '', mine = location.hostname !== 'tehniya.vercel.app';
  try { device = localStorage.getItem('ny_device') || ''; mine = mine || localStorage.getItem('ny_me') === '1'; } catch (e) {}
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), 15000);
  try {
    const r = await fetch(VISITS.url.replace(/\/+$/, '') + '/rest/v1/rpc/ny_say', { method: 'POST', signal: stop.signal, headers: { 'Content-Type': 'application/json', apikey: VISITS.key }, body: JSON.stringify({ payload: { id: letterId, device: device || uuid(), mine, body, paper: picked.paper, seal: picked.seal } }) });
    if (!r.ok) throw new Error(r.status);
    letterId = ''; w.value = ''; w.style.height = ''; try { sessionStorage.removeItem('ny_draft'); } catch (e) {}
    $('say-state').textContent = ''; tell('message', 'A message', 'Sent you a message'); await away(body); thanks();
  } catch (e) { $('say-state').textContent = NOTE.replyFailed; tell('problem', 'A problem', 'Her message did not send the first time'); }
  clearTimeout(late); sending = false; $('send').disabled = false;
}
/* the page folds shut and flies up into the night */
async function away(body) {
  if (calm) return;
  const s = $('sheet'), w = $('words'); w.value = body; paper(.5, .9, 2400);
  const [x, y] = middle(s); Dust(x, y, 40, 160);
  await s.animate([{ transform: 'none' }, { transform: 'perspective(900px) rotateX(24deg) scale(.82)', offset: .35 }, { transform: 'perspective(900px) translateY(-115vh) rotateX(40deg) rotate(14deg) scale(.22)', opacity: .9 }], { duration: 1500, easing: 'cubic-bezier(.6,0,.7,.3)' }).finished.catch(() => {});
  w.value = '';
}
function thanks() {
  for (const id of ['say', 'reply-title', 'reply-line']) $(id).hidden = true; $('sent').hidden = false; $('sent-big').textContent = NOTE.replyThanks; $('sent-small').textContent = NOTE.replySent;
  $('sent').focus({ preventScroll: true }); $('sent').scrollIntoView({ block: 'center', behavior: smooth });
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, n) => note(f, n * .11, .08)); setTimeout(() => sky(innerWidth / 2, innerHeight * .3, 'heart', 2500), 500);
}

/* ---------- each part of the page has its own silk, and a tap anywhere leaves gold ---------- */
const { cloth, YEAR, RUBY } = Silk;
const DRESS = [['letter', RUBY], ['since', cloth('#0a0330', '#3a17b0', '#ff7ad0')], ['stars', cloth('#02031a', '#0b2a86', '#8fd0ff')], ['everything', cloth('#24000f', '#b3063f', '#ffb45c')],
  ['year', YEAR[1]], ['end', cloth('#1d0326', '#7a0f86', '#ff8a7a')], ['reply', cloth('#02160f', '#046244', '#ffd98a')]];
function look() {
  let here = 'letter';
  for (const [id, c] of DRESS) { const s = $(id); if (!s.hidden && s.getBoundingClientRect().top < innerHeight * .6) { here = id; NY.dress(c); } }
  near = here;
}
addEventListener('ny:open', () => {
  count(); setInterval(() => { if (!document.hidden) count(); }, 1000); gild(); look();
  addEventListener('scroll', look, { passive: true }); addEventListener('resize', () => { gild(); look(); });
  /* nobody should miss the words underneath: the gold lifts by itself if she only looks at it */
  let waiting = 0;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { clearTimeout(waiting); if (e.isIntersecting && !rubbed) waiting = setTimeout(() => reveal('Watched the gold lift by itself'), 11000); }, { threshold: .6 }).observe($('rub'));
  else reveal('Saw the words');
  addEventListener('pointerdown', e => { if (!e.target.closest('textarea,input,#rub canvas')) Dust(e.clientX, e.clientY, 7, 26); }, { passive: true });
  /* if she has the page open when 2027 really arrives, the sky knows */
  const left = new Date(2027, 0, 1) - Date.now(); if (left > 0 && left < 864e5) setTimeout(() => { sky(innerWidth / 2, innerHeight * .3, 'heart', 12000); tell('view', 'Midnight', 'Was here at the real midnight'); }, left);
});
box();
})();
