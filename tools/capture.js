#!/usr/bin/env node
// Zero-dependency headless Chromium frame renderer & contact-sheet builder
// Renders all 10 worlds + 2 seam-crossing frames from dist/index.html
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, 'dist', 'index.html');
const outDir = path.join(root, 'out');
fs.mkdirSync(outDir, { recursive: true });

const PORT = 9222 + Math.floor(Math.random() * 500);

async function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function waitForDevTools(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(150);
  }
  throw new Error('Chromium DevTools did not start');
}

function connectCDP(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();
    const consoleErrors = [];
    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        consoleErrors,
        close() { ws.close(); },
      });
    });
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
      }
    });
    ws.addEventListener('error', reject);
  });
}

(async () => {
  const chrome = spawn('/usr/bin/chromium', [
    '--headless=new',
    '--disable-gpu-sandbox',
    '--no-sandbox',
    '--window-size=1920,1080',
    `--remote-debugging-port=${PORT}`,
    'about:blank',
  ], { stdio: 'ignore' });

  try {
    const wsUrl = await waitForDevTools(PORT);
    const cdp = await connectCDP(wsUrl);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false,
    });

    await cdp.send('Page.navigate', { url: 'file://' + htmlPath });
    await sleep(1200);

    // Capture middle of each of the 10 worlds (pelicanWorldX = t*213.33 + 240)
    // World i center is at i*1920 + 960 -> t = (i*1920 + 720) / 213.3333
    const shots = [];
    for (let i = 0; i < 10; i++) {
      const t = (i * 1920 + 720) / (19200 / 90);
      shots.push({ name: `w${i}.png`, t });
    }
    // Seam crossing shots: pelican straddling torn-paper seam between W0->W1 and W3->W4
    shots.push({ name: 'seam_0_1.png', t: (1920 - 240) / (19200 / 90) });
    shots.push({ name: 'seam_3_4.png', t: (4 * 1920 - 240) / (19200 / 90) });

    for (const shot of shots) {
      await cdp.send('Runtime.evaluate', {
        expression: `window.__RENDER_AT(${shot.t.toFixed(4)}, true)`,
      });
      await sleep(80);
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, shot.name), Buffer.from(data, 'base64'));
    }

    if (cdp.consoleErrors.length) {
      console.error('JS Runtime Errors:', cdp.consoleErrors);
    } else {
      console.log('Zero JS runtime errors across all 12 captures!');
    }
    cdp.close();

    // Stitch 10 worlds into a 2x5 contact sheet (1920x2700 -> scaled 960x540 per tile)
    execSync(
      `ffmpeg -y ` +
      Array.from({ length: 10 }, (_, i) => `-i "${path.join(outDir, `w${i}.png`)}"`).join(' ') +
      ` -filter_complex "` +
      Array.from({ length: 10 }, (_, i) => `[${i}:v]scale=640:360[v${i}]`).join(';') +
      `;[v0][v1]hstack=2[r0];[v2][v3]hstack=2[r1];[v4][v5]hstack=2[r2];[v6][v7]hstack=2[r3];[v8][v9]hstack=2[r4];[r0][r1][r2][r3][r4]vstack=5[out]" ` +
      `-map "[out]" "${path.join(outDir, 'contact_sheet.png')}"`,
      { stdio: 'pipe' }
    );
    // Stitch the 2 seam-crossing shots side by side
    execSync(
      `ffmpeg -y -i "${path.join(outDir, 'seam_0_1.png')}" -i "${path.join(outDir, 'seam_3_4.png')}" ` +
      `-filter_complex "[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack=2[out]" ` +
      `-map "[out]" "${path.join(outDir, 'seams.png')}"`,
      { stdio: 'pipe' }
    );
    console.log('Saved out/contact_sheet.png and out/seams.png');
  } finally {
    chrome.kill('SIGKILL');
  }
})();
