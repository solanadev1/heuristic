// Drive a private headless Edge over the DevTools protocol.
// node cdp.js <steps.js>   where steps.js exports async (page) => {}
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
// BROWSER overrides the path to any Chromium build (Linux cloud runs use it)
const EDGE = process.env.BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const profile = path.join(require('os').tmpdir(), 'heuristic-cdp-' + process.pid);
  spawn(EDGE, ['--headless=new', '--remote-debugging-port=0', '--hide-scrollbars', '--force-device-scale-factor=1', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  let port;
  for (let i = 0; i < 100 && !port; i++) { await sleep(200); try { port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
  let target;
  for (let i = 0; i < 50 && !target; i++) { await sleep(200); target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'); }
  const ws = new WebSocket(target.webSocketDebuggerUrl), waiting = new Map(), errors = [];
  let id = 0;
  await new Promise(r => ws.onopen = r);
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { const [res, rej] = waiting.get(m.id); waiting.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === 'Runtime.consoleAPICalled' && /error|warning/.test(m.params.type)) errors.push(m.params.args.map(a => a.value ?? a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { waiting.set(++id, [res, rej]); ws.send(JSON.stringify({ id, method, params })); });
  const run = async expression => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const page = {
    errors, sleep, run,
    size: (width, height) => send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }),
    open: url => send('Page.navigate', { url }),
    until: async (expr, ms = 90000) => { for (let t = 0; t < ms; t += 250) { if (await run(expr)) return; await sleep(250); } throw new Error('timed out: ' + expr); },
    shot: async file => fs.writeFileSync(file, Buffer.from((await send('Page.captureScreenshot')).data, 'base64')),
    canvas: async (selector, file) => fs.writeFileSync(file, Buffer.from((await run(`document.querySelector('${selector}').toDataURL()`)).split(',')[1], 'base64')),
    click: async (x, y) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); },
  };
  try {
    await send('Runtime.enable'); await send('Page.enable');
    await require(path.resolve(process.argv[2]))(page);
    if (errors.length) console.log('PAGE ERRORS:\n' + errors.slice(0, 8).join('\n'));
  } catch (e) { console.log('FAIL', e.message); if (errors.length) console.log(errors.slice(0, 8).join('\n')); process.exitCode = 1; }
  send('Browser.close').catch(() => {});
  await sleep(500); ws.close(); process.exit();
})();
