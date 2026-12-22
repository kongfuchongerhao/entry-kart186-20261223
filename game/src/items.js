// Lantern Slipstream — items and the Tea Alley shortcut. Every pickup in
// ITEMS has a real effect here; rolls are position-weighted (leaders get
// defence, tail-enders get fireworks).
import { SEG_LEN, ITEMS } from './track.js';

export function createItems({ getSt, track, rnd, say }) {
  function useItem() {
    const st = getSt(), p = st.player;
    if (!p.item || st.roulette || st.finished) return false;
    const id = p.item.id; p.item = null; p.itemsUsed++;
    const ahead = st.ais.filter((a) => a.dist > p.dist).sort((a, b) => a.dist - b.dist)[0];
    const behind = st.ais.filter((a) => a.dist < p.dist).sort((a, b) => b.dist - a.dist)[0];
    if (id === 'chili') { p.boostT = Math.max(p.boostT, 2.2); say('CHILI BOOST! Flames off the exhausts — Momo lunges forward.'); }
    if (id === 'kite') { p.shieldT = 8; say('KITE SHIELD up — paper and bamboo, braver than it looks.'); }
    if (id === 'ink') {
      const seg = track.segs[Math.floor(((p.dist % track.length) + track.length) / SEG_LEN) % track.count];
      seg.slick = 20; say('INK SLICK dropped on the racing line. Someone behind is about to learn calligraphy.');
    }
    if (id === 'cracker' && ahead) { ahead.spinT = 1.6; say(`FIRECRACKER! ${ahead.racer.name} spins in a shower of sparks.`); }
    if (id === 'cracker' && !ahead) { p.boostT = Math.max(p.boostT, 1.2); say('FIRECRACKER with nobody ahead — Momo rides the blast instead.'); }
    if (id === 'magnet') { p.coins += 6; say('COIN MAGNET hums — six lantern coins snap to the kart.'); }
    if (id === 'oil') { p.driftCharge = 1; p.driftTier = 2; say('LANTERN OIL! The mast lantern flares gold — release SHIFT for a gold boost.'); }
    if (id === 'steam') {
      if (ahead) ahead.slowT = 2.4; if (behind) behind.slowT = 2.4;
      say('TEA STEAM billows — both neighbours lift off, blind in the jasmine fog.');
    }
    if (id === 'bell') { p.coins += 5; p.boostT = Math.max(p.boostT, 0.9); say('GOLDEN BELL rings over the harbour: +5 coins and a hop-boost.'); }
    return true;
  }
  function rollItem() {
    const st = getSt(), pos = st.player.position;
    const pool = pos <= 3 ? ['kite', 'ink', 'oil', 'bell', 'magnet']
      : pos <= 7 ? ['chili', 'kite', 'cracker', 'magnet', 'oil', 'steam']
      : ['chili', 'cracker', 'steam', 'bell', 'chili', 'cracker'];
    const id = pool[Math.floor(rnd() * pool.length)];
    st.player.item = ITEMS.find((i) => i.id === id);
    say(`Item crate: ${st.player.item.label} — ${st.player.item.blurb}. SPACE to use.`);
  }
  function takeShortcut() {
    const st = getSt(), p = st.player;
    if (!st.shortcutArmed || st.finished) return false;
    st.shortcutArmed = false; st.decision = ''; p.shortcuts++;
    p.dist += SEG_LEN * 14;
    if (rnd() < 0.38 && p.shieldT <= 0) {
      p.spinT = 1.1; p.speed *= 0.45;
      say('Tea Alley! Momo clips an ink slick between the stalls and spins — still gains ground.');
    } else {
      p.boostT = Math.max(p.boostT, 1.0);
      say('Tea Alley threaded clean! Past the steam carts, out ahead — the crowd goes feral.');
    }
    return true;
  }
  return { useItem, rollItem, takeShortcut };
}
