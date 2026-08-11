'use strict';
/* ============================================================
   ✦ WRITTEN IN THE STARS — local analytics server
   Node 24+ (uses the built-in node:sqlite). Zero dependencies.

     node server/server.js
     -> site   http://localhost:3000
     -> admin  http://localhost:3000/admin
   ============================================================ */

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'tehniyalove';
const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'analytics.db');

/* ------------------------------------------------------------
   database
   ------------------------------------------------------------ */
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS sessions (
    id            TEXT PRIMARY KEY,
    started_at    INTEGER NOT NULL,
    last_seen_at  INTEGER NOT NULL,
    active_ms     INTEGER NOT NULL DEFAULT 0,
    user_agent    TEXT,
    screen        TEXT,
    is_mobile     INTEGER DEFAULT 0,
    timezone      TEXT,
    referrer      TEXT,
    furthest      TEXT,
    stars_found   INTEGER DEFAULT 0,
    no_dodges     INTEGER DEFAULT 0,
    answered      TEXT,
    hesitation_ms INTEGER,
    chosen_date   TEXT,
    chosen_time   TEXT,
    completed     INTEGER DEFAULT 0,
    replays       INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS events (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    ts         INTEGER NOT NULL,
    t_offset   INTEGER NOT NULL,
    type       TEXT NOT NULL,
    scene      TEXT,
    detail     TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_id, id);

  CREATE TABLE IF NOT EXISTS scene_time (
    session_id TEXT NOT NULL,
    scene      TEXT NOT NULL,
    ms         INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (session_id, scene)
  );
`);

/* additive migrations — safe to run on an existing database */
for (const col of [
  `browser TEXT`, `os TEXT`, `hw_screen TEXT`, `touch INTEGER DEFAULT 0`,
  `lang TEXT`, `host TEXT`, `kind TEXT DEFAULT 'live'`, `pinned INTEGER DEFAULT 0`,
  `suggested_place TEXT`
]) {
  try { db.exec(`ALTER TABLE sessions ADD COLUMN ${col}`); } catch (e) { /* already there */ }
}

const q = {
  getSession:  db.prepare(`SELECT * FROM sessions WHERE id = ?`),
  newSession:  db.prepare(`INSERT INTO sessions
                  (id, started_at, last_seen_at, user_agent, screen, is_mobile, timezone, referrer, furthest,
                   browser, os, hw_screen, touch, lang, host, kind)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`),
  setKind:     db.prepare(`UPDATE sessions SET kind = ? WHERE id = ?`),
  touch:       db.prepare(`UPDATE sessions SET last_seen_at = ?, active_ms = MAX(active_ms, ?) WHERE id = ?`),
  addEvent:    db.prepare(`INSERT INTO events (session_id, ts, t_offset, type, scene, detail)
                           VALUES (?, ?, ?, ?, ?, ?)`),
  bumpScene:   db.prepare(`INSERT INTO scene_time (session_id, scene, ms) VALUES (?, ?, ?)
                           ON CONFLICT(session_id, scene) DO UPDATE SET ms = ms + excluded.ms`),
  setFurthest: db.prepare(`UPDATE sessions SET furthest = ? WHERE id = ?`),
  setStars:    db.prepare(`UPDATE sessions SET stars_found = ? WHERE id = ?`),
  setDodges:   db.prepare(`UPDATE sessions SET no_dodges = ? WHERE id = ?`),
  setAnswer:   db.prepare(`UPDATE sessions SET answered = ?, hesitation_ms = ? WHERE id = ?`),
  setDate:     db.prepare(`UPDATE sessions SET chosen_date = ? WHERE id = ?`),
  setTime:     db.prepare(`UPDATE sessions SET chosen_time = ? WHERE id = ?`),
  setDone:     db.prepare(`UPDATE sessions SET completed = 1 WHERE id = ?`),
  setPlace:    db.prepare(`UPDATE sessions SET suggested_place = ? WHERE id = ?`),
  bumpReplay:  db.prepare(`UPDATE sessions SET replays = replays + 1 WHERE id = ?`),
  allSessions: db.prepare(`SELECT * FROM sessions ORDER BY started_at DESC`),
  eventsFor:   db.prepare(`SELECT ts, t_offset, type, scene, detail FROM events
                           WHERE session_id = ? ORDER BY id ASC`),
  sceneFor:    db.prepare(`SELECT scene, ms FROM scene_time WHERE session_id = ?`)
};

/* the order scenes are meant to be reached in */
const SCENE_ORDER = [
  'scene-arrival', 'scene-letter', 'scene-stars',
  'scene-question', 'scene-party', 'scene-plan', 'scene-ticket'
];

/* ------------------------------------------------------------
   ingest
   ------------------------------------------------------------ */
function ingest(payload) {
  const { sid, startedAt, meta = {}, activeMs = 0, events = [] } = payload;
  if (!sid || !startedAt) return;

  if (!q.getSession.get(sid)) {
    q.newSession.run(
      sid, startedAt, Date.now(),
      String(meta.ua || '').slice(0, 400),
      String(meta.screen || ''),
      meta.mobile ? 1 : 0,
      String(meta.tz || ''),
      String(meta.ref || '').slice(0, 300),
      'scene-arrival',
      String(meta.browser || ''),
      String(meta.os || ''),
      String(meta.hw || ''),
      Number(meta.touch) || 0,
      String(meta.lang || ''),
      String(meta.host || ''),
      meta.test ? 'test' : 'live'
    );
  }
  q.touch.run(Date.now(), Math.round(activeMs), sid);

  for (const e of events) {
    const type = String(e.type || '').slice(0, 40);
    if (!type) continue;
    const detail = e.detail ? JSON.stringify(e.detail) : null;
    q.addEvent.run(sid, e.ts || Date.now(), Math.round(e.t || 0), type, e.scene || null, detail);

    const d = e.detail || {};
    switch (type) {
      case 'scene_enter': {
        const row = q.getSession.get(sid);
        const seen = SCENE_ORDER.indexOf(e.scene);
        const have = SCENE_ORDER.indexOf(row?.furthest);
        if (seen > have) q.setFurthest.run(e.scene, sid);
        break;
      }
      case 'scene_exit':
        if (e.scene && d.ms > 0) q.bumpScene.run(sid, e.scene, Math.round(d.ms));
        break;
      case 'star_found':  q.setStars.run(Number(d.total) || 0, sid); break;
      case 'no_dodge':    q.setDodges.run(Number(d.n) || 0, sid); break;
      case 'yes':         q.setAnswer.run('yes', Math.round(Number(d.hesitationMs) || 0), sid); break;
      case 'real_no':     q.setAnswer.run('no', null, sid); break;
      case 'date_pick':   q.setDate.run(String(d.date || ''), sid); break;
      case 'time_pick':   q.setTime.run(String(d.slot || ''), sid); break;
      case 'booked':      q.setDone.run(sid); break;
      case 'place_suggest':
        q.setPlace.run(String(d.place || '').slice(0, 120) || null, sid); break;
      case 'replay':      q.bumpReplay.run(sid); break;
    }
  }
}

/* ------------------------------------------------------------
   analysis
   ------------------------------------------------------------ */
const SCENE_LABEL = {
  'scene-arrival':  'The envelope',
  'scene-letter':   'The letter',
  'scene-stars':    'The constellation',
  'scene-question': 'The question',
  'scene-party':    'The celebration',
  'scene-plan':     'Picking the day',
  'scene-ticket':   'The ticket'
};

function buildReport() {
  const sessions = q.allSessions.all().map(s => {
    const events = q.eventsFor.get ? q.eventsFor.all(s.id) : [];
    const scenes = q.sceneFor.all(s.id);

    const parsed = events.map(e => ({
      ts: e.ts,
      t: e.t_offset,
      type: e.type,
      scene: e.scene,
      detail: e.detail ? JSON.parse(e.detail) : null
    }));

    /* the order she found the stars in — tells you which reason caught her eye first */
    const starOrder = parsed
      .filter(e => e.type === 'star_found')
      .map(e => e.detail?.index)
      .filter(i => i !== undefined && i !== null);

    const rereads = parsed.filter(e => e.type === 'star_reread').length;
    const skippedLetter = parsed.some(e => e.type === 'letter_skip');

    /* Scene timing is measured with performance.now() and is reliable even
       when the tab reports itself hidden, so it is the better floor for
       "time spent" than the visibility-based counter. */
    const sceneTotal = scenes.reduce((a, r) => a + r.ms, 0);

    return {
      id: s.id,
      startedAt: s.started_at,
      lastSeenAt: s.last_seen_at,
      activeMs: Math.max(s.active_ms, sceneTotal),
      kind: s.kind || 'live',
      device: s.is_mobile ? 'phone' : 'computer',
      browser: s.browser || '',
      os: s.os || '',
      screen: s.screen,
      hwScreen: s.hw_screen || '',
      touch: s.touch || 0,
      lang: s.lang || '',
      host: s.host || '',
      timezone: s.timezone,
      userAgent: s.user_agent,
      referrer: s.referrer,
      furthest: s.furthest,
      furthestLabel: SCENE_LABEL[s.furthest] || s.furthest,
      reachedEnd: !!s.completed,
      starsFound: s.stars_found,
      starOrder,
      rereads,
      skippedLetter,
      noDodges: s.no_dodges,
      answered: s.answered,
      hesitationMs: s.hesitation_ms,
      chosenDate: s.chosen_date,
      chosenTime: s.chosen_time,
      suggestedPlace: s.suggested_place,
      replays: s.replays,
      sceneTime: scenes
        .map(r => ({ scene: r.scene, label: SCENE_LABEL[r.scene] || r.scene, ms: r.ms }))
        .sort((a, b) => SCENE_ORDER.indexOf(a.scene) - SCENE_ORDER.indexOf(b.scene)),
      timeline: parsed
    };
  });

  /* Your own testing must never pollute the real numbers, so the
     headline is computed from live visits only. */
  const live = sessions.filter(s => s.kind !== 'test');
  const tests = sessions.filter(s => s.kind === 'test');

  const answered = live.find(s => s.answered === 'yes');
  const booked = live.find(s => s.reachedEnd);

  return {
    generatedAt: Date.now(),
    summary: {
      opened: live.length > 0,
      visits: live.length,
      testCount: tests.length,
      firstOpenedAt: live.length ? live[live.length - 1].startedAt : null,
      lastSeenAt: live.length ? Math.max(...live.map(s => s.lastSeenAt)) : null,
      totalActiveMs: live.reduce((a, s) => a + s.activeMs, 0),
      longestVisitMs: live.length ? Math.max(...live.map(s => s.activeMs)) : 0,
      saidYes: !!answered,
      hesitationMs: answered?.hesitationMs ?? null,
      noDodges: live.length ? Math.max(...live.map(s => s.noDodges)) : 0,
      starsFound: live.length ? Math.max(...live.map(s => s.starsFound)) : 0,
      reachedEnd: !!booked,
      chosenDate: booked?.chosenDate || answered?.chosenDate || null,
      chosenTime: booked?.chosenTime || answered?.chosenTime || null,
      furthest: live.length
        ? live.map(s => s.furthest).sort((a, b) => SCENE_ORDER.indexOf(b) - SCENE_ORDER.indexOf(a))[0]
        : null
    },
    sceneLabels: SCENE_LABEL,
    sceneOrder: SCENE_ORDER,
    live,
    tests: tests.slice(0, 3),        /* your three most recent test runs */
    testsTotal: tests.length,
    sessions
  };
}

/* ------------------------------------------------------------
   http
   ------------------------------------------------------------ */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.md': 'text/plain; charset=utf-8'
};

function readBody(req, limit = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > limit) { reject(new Error('payload too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const json = (res, code, obj) => {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
};

function serveStatic(req, res, urlPath) {
  const rel = decodeURIComponent(urlPath.split('?')[0]);
  let file = path.join(ROOT, rel === '/' ? 'index.html' : rel);

  /* never serve outside the project, never serve the server dir or the db */
  const resolved = path.resolve(file);
  if (!resolved.startsWith(ROOT) ||
      resolved.startsWith(path.resolve(__dirname)) ||
      resolved.includes('.git')) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.stat(resolved, (err, stat) => {
    if (err || !stat.isFile()) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(resolved).toLowerCase()] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-cache'
    });
    fs.createReadStream(resolved).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = req.url || '/';

  /* --- collect events ------------------------------------- */
  if (req.method === 'POST' && url.startsWith('/api/track')) {
    try {
      const body = await readBody(req);
      ingest(JSON.parse(body));
      json(res, 200, { ok: true });
    } catch (e) {
      json(res, 400, { ok: false, error: String(e.message || e) });
    }
    return;
  }

  /* --- admin data ----------------------------------------- */
  if (req.method === 'POST' && url.startsWith('/api/report')) {
    try {
      const { password } = JSON.parse(await readBody(req) || '{}');
      if (password !== ADMIN_PASSWORD) { json(res, 401, { ok: false }); return; }
      json(res, 200, { ok: true, report: buildReport() });
    } catch (e) {
      json(res, 400, { ok: false, error: String(e.message || e) });
    }
    return;
  }

  /* --- reclassify a visit as yours or hers ---------------- */
  if (req.method === 'POST' && url.startsWith('/api/kind')) {
    try {
      const { password, id, kind } = JSON.parse(await readBody(req) || '{}');
      if (password !== ADMIN_PASSWORD) { json(res, 401, { ok: false }); return; }
      if (!['test', 'live'].includes(kind)) { json(res, 400, { ok: false }); return; }
      q.setKind.run(kind, id);
      json(res, 200, { ok: true });
    } catch (e) {
      json(res, 400, { ok: false, error: String(e.message || e) });
    }
    return;
  }

  /* --- wipe (all, or just your test runs) ------------------ */
  if (req.method === 'POST' && url.startsWith('/api/reset')) {
    try {
      const { password, scope } = JSON.parse(await readBody(req) || '{}');
      if (password !== ADMIN_PASSWORD) { json(res, 401, { ok: false }); return; }
      if (scope === 'tests') {
        db.exec(`
          DELETE FROM events     WHERE session_id IN (SELECT id FROM sessions WHERE kind = 'test');
          DELETE FROM scene_time WHERE session_id IN (SELECT id FROM sessions WHERE kind = 'test');
          DELETE FROM sessions   WHERE kind = 'test';`);
      } else {
        db.exec(`DELETE FROM events; DELETE FROM scene_time; DELETE FROM sessions;`);
      }
      json(res, 200, { ok: true });
    } catch (e) {
      json(res, 400, { ok: false, error: String(e.message || e) });
    }
    return;
  }

  /* --- admin page (the same file Vercel serves at /admin) --- */
  if (req.method === 'GET' && (url === '/admin' || url === '/admin/' || url.startsWith('/admin?'))) {
    fs.readFile(path.join(ROOT, 'admin', 'index.html'), (err, buf) => {
      if (err) { res.writeHead(500).end('admin/index.html missing'); return; }
      res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-store' });
      res.end(buf);
    });
    return;
  }

  if (req.method === 'GET') { serveStatic(req, res, url); return; }
  res.writeHead(405).end('Method not allowed');
});

server.listen(PORT, () => {
  console.log(`\n  ✦ Written in the Stars — analytics server\n`);
  console.log(`    site   http://localhost:${PORT}`);
  console.log(`    admin  http://localhost:${PORT}/admin`);
  console.log(`    db     ${DB_PATH}`);
  console.log(`    pass   ${ADMIN_PASSWORD}\n`);
});
