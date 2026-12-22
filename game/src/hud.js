// Lantern Slipstream — HUD: every system leaves a readable trace on screen.
import { ITEMS, LAPS, fmtTime, ordinal } from './track.js';

export const panel = (c, x, y, w, h, title) => {
  c.fillStyle = 'rgba(8,18,28,.78)';
  c.beginPath(); c.roundRect(x, y, w, h, 12); c.fill();
  c.strokeStyle = 'rgba(255,190,110,.55)'; c.lineWidth = 1.5; c.stroke();
  if (title) {
    c.fillStyle = '#ffcf87'; c.font = '700 11px ui-monospace,Menlo,monospace';
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillText(title, x + 12, y + 19);
  }
};
const text = (c, s, x, y, font, col, align = 'left') => {
  c.fillStyle = col; c.font = font; c.textAlign = align; c.fillText(s, x, y);
};
const meter = (c, x, y, w, frac, col, label, value) => {
  text(c, label, x, y - 4, '700 11px ui-monospace,monospace', '#cfe3ee');
  text(c, value, x + w, y - 4, '700 11px ui-monospace,monospace', col, 'right');
  c.fillStyle = 'rgba(255,255,255,.14)';
  c.beginPath(); c.roundRect(x, y, w, 10, 5); c.fill();
  c.fillStyle = col;
  c.beginPath(); c.roundRect(x, y, Math.max(6, w * Math.min(1, frac)), 10, 5); c.fill();
  for (let i = 1; i < 4; i++) { c.fillStyle = 'rgba(8,18,28,.8)'; c.fillRect(x + w * i / 4, y, 2, 10); }
};

