// World 5: After-Rain Willows — Soft impressionist pastel watercolor meadow
(function (G) {
  'use strict';

  const { lerp, clamp, hash1, mulberry32, getTexture, wobblyEllipse } = G.U;

  const WORLD_IDX = 5;
  const PAD = 48; // Overdraw margin so torn-paper seams never show gaps

  let bgCanvas = null;
  let willows = [];
  let puddles = [];
  let mistBands = [];
  let sparkles = [];
  let fgGrass = [];

  function worldRoadY(lx) {
    return G.C.roadY(WORLD_IDX * G.C.WORLD_WIDTH + lx);
  }

  // Soft watercolor wash blob with subtle wet-edge pigment ring
  function watercolorBlob(ctx, cx, cy, rx, ry, fillRgba, rimRgba, seed) {
    ctx.save();
    wobblyEllipse(ctx, cx, cy, rx, ry, Math.min(rx, ry) * 0.14, seed, 26);
    ctx.fillStyle = fillRgba;
    ctx.fill();
    if (rimRgba) {
      ctx.strokeStyle = rimRgba;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function init(W, H) {
    const rng = mulberry32(5057);

    // Precompute weeping willow trees & hanging frond anchors
    willows = [
      { lx: 225, trunkH: 235, crownR: 155, seed: 12.1 },
      { lx: 690, trunkH: 255, crownR: 175, seed: 28.4 },
      { lx: 1155, trunkH: 225, crownR: 148, seed: 44.7 },
      { lx: 1655, trunkH: 260, crownR: 170, seed: 63.2 },
    ].map((w) => {
      const fronds = [];
      const count = 16;
      for (let i = 0; i < count; i++) {
        const u = (i / (count - 1)) * 2 - 1; // -1..1 across crown
        const sx = u * w.crownR * 0.92 + (hash1(w.seed + i * 3.1) - 0.5) * 18;
        const sy = -w.trunkH - 25 + Math.abs(u) * 38 + (hash1(w.seed + i * 7.3) - 0.5) * 20;
        const len = 115 + (1 - Math.abs(u) * 0.4) * 95 + hash1(w.seed + i * 11.7) * 45;
        fronds.push({
          sx,
          sy,
          len,
          phase: hash1(w.seed + i * 5.9) * Math.PI * 2,
          shade: i % 3,
        });
      }
      return Object.assign(w, { fronds });
    });

    // Glistening road puddles
    puddles = [
      { lx: 270, rx: 105, ry: 17, yOff: 12, seed: 5.1 },
      { lx: 650, rx: 132, ry: 20, yOff: 14, seed: 13.7 },
      { lx: 1015, rx: 115, ry: 18, yOff: 10, seed: 24.3 },
      { lx: 1365, rx: 126, ry: 19, yOff: 15, seed: 35.9 },
      { lx: 1705, rx: 96, ry: 16, yOff: 11, seed: 48.2 },
    ];

    // Drifting sunlit post-rain mist ribbons
    mistBands = [
      { x0: 180, y: 545, rx: 280, ry: 36, speed: 14, alpha: 0.24 },
      { x0: 760, y: 590, rx: 320, ry: 42, speed: 18, alpha: 0.2 },
      { x0: 1340, y: 525, rx: 290, ry: 34, speed: 12, alpha: 0.22 },
      { x0: 1780, y: 615, rx: 260, ry: 38, speed: 16, alpha: 0.18 },
    ];

    // Tiny sunlit water-droplet sparkles
    sparkles = [];
    for (let i = 0; i < 42; i++) {
      sparkles.push({
        lx: 30 + rng() * (W - 60),
        y: 360 + rng() * 620,
        r: 2.2 + rng() * 3.4,
        freq: 2.0 + rng() * 2.8,
        phase: rng() * Math.PI * 2,
      });
    }

    // Foreground wispy watercolor grass blades
    fgGrass = [];
    for (let i = 0; i < 64; i++) {
      const lx = -16 + (i / 63) * (W + 32) + (rng() - 0.5) * 24;
      fgGrass.push({
        lx,
        yOff: 52 + rng() * 175,
        h: 36 + rng() * 54,
        blades: 3 + Math.floor(rng() * 3),
        phase: rng() * Math.PI * 2,
        hue: i % 3,
      });
    }

    // Pre-bake offscreen watercolor canvas
    bgCanvas = document.createElement('canvas');
    bgCanvas.width = W + PAD * 2;
    bgCanvas.height = H;
    const ctx = bgCanvas.getContext('2d');
    ctx.save();
    ctx.translate(PAD, 0);

    // 1. Warm cold-press watercolor paper base
    ctx.fillStyle = '#f6f3ea';
    ctx.fillRect(-PAD, 0, W + PAD * 2, H);

    // Clearing sky wash: soft slate-indigo on left -> pale cerulean -> sunlit cream on right
    const skyH = ctx.createLinearGradient(-PAD, 0, W + PAD, 0);
    skyH.addColorStop(0.0, '#99a8be');
    skyH.addColorStop(0.28, '#b6cbe0');
    skyH.addColorStop(0.62, '#cce4f0');
    skyH.addColorStop(1.0, '#f3eed8');
    ctx.fillStyle = skyH;
    ctx.fillRect(-PAD, 0, W + PAD * 2, 740);

    // Vertical luminous mist fade toward horizon
    const skyV = ctx.createLinearGradient(0, 0, 0, 720);
    skyV.addColorStop(0.0, 'rgba(130, 152, 182, 0.24)');
    skyV.addColorStop(0.55, 'rgba(245, 244, 236, 0.16)');
    skyV.addColorStop(1.0, 'rgba(250, 246, 232, 0.72)');
    ctx.fillStyle = skyV;
    ctx.fillRect(-PAD, 0, W + PAD * 2, 720);

    // Soft pastel watercolor sky blooms
    watercolorBlob(ctx, 210, 190, 260, 130, 'rgba(135, 152, 178, 0.22)', null, 1.1);
    watercolorBlob(ctx, 880, 160, 310, 145, 'rgba(176, 212, 232, 0.22)', null, 2.3);
    watercolorBlob(ctx, 1590, 210, 340, 180, 'rgba(252, 242, 206, 0.36)', null, 3.7);

    // 2. Delicate pastel rainbow arcing through the mist
    ctx.save();
    const rbX = 1140;
    const rbY = 890;
    const rbBands = [
      { r: 645, col: 'rgba(240, 162, 172, 0.20)' },
      { r: 627, col: 'rgba(245, 196, 152, 0.20)' },
      { r: 609, col: 'rgba(246, 228, 158, 0.21)' },
      { r: 591, col: 'rgba(172, 222, 184, 0.20)' },
      { r: 573, col: 'rgba(156, 206, 236, 0.20)' },
      { r: 555, col: 'rgba(192, 178, 224, 0.18)' },
    ];
    ctx.lineCap = 'round';
    for (let i = 0; i < rbBands.length; i++) {
      ctx.strokeStyle = rbBands[i].col;
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(rbX, rbY, rbBands[i].r, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Soft puffy white watercolor clouds with wet-edge halos
    const cloudDefs = [
      { x: 240, y: 185, s: 1.05, cool: true },
      { x: 610, y: 140, s: 1.15, cool: false },
      { x: 1030, y: 175, s: 0.95, cool: false },
      { x: 1440, y: 145, s: 1.1, cool: false },
      { x: 1780, y: 205, s: 0.88, cool: false },
    ];
    for (let c = 0; c < cloudDefs.length; c++) {
      const cd = cloudDefs[c];
      const puffs = [
        [-68, 16, 62, 36],
        [-18, -14, 76, 48],
        [44, -4, 68, 42],
        [92, 18, 54, 32],
        [10, 22, 86, 36],
      ];
      // Cool wet-edge halo behind puffs
      for (let p = 0; p < puffs.length; p++) {
        const [dx, dy, rx, ry] = puffs[p];
        watercolorBlob(
          ctx,
          cd.x + dx * cd.s,
          cd.y + dy * cd.s + 6,
          rx * cd.s * 1.07,
          ry * cd.s * 1.07,
          cd.cool ? 'rgba(136, 154, 178, 0.18)' : 'rgba(156, 182, 206, 0.16)',
          'rgba(138, 164, 188, 0.16)',
          c * 17 + p * 3.1
        );
      }
      // Creamy-white watercolor interior
      for (let p = 0; p < puffs.length; p++) {
        const [dx, dy, rx, ry] = puffs[p];
        watercolorBlob(
          ctx,
          cd.x + dx * cd.s,
          cd.y + dy * cd.s,
          rx * cd.s,
          ry * cd.s,
          cd.cool ? 'rgba(244, 245, 247, 0.66)' : 'rgba(253, 251, 244, 0.78)',
          null,
          c * 19 + p * 4.7
        );
      }
    }

    // 4. Distant rolling pastel-green hills
    function drawHillLayer(yBase, amp, freq, topCol, botCol, rimCol, phase) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-PAD, H);
      for (let lx = -PAD; lx <= W + PAD; lx += 24) {
        const y =
          yBase -
          Math.sin(lx * freq + phase) * amp -
          Math.cos(lx * freq * 0.55 + phase * 1.4) * (amp * 0.45);
        ctx.lineTo(lx, y);
      }
      ctx.lineTo(W + PAD, H);
      ctx.closePath();
      const hg = ctx.createLinearGradient(0, yBase - amp * 1.5, 0, yBase + 180);
      hg.addColorStop(0, topCol);
      hg.addColorStop(1, botCol);
      ctx.fillStyle = hg;
      ctx.fill();

      // Delicate watercolor edge line
      ctx.strokeStyle = rimCol;
      ctx.lineWidth = 2.0;
      ctx.stroke();
      ctx.restore();
    }

    drawHillLayer(610, 56, 0.0024, 'rgba(164, 194, 188, 0.68)', 'rgba(182, 208, 194, 0.52)', 'rgba(132, 162, 158, 0.25)', 0.6);
    drawHillLayer(675, 48, 0.0029, 'rgba(156, 196, 152, 0.78)', 'rgba(178, 212, 158, 0.68)', 'rgba(116, 154, 118, 0.26)', 2.1);

    // 5. Tiny red-roofed farmhouse nestled on the distant right hill
    const fhX = 1385;
    const fhY = 626;
    ctx.save();
    ctx.translate(fhX, fhY);
    // Soft shadow beneath house
    ctx.fillStyle = 'rgba(92, 124, 96, 0.28)';
    ctx.beginPath();
    ctx.ellipse(2, 24, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cream farmhouse walls
    ctx.fillStyle = '#f5f0e2';
    ctx.strokeStyle = 'rgba(110, 102, 92, 0.48)';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-22, 0, 44, 24);
    ctx.strokeRect(-22, 0, 44, 24);
    // Warm terracotta red pitched roof
    ctx.fillStyle = '#d46656';
    ctx.beginPath();
    ctx.moveTo(-28, 2);
    ctx.lineTo(0, -17);
    ctx.lineTo(28, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Chimney + tiny wisp
    ctx.fillStyle = '#b85c4e';
    ctx.fillRect(10, -16, 7, 12);
    // Tiny windows & door
    ctx.fillStyle = '#6c7c8c';
    ctx.fillRect(-14, 7, 7, 8);
    ctx.fillRect(7, 7, 7, 8);
    ctx.fillStyle = '#9e765a';
    ctx.fillRect(-3, 11, 6, 13);
    // Tiny watercolor trees beside farmhouse
    watercolorBlob(ctx, -38, 12, 14, 18, 'rgba(122, 168, 118, 0.72)', null, 81.1);
    watercolorBlob(ctx, 38, 14, 12, 16, 'rgba(134, 178, 124, 0.68)', null, 82.4);
    ctx.restore();

    // Near rolling meadow hill behind road
    drawHillLayer(755, 28, 0.0033, 'rgba(166, 206, 144, 0.82)', 'rgba(146, 188, 132, 0.85)', 'rgba(112, 148, 108, 0.24)', 4.2);

    // 6. Weeping willow trunks & upper translucent leaf canopies (drooping fronds animated in drawBg)
    for (let i = 0; i < willows.length; i++) {
      const w = willows[i];
      const baseY = worldRoadY(w.lx) - 24;
      ctx.save();
      ctx.translate(w.lx, baseY);

      // Soft ground shadow wash
      watercolorBlob(ctx, 0, 4, 65, 14, 'rgba(102, 132, 106, 0.26)', null, w.seed + 1);

      // Gnarled watercolor trunk & primary boughs
      ctx.strokeStyle = 'rgba(118, 102, 86, 0.86)';
      ctx.lineCap = 'round';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(-12, -w.trunkH * 0.48, 4, -w.trunkH);
      ctx.stroke();

      // Lighter sunlit bark wash on right edge
      ctx.strokeStyle = 'rgba(166, 148, 126, 0.55)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(5, 2);
      ctx.quadraticCurveTo(-4, -w.trunkH * 0.48, 8, -w.trunkH + 8);
      ctx.stroke();

      // Spreading willow boughs
      ctx.strokeStyle = 'rgba(112, 98, 84, 0.78)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(2, -w.trunkH * 0.78);
      ctx.quadraticCurveTo(-55, -w.trunkH - 12, -w.crownR * 0.65, -w.trunkH + 18);
      ctx.moveTo(4, -w.trunkH * 0.82);
      ctx.quadraticCurveTo(60, -w.trunkH - 16, w.crownR * 0.68, -w.trunkH + 14);
      ctx.stroke();

      // Layered translucent watercolor leaf canopy clouds
      const canopyPuffs = [
        [-w.crownR * 0.48, -w.trunkH - 12, w.crownR * 0.52, 68, 'rgba(128, 178, 124, 0.46)'],
        [w.crownR * 0.44, -w.trunkH - 16, w.crownR * 0.54, 70, 'rgba(148, 194, 134, 0.44)'],
        [0, -w.trunkH - 42, w.crownR * 0.66, 78, 'rgba(168, 208, 144, 0.48)'],
        [18, -w.trunkH - 52, w.crownR * 0.45, 52, 'rgba(202, 224, 162, 0.42)'],
      ];
      for (let p = 0; p < canopyPuffs.length; p++) {
        const [px, py, rx, ry, col] = canopyPuffs[p];
        watercolorBlob(ctx, px, py, rx, ry, col, 'rgba(104, 146, 108, 0.16)', w.seed + p * 7.3);
      }
      ctx.restore();
    }

    // 7. Wet pale-gray watercolor road along G.C.roadY(5*1920 + lx)
    ctx.save();
    ctx.beginPath();
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      const y = worldRoadY(lx) - 22;
      if (lx === -PAD) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    for (let lx = W + PAD; lx >= -PAD; lx -= 16) {
      ctx.lineTo(lx, worldRoadY(lx) + 44);
    }
    ctx.closePath();
    const roadGrad = ctx.createLinearGradient(0, 810, 0, 885);
    roadGrad.addColorStop(0, '#cfd5dc');
    roadGrad.addColorStop(0.5, '#dde1e5');
    roadGrad.addColorStop(1, '#c4cbd2');
    ctx.fillStyle = roadGrad;
    ctx.fill();

    // Soft feathered watercolor border lines on road
    ctx.strokeStyle = 'rgba(126, 140, 148, 0.35)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Soft wet road washes
    ctx.clip();
    for (let i = 0; i < 26; i++) {
      const sx = -20 + rng() * (W + 40);
      const sy = worldRoadY(sx) - 12 + rng() * 44;
      watercolorBlob(
        ctx,
        sx,
        sy,
        55 + rng() * 80,
        10 + rng() * 12,
        rng() > 0.5 ? 'rgba(246, 248, 250, 0.25)' : 'rgba(164, 178, 194, 0.2)',
        null,
        i * 9.3
      );
    }
    ctx.restore();

    // 8. Glistening sky-reflecting puddles on the wet road
    for (let i = 0; i < puddles.length; i++) {
      const p = puddles[i];
      const py = worldRoadY(p.lx) + p.yOff;
      ctx.save();
      wobblyEllipse(ctx, p.lx, py, p.rx, p.ry, 3.5, p.seed, 28);
      const pg = ctx.createLinearGradient(p.lx - p.rx, py - p.ry, p.lx + p.rx, py + p.ry);
      pg.addColorStop(0, 'rgba(168, 206, 232, 0.72)');
      pg.addColorStop(0.52, 'rgba(222, 238, 248, 0.84)');
      pg.addColorStop(1, 'rgba(248, 242, 218, 0.74)');
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(116, 146, 172, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    // 9. Soft watercolor meadow grass below road
    ctx.save();
    ctx.beginPath();
    for (let lx = -PAD; lx <= W + PAD; lx += 16) {
      const y = worldRoadY(lx) + 44;
      if (lx === -PAD) ctx.moveTo(lx, y);
      else ctx.lineTo(lx, y);
    }
    ctx.lineTo(W + PAD, H);
    ctx.lineTo(-PAD, H);
    ctx.closePath();
    const fgGrad = ctx.createLinearGradient(0, 875, 0, H);
    fgGrad.addColorStop(0, '#a7cc94');
    fgGrad.addColorStop(0.5, '#8db982');
    fgGrad.addColorStop(1, '#75a374');
    ctx.fillStyle = fgGrad;
    ctx.fill();

    // Layered watercolor grass blooms & tiny pastel wildflowers
    ctx.clip();
    for (let i = 0; i < 32; i++) {
      const bx = -20 + rng() * (W + 40);
      const by = 890 + rng() * 190;
      watercolorBlob(
        ctx,
        bx,
        by,
        75 + rng() * 95,
        28 + rng() * 34,
        i % 2 === 0 ? 'rgba(196, 222, 158, 0.28)' : 'rgba(104, 152, 114, 0.24)',
        null,
        200 + i * 5.7
      );
    }
    const flowerCols = ['#f8e592', '#f7f4ec', '#d4c2ea', '#f4bac4'];
    for (let i = 0; i < 65; i++) {
      const fx = rng() * W;
      const fy = worldRoadY(fx) + 56 + rng() * 160;
      ctx.fillStyle = flowerCols[i % flowerCols.length];
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5 + rng() * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 10. Cold-press watercolor paper tooth overlay
    const paperPat = ctx.createPattern(getTexture('paper'), 'repeat');
    if (paperPat) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = paperPat;
      ctx.fillRect(-PAD, 0, W + PAD * 2, H);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBg(ctx, ox, t, W, H, rig) {
    if (!bgCanvas) init(W, H);

    // 1. Pre-baked pastel watercolor backdrop
    ctx.drawImage(bgCanvas, ox - PAD, 0);

    // 2. Drifting sunlit post-rain mist ribbons
    ctx.save();
    for (let i = 0; i < mistBands.length; i++) {
      const m = mistBands[i];
      const lx = ((m.x0 + t * m.speed) % (W + 500)) - 250;
      const mg = ctx.createRadialGradient(ox + lx, m.y, 12, ox + lx, m.y, m.rx);
      mg.addColorStop(0, `rgba(252, 250, 242, ${m.alpha})`);
      mg.addColorStop(0.6, `rgba(232, 242, 248, ${m.alpha * 0.5})`);
      mg.addColorStop(1, 'rgba(232, 242, 248, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(ox + lx, m.y, m.rx, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Gently swaying weeping willow fronds
    const frondCols = [
      'rgba(120, 168, 118, 0.56)',
      'rgba(144, 190, 130, 0.52)',
      'rgba(170, 208, 146, 0.48)',
    ];
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < willows.length; i++) {
      const w = willows[i];
      const baseX = ox + w.lx;
      const baseY = worldRoadY(w.lx) - 24;

      for (let f = 0; f < w.fronds.length; f++) {
        const fr = w.fronds[f];
        const sx = baseX + fr.sx;
        const sy = baseY + fr.sy;
        const sway = Math.sin(t * 1.35 + fr.phase) * 16 + Math.sin(t * 2.6 + fr.phase * 1.4) * 5;
        const ex = sx + sway;
        const ey = sy + fr.len;
        const cpx = sx + sway * 0.38;
        const cpy = sy + fr.len * 0.55;

        ctx.strokeStyle = frondCols[fr.shade];
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(cpx, cpy, ex, ey);
        ctx.stroke();

        // Delicate translucent willow leaf dabs along frond
        ctx.fillStyle = frondCols[fr.shade];
        for (let k = 1; k <= 5; k++) {
          const u = k / 5.5;
          const inv = 1 - u;
          const lx = inv * inv * sx + 2 * inv * u * cpx + u * u * ex;
          const ly = inv * inv * sy + 2 * inv * u * cpy + u * u * ey;
          ctx.beginPath();
          ctx.ellipse(lx + (k % 2 === 0 ? 4 : -4), ly, 6.5, 2.3, 1.25 + sway * 0.012, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();

    // 4. Shimmering puddle ripples & inverted pelican reflection smear
    for (let i = 0; i < puddles.length; i++) {
      const p = puddles[i];
      const px = ox + p.lx;
      const py = worldRoadY(p.lx) + p.yOff;

      ctx.save();
      wobblyEllipse(ctx, px, py, p.rx, p.ry, 3.2, p.seed, 24);
      ctx.clip();

      // Subtle inverted red/white watercolor reflection smear when pelican rides over puddle
      if (rig) {
        const dx = rig.screenX - px;
        if (Math.abs(dx) < p.rx + 95) {
          const proximity = clamp(1 - Math.abs(dx) / (p.rx + 95), 0, 1);
          const rx = rig.screenX;
          const rip = Math.sin(t * 6.5 + i * 2.1) * 4;

          // Red bicycle watercolor smear
          ctx.fillStyle = `rgba(217, 83, 68, ${0.24 * proximity})`;
          ctx.beginPath();
          ctx.ellipse(rx + rip, py + 2, 54, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          // Creamy white pelican body smear
          ctx.fillStyle = `rgba(250, 249, 245, ${0.38 * proximity})`;
          ctx.beginPath();
          ctx.ellipse(rx + 6 - rip * 0.8, py + 7, 42, 11, 0, 0, Math.PI * 2);
          ctx.fill();

          // Blue scarf & golden beak hints
          ctx.fillStyle = `rgba(73, 120, 184, ${0.22 * proximity})`;
          ctx.beginPath();
          ctx.ellipse(rx - 32 + rip, py + 5, 24, 5, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(240, 171, 84, ${0.24 * proximity})`;
          ctx.beginPath();
          ctx.ellipse(rx + 42 - rip, py + 6, 18, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soft expanding concentric water ripples
      const rPhase = (t * 0.55 + i * 0.27) % 1;
      const rAlpha = Math.sin(rPhase * Math.PI) * 0.45;
      ctx.strokeStyle = `rgba(255, 255, 255, ${rAlpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(px - p.rx * 0.22, py, 6 + rPhase * 34, 1.5 + rPhase * 7.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      const rPhase2 = (t * 0.55 + i * 0.27 + 0.5) % 1;
      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.sin(rPhase2 * Math.PI) * 0.36})`;
      ctx.beginPath();
      ctx.ellipse(px + p.rx * 0.26, py + 2, 5 + rPhase2 * 28, 1.2 + rPhase2 * 6.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Gentle sunlit shimmer line
      const shimX = px + Math.sin(t * 1.4 + i) * p.rx * 0.35;
      ctx.strokeStyle = 'rgba(255, 254, 248, 0.52)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(shimX - 24, py - 3);
      ctx.lineTo(shimX + 24, py - 3);
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawFg(ctx, ox, t, W, H, rig) {
    // 1. Delicate tire puddle droplets when pelican rides across a puddle
    if (rig) {
      for (let i = 0; i < puddles.length; i++) {
        const p = puddles[i];
        const px = ox + p.lx;
        if (Math.abs(rig.screenX - px) < p.rx + 25) {
          ctx.save();
          for (let d = 0; d < 6; d++) {
            const sp = (t * 3.2 + d * 0.167) % 1;
            const dx = rig.screenX - 38 - sp * 48 + (d % 2) * 14;
            const dy = rig.groundY - 2 - Math.sin(sp * Math.PI) * (18 + (d % 3) * 8);
            ctx.fillStyle = `rgba(235, 246, 255, ${(1 - sp) * 0.72})`;
            ctx.beginPath();
            ctx.arc(dx, dy, 2.2 + (1 - sp) * 2.0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          break;
        }
      }
    }

    // 2. Tiny sunlit water-droplet sparkles
    ctx.save();
    for (let i = 0; i < sparkles.length; i++) {
      const s = sparkles[i];
      const twinkle = Math.max(0, Math.sin(t * s.freq + s.phase));
      const a = twinkle * twinkle * 0.85;
      if (a < 0.05) continue;
      const sx = ox + s.lx;
      const sy = s.y + Math.sin(t * 0.9 + s.phase) * 4;
      const r = s.r * (0.6 + twinkle * 0.6);

      ctx.strokeStyle = `rgba(255, 253, 240, ${a})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx - r * 1.8, sy);
      ctx.lineTo(sx + r * 1.8, sy);
      ctx.moveTo(sx, sy - r * 1.8);
      ctx.lineTo(sx, sy + r * 1.8);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 250, ${a * 0.9})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Foreground wispy watercolor grass blades nodding in the breeze
    const grassCols = [
      'rgba(104, 152, 108, 0.58)',
      'rgba(128, 176, 118, 0.54)',
      'rgba(154, 196, 132, 0.5)',
    ];
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < fgGrass.length; i++) {
      const g = fgGrass[i];
      const gx = ox + g.lx;
      const gy = worldRoadY(g.lx) + g.yOff;
      if (gy > H + 40) continue;
      const sway = Math.sin(t * 1.6 + g.phase) * 0.16;
      ctx.strokeStyle = grassCols[g.hue];
      ctx.lineWidth = 2.4;
      for (let b = 0; b < g.blades; b++) {
        const bx = gx + (b - 1) * 7;
        const bh = g.h * (0.78 + (b % 2) * 0.25);
        const tilt = (b - 1) * 0.18 + sway;
        const tipX = bx + Math.sin(tilt) * bh;
        const tipY = gy - Math.cos(tilt) * bh;
        ctx.beginPath();
        ctx.moveTo(bx, gy);
        ctx.quadraticCurveTo(bx + tilt * bh * 0.35, gy - bh * 0.55, tipX, tipY);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  G.WORLDS[WORLD_IDX] = {
    init,
    drawBg,
    drawFg,
    pelicanStyle: {
      mode: 'watercolor',
      ink: '#4a5258',
      inkWidth: 1.8,
      jitter: 1.3,
      bodyFill: '#faf9f5',
      bodyShade: '#d5e0e6',
      beakFill: '#f0ab54',
      beakPouch: '#d98443',
      legColor: '#db8a4c',
      bikeColor: '#d95344',
      tireColor: '#4c545c',
      spokeColor: '#7e8891',
      basketColor: '#cfa66f',
      scarfColor: '#4978b8',
      scarfStripe: '#e8f2fa',
      shadowAlpha: 0.14,
    },
    music: {
      timbre: 'harp',
      bassTimbre: 'harp',
      // Peaceful A-major / Lydian (D# = 75) harp arpeggios
      melody: [69, 73, 76, 81, 78, 76, 75, 76, 69, 73, 76, 80, 78, 76, 73, null],
      // Warm gentle bass
      bass: [45, null, null, null, 52, null, null, null, 42, null, null, null, 50, null, 47, null],
      // Delicate puddle splash hits
      foley: [null, null, null, null, 'splash', null, null, null, null, null, null, null, 'splash', null, null, null],
    },
  };
})(window);
