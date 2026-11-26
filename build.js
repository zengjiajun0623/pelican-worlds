#!/usr/bin/env node
// Bundles all src/*.js and src/worlds/*.js into a single self-contained offline dist/index.html
const fs = require('fs');
const path = require('path');

const root = __dirname;
const coreFiles = [
  'src/utils.js',
  'src/contract.js',
  'src/pelican.js',
  'src/audio.js',
];
const worldFiles = [
  'src/worlds/w0_crayon.js',
  'src/worlds/w1_sketchbook.js',
  'src/worlds/w2_market.js',
  'src/worlds/w3_woodblock.js',
  'src/worlds/w4_storm.js',
  'src/worlds/w5_watercolor.js',
  'src/worlds/w6_folk.js',
  'src/worlds/w7_impasto.js',
  'src/worlds/w8_harbor.js',
  'src/worlds/w9_chalkboard.js',
];
const tailFiles = ['src/main.js'];

const allFiles = [...coreFiles, ...worldFiles, ...tailFiles];
const missing = allFiles.filter((f) => !fs.existsSync(path.join(root, f)));
if (missing.length) {
  console.error('Missing files:', missing);
  process.exit(1);
}

const bundleJs = allFiles
  .map((f) => `/* === ${f} === */\n` + fs.readFileSync(path.join(root, f), 'utf8'))
  .join('\n\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Pelican Across Ten Worlds — Pure Code Art Piece</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 100%; height: 100%;
    background: #0b0b0d;
    overflow: hidden;
    display: flex; align-items: center; justify-content: center;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    user-select: none;
  }
  #frame {
    position: relative;
    width: 100vw; height: 56.25vw;
    max-height: 100vh; max-width: 177.78vh;
    background: #000;
    box-shadow: 0 24px 80px rgba(0,0,0,0.75);
  }
  canvas { width: 100%; height: 100%; display: block; }
  #play-overlay {
    position: absolute; inset: 0;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    background: rgba(8, 8, 10, 0.42);
    cursor: pointer;
    transition: opacity 0.4s ease;
  }
  #play-overlay.hidden { opacity: 0; pointer-events: none; }
  .play-btn {
    width: 76px; height: 76px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.85);
    background: rgba(15,15,18,0.65);
    display: flex; align-items: center; justify-content: center;
    transition: transform 0.2s ease, background 0.2s ease;
  }
  #play-overlay:hover .play-btn { transform: scale(1.07); background: rgba(25,25,30,0.85); }
  .play-tri {
    width: 0; height: 0; margin-left: 6px;
    border-top: 15px solid transparent;
    border-bottom: 15px solid transparent;
    border-left: 26px solid #fff;
  }
  .play-hint {
    margin-top: 16px; color: rgba(255,255,255,0.82);
    font-size: 13px; letter-spacing: 0.12em; text-transform: uppercase;
  }
  #hud {
    position: absolute; left: 24px; bottom: 20px;
    padding: 8px 14px; border-radius: 8px;
    background: rgba(12, 12, 16, 0.56);
    color: rgba(255,255,255,0.9);
    font-size: 13px; letter-spacing: 0.04em;
    pointer-events: none;
    transition: opacity 0.3s ease;
    min-width: 220px;
  }
  #hud-row { display: flex; justify-content: space-between; gap: 14px; align-items: baseline; }
  #hud-emotion { font-size: 11px; opacity: 0.72; text-transform: uppercase; letter-spacing: 0.1em; }
  #hud-track { height: 2px; background: rgba(255,255,255,0.2); margin-top: 6px; border-radius: 2px; overflow: hidden; }
  #hud-progress { height: 100%; width: 0%; background: #f5efe2; }
</style>
</head>
<body>
<div id="frame">
  <canvas id="stage"></canvas>
  <div id="play-overlay">
    <div class="play-btn"><div class="play-tri"></div></div>
    <div class="play-hint">Play · Space pause · ←/→ worlds · M mute · H hide HUD</div>
  </div>
  <div id="hud">
    <div id="hud-row"><span id="hud-title">1/10 · Crayon Morning</span><span id="hud-emotion">Joyful</span></div>
    <div id="hud-track"><div id="hud-progress"></div></div>
  </div>
</div>
<script>
${bundleJs}
</script>
</body>
</html>`;

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const outPath = path.join(root, 'dist', 'index.html');
fs.writeFileSync(outPath, html, 'utf8');
console.log(`Built ${outPath} (${(html.length / 1024).toFixed(1)} KB)`);
