const path = require('path'), { pathToFileURL } = require('url');
const shot = name => path.join(__dirname, name);

module.exports = async page => {
  const check = async (what, expr) => console.log((await page.run(expr)) ? 'ok  ' : 'BAD ', what);
  // page coordinates of a point given in the city's own pixels
  const spot = (x, y) => page.run(`(() => { const r = [...document.querySelectorAll('.scene')].find(s => !s.hidden).getBoundingClientRect(); return [r.left + ${x} / 960 * r.width, r.top + ${y} / 540 * r.height]; })()`);
  const clickCity = async (x, y) => { await page.click(...await spot(x, y)); await page.sleep(300); };
  const esc = () => page.run(`dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`);
  // tick until something is true in the world
  const forward = expr => page.run(`(() => { for (let i = 0; i < 4000; i++) { if (${expr}) return true; game.world.tick(0.1); } return false; })()`);

  await page.size(1600, 900);
  await page.open(pathToFileURL(shot('heuristic.html')).href);
  await page.until('!!window.game');
  await page.run(`document.querySelector('[data-speed="0"]').click()`);

  await clickCity(322, 110);
  await check('company card opens', `!document.getElementById('card').hidden && document.querySelector('#card h2').textContent === 'TETHER'`);
  await esc();
  await check('escape closes it', `document.getElementById('card').hidden`);
  await clickCity(190, 290);
  await check('red HQ opens the red room', `document.querySelector('nav [data-view="red"]').getAttribute('aria-pressed') === 'true' && document.getElementById('panel').hidden`);
  await forward(`Object.values(game.world.crew).some(a => a.team === 'red' && a.say && a.say.until > game.world.t + 2)`);
  await page.sleep(500);
  await page.click(760, 480); await page.sleep(600);
  await check('click zooms', `document.getElementById('stage').classList.contains('zoomed')`);
  await page.shot(shot('app-zoom.png'));
  await page.click(760, 480);
  await esc();
  await check('escape returns to the city', `document.querySelector('nav [data-view="city"]').getAttribute('aria-pressed') === 'true' && !document.getElementById('panel').hidden`);

  await forward('Object.keys(game.world.desks).length && game.world.runners.length');
  await page.run(`document.querySelector('.tabs [data-team="blue"]').click()`);
  await page.run(`for (const q of ['where is the money?', 'freeze it']) [...document.querySelectorAll('#quick button')].find(b => b.textContent === q).click()`);
  await page.run(`document.getElementById('input').value = '<img src=x onerror=alert(1)>'; document.getElementById('form').requestSubmit()`);
  await page.sleep(900);
  await check('team answers', `document.querySelectorAll('#chat li b').length >= 4`);
  await check('typed text stays text', `!document.querySelector('#chat img')`);
  await page.shot(shot('app-action.png'));

  await forward(`game.world.job.line.state === 'FROZEN'`) || console.log('never froze on night', await page.run('game.world.round'));
  await page.run(`game.open('blue')`); await page.sleep(600);
  await page.run(`document.getElementById('talk').click()`); await page.sleep(600);
  await page.shot(shot('app-blue-talk.png'));

  await page.run(`game.open('city'); for (let i = 0; i < 60000; i++) game.world.tick(0.1)`);
  console.log('after a long run', await page.run(`JSON.stringify({ night: game.world.round, score: game.world.score, books: game.world.books.red.notes.length })`));
  for (const view of ['red', 'blue', 'city']) { await page.run(`game.open('${view}')`); await page.sleep(500); }
  await check('clock still runs', `new Promise(r => { document.querySelector('[data-speed="4"]').click(); const t = game.world.t; setTimeout(() => r(game.world.t > t + 1), 800); })`);

  await page.size(800, 900); await page.sleep(400);
  await page.run(`game.open('city')`); await page.sleep(600);
  await page.shot(shot('app-narrow.png'));
  console.log('background', await page.run(`[...document.querySelectorAll('.scene canvas:first-child')].map(c => c.getContext('2d').getImageData(2, 2, 1, 1).data.join(',')).join(' | ')`));
};
