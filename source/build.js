// Inline every script into the page, so the whole thing is one file you can double click.
const fs = require('fs'), path = require('path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const bundle = (shell, names, out) => {
  const scripts = names.map(name => {
    const code = read(name + '.js');
    if (code.includes('</script')) throw new Error(name + '.js would close its own script tag');
    return `<script>\n${code}</script>`;
  });
  const page = read(shell).replace('<!--scripts-->', () => scripts.join('\n'));
  fs.writeFileSync(path.join(__dirname, out), page);
  console.log(`${out} ${Math.round(page.length / 1024)} KB`);
};
// round 20: the keeper built the five a house. The chat-only world (round 19) and the old world live in git history.
bundle('house-shell.html', ['council', 'house-map', 'house'], 'house.html');
fs.mkdirSync(path.join(__dirname, 'site'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'house.html'), path.join(__dirname, 'site', 'index.html'));
fs.writeFileSync(path.join(__dirname, 'site', '.nojekyll'), '');
// live.json is what the council is saying right now; it sits beside the page, not in the source
if (fs.existsSync(path.join(__dirname, 'live.json'))) fs.copyFileSync(path.join(__dirname, 'live.json'), path.join(__dirname, 'site', 'live.json'));
// the source rides along in site/source, so the repo always has what built the page
const src = path.join(__dirname, 'site', 'source'), skip = new Set(['site', 'node_modules', 'play.html', 'bay.html', 'chat.html', 'house.html', 'heuristic.html', 'live.json', 'archive']);
const keep = p => { const b = path.basename(p); return !skip.has(b) && !b.endsWith('.png') && !b.startsWith('.'); };
fs.rmSync(src, { recursive: true, force: true });
for (const name of fs.readdirSync(__dirname)) if (keep(name)) fs.cpSync(path.join(__dirname, name), path.join(src, name), { recursive: true, filter: keep });
