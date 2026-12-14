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
bundle('shell.html', ['engine', 'sprites', 'city', 'bigroom', 'chain', 'sim', 'replay', 'chat', 'views', 'app'], 'heuristic.html');
bundle('play-shell.html', ['engine', 'sprites', 'city', 'council', 'play'], 'play.html');   // the retired Quarter, kept only as source
bundle('bay-shell.html', ['council', 'tide', 'bay'], 'bay.html');
// site/ is its own git repo, published by GitHub Pages
fs.mkdirSync(path.join(__dirname, 'site'), { recursive: true });
fs.copyFileSync(path.join(__dirname, 'bay.html'), path.join(__dirname, 'site', 'index.html'));
fs.writeFileSync(path.join(__dirname, 'site', '.nojekyll'), '');
// live.json is what the council is saying right now; it sits beside the page, not in the source
if (fs.existsSync(path.join(__dirname, 'live.json'))) fs.copyFileSync(path.join(__dirname, 'live.json'), path.join(__dirname, 'site', 'live.json'));
// the source rides along in site/source, so the repo always has what built the page
const src = path.join(__dirname, 'site', 'source'), skip = new Set(['site', 'node_modules', 'play.html', 'bay.html', 'heuristic.html', 'live.json']);
const keep = p => { const b = path.basename(p); return !skip.has(b) && !b.endsWith('.png') && !b.startsWith('.'); };
fs.rmSync(src, { recursive: true, force: true });
for (const name of fs.readdirSync(__dirname)) if (keep(name)) fs.cpSync(path.join(__dirname, name), path.join(src, name), { recursive: true, filter: keep });
