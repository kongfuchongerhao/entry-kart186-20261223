// Lantern Slipstream — track, roster and item definitions (pure data, no DOM).
export const SEG_LEN = 200;            // world units per road segment
export const ROAD_W = 2050;            // half-width of the cobbled circuit
export const LAPS = 3;
export const TITLE = 'LANTERN SLIPSTREAM — drift-charged lanterns light the racing line, slipstream duels and Tea Alley shortcuts · 12 racers · 3 laps · 8 items · 1 midnight tea-harbor circuit';

export const RACERS = [
  { name: 'MOMO · YOU', body: '#e63b2e', trim: '#ffd166', helm: '#fff3d6', skill: 1.00 },
  { name: 'SABLE', body: '#2e2a4f', trim: '#c9b8ff', helm: '#e8e2ff', skill: 1.015 },
  { name: 'JUNO', body: '#0f8b8d', trim: '#ffe66d', helm: '#d9fbff', skill: 1.008 },
  { name: 'PIP', body: '#f2a007', trim: '#7a2e0e', helm: '#fff0c9', skill: 0.998 },
  { name: 'REN', body: '#3a86ff', trim: '#ffffff', helm: '#dceeff', skill: 1.004 },
  { name: 'ALBA', body: '#ef6f9c', trim: '#5b2144', helm: '#ffe3ef', skill: 0.994 },
  { name: 'KITE', body: '#43aa5b', trim: '#f4f1de', helm: '#e6ffd9', skill: 1.001 },
  { name: 'NOX', body: '#171717', trim: '#ffcf3f', helm: '#f5f5f5', skill: 1.011 },
  { name: 'FERN', body: '#6a994e', trim: '#fefae0', helm: '#f2ffd8', skill: 0.990 },
  { name: 'ODO', body: '#9d4edd', trim: '#ffd6ff', helm: '#f3e8ff', skill: 0.996 },
  { name: 'WREN', body: '#bc6c25', trim: '#fefae0', helm: '#ffe8cc', skill: 0.988 },
  { name: 'LIO', body: '#118ab2', trim: '#ffd166', helm: '#d8f4ff', skill: 0.984 },
];

// Eight pickups. Every one is wired in main.js useItem(); the HUD lists them all.
export const ITEMS = [
  { id: 'chili',   label: 'CHILI BOOST',  glyph: '▲', color: '#ff5a3c', blurb: '2.2s flame boost' },
  { id: 'kite',    label: 'KITE SHIELD',  glyph: '◆', color: '#7be0d3', blurb: 'blocks one hit' },
  { id: 'ink',     label: 'INK SLICK',    glyph: '●', color: '#8d7bff', blurb: 'spins a chaser' },
  { id: 'cracker', label: 'FIRECRACKER',  glyph: '✦', color: '#ffd166', blurb: 'spins the racer ahead' },
  { id: 'magnet',  label: 'COIN MAGNET',  glyph: '◎', color: '#ffe66d', blurb: 'pulls 6 coins in' },
  { id: 'oil',     label: 'LANTERN OIL',  glyph: '☀', color: '#ffb703', blurb: 'gold drift charge' },
  { id: 'steam',   label: 'TEA STEAM',    glyph: '≈', color: '#cfe8ff', blurb: 'slows both neighbours' },
  { id: 'bell',    label: 'GOLDEN BELL',  glyph: '♪', color: '#f4d35e', blurb: '+5 coins, hop-boost' },
];

// Deterministic PRNG so screenshots, AI lines and the self-test agree everywhere.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Circuit sections: [segments, curve, hill] — harbour straight, market S-bends,
// lighthouse climb, Tea Alley kink, bridge descent, festival hairpin.
const SECTIONS = [
  [26, 0, 0], [18, 2, 6], [16, -3, 10], [20, 0, 18], [16, 4, 8], [16, -4, -4],
  [22, 1, -14], [14, -5, 4], [18, 3, 16], [16, 0, -20], [18, -2, -8], [14, 5, 2],
  [20, 0, 6], [16, -3, -12], [18, 2, 0],
];

export function buildTrack() {
  const rnd = mulberry32(1862026);
  const segs = [];
  let y = 0;
  const push = (curve, dy) => {
    const i = segs.length;
    segs.push({
      index: i, curve, y1: y, y2: y + dy, sprites: [],
      coinLane: null, boxLane: null, slick: 0,
    });
    y += dy;
  };
  for (const [n, curve, hill] of SECTIONS) {
    const enter = Math.floor(n / 3), leave = n - enter * 2;
    for (let i = 0; i < enter; i++) push(curve * (i / enter), hill * 22 * (i / enter));
    for (let i = 0; i < enter; i++) push(curve, hill * 22);
    for (let i = 0; i < leave; i++) push(curve * (1 - i / leave), hill * 22 * (1 - i / leave));
  }
  // Close the loop vertically so lap N+1 starts exactly where lap N ended.
  const drift = y / segs.length;
  segs.forEach((s, i) => { s.y1 -= drift * i; s.y2 -= drift * (i + 1); });

  // Roadside dressing + pickups, seeded so every render is the same harbour.
  segs.forEach((s, i) => {
    if (i % 4 === 0) s.sprites.push({ type: 'lantern', offset: -1.55 - rnd() * 0.5, seed: rnd() });
    if (i % 4 === 2) s.sprites.push({ type: 'lantern', offset: 1.55 + rnd() * 0.5, seed: rnd() });
    if (i % 11 === 5) s.sprites.push({ type: 'stall', offset: (i % 22 === 5 ? -2.6 : 2.6), seed: rnd() });
    if (i % 7 === 3) s.sprites.push({ type: 'pine', offset: (rnd() < 0.5 ? -1 : 1) * (2.1 + rnd() * 1.6), seed: rnd() });
    if (i % 17 === 8) s.sprites.push({ type: 'mast', offset: -3.4 - rnd() * 2, seed: rnd() });
    if (i % 23 === 12) s.sprites.push({ type: 'stone', offset: 1.9 + rnd(), seed: rnd() });
    if (i % 31 === 20) s.sprites.push({ type: 'banner', offset: 0, seed: rnd() });
    if (i % 9 === 4) s.coinLane = [-0.62, 0, 0.62][Math.floor(rnd() * 3)];
    if (i % 26 === 13) s.boxLane = [-0.55, 0.55][Math.floor(rnd() * 2)];
  });
  segs[0].sprites.push({ type: 'arch', offset: 0, seed: 0.5 });
  return { segs, length: segs.length * SEG_LEN, count: segs.length };
}

export const fmtTime = (t) => {
  if (!isFinite(t)) return '--:--.--';
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
};
export const ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][((n % 100) > 10 && (n % 100) < 14) ? 0 : Math.min(n % 10, 4)] || 'th');
