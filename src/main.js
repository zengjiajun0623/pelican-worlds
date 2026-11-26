// Main Renderer, Seamless Loop Driver, Torn-Paper Compositor, and Cinema UI
(function (G) {
  'use strict';

  const { W, H, NUM_WORLDS, WORLD_WIDTH, TOTAL_DUR, TOTAL_WIDTH, PELICAN_SCREEN_X, wrapX, wrapIdx, traceWorldClip, drawTornSeam } = G.C;

  const canvas = document.getElementById('stage');
  const ctx = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;

  const hudTitle = document.getElementById('hud-title');
  const hudEmotion = document.getElementById('hud-emotion');
  const hudBar = document.getElementById('hud-progress');
  const overlay = document.getElementById('play-overlay');

  let playing = false;
  let simTime = 0;
  let lastTs = null;
  let hudVisible = true;
  let initialized = false;

  function ensureInit() {
    if (initialized) return;
    for (let i = 0; i < NUM_WORLDS; i++) {
      if (G.WORLDS[i] && typeof G.WORLDS[i].init === 'function') {
        G.WORLDS[i].init(W, H);
      }
    }
    initialized = true;
  }

  function renderFrame(t) {
    ensureInit();
    const loopT = ((t % TOTAL_DUR) + TOTAL_DUR) % TOTAL_DUR;
    const speed = TOTAL_WIDTH / TOTAL_DUR; // 213.333 px/s
    // Start so seam 0 enters on the left and World 0 is hero right away
    const pelicanWorldX = wrapX(loopT * speed + 240);
    const camX = pelicanWorldX - PELICAN_SCREEN_X;

    const rig = G.Pelican.computePelicanRig(pelicanWorldX, loopT, PELICAN_SCREEN_X);

    ctx.clearRect(0, 0, W, H);

    // Determine which world segments intersect [camX - 60, camX + W + 60]
    const firstSeg = Math.floor((camX - 60) / WORLD_WIDTH);
    const lastSeg = Math.floor((camX + W + 60) / WORLD_WIDTH);

    // 1. Render each visible world clipped to its torn-paper boundaries (including styled pelican!)
    for (let seg = firstSeg; seg <= lastSeg; seg++) {
      const idx = wrapIdx(seg);
      const world = G.WORLDS[idx];
      if (!world) continue;

      const leftScreenX = seg * WORLD_WIDTH - camX;
      const rightScreenX = (seg + 1) * WORLD_WIDTH - camX;

      ctx.save();
      traceWorldClip(ctx, leftScreenX, rightScreenX, idx, wrapIdx(idx + 1));
      ctx.clip();

      // Local coordinate space: world's own left edge is at leftScreenX
      if (world.drawBg) {
        world.drawBg(ctx, leftScreenX, loopT, W, H, rig);
      }

      // Draw the pelican + bicycle in THIS world's art medium!
      // When crossing a seam, the clip splits the pelican cleanly across both mediums.
      G.Pelican.drawPelican(ctx, rig, world.pelicanStyle);

      if (world.drawFg) {
        world.drawFg(ctx, leftScreenX, loopT, W, H, rig);
      }

      ctx.restore();
    }

    // 2. Draw torn-paper edges between visible worlds
    for (let seg = firstSeg + 1; seg <= lastSeg; seg++) {
      const seamScreenX = seg * WORLD_WIDTH - camX;
      drawTornSeam(ctx, seamScreenX, wrapIdx(seg));
    }

    // 3. Update HUD
    const curIdx = Math.floor(pelicanWorldX / WORLD_WIDTH) % NUM_WORLDS;
    const meta = G.C.WORLD_META[curIdx];
    if (hudTitle && meta) {
      hudTitle.textContent = `${curIdx + 1}/10 · ${meta.name}`;
      hudEmotion.textContent = meta.emotion;
      hudBar.style.width = `${(loopT / TOTAL_DUR) * 100}%`;
    }
  }

  function tick(ts) {
    if (lastTs == null) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    if (playing) {
      simTime = (simTime + dt) % TOTAL_DUR;
      const speed = TOTAL_WIDTH / TOTAL_DUR;
      const pelicanWorldX = wrapX(simTime * speed + 240);
      G.Sound.update(pelicanWorldX, simTime);
    }

    renderFrame(simTime);
    requestAnimationFrame(tick);
  }

  function startPlayback() {
    G.Sound.init();
    playing = true;
    if (overlay) overlay.classList.add('hidden');
  }

  if (overlay) {
    overlay.addEventListener('click', startPlayback);
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      if (!playing) startPlayback();
      else playing = false;
    } else if (e.code === 'ArrowRight') {
      simTime = (simTime + G.C.WORLD_DUR) % TOTAL_DUR;
      renderFrame(simTime);
    } else if (e.code === 'ArrowLeft') {
      simTime = (simTime - G.C.WORLD_DUR + TOTAL_DUR) % TOTAL_DUR;
      renderFrame(simTime);
    } else if (e.code === 'KeyR') {
      simTime = 0;
      renderFrame(simTime);
    } else if (e.code === 'KeyM') {
      G.Sound.setMuted(!G.Sound.muted);
    } else if (e.code === 'KeyH') {
      hudVisible = !hudVisible;
      document.getElementById('hud').style.opacity = hudVisible ? '1' : '0';
    }
  });

  // Deterministic headless render hook for visual audit & contact sheet
  window.__RENDER_AT = function (t, hideUi = true) {
    playing = false;
    simTime = t;
    if (hideUi) {
      if (overlay) overlay.classList.add('hidden');
      const hud = document.getElementById('hud');
      if (hud) hud.style.opacity = '0';
    }
    renderFrame(t);
  };

  // Initial still frame on load
  renderFrame(0.5);
  requestAnimationFrame(tick);
})(window);