export function drawHud(c, W, H, st) {
  const p = st.player;
  // top-left: race identity, lap, clocks, split
  panel(c, 16, 14, 372, 104);
  text(c, 'LANTERN SLIPSTREAM', 30, 42, '900 25px Georgia,serif', '#ffe9bd');
  text(c, 'MIDNIGHT TEA-HARBOR GRAND PRIX', 30, 60, '700 11px ui-monospace,monospace', '#9fd8d2');
  text(c, `LAP ${Math.min(LAPS, p.lap)}/${LAPS}`, 30, 92, '900 26px Georgia,serif', '#ffffff');
  text(c, fmtTime(st.raceTime), 132, 92, '700 20px ui-monospace,monospace', '#ffe9bd');
  text(c, `BEST ${fmtTime(st.bestLap)}`, 238, 80, '700 12px ui-monospace,monospace', '#cfe3ee');
  text(c, st.splitText, 238, 98, '700 12px ui-monospace,monospace',
    st.splitGood ? '#8dff9a' : '#ff9d8a');
  if (st.finalLap) text(c, 'FINAL LAP!', 374, 60, '900 15px Georgia,serif', '#ffd166', 'right');

  // top-right: live tower of all 12 racers with gaps
  panel(c, W - 252, 14, 236, 292, 'LIVE TOWER · 12 RACERS');
  st.standings.forEach((r, i) => {
    const y = 58 + i * 20.5;
    if (r.isPlayer) { c.fillStyle = 'rgba(230,59,46,.4)'; c.beginPath(); c.roundRect(W - 244, y - 14, 220, 19, 5); c.fill(); }
    c.fillStyle = r.racer.body; c.beginPath(); c.roundRect(W - 240, y - 11, 14, 12, 3); c.fill();
    text(c, `${i + 1}`, W - 252 + 34, y, '700 12px ui-monospace,monospace', '#ffcf87', 'right');
    text(c, r.racer.name, W - 252 + 44, y, `${r.isPlayer ? '900' : '600'} 12px ui-monospace,monospace`,
      r.isPlayer ? '#ffffff' : '#d7e6ef');
    text(c, r.gapText, W - 30, y, '600 11px ui-monospace,monospace', '#9fb6c6', 'right');
  });

  // left: the three interlocking meters + coin economy
  panel(c, 16, 132, 262, 168, 'DRIVE SYSTEMS');
  meter(c, 30, 178, 234, p.driftCharge, p.driftTier >= 2 ? '#ffd166' : p.driftTier === 1 ? '#7be0ff' : '#ff9e57',
    'DRIFT CHARGE (SHIFT+STEER)', p.driftTier >= 2 ? 'GOLD!' : p.driftTier === 1 ? 'BLUE' : `${Math.round(p.driftCharge * 100)}%`);
  meter(c, 30, 222, 234, p.slip, '#7be0d3', 'SLIPSTREAM (TAIL A RIVAL)',
    p.slipActive ? 'BURST!' : `${Math.round(p.slip * 100)}%`);
  meter(c, 30, 266, 234, Math.min(1, p.boostT / 2.4), '#ff5a3c', 'BOOST', p.boostT > 0 ? `${p.boostT.toFixed(1)}s` : '—');
  text(c, `灯 COINS ${p.coins}   TOP-SPEED TIER +${Math.floor(p.coins / 5)}   ${p.shieldT > 0 ? 'KITE SHIELD UP' : ''}`,
    30, 292, '700 12px ui-monospace,monospace', '#ffd166');

  // right: item slot / roulette + speed
  panel(c, W - 252, 318, 236, 118, 'ITEM SLOT · SPACE / CLICK');
  const item = st.roulette ? ITEMS[Math.floor(st.t * 14) % ITEMS.length] : p.item;
  if (item) {
    c.fillStyle = item.color; c.beginPath(); c.roundRect(W - 238, 348, 62, 62, 12); c.fill();
    text(c, item.glyph, W - 207, 394, '900 36px Georgia,serif', '#1d2430', 'center');
    text(c, st.roulette ? 'ROLLING…' : item.label, W - 164, 372, '900 16px Georgia,serif', '#ffffff');
    text(c, item.blurb, W - 164, 392, '600 11px ui-monospace,monospace', '#cfe3ee');
  } else {
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.setLineDash([6, 6]);
    c.beginPath(); c.roundRect(W - 238, 348, 62, 62, 12); c.stroke(); c.setLineDash([]);
    text(c, '?', W - 207, 394, '900 34px Georgia,serif', '#8fa8ba', 'center');
    text(c, 'EMPTY — FIND ? CRATE', W - 164, 380, '700 12px ui-monospace,monospace', '#cfe3ee');
  }
  text(c, `${Math.round(p.speedKmh)} km/h`, W - 34, 420, '900 30px Georgia,serif', '#ffffff', 'right');

  // position medallion, bottom-left above minimap
  c.fillStyle = 'rgba(230,59,46,.92)';
  c.beginPath(); c.arc(72, H - 168, 46, 0, 7); c.fill();
  c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.stroke();
  text(c, ordinal(p.position), 72, H - 160, '900 34px Georgia,serif', '#ffffff', 'center');
  text(c, 'of 12', 72, H - 138, '700 12px ui-monospace,monospace', '#ffe9bd', 'center');
  drawMinimap(c, 140, H - 218, st);

  // commentary ticker + controls + content footer
  panel(c, 300, H - 96, W - 600, 40);
  text(c, st.commentary, W / 2, H - 70, '600 14px Georgia,serif', '#ffe9bd', 'center');
  c.fillStyle = 'rgba(6,14,22,.86)'; c.fillRect(0, H - 46, W, 46);
  text(c, 'W/↑ accelerate · S/↓ brake · A D / ← → steer · SHIFT drift · SPACE item · Q Tea Alley shortcut · P pause · R restart · mouse: click item / buttons',
    W / 2, H - 27, '600 12.5px ui-monospace,monospace', '#d7e6ef', 'center');
  text(c, '12 racers · 3 laps · 8 items · 5 drive systems (drift / slipstream / coins / items / shortcut) · 268-segment tea-harbour circuit · seeded AI lines',
    W / 2, H - 10, '600 11px ui-monospace,monospace', '#8fa8ba', 'center');

  // clickable buttons (mouse play + dead-UI test targets)
  st.buttons = [
    { id: 'item', x: W - 252, y: 318, w: 236, h: 118, label: '' },
    { id: 'pause', x: 16, y: 312, w: 78, h: 34, label: st.paused ? '▶ RESUME' : '❚❚ PAUSE' },
    { id: 'restart', x: 102, y: 312, w: 86, h: 34, label: '↻ RESTART' },
    { id: 'shortcut', x: 196, y: 312, w: 96, h: 34, label: 'Q SHORTCUT' },
  ];
  for (const b of st.buttons.slice(1)) {
    c.fillStyle = 'rgba(8,18,28,.78)';
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, 9); c.fill();
    c.strokeStyle = 'rgba(255,190,110,.55)'; c.stroke();
    text(c, b.label, b.x + b.w / 2, b.y + 22, '700 12px ui-monospace,monospace', '#ffe9bd', 'center');
  }
  if (st.decision) drawDecision(c, W, st);
  if (st.countdown > 0) {
    text(c, String(Math.ceil(st.countdown)), W / 2, H * 0.42, '900 120px Georgia,serif', '#ffd166', 'center');
    text(c, 'ON THE GRID — 12 KARTS, LANTERNS LIT', W / 2, H * 0.42 + 44,
      '700 16px ui-monospace,monospace', '#ffffff', 'center');
  }
  if (st.banner) {
    panel(c, W / 2 - 300, 128, 600, 62);
    text(c, st.banner, W / 2, 168, '900 30px Georgia,serif', '#ffd166', 'center');
  }
}

function drawDecision(c, W, st) {
  panel(c, W / 2 - 268, 202, 536, 86, '⚠ DECISION — TEA ALLEY SHORTCUT');
  text(c, st.decision, W / 2, 252, '600 15px Georgia,serif', '#ffffff', 'center');
  text(c, 'Q: cut 14 segments, risk ink  ·  stay: safe line + slipstream',
    W / 2, 274, '600 11.5px ui-monospace,monospace', '#9fd8d2', 'center');
}

