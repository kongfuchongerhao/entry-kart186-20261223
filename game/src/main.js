// Lantern Slipstream — race state, physics, AI, items, input, shot injection.
// Five interlocking systems: drift charge, slipstream, coin top-speed tiers,
// position-weighted items, and the Tea Alley shortcut decision.
import { SEG_LEN, LAPS, RACERS, ITEMS, buildTrack, mulberry32, fmtTime } from './track.js';
import { drawWorld, drawKart, playerZ } from './render.js';
import { drawHud, drawItemTable, drawResults } from './hud.js';
import { injectShot } from './shots.js';
import { runSelftest } from './selftest.js';
import { keys, bindInput } from './input.js';
import { createItems } from './items.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const W = 1280, H = 720;
const track = buildTrack();
const MAX_SPEED = SEG_LEN * 62;               // ~12,400 u/s ≈ 178 km/h display
const params = new URLSearchParams(location.search);
const shotParam = () => window.__SHOT || params.get('shot');
const rnd = mulberry32(4242);

const freshPlayer = () => ({
  dist: 0, x: 0, speed: 0, lap: 1, position: 8, coins: 0, item: null,
  driftCharge: 0, driftTier: 0, drifting: false, slip: 0, slipActive: false,
  boostT: 0, shieldT: 0, spinT: 0, speedKmh: 0, drifts: 0, goldDrifts: 0,
  itemsUsed: 0, bursts: 0, shortcuts: 0, finished: false,
});
let st;
function reset(shot) {
  st = {
    track, t: 0, raceTime: 0, countdown: shot ? 0 : 3.2, paused: false,
    player: freshPlayer(), ais: [], standings: [], buttons: [],
    takenCoins: new Set(), takenBoxes: new Set(), skyOff: 0,
    commentary: 'Lanterns lit over the tea-harbour — twelve karts, three laps, one cup.',
    banner: '', bannerT: 0, decision: '', roulette: false, rouletteT: 0,
    bestLap: Infinity, lapStart: 0, splitText: 'SPLIT —', splitGood: true,
    finalLap: false, finished: false, showItems: false, wind: 0, windT: 14,
    shortcutArmed: false, pos: 0, playerX: 0, log: [],
  };
  // Grid: player starts 8th, rivals staggered ahead and behind.
  RACERS.slice(1).forEach((racer, i) => {
    const grid = i < 7 ? (7 - i) * SEG_LEN * 2.2 : -(i - 6) * SEG_LEN * 2.2;
    st.ais.push({
      racer, num: i + 2, dist: grid, offset: (i % 2 ? 0.55 : -0.55),
      speed: 0, base: MAX_SPEED * (0.86 + racer.skill * 0.085), lean: 0,
      spinT: 0, spinAngle: 0, boostT: 0, slowT: 0, segIndex: 0,
      wobble: rnd() * 9, finished: false, finishTime: 0,
    });
  });
  updateStandings();
  if (shot) injectShot(shot, st, track, say, updateStandings);
}
const say = (s) => { st.commentary = s; st.log.push(s); };
const banner = (s) => { st.banner = s; st.bannerT = 2.6; };

function standings() {
  const rows = [{ racer: RACERS[0], dist: st.player.dist, isPlayer: true },
    ...st.ais.map((a) => ({ racer: a.racer, dist: a.dist, isPlayer: false }))]
    .sort((a, b) => b.dist - a.dist);
  rows.forEach((r, i) => {
    const gap = `+${((rows[0].dist - r.dist) / (MAX_SPEED * 0.92)).toFixed(2)}s`;
    r.lapFrac = (((r.dist % track.length) + track.length) % track.length) / track.length;
    r.gapText = i === 0 ? 'LEADER' : gap;
    r.finishText = r.isPlayer ? fmtTime(st.raceTime) : gap;
  });
  return rows;
}
function updateStandings() {
  st.standings = standings();
  st.player.position = st.standings.findIndex((r) => r.isPlayer) + 1;
}

const { useItem, rollItem, takeShortcut } = createItems({
  getSt: () => st, track, rnd, say,
});

