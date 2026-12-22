// Lantern Slipstream — headless self-test: dead-UI paths, every item,
// shortcut decision, drift, pause and finish flow. Run with ?selftest=1.
export function runSelftest(api) {
  const { reset, step, useItem, takeShortcut, keys, track, ITEMS, SEG_LEN, LAPS, MAX_SPEED } = api;
  const st = () => api.state;

const out = [];
const ok = (name, cond) => out.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
reset('peak');
ok('peak is mid-race lap2 pos3', st().player.lap === 2 && st().player.position === 3);
ok('12 racers in tower', st().standings.length === 12);
ok('shortcut fires from decision', takeShortcut() && st().player.shortcuts === 1);
for (const item of ITEMS) {
  reset('peak'); st().player.item = item;
  ok(`item ${item.id} usable`, useItem() && st().player.item === null && st().player.itemsUsed === 1);
}
reset(null); st().countdown = 0; keys['w'] = true;
const d0 = st().player.dist;
for (let i = 0; i < 240; i++) step(1 / 60);
ok('accelerates and travels', st().player.dist > d0 + SEG_LEN * 20);
keys['shift'] = true; keys['d'] = true;
for (let i = 0; i < 80; i++) step(1 / 60);
ok('drift charges', st().player.driftCharge > 0.3);
keys['shift'] = false; keys['d'] = false; step(1 / 60);
ok('drift release boosts', st().player.boostT > 0 || st().player.drifts > 0);
st().paused = true; const t0 = st().raceTime; step(1); ok('pause freezes clock', st().raceTime === t0);
st().paused = false;
st().player.dist = track.length * LAPS - SEG_LEN; st().player.speed = MAX_SPEED;
for (let i = 0; i < 120 && !st().finished; i++) step(1 / 60);
ok('finish triggers results', st().finished === true);
reset('finish'); ok('finish shot is 1st, complete', st().player.position === 1 && st().finished);
document.title = `SELFTEST ${out.filter((s) => s.startsWith('PASS')).length}/${out.length}`;
console.log(out.join('\n'));
window.__selftest = out;
  return out;
}
