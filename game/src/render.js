// Lantern Slipstream — pseudo-3D renderer: dusk tea-harbour, cobbled circuit,
// paper-lantern karts. Three value layers: muted harbour / mid road / hot karts+HUD.
import { SEG_LEN, ROAD_W } from './track.js';
import { drawKart } from './kart.js';
export { drawKart };

const CAM_H = 1120, CAM_D = 0.84, DRAW = 92;
export const playerZ = CAM_H * CAM_D;

const poly = (c, pts, fill) => {
  c.fillStyle = fill; c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
};
const rr = (c, x, y, w, h, r, fill) => {
  c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
};

function project(p, camX, camY, camZ, W, H) {
  p.scale = CAM_D / Math.max(1, p.z - camZ);
  p.sx = W / 2 + (p.scale * (p.x - camX) * W) / 2;
  p.sy = H / 2 - (p.scale * (p.y - camY) * H) / 2;
  p.sw = (p.scale * ROAD_W * W) / 2;
}

export function drawSky(c, W, H, skyOff, t) {
  const g = c.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, '#10243e'); g.addColorStop(0.45, '#1d4a5e');
  g.addColorStop(0.78, '#c96f4a'); g.addColorStop(1, '#f2b879');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // stars + moon
  c.fillStyle = 'rgba(255,244,214,.8)';
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173.3 - skyOff * 40) % W + W) % W, y = (i * 47.7) % (H * 0.34);
    c.globalAlpha = 0.25 + ((i * 7) % 10) / 14; c.fillRect(x, y, 2, 2);
  }
  c.globalAlpha = 1;
  const mx = W * 0.79 - skyOff * 60, my = H * 0.13;
  const halo = c.createRadialGradient(mx, my, 8, mx, my, 130);
  halo.addColorStop(0, 'rgba(255,230,170,.85)'); halo.addColorStop(1, 'rgba(255,230,170,0)');
  c.fillStyle = halo; c.fillRect(mx - 140, my - 140, 280, 280);
  c.fillStyle = '#ffe9bd'; c.beginPath(); c.arc(mx, my, 34, 0, 7); c.fill();
  c.fillStyle = 'rgba(214,178,120,.5)';
  c.beginPath(); c.arc(mx - 11, my - 6, 7, 0, 7); c.arc(mx + 13, my + 12, 5, 0, 7); c.fill();
  // drifting sky lanterns
  for (let i = 0; i < 26; i++) {
    const x = ((i * 211.7 - skyOff * 120 + Math.sin(t * 0.4 + i) * 9) % W + W) % W;
    const y = H * 0.06 + ((i * 61.3) % (H * 0.3)) + Math.sin(t * 0.7 + i * 2) * 4;
    const s = 3 + (i % 4);
    c.fillStyle = i % 3 ? 'rgba(255,170,80,.9)' : 'rgba(255,110,90,.9)';
    c.beginPath(); c.ellipse(x, y, s, s * 1.25, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,220,150,.35)';
    c.beginPath(); c.ellipse(x, y, s * 2.4, s * 2.8, 0, 0, 7); c.fill();
  }
  // mountain + rooftop silhouettes (low-contrast background layer)
  const ridge = (base, amp, col, off, seed) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, base);
    for (let x = 0; x <= W; x += 32) {
      const k = Math.sin((x + off) * 0.004 + seed) + Math.sin((x + off) * 0.011 + seed * 2) * 0.5;
      c.lineTo(x, base - amp * (0.55 + k * 0.32));
    }
    c.lineTo(W, base); c.closePath(); c.fill();
  };
  ridge(H * 0.52, 120, '#1a3550', skyOff * 300, 1.7);
  ridge(H * 0.56, 74, '#142a3d', skyOff * 620, 4.2);
  c.fillStyle = '#0f2233';
  for (let i = 0; i < 22; i++) {
    const bw = 46 + (i % 5) * 14;
    const x = ((i * 97 - skyOff * 900) % (W + 120) + W + 120) % (W + 120) - 60;
    const bh = 26 + ((i * 37) % 44);
    c.fillRect(x, H * 0.565 - bh, bw, bh);
    poly(c, [[x - 5, H * 0.565 - bh], [x + bw / 2, H * 0.565 - bh - 15], [x + bw + 5, H * 0.565 - bh]], '#0a1a29');
    c.fillStyle = 'rgba(255,190,90,.85)';
    for (let wnd = 0; wnd < 3; wnd++) if ((i + wnd) % 2) c.fillRect(x + 7 + wnd * 14, H * 0.565 - bh + 9, 5, 7);
    c.fillStyle = '#0f2233';
  }
  // harbour water sheen at the horizon
  c.fillStyle = '#17394c'; c.fillRect(0, H * 0.565, W, H * 0.435);
  c.fillStyle = 'rgba(255,180,100,.16)';
  for (let i = 0; i < 40; i++) c.fillRect((i * 149.3 - skyOff * 500) % W, H * 0.575 + (i % 7) * 9, 26 + (i % 4) * 12, 2);
}

