#!/usr/bin/env node
// Renders dist/index.html to a 1920x1080 24fps H.264/AAC MP4 with exact Web Audio sound!
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const htmlPath = path.join(root, 'dist', 'index.html');
const outDir = path.join(root, 'out');
fs.mkdirSync(outDir, { recursive: true });
const wavPath = path.join(outDir, 'audio.wav');
const mp4Path = path.join(outDir, 'pelican_ten_worlds.mp4');

const FPS = 24;
const DUR = 90.0;
const TOTAL_FRAMES = Math.round(FPS * DUR); // 2160
const PORT = 9300 + Math.floor(Math.random() * 400);

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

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
    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          const id = nextId++;
          return new Promise((res, rej) => {
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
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
      }
    });
    ws.addEventListener('error', reject);
  });
}

// Offline Web Audio renderer injected into the page
const RENDER_AUDIO_EXPR = `(async () => {
  const SR = 44100;
  const DUR = window.C.TOTAL_DUR;
  const oac = new OfflineAudioContext(2, Math.floor(SR * DUR), SR);

  const comp = oac.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 4;
  const master = oac.createGain();
  master.gain.value = 0.78;
  master.connect(comp);
  comp.connect(oac.destination);

  // White noise buffer (2s)
  const noiseBuf = oac.createBuffer(1, SR * 2, SR);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  // Reverb IR (1.4s)
  const revLen = Math.floor(SR * 1.4);
  const revBuf = oac.createBuffer(2, revLen, SR);
  for (let ch = 0; ch < 2; ch++) {
    const d = revBuf.getChannelData(ch);
    for (let i = 0; i < revLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / revLen, 2.8) * 0.35;
  }
  const reverb = oac.createConvolver();
  reverb.buffer = revBuf;
  const revGain = oac.createGain();
  revGain.gain.value = 0.24;
  reverb.connect(revGain);
  revGain.connect(master);

  // Ambience beds
  function mkAmb(freq, type, q) {
    const src = oac.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    const filt = oac.createBiquadFilter();
    filt.type = type; filt.frequency.value = freq; filt.Q.value = q;
    const g = oac.createGain();
    g.gain.setValueAtTime(0.0001, 0);
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(0);
    return g;
  }
  const stormG = mkAmb(680, 'bandpass', 1.2);
  const wavesG = mkAmb(320, 'lowpass', 0.7);

  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function playNote(midi, dur, gainVal, timbre, t) {
    if (gainVal < 0.004 || midi == null) return;
    const freq = midiToFreq(midi);
    const osc = oac.createOscillator();
    const env = oac.createGain();
    const filt = oac.createBiquadFilter();
    let attack = 0.012, decay = dur * 0.9, wet = false;
    if (timbre === 'marimba') { osc.type = 'triangle'; filt.type = 'lowpass'; filt.frequency.value = 2200; decay = Math.min(dur, 0.22); }
    else if (timbre === 'flute') { osc.type = 'sine'; filt.type = 'lowpass'; filt.frequency.value = 1800; attack = 0.05; wet = true; }
    else if (timbre === 'accordion') { osc.type = 'sawtooth'; filt.type = 'bandpass'; filt.frequency.value = 1100; filt.Q.value = 1.4; attack = 0.025; }
    else if (timbre === 'pluck') { osc.type = 'sawtooth'; filt.type = 'lowpass'; filt.frequency.setValueAtTime(2400, t); filt.frequency.exponentialRampToValueAtTime(340, t + 0.18); decay = 0.24; }
    else if (timbre === 'storm') { osc.type = 'sawtooth'; filt.type = 'lowpass'; filt.frequency.value = 460; attack = 0.08; wet = true; }
    else if (timbre === 'harp') { osc.type = 'triangle'; filt.type = 'lowpass'; filt.frequency.value = 2600; decay = 0.45; wet = true; }
    else if (timbre === 'folk') { osc.type = 'square'; filt.type = 'bandpass'; filt.frequency.value = 1350; filt.Q.value = 2.2; attack = 0.018; }
    else if (timbre === 'brass') { osc.type = 'sawtooth'; filt.type = 'lowpass'; filt.frequency.value = 1400; attack = 0.06; wet = true; }
    else if (timbre === 'musicbox') { osc.type = 'sine'; filt.type = 'highpass'; filt.frequency.value = 300; decay = 0.55; wet = true; }
    else { osc.type = 'sine'; filt.type = 'lowpass'; filt.frequency.value = 4200; decay = 0.6; wet = true; }

    osc.frequency.setValueAtTime(freq, t);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.linearRampToValueAtTime(gainVal, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.03, decay));
    osc.connect(filt); filt.connect(env); env.connect(master);
    if (wet) env.connect(reverb);
    osc.start(t);
    osc.stop(t + Math.max(attack + 0.05, decay + 0.05));
  }

  function playFoley(type, gainVal, t) {
    if (gainVal < 0.005) return;
    if (type === 'tick' || type === 'tabla') {
      const osc = oac.createOscillator(), env = oac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(type === 'tabla' ? 240 : 180, t);
      osc.frequency.exponentialRampToValueAtTime(type === 'tabla' ? 110 : 65, t + 0.09);
      env.gain.setValueAtTime(gainVal, t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      osc.connect(env); env.connect(master);
      osc.start(t); osc.stop(t + 0.11);
    } else if (type === 'bell') {
      playNote(91, 0.35, gainVal * 0.7, 'glockenspiel', t);
      playNote(96, 0.25, gainVal * 0.45, 'glockenspiel', t + 0.06);
    } else if (type === 'thunder') {
      const src = oac.createBufferSource(); src.buffer = noiseBuf;
      const filt = oac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 180;
      const env = oac.createGain();
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(gainVal * 0.9, t + 0.06);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      src.connect(filt); filt.connect(env); env.connect(master);
      src.start(t); src.stop(t + 1.25);
    } else if (type === 'splash') {
      const src = oac.createBufferSource(); src.buffer = noiseBuf;
      const filt = oac.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = 1400; filt.Q.value = 1.5;
      const env = oac.createGain();
      env.gain.setValueAtTime(gainVal * 0.45, t);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      src.connect(filt); filt.connect(env); env.connect(master);
      src.start(t); src.stop(t + 0.18);
    } else if (type === 'owl') {
      const osc = oac.createOscillator(), env = oac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(490, t);
      osc.frequency.exponentialRampToValueAtTime(380, t + 0.32);
      env.gain.setValueAtTime(0.001, t);
      env.gain.linearRampToValueAtTime(gainVal * 0.5, t + 0.05);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
      osc.connect(env); env.connect(reverb);
      osc.start(t); osc.stop(t + 0.4);
    }
  }

  const stepDur = 60 / 112 / 2;
  const speed = window.C.TOTAL_WIDTH / DUR;
  const totalSteps = Math.floor(DUR / stepDur);

  for (let step = 0; step < totalSteps; step++) {
    const t = step * stepDur;
    const wx = window.C.wrapX(t * speed + 240);
    const pos = wx / window.C.WORLD_WIDTH;
    const curIdx = Math.floor(pos) % window.C.NUM_WORLDS;
    const frac = pos - Math.floor(pos);
    const weights = new Float32Array(window.C.NUM_WORLDS);
    const bz = 0.16;
    if (frac < bz) {
      const u = (frac + bz) / (bz * 2);
      weights[curIdx] = Math.sin(u * Math.PI * 0.5);
      weights[window.C.wrapIdx(curIdx - 1)] = Math.cos(u * Math.PI * 0.5);
    } else if (frac > 1 - bz) {
      const u = (frac - (1 - bz)) / (bz * 2);
      weights[curIdx] = Math.cos(u * Math.PI * 0.5);
      weights[window.C.wrapIdx(curIdx + 1)] = Math.sin(u * Math.PI * 0.5);
    } else {
      weights[curIdx] = 1.0;
    }

    stormG.gain.setValueAtTime(weights[4] * 0.15 + 0.0001, t);
    wavesG.gain.setValueAtTime(weights[7] * 0.10 + weights[8] * 0.06 + 0.0001, t);

    for (let i = 0; i < window.C.NUM_WORLDS; i++) {
      const w = weights[i];
      if (w < 0.03) continue;
      const world = window.WORLDS[i];
      if (!world || !world.music) continue;
      const m = world.music;
      const mNote = m.melody[step % m.melody.length];
      const bNote = m.bass[step % m.bass.length];
      if (mNote) playNote(mNote, stepDur * 1.4, 0.16 * w, m.timbre, t);
      if (bNote) playNote(bNote, stepDur * 1.9, 0.12 * w, m.bassTimbre || 'pluck', t);
      if (m.foley && m.foley[step % m.foley.length]) playFoley(m.foley[step % m.foley.length], 0.18 * w, t);
    }
  }

  const rendered = await oac.startRendering();
  const len = rendered.length;
  const L = rendered.getChannelData(0);
  const R = rendered.getChannelData(1);

  // Encode 16-bit PCM WAV
  const buf = new ArrayBuffer(44 + len * 4);
  const view = new DataView(buf);
  function ws(off, s) { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); }
  ws(0, 'RIFF'); view.setUint32(4, 36 + len * 4, true); ws(8, 'WAVE');
  ws(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 2, true);
  view.setUint32(24, SR, true); view.setUint32(28, SR * 4, true); view.setUint16(32, 4, true); view.setUint16(34, 16, true);
  ws(36, 'data'); view.setUint32(40, len * 4, true);
  let p = 44;
  for (let i = 0; i < len; i++) {
    const sl = Math.max(-1, Math.min(1, L[i]));
    const sr = Math.max(-1, Math.min(1, R[i]));
    view.setInt16(p, sl < 0 ? sl * 0x8000 : sl * 0x7fff, true); p += 2;
    view.setInt16(p, sr < 0 ? sr * 0x8000 : sr * 0x7fff, true); p += 2;
  }
  const bytes = new Uint8Array(buf);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
})()`;

