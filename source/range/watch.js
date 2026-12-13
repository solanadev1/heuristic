// Play one round, then watch it in the war room: node watch.js
const { readFileSync, writeFileSync } = require('fs');
const { spawn } = require('child_process');
const { join } = require('path');
const { play } = require('./play.js');

const { vault, exit, rules, events } = play();
// '<' is escaped so nothing a bot says can close the script tag
const round = JSON.stringify({ vault, exit, rules, events }).replace(/</g, '\\u003c');
const room = readFileSync(join(__dirname, '..', 'heuristic.html'), 'utf8');
const page = join(__dirname, 'watch.html');
writeFileSync(page, room.replace('<script>', () => `<script>window.ROUND = ${round};</script>\n<script>`));
console.log(`war room: ${page}`);

if (!process.argv.includes('--no-open')) {
  const opener = { win32: 'explorer', darwin: 'open' }[process.platform] || 'xdg-open';
  spawn(opener, [page], { detached: true, stdio: 'ignore' })
    .on('error', () => console.log('open that file in your browser'))
    .unref();
}