function drawSprite(c, type, x, y, scale, W, seed, t) {
  const u = scale * W * 0.5; // px per world unit-ish
  if (u < 0.004) return;
  if (type === 'lantern') {
    const hgt = 1350 * u;
    c.strokeStyle = '#241a12'; c.lineWidth = Math.max(1, 90 * u);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - hgt); c.stroke();
    const cols = ['#ff9e57', '#ffd166', '#ff6b6b', '#7be0d3'];
    for (let i = 0; i < 3; i++) {
      const ly = y - hgt + i * 330 * u, r = 165 * u;
      const gl = c.createRadialGradient(x, ly, 2, x, ly, r * 3);
      gl.addColorStop(0, 'rgba(255,180,90,.55)'); gl.addColorStop(1, 'rgba(255,160,60,0)');
      c.fillStyle = gl; c.fillRect(x - r * 3, ly - r * 3, r * 6, r * 6);
      c.fillStyle = cols[(Math.floor(seed * 9) + i) % 4];
      c.beginPath(); c.ellipse(x, ly, r * 0.8, r, 0, 0, 7); c.fill();
      c.fillStyle = '#5a2d12'; c.fillRect(x - r * 0.35, ly - r * 1.15, r * 0.7, r * 0.22);
    }
  } else if (type === 'stall') {
    const w = 1850 * u, h = 1150 * u;
    rr(c, x - w / 2, y - h * 0.72, w, h * 0.72, 8 * u * 100, '#4a3220');
    poly(c, [[x - w * 0.62, y - h * 0.72], [x, y - h * 1.12], [x + w * 0.62, y - h * 0.72]],
      seed < 0.5 ? '#b23a2e' : '#0f766e');
    for (let i = 0; i < 5; i++) {
      c.fillStyle = ['#ffd166', '#ff8fa3', '#7be0d3', '#f4f1de', '#ffb703'][i];
      c.fillRect(x - w * 0.42 + i * w * 0.18, y - h * 0.6, w * 0.13, h * 0.2);
    }
    c.fillStyle = 'rgba(255,200,110,.9)';
    c.beginPath(); c.ellipse(x, y - h * 0.86, 130 * u, 165 * u, 0, 0, 7); c.fill();
  } else if (type === 'pine') {
    const h = 2350 * u;
    c.fillStyle = '#2c2016'; c.fillRect(x - 90 * u, y - h * 0.4, 180 * u, h * 0.4);
    for (let i = 0; i < 4; i++) {
      const w = (1350 - i * 260) * u, yy = y - h * (0.32 + i * 0.19);
      poly(c, [[x - w / 2, yy], [x + (seed - 0.5) * 300 * u, yy - h * 0.3], [x + w / 2, yy]],
        ['#173d2c', '#1d4d36', '#256142', '#2e7550'][i]);
    }
  } else if (type === 'mast') {
    const h = 3000 * u;
    c.strokeStyle = '#201812'; c.lineWidth = Math.max(1, 70 * u);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
    poly(c, [[x, y - h], [x, y - h * 0.35], [x + 850 * u, y - h * 0.32]], 'rgba(244,232,205,.88)');
    poly(c, [[x - 750 * u, y], [x + 850 * u, y], [x + 580 * u, y + 240 * u], [x - 460 * u, y + 240 * u]], '#33241a');
    c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(x + 120 * u, y - h * 0.55, 115 * u, 150 * u, 0, 0, 7); c.fill();
  } else if (type === 'stone') {
    const w = 520 * u, h = 980 * u;
    rr(c, x - w * 0.16, y - h * 0.55, w * 0.32, h * 0.55, 6, '#5c6670');
    rr(c, x - w * 0.42, y - h * 0.82, w * 0.84, h * 0.3, 6, '#6e7984');
    c.fillStyle = '#ffd98a'; c.fillRect(x - w * 0.2, y - h * 0.74, w * 0.4, h * 0.15);
    poly(c, [[x - w * 0.55, y - h * 0.82], [x, y - h * 1.08], [x + w * 0.55, y - h * 0.82]], '#49525c');
  } else if (type === 'banner' || type === 'arch') {
    const w = (type === 'arch' ? 5400 : 4700) * u, h = (type === 'arch' ? 2150 : 1850) * u;
    c.fillStyle = type === 'arch' ? '#8c2f22' : '#274156';
    c.fillRect(x - w / 2, y - h, 170 * u, h); c.fillRect(x + w / 2 - 170 * u, y - h, 170 * u, h);
    c.fillRect(x - w / 2 - 140 * u, y - h, w + 280 * u, 230 * u);
    for (let i = 0; i < 7; i++) {
      const lx = x - w / 2 + (i + 0.5) * (w / 7);
      c.fillStyle = ['#ffd166', '#ff8fa3', '#7be0d3'][i % 3];
      c.beginPath(); c.ellipse(lx, y - h + 430 * u, 92 * u, 122 * u, 0, 0, 7); c.fill();
    }
    if (type === 'arch' && w > 120) {
      c.fillStyle = '#ffe9bd'; c.font = `900 ${Math.min(44, w * 0.09)}px Georgia,serif`;
      c.textAlign = 'center'; c.fillText('TEA-HARBOR GP', x, y - h + 165 * u);
    }
  }
}