(async () => {
  const t0 = Date.now();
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
    await sleep(1000);

    console.log('1/2 Rendering 90s stereo Web Audio track...');
    const audioRes = await cdp.send('Runtime.evaluate', {
      expression: RENDER_AUDIO_EXPR,
      awaitPromise: true,
      returnByValue: true,
    });
    if (audioRes.exceptionDetails) throw new Error(audioRes.exceptionDetails.text);
    fs.writeFileSync(wavPath, Buffer.from(audioRes.result.value, 'base64'));
    console.log(`Audio rendered (${(fs.statSync(wavPath).size / 1024 / 1024).toFixed(1)} MB) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

    console.log(`2/2 Rendering ${TOTAL_FRAMES} frames (1920x1080 @ ${FPS}fps) -> MP4...`);
    const ff = spawn('ffmpeg', [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', String(FPS),
      '-i', 'pipe:0',
      '-i', wavPath,
      '-c:v', 'libx264',
      '-profile:v', 'high',
      '-level', '4.1',
      '-pix_fmt', 'yuv420p',
      '-crf', '18',
      '-preset', 'fast',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-movflags', '+faststart',
      '-shortest',
      mp4Path,
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let ffErr = '';
    ff.stderr.on('data', (d) => { ffErr += d.toString(); });
    const ffDone = new Promise((res, rej) => {
      ff.on('close', (code) => code === 0 ? res() : rej(new Error(`ffmpeg exit ${code}: ${ffErr.slice(-400)}`)));
    });

    for (let f = 0; f < TOTAL_FRAMES; f++) {
      const t = f / FPS;
      const res = await cdp.send('Runtime.evaluate', {
        expression: `window.__RENDER_AT(${t.toFixed(5)}, true); document.getElementById('stage').toDataURL('image/jpeg', 0.92).slice(23)`,
        returnByValue: true,
      });
      const buf = Buffer.from(res.result.value, 'base64');
      if (!ff.stdin.write(buf)) {
        await new Promise((r) => ff.stdin.once('drain', r));
      }
      if ((f + 1) % 240 === 0) {
        console.log(`  frame ${f + 1}/${TOTAL_FRAMES} (${(((f + 1) / TOTAL_FRAMES) * 100).toFixed(0)}%)`);
      }
    }
    ff.stdin.end();
    await ffDone;
    cdp.close();
    fs.unlinkSync(wavPath);
    console.log(`Done! ${mp4Path} (${(fs.statSync(mp4Path).size / 1024 / 1024).toFixed(1)} MB) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  } finally {
    chrome.kill('SIGKILL');
  }
})();
