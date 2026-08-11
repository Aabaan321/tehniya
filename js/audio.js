/* ============================================================
   ✦ WRITTEN IN THE STARS — sound design

   Palette: struck glass, tiny sparkles, soft paper, low warm air.
   Everything is synthesised at runtime — no audio files.

   Rules this file follows:
     · silent until she touches the screen
     · nothing is ever loud; the visuals stay the main event
     · no melody loop, no "romantic song", no game sounds
     · every voice goes through a generated reverb, which is what
       makes a sine wave read as struck glass instead of a beep
   ============================================================ */
'use strict';

const Sound = (() => {

  let ctx = null, master = null, wet = null, dry = null, conv = null;
  let ambient = null, ambientGain = null, duckLevel = 1;
  let ready = false;

  /* Deliberately quiet — the visuals are the point, the sound is
     just atmosphere underneath them. */
  const MASTER = 0.26;

  /* ---------- setup ---------- */
  function build() {
    if (ctx) return ctx;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { return null; }

    master = ctx.createGain();
    master.gain.value = MASTER;

    /* a gentle ceiling so nothing can ever spike */
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 12;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.18;

    /* reverb — noise burst with an exponential tail, i.e. a small
       glass room. This is doing most of the work in this file. */
    conv = ctx.createConvolver();
    conv.buffer = impulse(2.6, 2.4);

    wet = ctx.createGain(); wet.gain.value = 0.34;
    dry = ctx.createGain(); dry.gain.value = 0.85;

    wet.connect(conv).connect(master);
    dry.connect(master);
    master.connect(limiter).connect(ctx.destination);

    ready = true;
    return ctx;
  }

  function impulse(seconds, decay) {
    const rate = ctx.sampleRate;
    const len = Math.floor(rate * seconds);
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        /* slight stereo decorrelation so it feels wide, not centred */
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay) * (ch ? 0.94 : 1);
      }
    }
    return buf;
  }

  function send(node, wetAmount = 0.5) {
    const w = ctx.createGain(); w.gain.value = wetAmount;
    const dg = ctx.createGain(); dg.gain.value = 1 - wetAmount * 0.5;
    node.connect(w).connect(wet);
    node.connect(dg).connect(dry);
  }

  const now = (t = 0) => ctx.currentTime + t;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ============================================================
     voices
     ============================================================ */

  /* struck glass — inharmonic partials, each decaying at its own
     rate, which is what separates a bell from a sine tone */
  function glass(freq, { t = 0, dur = 1.6, vol = 0.09, wetAmt = 0.6 } = {}) {
    if (!ready || muted) return;
    const partials = [
      { r: 1,    g: 1,    d: 1    },
      { r: 2.02, g: 0.42, d: 0.72 },
      { r: 2.76, g: 0.28, d: 0.55 },
      { r: 5.40, g: 0.12, d: 0.34 },
      { r: 8.93, g: 0.05, d: 0.22 }
    ];
    const bus = ctx.createGain();
    bus.gain.value = vol;
    send(bus, wetAmt);

    const start = now(t);
    for (const p of partials) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * p.r;
      /* a touch of detune keeps repeated notes from sounding cloned */
      o.detune.value = rand(-4, 4);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(p.g, start + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur * p.d);
      o.connect(g).connect(bus);
      o.start(start);
      o.stop(start + dur * p.d + 0.1);
    }
  }

  /* a tiny high sparkle — very short, very quiet, drenched in reverb */
  function sparkle({ t = 0, vol = 0.035 } = {}) {
    if (!ready || muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = rand(2400, 5200);
    const start = now(t);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, start + rand(0.10, 0.22));
    o.connect(g);
    send(g, 0.8);
    o.start(start);
    o.stop(start + 0.35);
  }

  /* filtered noise — paper, fabric, card */
  function noise({ t = 0, dur = 0.18, vol = 0.05, freq = 1800, q = 0.7,
                   type = 'bandpass', sweepTo = 0, wetAmt = 0.3 } = {}) {
    if (!ready || muted) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = 1 - i / len;
      d[i] = (Math.random() * 2 - 1) * env * env;
    }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = vol;

    const start = now(t);
    if (sweepTo) {
      f.frequency.setValueAtTime(freq, start);
      f.frequency.exponentialRampToValueAtTime(sweepTo, start + dur);
    }
    src.connect(f).connect(g);
    send(g, wetAmt);
    src.start(start);
  }

  /* low warm thump — used once or twice, never as a loop */
  function lowPulse({ t = 0, vol = 0.07 } = {}) {
    if (!ready || muted) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    const start = now(t);
    o.frequency.setValueAtTime(64, start);
    o.frequency.exponentialRampToValueAtTime(38, start + 0.28);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
    o.connect(g);
    send(g, 0.25);
    o.start(start);
    o.stop(start + 0.6);
  }

  /* ============================================================
     ambient — texture, not music. No notes, no loop you can hum.
     ============================================================ */
  function startAmbient() {
    if (!ready || ambient || muted) return;
    ambient = [];
    ambientGain = ctx.createGain();
    ambientGain.gain.value = 0;
    ambientGain.connect(wet);
    ambientGain.connect(dry);

    /* two very low tones a fifth apart, slightly detuned so they
       drift against each other instead of sitting still */
    [55, 82.5].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      o.detune.value = i ? 6 : -5;
      g.gain.value = i ? 0.5 : 0.7;
      o.connect(g).connect(ambientGain);
      o.start();
      ambient.push(o);
    });

    /* a whisper of filtered air, slowly opening and closing */
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.6;
    const ag = ctx.createGain(); ag.gain.value = 0.16;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.05;
    lfoGain.gain.value = 350;
    lfo.connect(lfoGain).connect(bp.frequency);
    lfo.start();

    src.connect(bp).connect(ag).connect(ambientGain);
    src.start();
    ambient.push(src, lfo);

    /* fade in over 4s so it never announces itself */
    ambientGain.gain.setValueAtTime(0.0001, now());
    ambientGain.gain.linearRampToValueAtTime(0.016, now(4));
  }

  function duck(level, seconds = 1.2) {
    duckLevel = level;
    if (!ambientGain) return;
    ambientGain.gain.cancelScheduledValues(now());
    ambientGain.gain.linearRampToValueAtTime(0.016 * level, now(seconds));
  }

  function stopAmbient(seconds = 1.5) {
    if (!ambientGain) return;
    ambientGain.gain.cancelScheduledValues(now());
    ambientGain.gain.linearRampToValueAtTime(0.0001, now(seconds));
  }

  /* ============================================================
     mute
     ============================================================ */
  let muted = false;
  try { muted = localStorage.getItem('wits_muted') === '1'; } catch (e) {}

  /* ============================================================
     scene cues
     ============================================================ */

  /* C major pentatonic — any subset of these sounds consonant, so
     she can find the stars in any order and it still resolves */
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];

  const api = {
    get muted() { return muted; },

    setMuted(v) {
      muted = v;
      try { localStorage.setItem('wits_muted', v ? '1' : '0'); } catch (e) {}
      if (muted) stopAmbient(0.4);
      else if (ready) { ambient = null; startAmbient(); duck(duckLevel, 0.6); }
    },

    /* must be called from inside a real user gesture */
    unlock() {
      build();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },

    /* --- 01 envelope --- */
    envelopeAppear() {
      sparkle({ vol: 0.02 });
      sparkle({ t: 0.18, vol: 0.015 });
    },
    envelopeOpen() {
      noise({ dur: 0.26, vol: 0.055, freq: 2200, q: 0.5 });              /* paper */
      noise({ t: 0.10, dur: 0.5, vol: 0.045, freq: 900, sweepTo: 3200,
              q: 0.9, wetAmt: 0.45 });                                    /* whoosh */
      glass(1046.5, { t: 0.30, dur: 1.9, vol: 0.055, wetAmt: 0.75 });     /* seal */
      for (let i = 0; i < 5; i++) sparkle({ t: 0.34 + i * 0.07, vol: 0.022 });
    },

    /* --- 02 letter --- */
    type() {
      /* deliberately almost inaudible; main.js only calls this on
         some characters, never all of them */
      noise({ dur: 0.03, vol: 0.014, freq: rand(2600, 4200), q: 1.6, wetAmt: 0.12 });
    },
    skip() {
      noise({ dur: 0.34, vol: 0.04, freq: 2600, sweepTo: 700, q: 0.8, wetAmt: 0.4 });
    },
    sceneRise() {
      [0, 0.07, 0.14].forEach((t, i) =>
        glass(SCALE[i + 2], { t, dur: 1.3, vol: 0.032, wetAmt: 0.7 }));
    },

    /* --- 03 stars --- */
    starFound(n) {
      const note = SCALE[Math.min(n, SCALE.length) - 1];
      sparkle({ vol: 0.028 });
      glass(note, { t: 0.03, dur: 1.7, vol: 0.062, wetAmt: 0.66 });
      if (n === 6) {
        for (let i = 0; i < 6; i++) sparkle({ t: 0.05 + i * 0.05, vol: 0.026 });
      }
    },
    constellationMove() {
      SCALE.forEach((f, i) =>
        glass(f, { t: i * 0.13, dur: 1.5, vol: 0.036, wetAmt: 0.75 }));
    },
    constellationComplete() {
      /* one sustained chord, left to ring out */
      glass(523.25, { dur: 4.2, vol: 0.055, wetAmt: 0.85 });
      glass(783.99, { t: 0.05, dur: 4.0, vol: 0.038, wetAmt: 0.85 });
      glass(1046.50, { t: 0.10, dur: 3.6, vol: 0.026, wetAmt: 0.9 });
      for (let i = 0; i < 4; i++) sparkle({ t: 0.2 + i * 0.14, vol: 0.02 });
    },

    /* --- 04 question --- */
    questionAppear() {
      duck(0.35, 1.4);
      lowPulse({ t: 0.6, vol: 0.055 });
      lowPulse({ t: 1.25, vol: 0.04 });
    },
    /* she tried to press No — a soft click, nothing more.
       No mockery, no sad trombone. */
    noTap() {
      noise({ dur: 0.045, vol: 0.03, freq: 1500, q: 2.2, wetAmt: 0.2 });
    },
    yes() {
      duck(1, 0.8);
      sparkle({ vol: 0.03 });
      glass(1046.50, { dur: 2.2, vol: 0.06, wetAmt: 0.7 });
    },

    /* --- 05 celebration --- */
    celebrate() {
      /* a short bright rise, then out of the way */
      [523.25, 659.25, 783.99, 1046.50, 1318.51].forEach((f, i) =>
        glass(f, { t: i * 0.075, dur: 2.0, vol: 0.05 - i * 0.004, wetAmt: 0.7 }));
      for (let i = 0; i < 10; i++) sparkle({ t: rand(0.1, 1.1), vol: rand(0.012, 0.026) });
    },
    confettiSparkle() {
      for (let i = 0; i < 5; i++) sparkle({ t: rand(0, 0.6), vol: rand(0.008, 0.018) });
    },

    /* --- 06 picking the day --- */
    dayPick()  { glass(659.25, { dur: 0.8, vol: 0.04, wetAmt: 0.5 }); },
    timePick() { glass(880.00, { dur: 0.8, vol: 0.038, wetAmt: 0.5 }); },
    bothPicked() {
      glass(783.99, { dur: 1.4, vol: 0.042, wetAmt: 0.65 });
      glass(1174.66, { t: 0.09, dur: 1.2, vol: 0.03, wetAmt: 0.7 });
      sparkle({ t: 0.12, vol: 0.02 });
    },

    /* --- 07 ticket --- */
    ticketSlide() {
      noise({ dur: 0.42, vol: 0.05, freq: 1400, sweepTo: 480, q: 0.6, wetAmt: 0.35 });
    },
    stamp() {
      noise({ dur: 0.1, vol: 0.075, freq: 420, q: 0.5, wetAmt: 0.25 });
      lowPulse({ vol: 0.06 });
    },
    finalChime() {
      glass(523.25, { dur: 5.0, vol: 0.05, wetAmt: 0.9 });
      glass(783.99, { t: 0.12, dur: 4.6, vol: 0.032, wetAmt: 0.9 });
      for (let i = 0; i < 3; i++) sparkle({ t: 0.3 + i * 0.2, vol: 0.016 });
      /* let the night go quiet again */
      setTimeout(() => stopAmbient(4), 1200);
    },

    startAmbient() { startAmbient(); },
    duck
  };

  return api;
})();
