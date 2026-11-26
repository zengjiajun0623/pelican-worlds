// World 4: Charcoal Tempest — Dramatic monochrome charcoal & wet ink storm
(function (G) {
  'use strict';

  const { lerp, clamp, smoothstep, hash1, mulberry32, getTexture, wobblyLine, wobblyEllipse } = G.U;

  const WORLD_IDX = 4;
  const PAD = 48; // Overdraw margin so torn-paper seams never clip to empty pixels

  let bgCanvas = null;
  let poles = [];
  let trees = [];
  let leaves = [];
  let birds = [];
  let rainBg = [];
  let rainFg = [];
  let fgGrass = [];

  function worldRoadY(lx) {
    return G.C.roadY(WORLD_IDX * G.C.WORLD_WIDTH + lx);
  }

  function init(W, H) {
    const rng = mulberry32(4049);

    // Precompute telegraph poles along the storm road
    poles = [
      { lx: 155, lean: -0.14, h: 255, scale: 0.96 },
      { lx: 560, lean: -0.19, h: 270, scale: 1.02 },
      { lx: 970, lean: -0.16, h: 260, scale: 0.98 },
      { lx: 1385, lean: -0.22, h: 268, scale: 1.0 },
      { lx: 1775, lean: -0.15, h: 252, scale: 0.95 },
    ];

    // Precompute wind-bent silhouetted trees
    trees = [
      { lx: 295, h: 205, lean: -0.32, seed: 11.3, clusters: 5 },
      { lx: 785, h: 235, lean: -0.38, seed: 27.7, clusters: 6 },
      { lx: 1190, h: 185, lean: -0.29, seed: 43.1, clusters: 5 },
      { lx: 1605, h: 225, lean: -0.36, seed: 61.9, clusters: 6 },
    ];

    // Tumbling dark leaves / storm debris
    leaves = [];
    for (let i = 0; i < 22; i++) {
      leaves.push({
        x0: rng() * (W + 300),
        y0: 140 + rng() * 680,
        vx: 260 + rng() * 240,
        amp: 18 + rng() * 36,
        freq: 1.8 + rng() * 2.4,
        phase: rng() * Math.PI * 2,
        size: 5 + rng() * 7,
        rotSpeed: 4 + rng() * 6,
      });
    }

    // Silhouetted storm birds fighting the gale
    birds = [];
    for (let i = 0; i < 6; i++) {
      birds.push({
        x0: 200 + rng() * 1500,
        y0: 160 + rng() * 240,
        speed: 45 + rng() * 40,
        wingFreq: 7.5 + rng() * 3.5,
        phase: rng() * Math.PI * 2,
        scale: 0.7 + rng() * 0.55,
      });
    }

    // Rain layers (slanted right-to-left)
    rainBg = [];
    for (let i = 0; i < 110; i++) {
      rainBg.push({
        x: rng() * (W + 400),
        y: rng() * H,
        len: 46 + rng() * 64,
        speed: 780 + rng() * 360,
        alpha: 0.14 + rng() * 0.2,
        w: 1.0 + rng() * 0.8,
      });
    }
    rainFg = [];
    for (let i = 0; i < 75; i++) {
      rainFg.push({
        x: rng() * (W + 400),
        y: rng() * H,
        len: 75 + rng() * 95,
        speed: 1120 + rng() * 460,
        alpha: 0.22 + rng() * 0.28,
        w: 1.5 + rng() * 1.4,
      });
    }

    // Foreground whipping grass tufts
    fgGrass = [];
    for (let i = 0; i < 68; i++) {
      const lx = -20 + (i / 67) * (W + 40) + (rng() - 0.5) * 26;
      fgGrass.push({
        lx,
        yOff: 46 + rng() * 175,
        h: 34 + rng() * 58,
        blades: 3 + Math.floor(rng() * 3),
        phase: rng() * Math.PI * 2,
        dark: rng() > 0.45,
      });
    }

    // Pre-bake offscreen background
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = W + PAD * 2;
    bgCanvas.height = H;
    const ctx = bgCanvas.getContext('2d');
    ctx.save();
    ctx.translate(PAD, 0);

    // 1. Brooding smudged charcoal storm sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 760);
    skyGrad.addColorStop(0.0, '#222528');
    skyGrad.addColorStop(0.24, '#3a3e43');
    skyGrad.addColorStop(0.54, '#686e73');
    skyGrad.addColorStop(0.78, '#959b9e');
    skyGrad.addColorStop(1.0, '#787e82');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-PAD, 0, W + PAD * 2, H);

    // Broad charcoal smudge streaks across sky
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < 55; i++) {
      const sx = -100 + rng() * (W + 200);
      const sy = rng() * 640;
      const len = 180 + rng() * 380;
      const ang = -0.18 + (rng() - 0.5) * 0.22;
      ctx.strokeStyle = rng() > 0.45 ? 'rgba(30, 33, 36, 0.09)' : 'rgba(175, 180, 184, 0.08)';
      ctx.lineWidth = 22 + rng() * 48;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Sweeping distant diagonal charcoal rain curtains
    ctx.save();
    for (let i = 0; i < 9; i++) {
      const cx = -120 + i * 260 + rng() * 90;
      const g = ctx.createLinearGradient(cx + 140, 120, cx - 220, 740);
      g.addColorStop(0, 'rgba(34, 37, 41, 0.0)');
      g.addColorStop(0.35, 'rgba(38, 41, 45, 0.24)');
      g.addColorStop(0.75, 'rgba(55, 59, 64, 0.16)');
      g.addColorStop(1, 'rgba(65, 70, 74, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, 80);
      ctx.lineTo(cx + 170 + rng() * 90, 80);
      ctx.lineTo(cx - 110, 780);
      ctx.lineTo(cx - 280, 780);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 3. Layered billowing charcoal thunderclouds
    function drawCloudBank(yBase, count, scale, darkCol, lightCol, alpha) {
      for (let i = 0; i < count; i++) {
        const cx = -80 + (i / (count - 1)) * (W + 160) + (rng() - 0.5) * 140;
        const cy = yBase + (rng() - 0.5) * 75;
        const rx = (150 + rng() * 140) * scale;
        const ry = (75 + rng() * 65) * scale;

        // Soft upper billow
        const cg = ctx.createRadialGradient(cx + rx * 0.15, cy - ry * 0.35, rx * 0.12, cx, cy + ry * 0.1, rx * 1.1);
        cg.addColorStop(0, lightCol);
        cg.addColorStop(0.55, darkCol);
        cg.addColorStop(1, 'rgba(30, 33, 36, 0)');
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, -0.06, 0, Math.PI * 2);
        ctx.fill();

        // Charcoal contour scribble along cloud belly
        ctx.strokeStyle = 'rgba(20, 22, 25, 0.28)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy + ry * 0.15, rx * 0.58, 0.25, Math.PI - 0.2);
        ctx.stroke();
        ctx.restore();
      }
    }

    drawCloudBank(175, 11, 1.15, '#4c5156', '#9ba1a5', 0.82);
    drawCloudBank(115, 13, 1.05, '#2b2e33', '#73797e', 0.88);
    drawCloudBank(250, 9, 0.9, '#24272b', '#5d6268', 0.72);

    // 4. Distant dark mountain silhouettes with charcoal slope hatching
    function drawMountainRange(yBase, amp, freq, fillCol, hatchCol, seedOffset) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-PAD, H);
      const pts = [];
      for (let lx = -PAD; lx <= W + PAD; lx += 24) {
        const n1 = G.U.fbm1D(lx * freq + seedOffset, 4);
        const ridge = Math.abs(Math.sin(lx * freq * 1.9 + seedOffset * 0.5));
        const y = yBase - n1 * amp - ridge * (amp * 0.32);
        pts.push([lx, y]);
        ctx.lineTo(lx, y);
      }
      ctx.lineTo(W + PAD, H);
      ctx.closePath();
      ctx.fillStyle = fillCol;
      ctx.fill();

      // Charcoal ridge contour
      ctx.strokeStyle = 'rgba(18, 20, 23, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
        else ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();

      // Diagonal charcoal shading strokes inside mountain
      ctx.clip();
      ctx.strokeStyle = hatchCol;
      ctx.lineWidth = 2.2;
      for (let lx = -PAD; lx < W + PAD + 220; lx += 18) {
        ctx.beginPath();
        ctx.moveTo(lx, yBase - amp * 1.4);
        ctx.lineTo(lx - 130, yBase + 260);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawMountainRange(665, 175, 0.0022, '#575c61', 'rgba(32, 35, 38, 0.14)', 14.2);
    drawMountainRange(745, 130, 0.0031, '#33373b', 'rgba(16, 18, 20, 0.22)', 41.8);

    // 5. Windswept dark moorland behind the road
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-PAD, H);
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      const ry = worldRoadY(lx) - 24 - Math.sin(lx * 0.009) * 10 - (G.U.noise1D(lx * 0.02 + 9) - 0.5) * 12;
      ctx.lineTo(lx, ry);
    }
    ctx.lineTo(W + PAD, H);
    ctx.closePath();
    const moorGrad = ctx.createLinearGradient(0, 740, 0, 860);
    moorGrad.addColorStop(0, '#3e4247');
    moorGrad.addColorStop(1, '#2a2d30');
    ctx.fillStyle = moorGrad;
    ctx.fill();
    ctx.restore();

    // 6. Tilting wooden telegraph poles (wires animated in drawBg)
    for (let i = 0; i < poles.length; i++) {
      const p = poles[i];
      const baseY = worldRoadY(p.lx) - 22;
      ctx.save();
      ctx.translate(p.lx, baseY);
      ctx.rotate(p.lean);

      // Main pole body
      ctx.fillStyle = '#1f2225';
      ctx.beginPath();
      ctx.moveTo(-7 * p.scale, 8);
      ctx.lineTo(-4 * p.scale, -p.h);
      ctx.lineTo(4 * p.scale, -p.h);
      ctx.lineTo(7 * p.scale, 8);
      ctx.closePath();
      ctx.fill();

      // Highlight edge on windward (right) side
      ctx.strokeStyle = 'rgba(148, 154, 158, 0.35)';
      ctx.lineWidth = 1.6;
      wobblyLine(ctx, 4 * p.scale, -p.h + 4, 6 * p.scale, 4, 1.0, i * 19 + 3);

      // Upper & lower crossbars
      ctx.strokeStyle = '#191b1e';
      ctx.lineWidth = 6.5 * p.scale;
      ctx.lineCap = 'round';
      wobblyLine(ctx, -38 * p.scale, -p.h + 26, 38 * p.scale, -p.h + 24, 1.1, i * 13 + 7);
      ctx.lineWidth = 5 * p.scale;
      wobblyLine(ctx, -28 * p.scale, -p.h + 56, 28 * p.scale, -p.h + 54, 1.0, i * 17 + 11);

      // Diagonal brace
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-20 * p.scale, -p.h + 26);
      ctx.lineTo(0, -p.h + 48);
      ctx.lineTo(20 * p.scale, -p.h + 25);
      ctx.stroke();

      // Tiny ceramic insulators
      ctx.fillStyle = '#8b9196';
      for (const ix of [-32, -16, 16, 32]) {
        ctx.fillRect(ix * p.scale - 2, -p.h + 17, 4, 7);
      }
      ctx.restore();
    }

    // 7. Wet charcoal road following G.C.roadY(4*1920 + lx)
    ctx.save();
    ctx.beginPath();
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      const y = worldRoadY(lx) - 22;
      if (lx === -PAD) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    for (let lx = W + PAD; lx >= -PAD; lx -= 16) {
      ctx.lineTo(lx, worldRoadY(lx) + 42);
    }
    ctx.closePath();
    const roadGrad = ctx.createLinearGradient(0, 810, 0, 895);
    roadGrad.addColorStop(0, '#363a3e');
    roadGrad.addColorStop(0.35, '#2a2d30');
    roadGrad.addColorStop(0.7, '#222528');
    roadGrad.addColorStop(1, '#1a1c1f');
    ctx.fillStyle = roadGrad;
    ctx.fill();

    // Wet specular charcoal sheen streaks on road
    ctx.clip();
    for (let i = 0; i < 42; i++) {
      const sx = -40 + rng() * (W + 80);
      const sy = worldRoadY(sx) - 14 + rng() * 48;
      const len = 55 + rng() * 140;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(166, 172, 176, 0.16)' : 'rgba(18, 20, 22, 0.35)';
      ctx.lineWidth = 2 + rng() * 4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len, sy + (rng() - 0.5) * 4);
      ctx.stroke();
    }
    ctx.restore();

    // Hand-drawn charcoal road edge lines
    ctx.strokeStyle = '#151719';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let lx = -PAD; lx <= W + PAD; lx += 18) {
      const y = worldRoadY(lx) - 22 + (hash1(lx * 0.13) - 0.5) * 2.5;
      if (lx === -PAD) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    ctx.stroke();

    // 8. Foreground embankment below road with heavy charcoal hatching
    ctx.save();
    ctx.beginPath();
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      const y = worldRoadY(lx) + 42;
      if (lx === -PAD) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    ctx.lineTo(W + PAD, H);
    ctx.lineTo(-PAD, H);
    ctx.closePath();
    const fgGroundGrad = ctx.createLinearGradient(0, 875, 0, H);
    fgGroundGrad.addColorStop(0, '#26292c');
    fgGroundGrad.addColorStop(0.5, '#1b1d20');
    fgGroundGrad.addColorStop(1, '#111315');
    ctx.fillStyle = fgGroundGrad;
    ctx.fill();

    // Expressive charcoal cross-hatching below road
    ctx.clip();
    ctx.lineCap = 'round';
    for (let lx = -PAD - 80; lx < W + PAD + 260; lx += 13) {
      ctx.strokeStyle = lx % 26 === 0 ? 'rgba(110, 116, 122, 0.15)' : 'rgba(10, 11, 13, 0.42)';
      ctx.lineWidth = 1.6 + (hash1(lx) * 2.2);
      ctx.beginPath();
      ctx.moveTo(lx, 870);
      ctx.lineTo(lx - 140, H + 10);
      ctx.stroke();
    }
    // Secondary opposing hatch
    ctx.strokeStyle = 'rgba(14, 15, 17, 0.25)';
    ctx.lineWidth = 1.5;
    for (let lx = -PAD; lx < W + PAD + 140; lx += 28) {
      ctx.beginPath();
      ctx.moveTo(lx, 880);
      ctx.lineTo(lx + 90, H + 10);
      ctx.stroke();
    }
    ctx.restore();

    // 9. Paper & chalk texture grain across the whole baked canvas
    const paperPat = ctx.createPattern(getTexture('paper'), 'repeat');
    const chalkPat = ctx.createPattern(getTexture('chalk'), 'repeat');
    if (paperPat) {
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = paperPat;
      ctx.fillRect(-PAD, 0, W + PAD * 2, H);
      ctx.restore();
    }
    if (chalkPat) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = chalkPat;
      ctx.fillRect(-PAD, 0, W + PAD * 2, H);
      ctx.restore();
    }

    ctx.restore();
  }

  // Compute periodic dramatic lightning flash envelope (deterministic & loop-safe)
  function getLightningState(t) {
    // 20 cycles over 90s => 4.5s per strike window (2 strikes per 9s world)
    const period = 4.5;
    const cycle = Math.floor(t / period);
    const local = (t % period) / period; // 0..1

    // Double-pulse electric flicker near local = 0.18
    let intensity = 0;
    if (local > 0.14 && local < 0.28) {
      const u = (local - 0.14) / 0.14;
      const p1 = Math.exp(-Math.pow((u - 0.16) * 9.5, 2));
      const p2 = 0.78 * Math.exp(-Math.pow((u - 0.52) * 11.0, 2));
      intensity = clamp(p1 + p2, 0, 1);
    }
    const boltIdx = Math.abs(cycle) % 2;
    return { intensity, boltIdx, seed: cycle * 37.3 + 5.1 };
  }

  function drawLightningBolt(ctx, startX, startY, endY, seed, alpha) {
    ctx.save();
    let x = startX;
    let y = startY;
    const segs = 14;
    const stepY = (endY - startY) / segs;
    const mainPts = [[x, y]];
    const branches = [];

    for (let i = 1; i <= segs; i++) {
      const j = (hash1(seed + i * 11.7) - 0.54) * 58;
      x += j;
      y += stepY;
      mainPts.push([x, y]);

      // Fork branches
      if (i === 4 || i === 7 || i === 10) {
        const dir = i === 7 ? 1 : -1;
        let bx = x, by = y;
        const bPts = [[bx, by]];
        for (let k = 1; k <= 4; k++) {
          bx += dir * (22 + hash1(seed + i * 31 + k * 7) * 34);
          by += stepY * 0.78;
          bPts.push([bx, by]);
        }
        branches.push(bPts);
      }
    }

    function strokeChain(pts, width, color) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
        else ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.stroke();
    }

    // Outer glow + bright core
    strokeChain(mainPts, 11, `rgba(225, 236, 248, ${alpha * 0.28})`);
    strokeChain(mainPts, 4.5, `rgba(245, 250, 255, ${alpha * 0.65})`);
    strokeChain(mainPts, 2.0, `rgba(255, 255, 255, ${alpha * 0.98})`);

    for (let b = 0; b < branches.length; b++) {
      strokeChain(branches[b], 5.5, `rgba(225, 236, 248, ${alpha * 0.2})`);
      strokeChain(branches[b], 1.5, `rgba(252, 254, 255, ${alpha * 0.85})`);
    }
    ctx.restore();
  }

  function drawWindTree(ctx, ox, tree, t) {
    const baseX = ox + tree.lx;
    const baseY = worldRoadY(tree.lx) - 18;
    const gust = Math.sin(t * 3.6 + tree.seed) * 0.1 + Math.sin(t * 7.9 + tree.seed * 1.7) * 0.045;
    const lean = tree.lean - Math.abs(gust) * 0.6 + gust;

    ctx.save();
    ctx.translate(baseX, baseY);

    // Trunk & primary bent boughs
    const topX = Math.sin(lean) * tree.h;
    const topY = -Math.cos(lean) * tree.h;
    const midX = topX * 0.45 + 14;
    const midY = topY * 0.5;

    ctx.strokeStyle = '#181a1d';
    ctx.lineCap = 'round';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.quadraticCurveTo(midX, midY, topX, topY);
    ctx.stroke();

    // Sweeping branches pulled leftward by gale
    ctx.lineWidth = 5.2;
    for (let b = 0; b < 3; b++) {
      const frac = 0.45 + b * 0.22;
      const bx = lerp(0, topX, frac) + 6 * (1 - frac);
      const by = lerp(0, topY, frac);
      const blen = (68 - b * 12);
      const bang = -Math.PI * 0.88 + b * 0.16 + gust * 1.3;
      const ex = bx + Math.cos(bang) * blen;
      const ey = by + Math.sin(bang) * blen;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo((bx + ex) * 0.5, by - 14, ex, ey);
      ctx.stroke();
    }

    // Wind-ripped charcoal foliage puffs streaming left
    for (let c = 0; c < tree.clusters; c++) {
      const u = c / Math.max(1, tree.clusters - 1);
      const cx = topX - 18 - u * 48 + Math.sin(t * 6.5 + tree.seed + c) * 5;
      const cy = topY + 12 + (hash1(tree.seed + c * 9.1) - 0.45) * 62;
      const rx = 38 + hash1(tree.seed + c * 4.3) * 32;
      const ry = 16 + hash1(tree.seed + c * 7.7) * 14;

      ctx.fillStyle = c % 2 === 0 ? 'rgba(25, 28, 31, 0.86)' : 'rgba(42, 46, 50, 0.78)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.18 + gust * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBg(ctx, ox, t, W, H, rig) {
    if (!bgCanvas) init(W, H);

    // 1. Pre-baked charcoal storm backdrop
    ctx.drawImage(bgCanvas, ox - PAD, 0);

    // 2. Periodic lightning cloud illumination & forked bolts
    const lt = getLightningState(t);
    if (lt.intensity > 0.03) {
      const boltLx = lt.boltIdx === 0 ? 520 : 1320;
      const bx = ox + boltLx;
      const glow = ctx.createRadialGradient(bx, 180, 30, bx, 210, 560);
      glow.addColorStop(0, `rgba(240, 246, 252, ${lt.intensity * 0.46})`);
      glow.addColorStop(0.5, `rgba(195, 206, 216, ${lt.intensity * 0.22})`);
      glow.addColorStop(1, 'rgba(160, 170, 180, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(ox - PAD, 0, W + PAD * 2, 720);

      drawLightningBolt(ctx, bx, 85, 620, lt.seed, lt.intensity);
    }

    // 3. Swaying telegraph power lines between leaning poles
    ctx.save();
    ctx.strokeStyle = 'rgba(20, 22, 25, 0.78)';
    ctx.lineWidth = 1.8;
    const wireAnchors = [];
    for (let i = 0; i < poles.length; i++) {
      const p = poles[i];
      const baseY = worldRoadY(p.lx) - 22;
      const cosL = Math.cos(p.lean);
      const sinL = Math.sin(p.lean);
      // Top crossbar endpoints rotated by pole lean
      const yOff = -p.h + 25;
      wireAnchors.push({
        x1: ox + p.lx + (-28 * p.scale) * cosL - yOff * sinL,
        y1: baseY + (-28 * p.scale) * sinL + yOff * cosL,
        x2: ox + p.lx + (28 * p.scale) * cosL - yOff * sinL,
        y2: baseY + (28 * p.scale) * sinL + yOff * cosL,
      });
    }
    // Connect left-edge -> poles -> right-edge
    const allPts = [
      { x1: ox - 60, y1: 585, x2: ox - 60, y2: 595 },
      ...wireAnchors,
      { x1: ox + W + 60, y1: 585, x2: ox + W + 60, y2: 595 },
    ];
    for (let i = 0; i < allPts.length - 1; i++) {
      const a = allPts[i];
      const b = allPts[i + 1];
      const sway1 = Math.sin(t * 4.4 + i * 1.3) * 14 + Math.sin(t * 9.1 + i) * 4;
      const sway2 = Math.sin(t * 4.1 + i * 1.7 + 0.8) * 12 + Math.sin(t * 8.4 + i) * 4;

      ctx.beginPath();
      ctx.moveTo(a.x1, a.y1);
      ctx.quadraticCurveTo((a.x1 + b.x1) * 0.5 - 12, (a.y1 + b.y1) * 0.5 + 48 + sway1, b.x1, b.y1);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(a.x2, a.y2);
      ctx.quadraticCurveTo((a.x2 + b.x2) * 0.5 - 10, (a.y2 + b.y2) * 0.5 + 38 + sway2, b.x2, b.y2);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Wind-bent silhouetted trees
    for (let i = 0; i < trees.length; i++) {
      drawWindTree(ctx, ox, trees[i], t);
    }

    // 5. Silhouetted storm birds fighting the gale
    ctx.save();
    ctx.strokeStyle = '#1b1d20';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      const lx = ((b.x0 - t * b.speed) % (W + 240) + (W + 240)) % (W + 240) - 120;
      const by = b.y0 + Math.sin(t * 2.2 + b.phase) * 16;
      const flap = Math.sin(t * b.wingFreq + b.phase) * 9 * b.scale;
      const wSpan = 16 * b.scale;
      ctx.beginPath();
      ctx.moveTo(ox + lx - wSpan, by - flap);
      ctx.quadraticCurveTo(ox + lx - wSpan * 0.4, by - 5 * b.scale, ox + lx, by);
      ctx.quadraticCurveTo(ox + lx + wSpan * 0.4, by - 5 * b.scale, ox + lx + wSpan, by - flap * 0.85);
      ctx.stroke();
    }
    ctx.restore();

    // 6. Tumbling dark leaves / debris
    ctx.save();
    for (let i = 0; i < leaves.length; i++) {
      const lf = leaves[i];
      const lx = ((lf.x0 - t * lf.vx) % (W + 300) + (W + 300)) % (W + 300) - 150;
      const ly = lf.y0 + Math.sin(t * lf.freq + lf.phase) * lf.amp;
      ctx.save();
      ctx.translate(ox + lx, ly);
      ctx.rotate(t * lf.rotSpeed + lf.phase);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(20, 22, 24, 0.85)' : 'rgba(52, 56, 60, 0.75)';
      ctx.beginPath();
      ctx.ellipse(0, 0, lf.size, lf.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 7. Background slanting charcoal rain sheet
    ctx.save();
    ctx.lineCap = 'round';
    const slantX = -0.36;
    const slantY = 0.93;
    for (let i = 0; i < rainBg.length; i++) {
      const r = rainBg[i];
      const rx = ((r.x - t * r.speed * 0.36) % (W + 400) + (W + 400)) % (W + 400) - 120;
      const ry = ((r.y + t * r.speed * 0.93) % (H + 120)) - 60;
      ctx.strokeStyle = `rgba(210, 216, 220, ${r.alpha})`;
      ctx.lineWidth = r.w;
      ctx.beginPath();
      ctx.moveTo(ox + rx, ry);
      ctx.lineTo(ox + rx + slantX * r.len, ry + slantY * r.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFg(ctx, ox, t, W, H, rig) {
    // 1. Road rain splashes & surface mist
    ctx.save();
    for (let i = 0; i < 30; i++) {
      const phase = (t * 2.8 + i * 0.37) % 1;
      const lx = (hash1(i * 19.3 + Math.floor(t * 2.8 + i * 0.37)) * W);
      const ry = worldRoadY(lx) - 12 + hash1(i * 7.1) * 46;
      const a = (1 - phase) * 0.42;
      ctx.strokeStyle = `rgba(200, 206, 210, ${a})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(ox + lx, ry, 3 + phase * 11, 1.2 + phase * 3.2, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny vertical bounce droplet
      if (phase < 0.5) {
        const up = Math.sin(phase * Math.PI * 2) * 9;
        ctx.beginPath();
        ctx.moveTo(ox + lx, ry);
        ctx.lineTo(ox + lx - 2, ry - up);
        ctx.stroke();
      }
    }

    // Tire spray mist behind pelican when riding through storm
    if (rig && rig.screenX > ox - 120 && rig.screenX < ox + W + 120) {
      const px = rig.screenX;
      const py = rig.groundY;
      for (let i = 0; i < 12; i++) {
        const sp = (t * 3.4 + i * 0.083) % 1;
        const sx = px - 45 - sp * 115;
        const sy = py - 4 - Math.sin(sp * Math.PI) * (16 + (i % 4) * 7);
        const rad = 10 + sp * 26;
        ctx.fillStyle = `rgba(182, 188, 192, ${(1 - sp) * 0.22})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. Heavy foreground slanting charcoal rain streaks
    ctx.save();
    ctx.lineCap = 'round';
    const slantX = -0.38;
    const slantY = 0.925;
    for (let i = 0; i < rainFg.length; i++) {
      const r = rainFg[i];
      const rx = ((r.x - t * r.speed * 0.38) % (W + 400) + (W + 400)) % (W + 400) - 100;
      const ry = ((r.y + t * r.speed * 0.925) % (H + 160)) - 80;
      ctx.strokeStyle = i % 3 === 0
        ? `rgba(24, 27, 30, ${r.alpha})`
        : `rgba(220, 225, 230, ${r.alpha * 0.8})`;
      ctx.lineWidth = r.w;
      ctx.beginPath();
      ctx.moveTo(ox + rx, ry);
      ctx.lineTo(ox + rx + slantX * r.len, ry + slantY * r.len);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Whipping foreground charcoal grass tufts
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < fgGrass.length; i++) {
      const g = fgGrass[i];
      const gx = ox + g.lx;
      const gy = worldRoadY(g.lx) + g.yOff;
      if (gy > H + 40) continue;
      const bend = -0.78 - Math.sin(t * 6.2 + g.phase) * 0.24;
      ctx.strokeStyle = g.dark ? 'rgba(16, 18, 20, 0.85)' : 'rgba(54, 58, 62, 0.7)';
      ctx.lineWidth = 2.6;
      for (let b = 0; b < g.blades; b++) {
        const bx = gx + (b - 1) * 7;
        const bh = g.h * (0.75 + (b % 2) * 0.28);
        const tipX = bx + Math.sin(bend) * bh;
        const tipY = gy - Math.cos(bend) * bh * 0.72;
        ctx.beginPath();
        ctx.moveTo(bx, gy);
        ctx.quadraticCurveTo(bx - bh * 0.25, gy - bh * 0.55, tipX, tipY);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 4. Subtle lightning flash veil across foreground
    const lt = getLightningState(t);
    if (lt.intensity > 0.08) {
      ctx.fillStyle = `rgba(235, 242, 250, ${lt.intensity * 0.14})`;
      ctx.fillRect(ox - PAD, 0, W + PAD * 2, H);
    }
  }

  G.WORLDS[WORLD_IDX] = {
    init,
    drawBg,
    drawFg,
    pelicanStyle: {
      mode: 'charcoal',
      ink: '#17191b',
      inkWidth: 3.4,
      jitter: 2.0,
      bodyFill: '#d8dadb',
      bodyShade: '#9aa0a3',
      beakFill: '#b87a4a',
      beakPouch: '#875432',
      legColor: '#82573c',
      bikeColor: '#8c312b',
      tireColor: '#1a1c1e',
      spokeColor: '#42474a',
      basketColor: '#7a6852',
      scarfColor: '#3f5a78',
      scarfStripe: '#b8c4cf',
      shadowAlpha: 0.35,
    },
    music: {
      timbre: 'storm',
      bassTimbre: 'storm',
      // Brooding C-minor storm motif (eighth-note steps)
      melody: [60, null, 63, 62, 60, null, 55, null, 56, null, 55, 51, 50, null, 55, null],
      // Deep slow C-minor bass
      bass: [36, null, null, null, 36, null, null, null, 32, null, null, null, 31, null, 35, null],
      // Periodic thunder rumble
      foley: [
        'thunder', null, null, null, null, null, null, null,
        null, null, null, null, null, null, null, null,
        'thunder', null, null, null, null, null, null, null,
        null, null, null, null, null, null, null, null,
      ],
    },
  };
})(window);
