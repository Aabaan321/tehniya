/* ============================================================
   ✦ WRITTEN IN THE STARS — journey analytics (client)

   Records milestones of the experience: which scenes were reached,
   how long each one held attention, which stars were found and in
   what order, how many times the No button escaped, the answer, and
   the day/time chosen.

   It does NOT record mouse movement, keystrokes, scroll paths, or
   anything after the tab is closed.

   If no server is listening, every call fails silently and the site
   behaves exactly as if this file were not here.
   ============================================================ */
'use strict';

const Track = (() => {
  const FLUSH_MS = 4000;

  /* Two backends. On your PC the local Node server is there, so use
     it. Anywhere else — the real Vercel link — talk straight to
     Supabase, which is what makes the dashboard work on the live site. */
  const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const SB_URL = (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE_URL) || '';
  const SB_KEY = (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE_KEY) || '';
  const USE_SB = !LOCAL && SB_URL && SB_KEY;

  const ENDPOINT = USE_SB ? `${SB_URL}/rest/v1/rpc/wits_ingest` : '/api/track';
  const HEADERS = USE_SB
    ? { 'Content-Type': 'application/json', apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` }
    : { 'Content-Type': 'application/json' };

  const startedAt = Date.now();
  const t0 = performance.now();

  /* one id per tab-visit; survives reloads within the tab */
  let sid;
  try {
    sid = sessionStorage.getItem('wits_sid');
    if (!sid) {
      sid = 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      sessionStorage.setItem('wits_sid', sid);
    }
  } catch (e) {
    sid = 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  /* Is this you testing, or is this her?
       · ?test=1  in the URL          -> always a test
       · ?real=1  in the URL          -> always counted as real
       · opened on localhost          -> a test
     Otherwise it is treated as a real visit. */
  function isTest() {
    const p = new URLSearchParams(location.search);
    if (p.has('real')) return false;
    if (p.has('test')) return true;
    return /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  }

  /* enough detail to tell two devices apart at a glance */
  function describe() {
    const ua = navigator.userAgent;
    const browser =
      /Edg\//.test(ua) ? 'Edge' :
      /OPR\/|Opera/.test(ua) ? 'Opera' :
      /SamsungBrowser/.test(ua) ? 'Samsung Internet' :
      /Firefox\//.test(ua) ? 'Firefox' :
      /Chrome\//.test(ua) ? 'Chrome' :
      /Safari\//.test(ua) ? 'Safari' : 'Unknown browser';
    const os =
      /Windows NT 10|Windows NT 11/.test(ua) ? 'Windows' :
      /Windows/.test(ua) ? 'Windows (older)' :
      /Android/.test(ua) ? 'Android' :
      /iPhone/.test(ua) ? 'iPhone' :
      /iPad/.test(ua) ? 'iPad' :
      /Mac OS X/.test(ua) ? 'Mac' :
      /Linux/.test(ua) ? 'Linux' : 'Unknown OS';
    return { browser, os };
  }

  /* read fresh each flush — a tab that starts hidden reports 0x0 */
  function meta() {
    const w = innerWidth || screen.width || 0;
    const h = innerHeight || screen.height || 0;
    const d = describe();
    return {
      ua: navigator.userAgent,
      browser: d.browser,
      os: d.os,
      screen: w && h ? `${w}x${h}` : 'unknown',
      hw: (screen.width && screen.height) ? `${screen.width}x${screen.height}` : '',
      mobile: matchMedia('(pointer:coarse)').matches || (w > 0 && w < 768),
      touch: navigator.maxTouchPoints || 0,
      lang: navigator.language || '',
      tz: (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } })(),
      ref: document.referrer || '',
      host: location.hostname,
      test: isTest()
    };
  }

  let queue = [];
  let dead = false;              /* no server -> stop trying */
  let activeMs = 0;              /* time the tab was actually visible */
  let lastTick = performance.now();
  let currentScene = null;
  let sceneEnteredAt = 0;

  function accrue() {
    const now = performance.now();
    if (!document.hidden) activeMs += now - lastTick;
    lastTick = now;
  }

  function push(type, detail, scene) {
    if (dead) return;
    queue.push({
      type,
      ts: Date.now(),
      t: Math.round(performance.now() - t0),
      scene: scene || currentScene,
      detail: detail || null
    });
    if (queue.length >= 25) flush();
  }

  function payload() {
    accrue();
    const data = {
      sid, startedAt, meta: meta(),
      activeMs: Math.round(activeMs),
      events: queue
    };
    /* the Supabase function takes its argument wrapped */
    return JSON.stringify(USE_SB ? { payload: data } : data);
  }

  function flush(useBeacon) {
    if (dead || !queue.length) return;
    const body = payload();
    queue = [];

    /* sendBeacon can't set an apikey header, so on the Supabase path
       we always use fetch with keepalive instead */
    if (useBeacon && !USE_SB && navigator.sendBeacon) {
      try { navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' })); } catch (e) {}
      return;
    }
    fetch(ENDPOINT, { method: 'POST', headers: HEADERS, body, keepalive: true })
      .catch(() => { dead = true; });
  }

  setInterval(() => { accrue(); flush(); }, FLUSH_MS);

  document.addEventListener('visibilitychange', () => {
    accrue();
    if (document.hidden) { push('blur'); flush(true); }
    else push('focus');
  });
  /* close out the scene she was on so its time is not lost */
  function closeOut() {
    if (currentScene) {
      push('scene_exit', { ms: Math.round(performance.now() - sceneEnteredAt) }, currentScene);
      currentScene = null;
    }
  }
  addEventListener('pagehide', () => {
    closeOut();
    push('end', { activeMs: Math.round(activeMs) });
    flush(true);
  });

  return {
    event: push,

    /* called by the scene manager on every transition */
    scene(id) {
      const now = performance.now();
      if (currentScene) {
        push('scene_exit', { ms: Math.round(now - sceneEnteredAt) }, currentScene);
      }
      currentScene = id;
      sceneEnteredAt = now;
      push('scene_enter', null, id);
    },

    /* ms spent on the current scene so far */
    sceneMs() { return Math.round(performance.now() - sceneEnteredAt); },

    start() { push('open', { calm: document.documentElement.classList.contains('reduced') }); }
  };
})();
