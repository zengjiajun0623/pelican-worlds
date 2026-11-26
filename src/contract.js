// Shared timeline, world coordinates, road profile, and torn-paper seam contract
(function (G) {
  'use strict';

  const W = 1920;
  const H = 1080;
  const NUM_WORLDS = 10;
  const WORLD_WIDTH = 1920; // 1 screen width per world
  const WORLD_DUR = 9.0;    // 9 seconds per world -> 90s seamless loop
  const TOTAL_DUR = NUM_WORLDS * WORLD_DUR;
  const TOTAL_WIDTH = NUM_WORLDS * WORLD_WIDTH;
  const PELICAN_SCREEN_X = 680; // Pelican sits slightly left of center so incoming worlds reveal richly

  const WORLD_META = [
    { id: 0, key: 'crayon',     name: 'Crayon Morning',       emotion: 'Joyful' },
    { id: 1, key: 'sketchbook', name: 'Sketchbook Meadow',    emotion: 'Curious' },
    { id: 2, key: 'market',     name: 'Gouache Market',       emotion: 'Lively' },
    { id: 3, key: 'woodblock',  name: 'Woodblock Ridge',      emotion: 'Determined' },
    { id: 4, key: 'storm',      name: 'Charcoal Tempest',     emotion: 'Tense' },
    { id: 5, key: 'watercolor', name: 'After-Rain Willows',   emotion: 'Relief' },
    { id: 6, key: 'folk',       name: 'Folk Tapestry',        emotion: 'Festive' },
    { id: 7, key: 'impasto',    name: 'Impasto Sunset Coast', emotion: 'Triumphant' },
    { id: 8, key: 'harbor',     name: 'Nocturnal Harbor',     emotion: 'Cozy' },
    { id: 9, key: 'chalkboard', name: 'Chalkboard Cosmos',    emotion: 'Wondrous' },
  ];

  function wrapX(x) {
    return ((x % TOTAL_WIDTH) + TOTAL_WIDTH) % TOTAL_WIDTH;
  }

  function wrapIdx(i) {
    return ((i % NUM_WORLDS) + NUM_WORLDS) % NUM_WORLDS;
  }

  // Continuous, loop-safe road elevation across all 10 worlds.
  // Smoothly returns to baseline 835 at every world boundary so transitions are seamless.
  function roadY(worldX) {
    const wx = wrapX(worldX);
    const idx = Math.floor(wx / WORLD_WIDTH);
    const u = (wx - idx * WORLD_WIDTH) / WORLD_WIDTH; // 0..1 within world
    const env = Math.sin(u * Math.PI); // 0 at both edges, 1 in middle
    const env2 = env * env;
    let y = 835;
    if (idx === 0) {
      y -= Math.sin(u * Math.PI * 2) * 8 * env;
    } else if (idx === 3) {
      // Woodblock mountain climb!
      y -= 95 * env2 + Math.sin(u * Math.PI * 3) * 12 * env;
    } else if (idx === 4) {
      // Subtle stormy dip
      y += 14 * env2;
    } else if (idx === 7) {
      // Impasto coastal headland rise
      y -= 68 * env2 + Math.sin(u * Math.PI * 2) * 14 * env;
    } else if (idx === 9) {
      // Gentle rolling starry hill
      y -= 18 * env2;
    }
    return y;
  }

  function roadSlope(worldX) {
    const dx = 12;
    return Math.atan2(roadY(worldX + dx) - roadY(worldX - dx), dx * 2);
  }

  // Deterministic torn-paper seam x-offset (in px) for boundary index `bIdx` (0..NUM_WORLDS-1) at screen y
  function seamOffset(bIdx, y) {
    const seed = wrapIdx(bIdx) * 173.3 + 41.7;
    const coarse = (G.U.fbm1D(y * 0.012 + seed, 3) - 0.5) * 34;
    const fine = (G.U.fbm1D(y * 0.085 + seed * 2.1, 2) - 0.5) * 12;
    const micro = (G.U.hash1(Math.floor(y / 6) + seed * 5.7) - 0.5) * 5;
    return coarse + fine + micro;
  }

  // Precompute torn seam points for fast clipping & border stroke
  const SEAM_STEPS = 120;
  const _seamCache = new Map();
  function getSeamOffsets(bIdx) {
    const k = wrapIdx(bIdx);
    if (_seamCache.has(k)) return _seamCache.get(k);
    const pts = new Float32Array(SEAM_STEPS + 1);
    for (let i = 0; i <= SEAM_STEPS; i++) {
      const y = (i / SEAM_STEPS) * H;
      pts[i] = seamOffset(k, y);
    }
    _seamCache.set(k, pts);
    return pts;
  }

  // Build clip polygon for a world spanning [leftScreenX, rightScreenX] with torn edges
  function traceWorldClip(ctx, leftScreenX, rightScreenX, leftBIdx, rightBIdx) {
    const lPts = getSeamOffsets(leftBIdx);
    const rPts = getSeamOffsets(rightBIdx);
    ctx.beginPath();
    // Left edge top-to-bottom
    for (let i = 0; i <= SEAM_STEPS; i++) {
      const y = (i / SEAM_STEPS) * H;
      const x = leftScreenX + lPts[i];
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    // Right edge bottom-to-top
    for (let i = SEAM_STEPS; i >= 0; i--) {
      const y = (i / SEAM_STEPS) * H;
      const x = rightScreenX + rPts[i];
      ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  // Draw the torn-paper edge (soft shadow + warm white fibrous deckle border)
  function drawTornSeam(ctx, screenX, bIdx) {
    if (screenX < -60 || screenX > W + 60) return;
    const pts = getSeamOffsets(bIdx);

    // 1. Soft cast shadow onto outgoing world (left side)
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= SEAM_STEPS; i++) {
      const y = (i / SEAM_STEPS) * H;
      const x = screenX + pts[i];
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(20, 15, 10, 0.28)';
    ctx.lineWidth = 14;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.filter = 'blur(4px)';
    ctx.stroke();
    ctx.restore();

    // 2. Fibrous white torn-paper edge ribbon
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i <= SEAM_STEPS; i++) {
      const y = (i / SEAM_STEPS) * H;
      const x = screenX + pts[i];
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#f5efe2';
    ctx.lineWidth = 5.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // 3. Crisp inner tear crease
    ctx.strokeStyle = 'rgba(90, 75, 58, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  G.C = {
    W,
    H,
    NUM_WORLDS,
    WORLD_WIDTH,
    WORLD_DUR,
    TOTAL_DUR,
    TOTAL_WIDTH,
    PELICAN_SCREEN_X,
    WORLD_META,
    wrapX,
    wrapIdx,
    roadY,
    roadSlope,
    getSeamOffsets,
    traceWorldClip,
    drawTornSeam,
  };

  G.WORLDS = new Array(NUM_WORLDS);
})(window);
