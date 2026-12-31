'use strict';
/* Records a visit: every tap and pull, time per section and per line of the letter, device type and country.
   It does nothing while visits-config.js is empty, and it can never stop the page from working.
   Open the page once with ?me to mark that browser as yours; ?me=0 undoes it. */
(() => {
  if (typeof VISITS === 'undefined' || !VISITS.url || !VISITS.key) return;
  const loaded = Math.round(performance.now());
  const $ = id => document.getElementById(id);
  const uuid = () => crypto.randomUUID ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  let device = uuid(), mine = location.hostname !== 'tehniya.vercel.app';
  try {
    device = localStorage.getItem('ny_device') || device; localStorage.setItem('ny_device', device);
    const me = new URLSearchParams(location.search).get('me');
    if (me === '0') localStorage.removeItem('ny_me'); else if (me !== null) localStorage.setItem('ny_me', '1');
    mine = mine || localStorage.getItem('ny_me') === '1';
  } catch (e) { /* private browsing: the visit still counts, only rewatches cannot be linked */ }

  /* ---------- the device ---------- */
  const ua = navigator.userAgent;
  const pick = list => { for (const [re, name] of list) { const m = ua.match(re); if (m) return [name, (m[1] || '').replace(/_/g, '.')]; } return ['Unknown', '']; };
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const [os, osv] = ipad ? ['iPad', ''] : pick([[/iPhone OS ([\d_]+)/, 'iPhone'], [/Android ([\d.]+)/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X/, 'Mac'], [/CrOS/, 'Chromebook'], [/Linux/, 'Linux']]);
  const [browser, bv] = pick([[/Instagram ([\d]+)/, 'Instagram'], [/WhatsApp\/([\d]+)/, 'WhatsApp'], [/Snapchat\/([\d]+)/, 'Snapchat'], [/FBAN|FBAV/, 'Facebook'], [/Edg\w*\/(\d+)/, 'Edge'], [/OPR\/(\d+)/, 'Opera'], [/SamsungBrowser\/(\d+)/, 'Samsung Internet'], [/(?:Firefox|FxiOS)\/(\d+)/, 'Firefox'], [/(?:Chrome|CriOS)\/(\d+)/, 'Chrome'], [/Version\/([\d.]+).*Safari/, 'Safari']]);
  const upright = matchMedia('(orientation: portrait)'), held = () => upright.matches ? 'Upright' : 'Sideways';
  const info = {
    type: ipad || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'Tablet' : /iPhone|Android|Mobile/.test(ua) ? 'Phone' : 'Computer',
    os, os_version: osv, browser, browser_version: bv, model: '', screen: `${screen.width} × ${screen.height}`, window: `${innerWidth} × ${innerHeight}`, held: held(),
    network: (navigator.connection && navigator.connection.effectiveType || '').toUpperCase(), language: navigator.language || '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '', from: '', loaded,
    at: '', lines: {}, scrolled: 0, away: 0, away_ms: 0, sound: 'On'
  };
  try { info.from = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues)
    navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']).then(v => { info.model = v.model || ''; if (os === 'Android' && v.platformVersion) info.os_version = v.platformVersion.replace(/(\.0)+$/, ''); }).catch(() => {});

  /* ---------- the timeline ----------
     t: seconds since she opened it, kind: what sort of thing, at: the section, on: the thing itself, what: in words */
  const id = uuid(), opened = Date.now(), sections = {}, events = [], seen = new Set();
  let active = 0, seq = 0, finished = false, was = performance.now(), here = '', since = 0, told = '', size = 0, soon = 0;
  let lastStop = 0, readyStop = -1, readyAt = 0, torn = false, leftAt = 0;
  const clip = (s, n = 90) => { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
  const secs = ms => ms < 9950 ? `${(ms / 1000).toFixed(1)}s` : ms < 60000 ? `${Math.round(ms / 1000)}s` : `${Math.floor(ms / 60000)}m ${Math.round(ms % 60000 / 1000)}s`;
  function log(kind, on, what, more) {
    const t = Math.round((Date.now() - opened) / 100) / 10, last = events[events.length - 1];
    if (last && last.what === what && t - last.t < 2) last.n = (last.n || 1) + 1;   /* the same thing tapped again and again */
    else {
      const e = { t, kind, at: here, on, what, ...more }; size += JSON.stringify(e).length;
      if (size > 45000) return;
      events.push(e);
    }
    clearTimeout(soon); soon = setTimeout(safe(send), 1000);
  }
  const safe = f => (...a) => { try { return f(...a); } catch (e) {} };

  /* ---------- where she is ---------- */
  const page = k => calendarNow().days[k];
  function where() {
    const { phase, stop } = calendarNow();
    if (phase === 'ready' || phase === 'flurry') return page(stop);
    if (phase === 'naming' || phase === 'named') return 'Her name in pages';
    if (phase === 'hold') return 'Countdown';
    if (phase === 'midnight') return 'Fireworks';
    const mid = innerHeight / 2;
    for (const [q, name] of [['#letter', 'The letter'], ['#since', 'Seconds counter'], ['#stars', 'The stars'], ['#everything', 'More than everything'], ['#year', '2027 calendar'], ['#end', 'The ending'], ['#reply', 'Her message box']])
      if (document.querySelector(q).getBoundingClientRect().bottom > mid) return name;
    return $('reply').hidden ? 'The ending' : 'Her message box';
  }
  /* the line of the letter nearest the middle of her screen */
  function line() {
    const mid = innerHeight / 2; let best = null, near = 1e9;
    for (const p of $('letter-body').children) {
      const r = p.getBoundingClientRect(), d = r.top > mid ? r.top - mid : r.bottom < mid ? mid - r.bottom : 0;
      if (d < near) { near = d; best = p; }
    }
    return best && best.textContent.slice(0, 160);
  }
  function tore() {
    const how = !pull ? 'with the keyboard' : pull.far < 9 ? 'with a tap' : `by pulling it ${Math.abs(pull.dx) > Math.abs(pull.dy) ? (pull.dx < 0 ? 'left' : 'right') : (pull.dy < 0 ? 'up' : 'down')}`;
    const ms = readyAt ? Date.now() - readyAt : 0;
    log('tear', `${page(lastStop)} page`, `Tore off ${page(lastStop)} ${how}${ms ? `, after looking for ${secs(ms)}` : ''}`); pull = null;
  }
  function tick() {
    const now = performance.now(), dt = Math.min(1500, now - was); was = now;
    if (document.hidden) return;
    const { phase, stop } = calendarNow();
    if (stop !== lastStop) { tore(); lastStop = stop; }
    if (phase === 'naming' && !torn) { torn = true; tore(); }
    if (phase === 'ready' && readyStop !== stop) { readyStop = stop; readyAt = Date.now(); }
    const w = where();
    if (w !== here) { here = info.at = w; since = now; }
    active += dt; sections[w] = (sections[w] || 0) + dt;
    if (w === 'The letter') { finished = true; const l = line(); if (l) info.lines[l] = (info.lines[l] || 0) + dt; }
    if (phase === 'done') info.scrolled = Math.max(info.scrolled, Math.min(100, Math.round((scrollY + innerHeight) / document.documentElement.scrollHeight * 100)));
    if (told !== w && now - since > 700) {
      told = w;
      if (!calendarNow().days.includes(w)) log('view', w, seen.has(w) ? `Went back to: ${w}` : `Reached: ${w}`);
      seen.add(w);
    }
  }

  /* ---------- what she does ---------- */
  let pull = null, date = null, how = '';
  const pad = $('pull');
  pad.addEventListener('pointerdown', safe(e => {
    const { phase, stop } = calendarNow();
    if (phase !== 'ready') return log('tap', 'The calendar', 'Tapped the calendar while the pages were still flying');
    pull = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, far: 0, stop };
  }), true);
  pad.addEventListener('pointermove', safe(e => {
    if (!pull) return;
    const dx = e.clientX - pull.x, dy = e.clientY - pull.y, far = Math.hypot(dx, dy);
    if (far > pull.far) Object.assign(pull, { dx, dy, far });
  }), true);
  pad.addEventListener('pointerup', safe(() => {
    const p = pull; if (!p || p.far < 9) return;
    setTimeout(safe(() => {
      const { phase, stop } = calendarNow();
      if (phase === 'ready' && stop === p.stop) { if (pull === p) pull = null; log('try', `${page(stop)} page`, `Pulled ${page(stop)} part of the way, then let go`); }
    }), 400);
  }), true);

  document.addEventListener('click', safe(e => {
    const b = e.target.closest('button,[role=button]');
    if (b) {
      if (b.id === 'pull') return;
      if (b.id === 'leaf-close') { how = 'with “Put it back”'; return; }
      if (b.id === 'lucky') return;
      if (b.closest('#months')) {
        const say = $('leaf-text').textContent; date = { on: `${b.getAttribute('aria-label')} 2027`, t: Date.now() }; how = '';
        return log('date', date.on, `Opened ${date.on}`, { say: clip(say, 160) });
      }
      if (b.id === 'sound') { info.sound = /off/i.test(b.textContent) ? 'Off' : 'On'; return log('sound', 'Sound button', `Turned the sound ${info.sound.toLowerCase()}`); }
      const name = (b.dataset.log || b.textContent).trim();
      log('button', b.dataset.log ? name : `“${name}”`, b.dataset.log ? `Tapped: ${name}` : `Pressed “${name}”`);
      if (b.id === 'again') { tick(); send(); }
      return;
    }
    if (e.target.id === 'words') { if (!wrote) { wrote = true; log('tap', 'The message box', 'Tapped the message box to write'); } return; }
    if (e.target.closest('#papers,#seals,#rub') || (e.target.closest('#everything.shown,#midnight') && !calm)) return;   /* told by play.js */
    if (e.target.id === 'leaf') { how = 'by tapping outside it'; return; }
    const p = e.target.closest('#letter-body p');
    if (p) return log('tap', 'A line of the letter', `Tapped the line “${clip(p.textContent)}”`);
    const bit = e.target.closest('p,h1,h2,h3,#letter header'), text = bit && clip(bit.textContent, 60);
    log('tap', text ? `“${text}”` : 'Empty space', text ? `Tapped “${text}”` : 'Tapped an empty spot');
  }));
  /* what newyear.js and play.js saw her do. What she types is never recorded here. */
  let wrote = false; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('ny:did', safe(e => {
    const { kind, on, what, more } = e.detail;
    if (kind === 'date') { date = { on, t: Date.now() }; how = ''; }
    log(kind, on, what, more && more.say ? { say: clip(more.say, 160) } : undefined);
  }));
  $('leaf').addEventListener('close', safe(() => {
    if (!date) return;
    const ms = Date.now() - date.t; log('close', date.on, `Closed ${date.on} ${how || 'with the back button or Esc'}, after ${secs(ms)}`, { ms }); date = null;
  }));
  document.addEventListener('copy', safe(() => { const s = clip(getSelection().toString(), 120); if (s) log('copy', 'Copied words', `Copied “${s}”`); }));
  document.addEventListener('contextmenu', safe(e => log('hold', 'Press and hold', `Pressed and held on “${clip(e.target.textContent || 'the page', 60)}”`)));
  upright.addEventListener && upright.addEventListener('change', safe(() => { info.held = held(); log('turn', 'The phone', `Turned the screen ${info.held.toLowerCase()}`); }));
  addEventListener('error', safe(e => e.message && log('problem', 'A problem', `Something broke on the page: ${clip(e.message, 120)}`)));

  function gone() { if (leftAt) return; tick(); leftAt = Date.now(); info.away++; log('away', 'Leaving', `Left the page while at: ${here}`); send(); }
  function back() { if (!leftAt) return; const ms = Date.now() - leftAt; leftAt = 0; info.away_ms += ms; was = performance.now(); if (readyAt) readyAt += ms; log('back', 'Coming back', `Came back after ${secs(ms)}`); }
  document.addEventListener('visibilitychange', safe(() => document.hidden ? gone() : back()));
  addEventListener('pagehide', safe(gone));
  addEventListener('pageshow', safe(e => e.persisted && back()));

  /* ---------- saving: always the whole visit so far, so a lost save repairs itself ---------- */
  function send() {
    clearTimeout(soon);
    const whole = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v)]));
    const body = JSON.stringify({ payload: { id, device, mine, seq: ++seq, here: !leftAt, active: Math.round(active), finished, info: { ...info, lines: whole(info.lines) }, sections: whole(sections), events } });
    fetch(VISITS.url.replace(/\/+$/, '') + '/rest/v1/rpc/ny_ingest', { method: 'POST', keepalive: body.length < 55000, headers: { 'Content-Type': 'application/json', apikey: VISITS.key }, body }).catch(() => {});
  }
  safe(tick)();
  log('open', 'The page', `Opened the page (it loaded in ${secs(loaded)})`);
  setInterval(safe(tick), 120);
  setInterval(safe(() => { if (!leftAt) send(); }), 8000);
})();