// ---- simulation ----
bindInput(canvas, W, H, {
  useItem, takeShortcut,
  togglePause: () => { st.paused = !st.paused; },
  restart: () => reset(shotParam()),
  buttons: () => st.buttons,
});

function step(dt) {
  st.t += dt;
  if (st.bannerT > 0 && (st.bannerT -= dt) <= 0) st.banner = '';
  if (st.paused || st.finished) return;
  if (st.countdown > 0) { st.countdown -= dt; if (st.countdown <= 0) banner('GO! 灯'); return; }
  st.raceTime += dt;
  const p = st.player;
  const segIdx = Math.floor(((p.dist % track.length) + track.length) / SEG_LEN) % track.count;
  const seg = track.segs[segIdx];
  const speedPct = p.speed / MAX_SPEED;
  const steer = (keys['arrowright'] || keys['d'] ? 1 : 0) - (keys['arrowleft'] || keys['a'] ? 1 : 0);
  const accel = keys['arrowup'] || keys['w'] || params.get('shot');
  const brake = keys['arrowdown'] || keys['s'];

  // drift: hold SHIFT while steering at speed, release for tiered boost
  const wantDrift = keys['shift'] && steer !== 0 && speedPct > 0.42 && p.spinT <= 0;
  if (wantDrift) {
    if (!p.drifting) { p.drifting = true; }
    p.driftCharge = Math.min(1, p.driftCharge + dt * (0.46 + Math.abs(seg.curve) * 0.05));
    p.driftTier = p.driftCharge >= 0.85 ? 2 : p.driftCharge >= 0.42 ? 1 : 0;
  } else if (p.drifting) {
    p.drifting = false; p.drifts++;
    if (p.driftTier >= 1) {
      p.boostT = Math.max(p.boostT, p.driftTier === 2 ? 1.9 : 1.0);
      if (p.driftTier === 2) p.goldDrifts++;
      say(p.driftTier === 2 ? 'GOLD DRIFT BOOST! The lantern burns white-gold.' : 'Blue drift boost — clean release.');
    }
    p.driftCharge = 0; p.driftTier = 0;
  }
  // slipstream: sit in a rival's wake, meter fills, burst fires itself
  const wake = st.ais.find((a) => a.dist > p.dist && a.dist - p.dist < SEG_LEN * 7
    && Math.abs(a.offset - p.x) < 0.42);
  if (wake && speedPct > 0.5) {
    p.slip = Math.min(1, p.slip + dt * 0.55);
    if (p.slip >= 1 && !p.slipActive) {
      p.slipActive = true; p.bursts++;
      p.boostT = Math.max(p.boostT, 1.5);
      say(`SLIPSTREAM BURST past ${wake.racer.name}! The harbour wind does the overtaking.`);
    }
  } else { p.slip = Math.max(0, p.slip - dt * 0.4); if (p.slip < 0.2) p.slipActive = false; }

  // longitudinal physics: coin tiers raise the ceiling, boost breaks it
  const topSpeed = MAX_SPEED * (0.94 + Math.floor(p.coins / 5) * 0.012) * (p.boostT > 0 ? 1.22 : 1);
  if (p.spinT > 0) { p.spinT -= dt; p.speed = Math.max(0, p.speed - MAX_SPEED * dt * 0.9); }
  else if (accel) p.speed += MAX_SPEED * dt * (p.boostT > 0 ? 0.62 : 0.34);
  else p.speed -= MAX_SPEED * dt * 0.16;
  if (brake) p.speed -= MAX_SPEED * dt * 0.85;
  const offRoad = Math.abs(p.x) > 1.02;
  if (offRoad && p.speed > MAX_SPEED * 0.34) p.speed -= MAX_SPEED * dt * 0.75;
  p.speed = Math.max(0, Math.min(topSpeed, p.speed));
  p.boostT = Math.max(0, p.boostT - dt);
  p.shieldT = Math.max(0, p.shieldT - dt);
  p.speedKmh = p.speed / MAX_SPEED * 178;

  // lateral: steering, centrifugal push, harbour crosswind gusts
  st.windT -= dt;
  if (st.windT <= 0) {
    st.windT = 16 + rnd() * 10;
    st.wind = (rnd() < 0.5 ? -1 : 1) * 0.55;
    say(`Harbour crosswind gust ${st.wind > 0 ? '→ pushing karts toward the stalls' : '← pushing karts toward the water'}!`);
    setTimeout(() => { st.wind = 0; }, 2600);
  }
  const dx = dt * 2.1 * Math.min(1, speedPct + 0.25);
  p.x += steer * dx * (p.drifting ? 1.35 : 1);
  p.x -= dx * speedPct * seg.curve * 0.31;
  p.x += st.wind * dt * speedPct;
  p.x = Math.max(-2.1, Math.min(2.1, p.x));
  const prevLap = Math.floor(p.dist / track.length);
  p.dist += p.speed * dt;
  const newLap = Math.floor(p.dist / track.length);
  if (newLap > prevLap && p.dist > 0) {
    const lapTime = st.raceTime - st.lapStart;
    st.lapStart = st.raceTime;
    if (lapTime > 5 && lapTime < st.bestLap) st.bestLap = lapTime;
    p.lap = newLap + 1;
    st.takenCoins.clear(); st.takenBoxes.clear();
    if (p.lap === LAPS) { st.finalLap = true; banner('FINAL LAP!'); say('Final lap — every lantern on the harbour is watching.'); }
    else if (p.lap > LAPS) { finishRace(); }
    else banner(`LAP ${p.lap}/${LAPS}`);
    st.splitText = `LAP ${fmtTime(lapTime)}`;
    st.splitGood = lapTime <= st.bestLap + 0.01;
  }

  // pickups on the segment under the kart
  const here = track.segs[Math.floor(((p.dist % track.length) + track.length) / SEG_LEN) % track.count];
  if (here.coinLane !== null && !st.takenCoins.has(here.index)
      && Math.abs(p.x - here.coinLane) < 0.34) {
    st.takenCoins.add(here.index); p.coins++;
    if (p.coins % 5 === 0) say(`灯 ${p.coins} coins — top-speed tier +${p.coins / 5}. The kart feels lighter.`);
  }
  if (here.boxLane !== null && !st.takenBoxes.has(here.index) && !p.item && !st.roulette
      && Math.abs(p.x - here.boxLane) < 0.42) {
    st.takenBoxes.add(here.index); st.roulette = true; st.rouletteT = 0.85;
  }
  if (st.roulette && (st.rouletteT -= dt) <= 0) { st.roulette = false; rollItem(); }
  if (here.slick > 0 && p.spinT <= 0 && Math.abs(p.x) < 0.4) {
    here.slick = 0;
    if (p.shieldT > 0) { p.shieldT = 0; say('Ink slick! The kite shield takes the spin for Momo.'); }
    else { p.spinT = 1.2; say('INK SLICK! Momo pirouettes across the cobbles.'); }
  }
  // Tea Alley decision window once per lap (segments 150–168)
  const inAlleyZone = here.index > 148 && here.index < 168;
  if (inAlleyZone && !st.shortcutArmed && p.shortcuts < p.lap) {
    st.shortcutArmed = true;
    st.decision = `Tea Alley opens ahead — cut the market kink and gain ~${Math.round(SEG_LEN * 14 / MAX_SPEED * 10) / 10}s?`;
  }
  if (!inAlleyZone && st.shortcutArmed) { st.shortcutArmed = false; st.decision = ''; }

  // AI: seeded lines, rubber-banding kept honest and small, slicks/spins bite
  for (const a of st.ais) {
    const aSeg = track.segs[Math.floor(((a.dist % track.length) + track.length) / SEG_LEN) % track.count];
    a.segIndex = aSeg.index;
    let target = a.base * (1 - Math.abs(aSeg.curve) * 0.028);
    const gap = a.dist - p.dist;
    if (gap > SEG_LEN * 90) target *= 0.965;
    if (gap < -SEG_LEN * 90) target *= 1.03;
    if (a.slowT > 0) { a.slowT -= dt; target *= 0.72; }
    if (a.spinT > 0) { a.spinT -= dt; a.spinAngle += dt * 11; target *= 0.3; }
    else a.spinAngle = 0;
    if (aSeg.slick > 0 && Math.abs(a.offset) < 0.4 && a.spinT <= 0) {
      aSeg.slick = 0; a.spinT = 1.5;
      say(`${a.racer.name} finds the ink slick and spins!`);
    }
    a.speed += Math.sign(target - a.speed) * Math.min(Math.abs(target - a.speed), MAX_SPEED * dt * 0.4);
    a.dist += a.speed * dt;
    const laneGoal = Math.sin(st.t * 0.35 + a.wobble) * 0.55 - aSeg.curve * 0.06;
    a.lean = (laneGoal - a.offset) * 0.24;
    a.offset += (laneGoal - a.offset) * dt * 0.7;
    a.boostT = Math.max(0, a.boostT - dt);
    // kart-to-kart bump
    if (Math.abs(a.dist - p.dist) < SEG_LEN * 0.9 && Math.abs(a.offset - p.x) < 0.36
        && p.spinT <= 0 && a.spinT <= 0) {
      p.speed *= 0.94; a.speed *= 0.97;
      p.x += (p.x < a.offset ? -1 : 1) * dt * 1.4;
    }
  }
  updateStandings();
  st.pos = (((p.dist - playerZ) % track.length) + track.length) % track.length;
  st.playerX = p.x;
  st.skyOff += seg.curve * speedPct * dt * 0.012;
}
function finishRace() {
  st.finished = true; st.player.finished = true;
  updateStandings();
  say(st.player.position === 1
    ? 'MOMO CROSSES FIRST — the Lantern Cup stays in the tea-harbour!'
    : `Chequered lanterns: Momo finishes ${st.player.position} of 12.`);
}