export function drawWorld(c, W, H, st) {
  const { track, pos, playerX, skyOff, t } = st;
  drawSky(c, W, H, skyOff, t);
  const baseIdx = Math.floor(pos / SEG_LEN) % track.count;
  const basePct = (pos % SEG_LEN) / SEG_LEN;
  const playerSeg = track.segs[(baseIdx + Math.floor(playerZ / SEG_LEN)) % track.count];
  const playerPct = ((pos + playerZ) % SEG_LEN) / SEG_LEN;
  const playerY = playerSeg.y1 + (playerSeg.y2 - playerSeg.y1) * playerPct;
  let x = 0, dx = -(playerSeg.curve * basePct);
  let maxY = H;
  const drawn = [];
  for (let n = 0; n < DRAW; n++) {
    const seg = track.segs[(baseIdx + n) % track.count];
    const looped = baseIdx + n >= track.count;
    const camZ = pos - (looped ? track.length : 0);
    seg.p1 = { x: x, y: seg.y1, z: (baseIdx + n) * SEG_LEN };
    seg.p2 = { x: x + dx, y: seg.y2, z: (baseIdx + n + 1) * SEG_LEN };
    x += dx; dx += seg.curve;
    project(seg.p1, playerX * ROAD_W, playerY + CAM_H, camZ, W, H);
    project(seg.p2, playerX * ROAD_W, playerY + CAM_H, camZ, W, H);
    seg.clip = maxY;
    if (seg.p1.z <= camZ || seg.p2.sy >= seg.p1.sy || seg.p2.sy >= maxY) { seg.hidden = true; continue; }
    seg.hidden = false;
    drawn.push(seg);
    const alt = Math.floor((baseIdx + n) / 3) % 2 === 0;
    const r1 = seg.p1.sw * 0.16, r2 = seg.p2.sw * 0.16;
    const l1 = seg.p1.sw * 0.035, l2 = seg.p2.sw * 0.035;
    // quay / grass shoulder, rumble kerbs, cobbled road, lane paint
    c.fillStyle = alt ? '#1d3a34' : '#1a332e';
    c.fillRect(0, seg.p2.sy, W, seg.p1.sy - seg.p2.sy);
    poly(c, [[seg.p1.sx - seg.p1.sw - r1, seg.p1.sy], [seg.p1.sx - seg.p1.sw, seg.p1.sy],
             [seg.p2.sx - seg.p2.sw, seg.p2.sy], [seg.p2.sx - seg.p2.sw - r2, seg.p2.sy]], alt ? '#c93b2e' : '#f4ead2');
    poly(c, [[seg.p1.sx + seg.p1.sw + r1, seg.p1.sy], [seg.p1.sx + seg.p1.sw, seg.p1.sy],
             [seg.p2.sx + seg.p2.sw, seg.p2.sy], [seg.p2.sx + seg.p2.sw + r2, seg.p2.sy]], alt ? '#f4ead2' : '#c93b2e');
    poly(c, [[seg.p1.sx - seg.p1.sw, seg.p1.sy], [seg.p1.sx + seg.p1.sw, seg.p1.sy],
             [seg.p2.sx + seg.p2.sw, seg.p2.sy], [seg.p2.sx - seg.p2.sw, seg.p2.sy]],
      alt ? '#3d4453' : '#454e5e');
    if (alt) for (const lane of [-0.34, 0.34])
      poly(c, [[seg.p1.sx + seg.p1.sw * lane - l1, seg.p1.sy], [seg.p1.sx + seg.p1.sw * lane + l1, seg.p1.sy],
               [seg.p2.sx + seg.p2.sw * lane + l2, seg.p2.sy], [seg.p2.sx + seg.p2.sw * lane - l2, seg.p2.sy]],
        'rgba(255,226,160,.75)');
    // start/finish chequers on segment 0
    if (seg.index === 0) for (let i = 0; i < 8; i++) {
      const a = -1 + i * 0.25;
      poly(c, [[seg.p1.sx + seg.p1.sw * a, seg.p1.sy], [seg.p1.sx + seg.p1.sw * (a + 0.25), seg.p1.sy],
               [seg.p2.sx + seg.p2.sw * (a + 0.25), seg.p2.sy], [seg.p2.sx + seg.p2.sw * a, seg.p2.sy]],
        i % 2 ? '#14161c' : '#f8f4e8');
    }
    if (seg.slick > 0) {
      c.fillStyle = 'rgba(40,30,90,.75)';
      c.beginPath();
      c.ellipse(seg.p1.sx, seg.p1.sy, seg.p1.sw * 0.34, Math.max(2, (seg.p1.sy - seg.p2.sy) * 0.8), 0, 0, 7);
      c.fill();
    }
    maxY = seg.p2.sy;
  }
  // far-to-near: scenery, pickups, rival karts
  for (let n = drawn.length - 1; n >= 0; n--) {
    const seg = drawn[n];
    const scale = seg.p1.scale;
    c.save(); c.beginPath(); c.rect(0, 0, W, seg.clip); c.clip();
    for (const sp of seg.sprites)
      drawSprite(c, sp.type, seg.p1.sx + scale * sp.offset * ROAD_W * W / 2, seg.p1.sy, scale, W, sp.seed, t);
    if (seg.coinLane !== null && !st.takenCoins.has(seg.index)) {
      const cx = seg.p1.sx + scale * seg.coinLane * ROAD_W * W / 2;
      const r = Math.max(2, scale * W * 58);
      const bob = Math.sin(t * 5 + seg.index) * r * 0.25;
      c.fillStyle = 'rgba(255,190,80,.35)';
      c.beginPath(); c.arc(cx, seg.p1.sy - r * 1.6 + bob, r * 1.9, 0, 7); c.fill();
      c.fillStyle = '#ffd166';
      c.beginPath(); c.ellipse(cx, seg.p1.sy - r * 1.6 + bob, r * 0.72, r, 0, 0, 7); c.fill();
      c.fillStyle = '#b97a12'; c.font = `900 ${r * 1.1}px Georgia,serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('灯', cx, seg.p1.sy - r * 1.55 + bob);
    }
    if (seg.boxLane !== null && !st.takenBoxes.has(seg.index)) {
      const bx = seg.p1.sx + scale * seg.boxLane * ROAD_W * W / 2;
      const s = Math.max(3, scale * W * 118);
      const bob = Math.sin(t * 4 + seg.index * 2) * s * 0.12;
      c.save(); c.translate(bx, seg.p1.sy - s * 0.85 + bob); c.rotate(Math.sin(t * 2.4 + seg.index) * 0.16);
      const bg = c.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
      bg.addColorStop(0, '#ffe66d'); bg.addColorStop(0.5, '#ff8fa3'); bg.addColorStop(1, '#7be0d3');
      rr(c, -s / 2, -s / 2, s, s, s * 0.18, bg);
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = Math.max(1, s * 0.05);
      c.strokeRect(-s / 2, -s / 2, s, s);
      c.fillStyle = '#22242e'; c.font = `900 ${s * 0.72}px Georgia,serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, s * 0.03);
      c.restore();
    }
    for (const ai of st.ais) {
      const rel = ai.dist - st.player.dist;
      if (ai.segIndex !== seg.index || rel < -SEG_LEN * 4 || rel > SEG_LEN * DRAW) continue;
      const kx = seg.p1.sx + scale * ai.offset * ROAD_W * W / 2;
      const kw = Math.max(6, scale * W * 235);
      if (kw > 8) drawKart(c, kx, seg.p1.sy, kw, ai.racer,
        { num: ai.num, t: t + ai.num, lean: ai.lean, spin: ai.spinAngle || 0, boost: ai.boostT > 0 });
    }
    c.restore();
  }
  return { playerSeg };
}
