'use strict';
/* Small gold line drawings for the calendar pages. Each is drawn in a box from -1 to 1
   with whatever stroke colour is already set, and moves gently with t (seconds). */
const Icons = (() => {
  const TAU = Math.PI * 2;
  const line = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  function bubble(g, x, y, w, h, left) {
    const r = h * .42; g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    if (!left) { g.lineTo(x + w - r * .5, y + h); g.lineTo(x + w - r * .2, y + h * 1.32); g.lineTo(x + w - r * 1.5, y + h); }
    else { g.lineTo(x + r * 1.5, y + h); g.lineTo(x + r * .2, y + h * 1.32); g.lineTo(x + r * .5, y + h); }
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.stroke();
  }
  const heartAt = a => [16 * Math.sin(a) ** 3 / 17, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 17];
  function flame(g, x, y, h, t) {
    const s = Math.sin(t * 7 + x * 9) * h * .13, k = 1 + Math.sin(t * 11 + x * 5) * .1;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - h * .42, y - h * .35, x + s, y - h * k); g.quadraticCurveTo(x + h * .42, y - h * .35, x, y); g.fill();
  }
  return {
    /* two lines that set off apart and meet */
    heart(g, t) {
      const k = Math.min(1, (t % 5) / 2.2);
      for (const dir of [1, -1]) { g.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = heartAt(Math.PI + dir * Math.PI * k * i / 40); g.lineTo(x, y); } g.stroke(); const [x, y] = heartAt(Math.PI + dir * Math.PI * k); dot(g, x, y, .1); }
    },
    text(g, t) { bubble(g, -1, -.62, 2, 1.05); for (let i = 0; i < 3; i++) dot(g, -.42 + i * .42, -.1 - Math.max(0, Math.sin(t * 4 - i * .8)) * .17, .1); },
    reply(g, t) {
      g.save(); g.globalAlpha *= .6; bubble(g, -.35, -.98, 1.45, .68); line(g, -.02, -.64, .76, -.64); g.restore();
      const k = 1 + Math.max(0, Math.sin(t * 2.4)) * .06; g.save(); g.translate(-.35, .42); g.scale(k, k); bubble(g, -.75, -.36, 1.5, .72, true);
      g.scale(.24, .24); g.beginPath(); for (let i = 0; i <= 30; i++) g.lineTo(...heartAt(i / 30 * TAU)); g.fill(); g.restore();
    },
    voice(g, t) { for (let i = -6; i <= 6; i++) { const h = (.18 + .72 * Math.abs(Math.sin(t * 2.6 + i * 1.3) * Math.cos(i * .7 + t))) * (1 - Math.abs(i) * .075); line(g, i * .165, -h, i * .165, h); } },
    /* a pencil and the line it is drawing */
    sketch(g, t) {
      const k = Math.min(1, (t % 6) / 4), at = u => [-1.05 + u * 1.7 + Math.sin(u * 15) * .3, .42 - Math.cos(u * 15) * .3 - u * .12];
      g.beginPath(); for (let i = 0; i <= 70 * k; i++) g.lineTo(...at(i / 70)); g.stroke();
      const [x, y] = at(k); g.save(); g.translate(x, y); g.rotate(-.75 + Math.sin(t * 9) * .04 * (k < 1));
      line(g, 0, 0, .28, -.13, 1.2, -.13, 1.2, .13, .28, .13, 0, 0); line(g, .28, -.13, .28, .13); line(g, 1.03, -.13, 1.03, .13); g.restore();
    },
    /* the lid lifts and light gets out */
    gift(g, t) {
      const k = Math.max(0, Math.sin(t * 1.6)) * .2;
      g.strokeRect(-.72, -.02, 1.44, .92); line(g, 0, -.02, 0, .9);
      g.save(); g.translate(0, -k); g.rotate(-k * .35); g.strokeRect(-.86, -.36, 1.72, .32);
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -.38); g.bezierCurveTo(d * .2, -1.05, d * .8, -.95, d * .62, -.6); g.quadraticCurveTo(d * .5, -.4, 0, -.38); g.stroke(); }
      g.restore();
    },
    cake(g, t) {
      g.strokeRect(-.85, .3, 1.7, .6); g.strokeRect(-.58, -.18, 1.16, .48);
      g.beginPath(); g.moveTo(-.85, .52); for (let i = 0; i < 5; i++) g.quadraticCurveTo(-.68 + i * .34, .76, -.51 + i * .34, .52); g.stroke();
      for (const x of [-.32, 0, .32]) { line(g, x, -.18, x, -.52); flame(g, x, -.58, .36, t); }
    },
    grill(g, t) {
      g.beginPath(); g.arc(0, .06, .82, 0, Math.PI); g.closePath(); g.stroke();
      line(g, -.4, .78, -.62, 1.12); line(g, .4, .78, .62, 1.12);
      for (const [x, h] of [[-.5, .5], [-.2, .82], [.13, 1], [.46, .62]]) flame(g, x, -.03, h, t);
    },
    clock(g, t) {
      g.beginPath(); g.arc(0, 0, .95, 0, TAU); g.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? .82 : .72; line(g, Math.sin(a) * r, -Math.cos(a) * r, Math.sin(a) * .88, -Math.cos(a) * .88); }
      line(g, 0, 0, -.03, -.46); const s = Math.floor(t) + Math.min(1, (t % 1) * 7), a = -TAU / 60 * 2; line(g, 0, 0, Math.sin(a) * .68, -Math.cos(a) * .68);
      g.save(); g.lineWidth *= .5; line(g, 0, 0, Math.sin(s / 60 * TAU) * .74, -Math.cos(s / 60 * TAU) * .74); g.restore(); dot(g, 0, 0, .07);
    }
  };
})();
