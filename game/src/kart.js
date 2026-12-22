// Lantern Slipstream — kart sprite: rear three-quarter view, lantern mast.
const poly = (c, pts, fill) => {
  c.fillStyle = fill; c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
};
const rr = (c, x, y, w, h, r, fill) => {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
};

// One kart, rear three-quarter view. w = full width in px; asymmetric lantern
// mast + scarf keep the silhouette readable even filled black.
export function drawKart(c, x, y, w, racer, opts = {}) {
  const h = w * 0.72, lean = opts.lean || 0, spin = opts.spin || 0;
  c.save(); c.translate(x, y); c.rotate(lean + spin);
  c.fillStyle = 'rgba(0,0,0,.38)';
  c.beginPath(); c.ellipse(0, 0, w * 0.52, h * 0.13, 0, 0, 7); c.fill();
  // boost flames
  if (opts.boost) for (const s of [-1, 1]) {
    const fl = w * (0.34 + 0.1 * Math.sin(opts.t * 40 + s));
    const fg = c.createLinearGradient(s * w * 0.2, -h * 0.18, s * w * 0.2, fl * 0.4);
    fg.addColorStop(0, '#fff3b0'); fg.addColorStop(0.4, '#ff9e2c'); fg.addColorStop(1, 'rgba(255,60,40,0)');
    poly(c, [[s * w * 0.13, -h * 0.2], [s * w * 0.27, -h * 0.2], [s * w * 0.2, fl * 0.42]], fg);
  }
  // wheels with hub caps
  for (const s of [-1, 1]) {
    rr(c, s * w * 0.5 - w * 0.11, -h * 0.42, w * 0.22, h * 0.42, w * 0.07, '#14161c');
    c.fillStyle = racer.trim;
    c.beginPath(); c.arc(s * w * 0.5, -h * 0.21, w * 0.055, 0, 7); c.fill();
    rr(c, s * w * 0.34 - w * 0.07, -h * 0.34, w * 0.14, h * 0.3, w * 0.05, '#1c1f27');
  }
  // body shell + rear wing + number plate
  rr(c, -w * 0.42, -h * 0.62, w * 0.84, h * 0.44, w * 0.13, racer.body);
  rr(c, -w * 0.42, -h * 0.62, w * 0.84, h * 0.15, w * 0.07, racer.trim);
  rr(c, -w * 0.3, -h * 0.98, w * 0.6, h * 0.11, w * 0.04, racer.body);
  c.fillStyle = '#14161c'; c.fillRect(-w * 0.05, -h * 0.9, w * 0.1, h * 0.3);
  rr(c, -w * 0.16, -h * 0.52, w * 0.32, h * 0.26, w * 0.04, '#fff8e7');
  c.fillStyle = '#22242e'; c.font = `900 ${Math.max(7, w * 0.17)}px Georgia,serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(String(opts.num || 1), 0, -h * 0.38);
  // exhausts
  for (const s of [-1, 1]) {
    c.fillStyle = '#3a3f4d'; c.beginPath(); c.arc(s * w * 0.2, -h * 0.2, w * 0.055, 0, 7); c.fill();
    c.fillStyle = '#0c0e13'; c.beginPath(); c.arc(s * w * 0.2, -h * 0.2, w * 0.034, 0, 7); c.fill();
  }
  // driver: suit, helmet with stripe, flying scarf
  rr(c, -w * 0.19, -h * 0.86, w * 0.38, h * 0.34, w * 0.12, racer.trim);
  c.fillStyle = racer.helm; c.beginPath(); c.arc(0, -h * 0.94, w * 0.185, 0, 7); c.fill();
  c.fillStyle = racer.body;
  c.beginPath(); c.arc(0, -h * 0.94, w * 0.185, Math.PI * 1.12, Math.PI * 1.88); c.fill();
  c.fillRect(-w * 0.045, -h * 1.13, w * 0.09, h * 0.2);
  const wav = Math.sin((opts.t || 0) * 9) * w * 0.05;
  poly(c, [[w * 0.1, -h * 0.84], [w * (0.46) + wav, -h * 0.72 + wav * 0.4],
           [w * 0.44 + wav, -h * 0.6], [w * 0.12, -h * 0.7]], racer.body);
  // lantern mast (the signature silhouette) with warm glow
  c.strokeStyle = '#2b2118'; c.lineWidth = Math.max(1.5, w * 0.025);
  c.beginPath(); c.moveTo(-w * 0.34, -h * 0.55);
  c.quadraticCurveTo(-w * 0.52, -h * 1.15, -w * 0.4, -h * 1.42); c.stroke();
  const lx = -w * 0.4, ly = -h * 1.42, lr = w * 0.13;
  const glow = c.createRadialGradient(lx, ly, 2, lx, ly, lr * 3.2);
  glow.addColorStop(0, 'rgba(255,190,90,.75)'); glow.addColorStop(1, 'rgba(255,160,60,0)');
  c.fillStyle = glow; c.fillRect(lx - lr * 3.2, ly - lr * 3.2, lr * 6.4, lr * 6.4);
  c.fillStyle = opts.driftTier >= 2 ? '#ffd166' : opts.driftTier === 1 ? '#7be0ff' : '#ff9e57';
  c.beginPath(); c.ellipse(lx, ly, lr * 0.82, lr, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(90,40,10,.55)'; c.lineWidth = Math.max(1, w * 0.012);
  for (const k of [-0.5, 0, 0.5]) {
    c.beginPath(); c.ellipse(lx, ly, Math.abs(k) * lr + lr * 0.18, lr, 0, 0, 7); c.stroke();
  }
  c.fillStyle = '#5a2d12'; c.fillRect(lx - lr * 0.4, ly - lr * 1.18, lr * 0.8, lr * 0.24);
  if (opts.shield) {
    c.strokeStyle = 'rgba(123,224,211,.85)'; c.lineWidth = Math.max(2, w * 0.03);
    c.beginPath(); c.ellipse(0, -h * 0.62, w * 0.62, h * 0.78, 0, 0, 7); c.stroke();
  }
  c.restore();
}