// ---- render loop ----
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  if (!shotParam()) step(dt); else st.t += dt;
  const shake = Math.abs(st.player.x) > 1.02 && st.player.speed > MAX_SPEED * 0.4
    ? Math.sin(st.t * 70) * 3 : 0;
  c.save(); c.translate(0, shake);
  drawWorld(c, W, H, st);
  // player kart, big in frame, lantern colour = drift tier
  const p = st.player;
  const steerVis = (keys['arrowright'] || keys['d'] ? 1 : 0) - (keys['arrowleft'] || keys['a'] ? 1 : 0);
  drawKart(c, W / 2, H - 74 + Math.sin(st.t * 13) * (p.speed > 0 ? 2 : 0), 252, RACERS[0], {
    num: 1, t: st.t, lean: steerVis * 0.07 + (p.drifting ? 0.16 : 0),
    boost: p.boostT > 0, driftTier: p.driftTier, shield: p.shieldT > 0,
    spin: p.spinT > 0 ? Math.sin(st.t * 18) * 0.7 : 0,
  });
  if (p.slip > 0.25 && !st.finished) { // slipstream wind streaks
    c.strokeStyle = `rgba(160,240,230,${0.25 + p.slip * 0.5})`; c.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const y = H - 260 + i * 34 + Math.sin(st.t * 20 + i) * 6;
      const len = 60 + p.slip * 150;
      c.beginPath(); c.moveTo(W / 2 - 190 - len, y); c.lineTo(W / 2 - 190, y); c.stroke();
      c.beginPath(); c.moveTo(W / 2 + 190, y); c.lineTo(W / 2 + 190 + len, y); c.stroke();
    }
  }
  c.restore();
  drawHud(c, W, H, st);
  if (st.showItems) drawItemTable(c, W, H);
  if (st.finished) drawResults(c, W, H, st);
  document.getElementById('status').textContent =
    `Lap ${p.lap} of ${LAPS}, position ${p.position} of 12, ${st.commentary}`;
}
reset(shotParam());
requestAnimationFrame(frame);

// Headless self-test: dead-UI buttons, every item, shortcut, lap/finish flow.
window.__kart = { get state() { return st; }, useItem, takeShortcut, reset, step, ITEMS, keys, track, SEG_LEN, LAPS, MAX_SPEED };
if (params.get('selftest') || window.__SELFTEST) runSelftest(window.__kart);