function drawMinimap(c, x, y, st) {
  panel(c, x, y, 150, 104, 'CIRCUIT');
  // Stylised harbour loop; dots are live racer progress around the lap.
  const cx = x + 75, cy = y + 62, rx = 56, ry = 30;
  c.strokeStyle = 'rgba(255,233,189,.75)'; c.lineWidth = 5;
  c.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const px = cx + Math.cos(a) * rx * (1 + 0.16 * Math.sin(a * 3));
    const py = cy + Math.sin(a) * ry * (1 + 0.2 * Math.cos(a * 2));
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.stroke();
  for (const r of st.standings) {
    const a = r.lapFrac * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * rx * (1 + 0.16 * Math.sin(a * 3));
    const py = cy + Math.sin(a) * ry * (1 + 0.2 * Math.cos(a * 2));
    c.fillStyle = r.racer.body;
    c.beginPath(); c.arc(px, py, r.isPlayer ? 6 : 4, 0, 7); c.fill();
    if (r.isPlayer) { c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
  }
  text(c, 'TEA ALLEY →', x + 138, y + 96, '700 9px ui-monospace,monospace', '#ffcf87', 'right');
}

export function drawItemTable(c, W, H) {
  panel(c, W / 2 - 330, 150, 660, 300, 'THE 8 PICKUPS — EVERY CRATE ROLLS ONE, POSITION-WEIGHTED');
  ITEMS.forEach((it, i) => {
    const x = W / 2 - 306 + (i % 4) * 162, y = 196 + Math.floor(i / 4) * 118;
    c.fillStyle = it.color; c.beginPath(); c.roundRect(x, y, 52, 52, 10); c.fill();
    text(c, it.glyph, x + 26, y + 38, '900 30px Georgia,serif', '#1d2430', 'center');
    text(c, it.label, x, y + 76, '900 13px Georgia,serif', '#ffffff');
    text(c, it.blurb, x, y + 94, '600 10.5px ui-monospace,monospace', '#b9cfdd');
  });
}

export function drawResults(c, W, H, st) {
  panel(c, W / 2 - 360, 84, 720, 500, '🏮 TEA-HARBOR GP — OFFICIAL RESULT · RACE COMPLETE 100%');
  text(c, st.player.position === 1 ? 'YOU WIN THE LANTERN CUP!' : `YOU FINISH ${ordinal(st.player.position).toUpperCase()}`,
    W / 2, 146, '900 40px Georgia,serif', '#ffd166', 'center');
  // podium
  const order = [st.standings[1], st.standings[0], st.standings[2]];
  const heights = [64, 92, 48];
  order.forEach((r, i) => {
    if (!r) return;
    const x = W / 2 - 210 + i * 150;
    c.fillStyle = ['#c0c8d4', '#ffd166', '#d08a4e'][i === 1 ? 1 : i === 0 ? 0 : 2];
    c.beginPath(); c.roundRect(x, 300 - heights[i], 130, heights[i], 8); c.fill();
    text(c, r.racer.name, x + 65, 292 - heights[i], '900 15px Georgia,serif', '#ffffff', 'center');
    text(c, ordinal(st.standings.indexOf(r) + 1), x + 65, 310 - heights[i] / 2,
      '900 30px Georgia,serif', '#1d2430', 'center');
  });
  st.standings.forEach((r, i) => {
    const x = W / 2 - 330 + (i % 2) * 345, y = 352 + Math.floor(i / 2) * 30;
    if (r.isPlayer) { c.fillStyle = 'rgba(230,59,46,.4)'; c.beginPath(); c.roundRect(x - 8, y - 17, 330, 24, 6); c.fill(); }
    c.fillStyle = r.racer.body; c.beginPath(); c.roundRect(x, y - 13, 16, 14, 3); c.fill();
    text(c, `${i + 1}. ${r.racer.name}`, x + 24, y, '700 14px ui-monospace,monospace',
      r.isPlayer ? '#ffffff' : '#d7e6ef');
    text(c, r.finishText, x + 318, y, '600 13px ui-monospace,monospace', '#9fb6c6', 'right');
  });
  const p = st.player;
  text(c, `YOUR RACE ${fmtTime(st.raceTime)} · best ${fmtTime(st.bestLap)} · 灯 ${p.coins} · drifts ${p.drifts} (gold ${p.goldDrifts}) · items ${p.itemsUsed} · bursts ${p.bursts} · shortcuts ${p.shortcuts}`,
    W / 2, 556, '700 12.5px ui-monospace,monospace', '#ffe9bd', 'center');
  text(c, 'Press R to race again — same seeded harbour, new lines to find.',
    W / 2, 578, '600 12px ui-monospace,monospace', '#9fd8d2', 'center');
}
