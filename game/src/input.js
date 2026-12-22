// Lantern Slipstream — keyboard + mouse input. Every drawn button is wired:
// item slot, pause, restart and shortcut all dispatch to real handlers.
export const keys = {};

export function bindInput(canvas, W, H, actions) {
  addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault();
    if (e.key === ' ') actions.useItem();
    if (e.key.toLowerCase() === 'q') actions.takeShortcut();
    if (e.key.toLowerCase() === 'p') actions.togglePause();
    if (e.key.toLowerCase() === 'r') actions.restart();
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
    for (const b of actions.buttons()) {
      if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) continue;
      if (b.id === 'item') actions.useItem();
      if (b.id === 'pause') actions.togglePause();
      if (b.id === 'restart') actions.restart();
      if (b.id === 'shortcut') actions.takeShortcut();
    }
  });
}
