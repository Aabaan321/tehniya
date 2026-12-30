'use strict';
/* Records a visit: time per section, buttons used, device type and country.
   It does nothing until visits-config.js is filled in, and it can never stop the page from working.
   Open the page once with ?me to mark that browser as yours; ?me=0 undoes it. */
(() => {
  if (typeof VISITS === 'undefined' || !VISITS.url || !VISITS.key) return;
  const uuid = () => crypto.randomUUID ? crypto.randomUUID()
    : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  let device = uuid(), mine = location.hostname !== 'tehniya.vercel.app';
  try {
    device = localStorage.getItem('ny_device') || device; localStorage.setItem('ny_device', device);
    const me = new URLSearchParams(location.search).get('me');
    if (me === '0') localStorage.removeItem('ny_me'); else if (me !== null) localStorage.setItem('ny_me', '1');
    mine = mine || localStorage.getItem('ny_me') === '1';
  } catch (e) { /* private browsing: the visit still counts, only rewatches cannot be linked */ }

  const ua = navigator.userAgent, pick = list => (list.find(([re]) => re.test(ua)) || [0, 'Unknown'])[1];
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const info = {
    type: ipad || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'Tablet' : /iPhone|Android|Mobile/.test(ua) ? 'Phone' : 'Computer',
    os: ipad ? 'iPad' : pick([[/iPhone/, 'iPhone'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X/, 'Mac'], [/CrOS/, 'Chromebook'], [/Linux/, 'Linux']]),
    browser: pick([[/Instagram/, 'Instagram'], [/WhatsApp/, 'WhatsApp'], [/Snapchat/, 'Snapchat'], [/FBAN|FBAV/, 'Facebook'], [/Edg/, 'Edge'], [/OPR\//, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']]),
    model: '', screen: `${screen.width} × ${screen.height}`, language: navigator.language || '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '', from: ''
  };
  try { info.from = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  if (navigator.userAgentData && navigator.userAgentData.getHighEntropyValues)
    navigator.userAgentData.getHighEntropyValues(['model']).then(v => { info.model = v.model || ''; }).catch(() => {});

  const id = uuid(), opened = performance.now(), sections = {}, events = [];
  let active = 0, seq = 0, finished = false, was = performance.now(), here = '', since = 0, told = '', lastStop = 0;
  const log = what => { if (events.length < 250) events.push({ t: Math.round((performance.now() - opened) / 1000), what: String(what).slice(0, 200) }); };
  const dayName = k => calendarNow().days[k];

  function where() {
    const { phase, stop } = calendarNow();
    if (phase === 'ready' || phase === 'flurry') return dayName(stop);
    if (phase === 'naming' || phase === 'named') return 'Her name in pages';
    if (phase === 'hold') return 'Countdown';
    if (phase === 'midnight') return 'Fireworks';
    const mid = innerHeight / 2;
    for (const [q, name] of [['#letter', 'The letter'], ['#since', 'Seconds counter'], ['#everything', 'More than everything'], ['#year', '2027 calendar'], ['footer', 'The ending']])
      if (document.querySelector(q).getBoundingClientRect().bottom > mid) return name;
    return 'The ending';
  }
  function tick() {
    const now = performance.now(), dt = Math.min(1500, now - was); was = now;
    if (document.hidden) return;
    const { stop } = calendarNow();
    if (stop !== lastStop) { log(`Tore off ${dayName(lastStop)}`); lastStop = stop; }
    const w = where();
    if (w !== here) { here = w; since = now; if (w === 'Her name in pages' && lastStop >= 0) { log(`Tore off ${dayName(lastStop)}`); lastStop = stop; } }
    active += dt; sections[w] = (sections[w] || 0) + dt;
    if (w === 'The letter') finished = true;
    if (told !== w && now - since > 1200) { told = w; log(`Now at: ${w}`); }
  }
  function send() {
    const round = {}; for (const k in sections) round[k] = Math.round(sections[k]);
    fetch(VISITS.url.replace(/\/+$/, '') + '/rest/v1/rpc/ny_ingest', {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: VISITS.key },
      body: JSON.stringify({ payload: { id, device, mine, seq: ++seq, here: !document.hidden, active: Math.round(active), finished, info, sections: round, events } })
    }).catch(() => {});
  }
  const safe = f => (...a) => { try { f(...a); } catch (e) {} };

  document.addEventListener('click', safe(e => {
    const b = e.target.closest('button'); if (!b || b.id === 'pull') return;
    if (b.closest('#months')) return log(`Opened ${b.getAttribute('aria-label')} 2027: “${document.getElementById('leaf-text').textContent}”`);
    log(`Tapped “${b.textContent.trim()}”`);
    if (b.id === 'again') { tick(); send(); }
  }));
  document.addEventListener('visibilitychange', safe(() => { log(document.hidden ? 'Left the page' : 'Came back'); was = performance.now(); send(); }));
  addEventListener('pagehide', safe(send));
  log('Opened the page');
  setInterval(safe(tick), 250);
  setInterval(safe(() => { if (!document.hidden) send(); }), 8000);
  setTimeout(safe(send), 1200);
})();
