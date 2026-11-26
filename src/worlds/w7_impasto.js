// World 7: Impasto Sunset Coast — Thick Oil Brushwork Golden Cliffside (Van Gogh / Sorolla)
(function (G) {
  'use strict';

  const WORLD_IDX = 7;
  const PAD = 64; // Extra margin on each side so torn-paper seams never clip to blank space
  const HORIZON_Y = 520;
  const SUN_X = 920;
  const SUN_Y = 468;

  let bgCanvas = null;
  let shimmers = [];
  let gulls = [];
  let motes = [];
  let fgFlowers = [];

  function worldRoadY(lx) {
    return G.C.roadY(WORLD_IDX * G.C.WORLD_WIDTH + lx);
  }

  // Thick oil-paint impasto dab: dark pigment under-edge + main loaded stroke + sunlit top ridge
  function impastoDab(ctx, x, y, len, thick, angle, color, highlight, shadow) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const hl = len * 0.5;

    if (shadow) {
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.roundRect(-hl, -thick * 0.35 + 1.8, len, thick * 0.85, thick * 0.45);
      ctx.fill();
    }

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-hl, -thick * 0.5, len, thick, thick * 0.48);
    ctx.fill();

    if (highlight) {
      ctx.fillStyle = highlight;
      ctx.beginPath();
      ctx.roundRect(-hl * 0.82, -thick * 0.44, len * 0.78, thick * 0.36, thick * 0.2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Windswept cypress / Mediterranean umbrella pine built from swirling impasto strokes
  function drawImpastoTree(ctx, x, baseY, height, kind, rng) {
    ctx.save();
    ctx.translate(x, baseY);

    if (kind === 'cypress') {
      // Flame-like Van Gogh cypress leaning slightly right in coastal breeze
      const layers = 26;
      for (let i = 0; i < layers; i++) {
        const u = i / layers;
        const ty = -u * height;
        const lean = u * u * 18;
        const w = Math.sin(Math.pow(u, 0.7) * Math.PI) * (height * 0.22) + 8;
        const cols = ['#1f3a36', '#2b5244', '#39694b', '#1c2f3b'];
        const col = cols[i % cols.length];
        impastoDab(
          ctx,
          lean + (rng() - 0.5) * w * 0.7,
          ty,
          24 + rng() * 18,
          9 + rng() * 5,
          -Math.PI * 0.42 + (rng() - 0.5) * 0.45,
          col,
          u > 0.35 && rng() < 0.45 ? 'rgba(255, 206, 108, 0.42)' : null,
          '#132124'
        );
      }
      // Golden sunlit rim along sun-facing edge
      for (let i = 3; i < layers - 2; i += 2) {
        const u = i / layers;
        const ty = -u * height;
        const lean = u * u * 18;
        const side = x > SUN_X ? -1 : 1;
        const w = Math.sin(Math.pow(u, 0.7) * Math.PI) * (height * 0.22);
        impastoDab(ctx, lean + side * w * 0.6, ty, 18, 5, -Math.PI * 0.46, '#f5b849', '#ffe8a3', null);
      }
    } else {
      // Windswept coastal umbrella pine
      // Curved textured trunk
      ctx.strokeStyle = '#4f352c';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(10, -height * 0.48, 22, -height * 0.78);
      ctx.stroke();
      ctx.strokeStyle = '#d9934c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-3, -4);
      ctx.quadraticCurveTo(7, -height * 0.48, 19, -height * 0.78);
      ctx.stroke();

      // Broad layered pine canopy of horizontal oil dabs
      const crownX = 24;
      const crownY = -height * 0.82;
      const palette = ['#23453c', '#335c45', '#467048', '#2a4a4d'];
      for (let i = 0; i < 36; i++) {
        const a = rng() * Math.PI * 2;
        const rx = Math.cos(a) * (32 + rng() * 48);
        const ry = Math.sin(a) * (10 + rng() * 20);
        const isTop = ry < -4;
        impastoDab(
          ctx,
          crownX + rx,
          crownY + ry,
          26 + rng() * 20,
          9 + rng() * 5,
          (rng() - 0.5) * 0.32 - 0.08,
          palette[i % palette.length],
          isTop ? 'rgba(255, 212, 118, 0.48)' : null,
          '#162926'
        );
      }
    }
    ctx.restore();
  }

  // Distant rocky headland and red-and-white coastal lighthouse on the right
  function drawHeadlandAndLighthouse(ctx, rng) {
    // Craggy coastal headland jutting out over the ocean horizon
    ctx.beginPath();
    ctx.moveTo(1410, HORIZON_Y + 34);
    ctx.quadraticCurveTo(1485, HORIZON_Y - 12, 1575, HORIZON_Y - 26);
    ctx.lineTo(1715, HORIZON_Y - 34);
    ctx.quadraticCurveTo(1830, HORIZON_Y - 20, 1984, HORIZON_Y + 8);
    ctx.lineTo(1984, HORIZON_Y + 75);
    ctx.lineTo(1410, HORIZON_Y + 75);
    ctx.closePath();
    ctx.fillStyle = '#4e3959';
    ctx.fill();

    // Impasto cliff strokes (violet shadow + warm amber sunlit rock faces)
    for (let i = 0; i < 55; i++) {
      const rx = 1435 + rng() * 520;
      const ry = HORIZON_Y - 24 + rng() * 72;
      const lit = rx < 1660 || ry < HORIZON_Y - 2;
      impastoDab(
        ctx,
        rx,
        ry,
        24 + rng() * 26,
        9 + rng() * 5,
        (rng() - 0.5) * 0.4,
        lit ? '#9c5e56' : '#4a3557',
        lit ? '#f2b068' : null,
        '#2e2038'
      );
    }

    // Classic tapered red-and-white striped lighthouse at lx = 1658
    const lx = 1658;
    const baseY = HORIZON_Y - 28;
    const towerH = 122;
    const stripes = 5;

    for (let s = 0; s < stripes; s++) {
      const u0 = s / stripes;
      const u1 = (s + 1) / stripes;
      const y0 = baseY - u0 * towerH;
      const y1 = baseY - u1 * towerH;
      const w0 = 20 - u0 * 7;
      const w1 = 20 - u1 * 7;
      ctx.beginPath();
      ctx.moveTo(lx - w0, y0);
      ctx.lineTo(lx + w0, y0);
      ctx.lineTo(lx + w1, y1);
      ctx.lineTo(lx - w1, y1);
      ctx.closePath();
      ctx.fillStyle = s % 2 === 0 ? '#f7eedc' : '#cf382b';
      ctx.fill();

      // Sunlit golden rim on left edge
      ctx.fillStyle = s % 2 === 0 ? '#fff9e6' : '#f26a44';
      ctx.fillRect(lx - w0, y1, 5, y0 - y1);
      // Cool violet shadow on right edge
      ctx.fillStyle = 'rgba(54, 34, 68, 0.35)';
      ctx.fillRect(lx + w1 * 0.4, y1, w0 * 0.6, y0 - y1);
    }

    // Gallery rail & glowing lantern room
    const topY = baseY - towerH;
    ctx.fillStyle = '#3d2a3d';
    ctx.fillRect(lx - 17, topY - 4, 34, 6);
    ctx.fillStyle = '#fff5b8';
    ctx.fillRect(lx - 10, topY - 22, 20, 18);
    // Red lantern dome
    ctx.fillStyle = '#c93328';
    ctx.beginPath();
    ctx.arc(lx, topY - 22, 11, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();

    // Small whitewashed keeper's cottage beside lighthouse
    ctx.fillStyle = '#f2dec2';
    ctx.fillRect(lx + 24, baseY - 26, 42, 26);
    ctx.fillStyle = '#b84232';
    ctx.beginPath();
    ctx.moveTo(lx + 19, baseY - 26);
    ctx.lineTo(lx + 45, baseY - 42);
    ctx.lineTo(lx + 71, baseY - 26);
    ctx.closePath();
    ctx.fill();
  }

  // Draw a banking white-and-gold sunlit seagull
  function drawSeagull(ctx, x, y, scale, wingPhase, bank) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(bank);
    ctx.scale(scale, scale);

    const wingY = Math.sin(wingPhase) * 14;
    const tipY = Math.sin(wingPhase - 0.5) * 18;

    // Warm golden under-glow + crisp sunlit cream wings
    ctx.strokeStyle = '#5c4146';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-28, tipY - 2);
    ctx.quadraticCurveTo(-13, -10 + wingY * 0.5, 0, 1);
    ctx.quadraticCurveTo(13, -10 + wingY * 0.5, 28, tipY - 2);
    ctx.stroke();

    ctx.strokeStyle = '#fff8eb';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-27, tipY - 3);
    ctx.quadraticCurveTo(-13, -11 + wingY * 0.5, 0, 0);
    ctx.quadraticCurveTo(13, -11 + wingY * 0.5, 27, tipY - 3);
    ctx.stroke();

    // Rim-lit gold wing edge
    ctx.strokeStyle = '#ffd97d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-22, tipY - 4);
    ctx.quadraticCurveTo(-10, -12 + wingY * 0.5, 0, -1);
    ctx.stroke();

    ctx.restore();
  }

  function init(W, H) {
    const rng = G.U.mulberry32(70707);
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = W + PAD * 2;
    bgCanvas.height = H;
    const ctx = bgCanvas.getContext('2d');
    ctx.save();
    ctx.translate(PAD, 0);

    const x0 = -PAD;
    const x1 = W + PAD;

    // 1. Rich oil underpainting sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
    skyGrad.addColorStop(0.0, '#442b5c');
    skyGrad.addColorStop(0.28, '#8f3f6a');
    skyGrad.addColorStop(0.56, '#d96b57');
    skyGrad.addColorStop(0.82, '#f5a54a');
    skyGrad.addColorStop(1.0, '#ffe184');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(x0, 0, x1 - x0, HORIZON_Y + 6);

    // 2. Hundreds of swirling angled impasto oil-paint dabs across the sky
    const skyBands = [
      { maxY: 160, cols: ['#4b2e66', '#613875', '#7d3e72', '#3c2a5e'], hi: 'rgba(224,142,174,0.34)', sh: '#2d1c42' },
      { maxY: 295, cols: ['#9c436b', '#bf5065', '#d6645a', '#823b6e'], hi: 'rgba(255,184,132,0.38)', sh: '#5c264a' },
      { maxY: 425, cols: ['#e3794b', '#f29544', '#f7b24a', '#d96552'], hi: 'rgba(255,228,150,0.45)', sh: '#9c4338' },
      { maxY: 522, cols: ['#f7b84b', '#ffd063', '#ffe48a', '#f29b4b'], hi: 'rgba(255,250,214,0.55)', sh: '#c97434' },
    ];

    for (let i = 0; i < 620; i++) {
      const sx = x0 + rng() * (x1 - x0);
      const sy = rng() * HORIZON_Y;
      const dx = sx - SUN_X;
      const dy = sy - SUN_Y;
      const dist = Math.hypot(dx, dy);
      // Tangential swirl around the setting sun, flattening near horizon
      const tangent = Math.atan2(dy, dx) + Math.PI * 0.5;
      const swirlWeight = G.U.clamp(1 - dist / 1150, 0.12, 0.92);
      const angle = tangent * swirlWeight + (rng() - 0.5) * 0.28;

      let band = skyBands[3];
      for (let b = 0; b < skyBands.length; b++) {
        if (sy < skyBands[b].maxY) { band = skyBands[b]; break; }
      }
      // Closer to sun -> warmer gold tint
      if (dist < 250) band = skyBands[3];
      else if (dist < 420 && sy > 180) band = skyBands[2];

      const col = band.cols[Math.floor(rng() * band.cols.length)];
      impastoDab(ctx, sx, sy, 28 + rng() * 44, 9 + rng() * 9, angle, col, band.hi, band.sh);
    }

    // 3. Blazing golden setting sun with swirling impasto halo
    const sunGlow = ctx.createRadialGradient(SUN_X, SUN_Y, 18, SUN_X, SUN_Y, 260);
    sunGlow.addColorStop(0, 'rgba(255, 252, 224, 0.95)');
    sunGlow.addColorStop(0.28, 'rgba(255, 224, 122, 0.65)');
    sunGlow.addColorStop(0.65, 'rgba(247, 152, 66, 0.22)');
    sunGlow.addColorStop(1, 'rgba(247, 152, 66, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath(); ctx.arc(SUN_X, SUN_Y, 260, 0, Math.PI * 2); ctx.fill();

    // Thick concentric impasto rings around the sun
    for (let ring = 0; ring < 3; ring++) {
      const r = 68 + ring * 30;
      const count = 14 + ring * 6;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ring * 0.3;
        impastoDab(
          ctx,
          SUN_X + Math.cos(a) * r,
          SUN_Y + Math.sin(a) * r,
          26 + rng() * 14,
          9 + rng() * 4,
          a + Math.PI * 0.5,
          ring === 0 ? '#fff6c2' : ring === 1 ? '#ffe078' : '#f7ba4d',
          '#ffffff',
          null
        );
      }
    }
    ctx.fillStyle = '#fffbe0';
    ctx.beginPath(); ctx.arc(SUN_X, SUN_Y, 54, 0, Math.PI * 2); ctx.fill();

    // 4. Painted ocean below horizon (y = 520..820)
    const seaGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, 840);
    seaGrad.addColorStop(0, '#38547d');
    seaGrad.addColorStop(0.35, '#254470');
    seaGrad.addColorStop(1, '#182f54');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(x0, HORIZON_Y, x1 - x0, 340);

    // Choppy painted sea wave dabs
    const seaCols = ['#1e3b66', '#2b5282', '#396991', '#4d4678', '#22486e'];
    for (let i = 0; i < 340; i++) {
      const wx = x0 + rng() * (x1 - x0);
      const wy = HORIZON_Y + 4 + rng() * 290;
      const depthU = (wy - HORIZON_Y) / 300;
      const len = 24 + depthU * 44 + rng() * 18;
      const thick = 5 + depthU * 6;
      impastoDab(
        ctx,
        wx,
        wy,
        len,
        thick,
        (rng() - 0.5) * 0.1,
        seaCols[Math.floor(rng() * seaCols.length)],
        'rgba(186, 206, 232, 0.22)',
        '#122442'
      );
    }

    // Shimmering golden-white sun reflection path fanning down across the waves
    for (let i = 0; i < 150; i++) {
      const u = rng();
      const wy = HORIZON_Y + 5 + u * 275;
      const spread = 52 + u * 195;
      const wx = SUN_X + (rng() - 0.5) * spread * 2;
      const centerFactor = 1 - Math.abs(wx - SUN_X) / (spread + 1);
      const col = centerFactor > 0.55 ? '#fff6c7' : centerFactor > 0.25 ? '#ffd46b' : '#f2994a';
      impastoDab(
        ctx,
        wx,
        wy,
        22 + u * 42 * (0.5 + centerFactor * 0.6),
        4.5 + u * 5.5,
        (rng() - 0.5) * 0.08,
        col,
        '#ffffff',
        null
      );
    }

    // 5. Distant rocky headland & red-and-white lighthouse on the right
    drawHeadlandAndLighthouse(ctx, rng);

    // 6. Sloped lavender-and-olive coastal hillside rising along G.C.roadY(7*1920 + lx)
    ctx.beginPath();
    ctx.moveTo(x0, H);
    for (let lx = x0; lx <= x1; lx += 16) {
      const ry = worldRoadY(lx) - 34;
      const ridgeWave = Math.sin(lx * 0.0055 + 0.8) * 18 + Math.cos(lx * 0.013) * 8;
      ctx.lineTo(lx, ry - 18 + ridgeWave);
    }
    ctx.lineTo(x1, H);
    ctx.closePath();
    const hillGrad = ctx.createLinearGradient(0, 680, 0, H);
    hillGrad.addColorStop(0, '#6e7340');
    hillGrad.addColorStop(0.35, '#59544f');
    hillGrad.addColorStop(0.7, '#4f3e5c');
    hillGrad.addColorStop(1, '#3b2d4a');
    ctx.fillStyle = hillGrad;
    ctx.fill();

    // Windswept cypress & umbrella pines perched along the coastal ridge behind the road
    const trees = [
      { x: 145, h: 175, kind: 'cypress' },
      { x: 215, h: 138, kind: 'cypress' },
      { x: 430, h: 165, kind: 'pine' },
      { x: 645, h: 148, kind: 'cypress' },
      { x: 1185, h: 172, kind: 'pine' },
      { x: 1425, h: 162, kind: 'cypress' },
      { x: 1490, h: 128, kind: 'cypress' },
      { x: 1785, h: 158, kind: 'pine' },
    ];
    trees.forEach((tr) => {
      const baseY = worldRoadY(tr.x) - 34;
      drawImpastoTree(ctx, tr.x, baseY, tr.h, tr.kind, rng);
    });

    // Rustic wooden cliffside fence posts along the ocean side of the road
    ctx.strokeStyle = '#5c3c2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let lx = x0; lx <= x1; lx += 24) {
      const ry = worldRoadY(lx) - 46;
      if (lx === x0) ctx.moveTo(lx, ry); else ctx.lineTo(lx, ry);
    }
    ctx.stroke();
    ctx.strokeStyle = '#f5b85c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let lx = x0; lx <= x1; lx += 24) {
      const ry = worldRoadY(lx) - 48;
      if (lx === x0) ctx.moveTo(lx, ry); else ctx.lineTo(lx, ry);
    }
    ctx.stroke();

    for (let lx = 20; lx < W; lx += 96) {
      const ry = worldRoadY(lx) - 32;
      ctx.fillStyle = '#4f3328';
      ctx.fillRect(lx - 4, ry - 26, 8, 28);
      ctx.fillStyle = '#e8a856';
      ctx.fillRect(lx - 4, ry - 26, 2.5, 26);
    }

    // 7. Textured impasto coastal gravel road following G.C.roadY(7*1920 + lx)
    ctx.beginPath();
    for (let lx = x0; lx <= x1; lx += 16) {
      const ry = worldRoadY(lx) - 32;
      if (lx === x0) ctx.moveTo(lx, ry); else ctx.lineTo(lx, ry);
    }
    for (let lx = x1; lx >= x0; lx -= 16) {
      const ry = worldRoadY(lx) + 42;
      ctx.lineTo(lx, ry);
    }
    ctx.closePath();
    ctx.fillStyle = '#d49a62';
    ctx.fill();

    // Impasto gravel strokes aligned with the road slope!
    const roadCols = ['#e6b473', '#d48d55', '#f2cf8d', '#b87654', '#9e6b73'];
    for (let i = 0; i < 320; i++) {
      const lx = x0 + rng() * (x1 - x0);
      const ry = worldRoadY(lx);
      const slope = G.C.roadSlope(WORLD_IDX * G.C.WORLD_WIDTH + lx);
      const oy = (rng() - 0.45) * 66;
      const col = roadCols[Math.floor(rng() * roadCols.length)];
      impastoDab(ctx, lx, ry + oy, 22 + rng() * 26, 6 + rng() * 5, slope + (rng() - 0.5) * 0.14, col, 'rgba(255,244,212,0.38)', '#7d4d3e');
    }

    // 8. Foreground lavender-and-olive hillside meadow below the road (y > roadY + 38)
    const meadowCols = ['#5c6e38', '#758240', '#8c6940', '#694b78', '#875c8f', '#465934'];
    for (let i = 0; i < 360; i++) {
      const lx = x0 + rng() * (x1 - x0);
      const minY = worldRoadY(lx) + 38;
      const ly = minY + rng() * (H - minY + 12);
      const slope = G.C.roadSlope(WORLD_IDX * G.C.WORLD_WIDTH + lx);
      const col = meadowCols[Math.floor(rng() * meadowCols.length)];
      impastoDab(ctx, lx, ly, 26 + rng() * 34, 9 + rng() * 7, slope - 0.18 + (rng() - 0.5) * 0.35, col, 'rgba(255,214,128,0.28)', '#2c2238');
    }

    // Static painted wildflower dabs sprinkled across the lower cliffside
    const flowerCols = ['#e84a35', '#f7be38', '#c77dff', '#fff3cf', '#f27935'];
    for (let i = 0; i < 140; i++) {
      const lx = x0 + rng() * (x1 - x0);
      const minY = worldRoadY(lx) + 46;
      const ly = minY + rng() * (H - minY - 12);
      const col = flowerCols[Math.floor(rng() * flowerCols.length)];
      impastoDab(ctx, lx, ly, 10 + rng() * 10, 6 + rng() * 5, rng() * Math.PI, col, '#fff8e0', '#3d2430');
    }

    // 9. Woven oil-canvas texture overlay
    const canvasTex = G.U.getTexture('canvas');
    const pat = ctx.createPattern(canvasTex, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(x0, 0, x1 - x0, H);
    }
    ctx.restore();

    // Initialize animated elements deterministically
    shimmers = [];
    for (let i = 0; i < 65; i++) {
      const u = rng();
      const wy = HORIZON_Y + 10 + u * 255;
      const spread = 45 + u * 210;
      const inColumn = i < 45;
      const lx = inColumn ? SUN_X + (rng() - 0.5) * spread * 2 : rng() * W;
      shimmers.push({
        x: lx,
        y: wy,
        len: 18 + u * 36,
        thick: 3.5 + u * 4,
        speed: 2.2 + rng() * 2.8,
        phase: rng() * Math.PI * 2,
        col: inColumn ? (rng() < 0.55 ? '#fffbe0' : '#ffd873') : '#f7b963',
      });
    }

    gulls = [];
    for (let i = 0; i < 7; i++) {
      gulls.push({
        baseX: 180 + i * 260,
        baseY: 165 + (i % 3) * 85 + rng() * 35,
        speed: 55 + rng() * 38,
        scale: 0.65 + (i % 3) * 0.22,
        phase: rng() * Math.PI * 2,
      });
    }

    motes = [];
    for (let i = 0; i < 36; i++) {
      motes.push({
        baseX: rng() * W,
        baseY: 160 + rng() * 780,
        speedX: 28 + rng() * 34,
        speedY: -8 + rng() * 16,
        r: 2 + rng() * 3.2,
        phase: rng() * Math.PI * 2,
        fg: i >= 20,
      });
    }

    fgFlowers = [];
    for (let i = 0; i < 42; i++) {
      const lx = (i / 42) * W + (rng() - 0.5) * 35;
      const baseY = Math.min(H + 10, worldRoadY(lx) + 75 + rng() * (H - worldRoadY(lx) - 55));
      fgFlowers.push({
        x: lx,
        y: baseY,
        stemH: 36 + rng() * 44,
        col: flowerCols[i % flowerCols.length],
        phase: lx * 0.012 + rng() * 1.4,
        size: 7 + rng() * 6,
      });
    }
  }

  function drawBg(ctx, ox, t, W, H, rig) {
    void rig;
    if (!bgCanvas) init(W, H);

    // 1. Pre-baked impasto oil painting
    ctx.drawImage(bgCanvas, ox - PAD, 0);

    // 2. Gentle pulsing golden sun aura + subtle lighthouse beacon glint
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    ctx.save();
    ctx.globalAlpha = 0.16 + pulse * 0.08;
    const aura = ctx.createRadialGradient(ox + SUN_X, SUN_Y, 30, ox + SUN_X, SUN_Y, 210);
    aura.addColorStop(0, '#fffce0');
    aura.addColorStop(1, 'rgba(255, 210, 100, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(ox + SUN_X, SUN_Y, 210, 0, Math.PI * 2);
    ctx.fill();

    // Lighthouse beacon glint
    const beacon = Math.max(0, Math.sin(t * 1.8));
    if (beacon > 0.05) {
      const bx = ox + 1658;
      const by = HORIZON_Y - 163;
      ctx.globalAlpha = beacon * 0.55;
      const bglow = ctx.createRadialGradient(bx, by, 2, bx, by, 54);
      bglow.addColorStop(0, '#fffbe0');
      bglow.addColorStop(1, 'rgba(255, 226, 130, 0)');
      ctx.fillStyle = bglow;
      ctx.beginPath();
      ctx.arc(bx, by, 54, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Shimmering impasto highlights dancing on the ocean surface
    for (let i = 0; i < shimmers.length; i++) {
      const s = shimmers[i];
      const wave = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      if (wave < 0.25) continue;
      const drift = Math.sin(t * 1.4 + s.phase) * 8;
      ctx.save();
      ctx.globalAlpha = (wave - 0.25) * 1.15;
      ctx.fillStyle = s.col;
      ctx.beginPath();
      ctx.roundRect(
        ox + s.x + drift - s.len * 0.5,
        s.y - s.thick * 0.5,
        s.len * (0.7 + wave * 0.45),
        s.thick,
        s.thick * 0.5
      );
      ctx.fill();
      ctx.restore();
    }

    // 4. White sunlit seagulls banking and gliding alongside the pelican
    const gullSpan = W + 200;
    for (let i = 0; i < gulls.length; i++) {
      const g = gulls[i];
      const rawX = g.baseX + t * g.speed;
      const lx = (((rawX % gullSpan) + gullSpan) % gullSpan) - 100;
      const ly = g.baseY + Math.sin(t * 1.7 + g.phase) * 24;
      const bank = Math.cos(t * 1.7 + g.phase) * 0.18;
      const wingPhase = t * 6.5 + g.phase;
      drawSeagull(ctx, ox + lx, ly, g.scale, wingPhase, bank);
    }

    // 5. Background warm golden dust motes & sea spray
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      if (m.fg) continue;
      const lx = (((m.baseX - t * m.speedX) % W) + W) % W;
      const ly = m.baseY + Math.sin(t * 2.1 + m.phase) * 18;
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t * 3.4 + m.phase);
      ctx.fillStyle = '#ffe9a3';
      ctx.beginPath();
      ctx.arc(ox + lx, ly, m.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFg(ctx, ox, t, W, H, rig) {
    void rig;
    void H;

    // 1. Foreground thick-brushed wildflowers swaying in the ocean breeze
    for (let i = 0; i < fgFlowers.length; i++) {
      const f = fgFlowers[i];
      const sway = Math.sin(t * 2.8 + f.phase) * 14 + Math.sin(t * 5.1 + f.phase * 1.7) * 4;
      const fx = ox + f.x;
      const fy = f.y;
      const tipX = fx + sway;
      const tipY = fy - f.stemH;

      // Painted green stem
      ctx.strokeStyle = '#38522c';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(fx + sway * 0.35, fy - f.stemH * 0.55, tipX, tipY);
      ctx.stroke();

      // Sunlit olive stem highlight
      ctx.strokeStyle = '#9aa84c';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fx - 1, fy);
      ctx.quadraticCurveTo(fx + sway * 0.35 - 1, fy - f.stemH * 0.55, tipX - 1, tipY);
      ctx.stroke();

      // Thick impasto blossom head
      impastoDab(ctx, tipX, tipY, f.size * 2.1, f.size * 1.35, sway * 0.03, f.col, '#fff6d6', '#4a2530');
    }

    // 2. Foreground golden dust motes & sunlit sea spray glints
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      if (!m.fg) continue;
      const lx = (((m.baseX - t * m.speedX * 1.35) % W) + W) % W;
      const ly = m.baseY + Math.sin(t * 2.5 + m.phase) * 20;
      ctx.save();
      ctx.globalAlpha = 0.42 + 0.35 * Math.sin(t * 4.2 + m.phase);
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.arc(ox + lx, ly, m.r * 1.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  G.WORLDS[WORLD_IDX] = {
    id: WORLD_IDX,
    init,
    drawBg,
    drawFg,
    pelicanStyle: {
      mode: 'impasto',
      ink: '#4a3228',
      inkWidth: 1.4,
      jitter: 0.9,
      bodyFill: '#fff8ec',
      bodyShade: '#d9c7d4',
      beakFill: '#f7a531',
      beakPouch: '#d96f24',
      legColor: '#e88a35',
      bikeColor: '#d93d2b',
      tireColor: '#362729',
      spokeColor: '#6e524a',
      basketColor: '#d9a24c',
      scarfColor: '#3466b0',
      scarfStripe: '#ffe6a3',
      rimLight: '#ffd97d',
    },
    music: {
      // Soaring triumphant Bb-major brass melody
      timbre: 'brass',
      bassTimbre: 'brass',
      melody: [
        70, null, 74, 77, 82, null, 81, 79,
        77, null, 74, 75, 77, null, null, null,
        79, null, 82, 81, 79, 77, 74, 72,
        74, null, 77, 75, 74, 72, 70, null,
      ],
      // Lush rolling Bb-major bass (Bb - F - G - Eb - C - F)
      bass: [
        46, null, 53, null, 43, null, 50, null,
        39, null, 46, null, 41, null, 48, 53,
      ],
      // Upbeat coastal swells & shimmering bell accents
      foley: [
        'bell', null, null, null, 'splash', null, null, null,
        null, null, 'bell', null, null, null, 'splash', null,
      ],
    },
  };
})(window);
