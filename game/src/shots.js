// Lantern Slipstream — screenshot states: mid-race peak frames, never a menu.
import { SEG_LEN, ITEMS } from './track.js';
import { playerZ } from './render.js';

// ---- screenshot states: mid-race peak frames, never a menu ----
function place(st, track, dist, x, speedFrac) {
  const p = st.player;
  p.dist = dist; p.x = x; p.speed = MAX_SPEED * speedFrac;
  p.speedKmh = speedFrac * 178; p.lap = Math.floor(dist / track.length) + 1;
  st.pos = (((dist - playerZ) % track.length) + track.length) % track.length;
  st.playerX = x;
}
function setAiDistances(st, track, playerDist, gaps) {
  st.ais.forEach((a, i) => {
    a.dist = playerDist + gaps[i];
    a.speed = a.base; a.offset = [-0.55, 0.5, -0.2, 0.62, -0.62, 0.15, -0.45, 0.55, -0.1, 0.35, -0.7][i];
    a.segIndex = Math.floor(((a.dist % track.length) + track.length) / SEG_LEN) % track.count;
  });
}
export function injectShot(name, st, track, say, updateStandings) {
  const p = st.player, L = track.length;
  if (name === 'peak') {
    place(st, track, L + SEG_LEN * 16, 0.28, 0.97);
    setAiDistances(st, track, p.dist, [SEG_LEN * 5, SEG_LEN * 11, -SEG_LEN * 6, -SEG_LEN * 13,
      -SEG_LEN * 21, -SEG_LEN * 30, -SEG_LEN * 40, -SEG_LEN * 52, -SEG_LEN * 65, -SEG_LEN * 80, -SEG_LEN * 96]);
    Object.assign(p, { coins: 17, driftCharge: 0.92, driftTier: 2, drifting: true, slip: 0.78, boostT: 0 });
    p.item = ITEMS[3];
    st.raceTime = 51.86; st.bestLap = 47.18; st.splitText = 'SPLIT −0.42 vs BEST'; st.splitGood = true;
    st.shortcutArmed = true;
    st.decision = 'Tea Alley opens in 180 m — cut the market kink and gain ~1.4s?';
    say('Momo drifts gold through the market S-bends, slipstream building on Sable — Tea Alley decision ahead!');
  } else if (name === 'items') {
    place(st, track, SEG_LEN * 190, -0.3, 0.88);
    setAiDistances(st, track, p.dist, [SEG_LEN * 8, SEG_LEN * 16, SEG_LEN * 24, SEG_LEN * 34,
      SEG_LEN * 46, SEG_LEN * 58, -SEG_LEN * 9, -SEG_LEN * 18, -SEG_LEN * 29, -SEG_LEN * 41, -SEG_LEN * 55]);
    Object.assign(p, { coins: 9, driftCharge: 0.5, driftTier: 1, slip: 0.34, shieldT: 6.4 });
    p.item = ITEMS[0]; st.roulette = false; st.showItems = true;
    st.raceTime = 41.07; st.bestLap = 48.9; st.splitText = 'SPLIT +0.31 vs BEST'; st.splitGood = false;
    say('Item crate cracked open mid-pack: CHILI BOOST in hand, kite shield up, ink slick behind.');
    const seg = track.segs[(Math.floor(p.dist / SEG_LEN) - 3 + track.count) % track.count];
    seg.slick = 20;
  } else if (name === 'climax') {
    place(st, track, L * 2 + SEG_LEN * 104, 0.12, 1.08);
    setAiDistances(st, track, p.dist, [SEG_LEN * 4.5, -SEG_LEN * 7, -SEG_LEN * 15, -SEG_LEN * 24,
      -SEG_LEN * 35, -SEG_LEN * 47, -SEG_LEN * 60, -SEG_LEN * 74, -SEG_LEN * 89, -SEG_LEN * 105, -SEG_LEN * 122]);
    st.ais[1].spinT = 1.2; st.ais[1].spinAngle = 2.4;
    Object.assign(p, { coins: 24, driftCharge: 0.66, driftTier: 1, slip: 1, slipActive: true, boostT: 1.6, bursts: 3 });
    p.item = ITEMS[6];
    st.raceTime = 112.60; st.bestLap = 46.02; st.finalLap = true;
    st.splitText = 'SPLIT −0.87 vs BEST'; st.splitGood = true;
    st.shortcutArmed = true;
    st.decision = 'FINAL LAP — Tea Alley one last time: cut 14 segments for the lead?';
    say('FINAL LAP: slipstream burst + gold coins, Juno spinning behind, Sable 0.4s ahead — Tea Alley for the win?');
  } else if (name === 'finish') {
    place(st, track, L * 3 + SEG_LEN * 6, 0, 0.62);
    setAiDistances(st, track, p.dist, [-SEG_LEN * 6, -SEG_LEN * 11, -SEG_LEN * 17, -SEG_LEN * 24,
      -SEG_LEN * 32, -SEG_LEN * 41, -SEG_LEN * 51, -SEG_LEN * 62, -SEG_LEN * 74, -SEG_LEN * 87, -SEG_LEN * 101]);
    Object.assign(p, { coins: 27, drifts: 14, goldDrifts: 6, itemsUsed: 7, bursts: 4, shortcuts: 2, lap: 3 });
    st.raceTime = 141.86; st.bestLap = 45.71; st.finalLap = true;
    st.splitText = 'BEST LAP 0:45.71'; st.splitGood = true;
    say('MOMO CROSSES FIRST — the Lantern Cup stays in the tea-harbour!');
    st.finished = true;
  }
  updateStandings();
}

