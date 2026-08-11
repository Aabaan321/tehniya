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
  const ENDPOINT = '/api/track';
  const FLUSH_MS = 4000;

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

  /* read fresh each flush — a tab that starts hidden reports 0x0 */
  function meta() {
    const w = innerWidth || screen.width || 0;
    const h = innerHeight || screen.height || 0;
    return {
      ua: navigator.userAgent,
      screen: w && h ? `${w}x${h}` : 'unknown',
      mobile: matchMedia('(pointer:coarse)').matches || (w > 0 && w < 768),
      tz: (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } })(),
      ref: document.referrer || ''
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
    return JSON.stringify({
      sid, startedAt, meta: meta(),
      activeMs: Math.round(activeMs),
      events: queue
    });
  }

  function flush(useBeacon) {
    if (dead || !queue.length) return;
    const body = payload();
    queue = [];
    if (useBeacon && navigator.sendBeacon) {
      try { navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' })); } catch (e) {}
      return;
    }
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true
    }).catch(() => { dead = true; });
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
