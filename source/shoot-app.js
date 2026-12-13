const path = require('path'), { pathToFileURL } = require('url');
const shot = name => path.join(__dirname, name);

module.exports = async page => {
  await page.size(1600, 900);
  await page.open(pathToFileURL(shot('heuristic.html')).href);
  const started = Date.now();
  await page.until('!!window.game');
  console.log('ready in', Date.now() - started, 'ms');
  // run the night forward to somewhere busy, then look around
  await page.run('for (let i = 0; i < 100; i++) game.world.tick(0.25)');
  await page.sleep(700);
  console.log('phase', await page.run('game.world.phase'));
  await page.shot(shot('app-city.png'));
  await page.run(`game.open('red')`);
  await page.sleep(900);
  await page.shot(shot('app-red.png'));
  await page.run(`game.open('blue'); for (let i = 0; i < 40; i++) game.world.tick(0.25)`);
  await page.sleep(900);
  await page.shot(shot('app-blue.png'));
  console.log('frame ms', await page.run(`new Promise(r => { let n = 0, t0 = performance.now(); (function f() { if (++n < 60) requestAnimationFrame(f); else r(Math.round((performance.now() - t0) / n)); })(); })`));
};
