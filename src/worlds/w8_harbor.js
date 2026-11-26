// World 8: Nocturnal Harbor (Cozy oil-painted waterfront promenade)
(function (G) {
  'use strict';

  const WORLD_IDX = 8;
  const WORLD_X0 = WORLD_IDX * G.C.WORLD_WIDTH;
  const PAD = 48; // Horizontal bleed for torn-paper seams

  const LAMP_XS = [270, 650, 1030, 1450, 1790];
  const BOATS = [
    { x: 430, y: 695, scale: 0.82, type: 'sail', color: '#8f4739', phase: 0.4, speed: 1.15 },
    { x: 840, y: 670, scale: 0.72, type: 'row',  color: '#4f6d73', phase: 1.9, speed: 1.35 },
    { x: 1255, y: 710, scale: 0.92, type: 'sail', color: '#9c6c3b', phase: 3.1, speed: 1.05 },
    { x: 1620, y: 668, scale: 0.76, type: 'row',  color: '#734548', phase: 4.6, speed: 1.25 },
  ];

  let bgCanvas = null;
  let fireflies = [];
  let waterGlints = [];

  function rY(lx) {
    return G.C.roadY(WORLD_X0 + lx);
  }

  // Soft oil-paint brushstroke helper
  function oilStroke(ctx, x1, y1, x2, y2, width, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + (y2 - y1) * 0.2, x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  function drawCottage(ctx, x, baseY, w, h, roofH, wallCol, roofCol, winSeed, rng) {
    ctx.save();
    // Main masonry/plaster wall
    ctx.fillStyle = wallCol;
    ctx.fillRect(x, baseY - h, w, h);

    // Painterly wall texture strokes
    for (let i = 0; i < 10; i++) {
      const sx = x + rng() * w;
      const sy = baseY - h + rng() * h;
      oilStroke(ctx, sx, sy, sx + 12 + rng() * 18, sy + (rng() - 0.5) * 4, 4 + rng() * 5, '#132024', 0.22);
    }

    // Timber framing
    ctx.strokeStyle = '#192428';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, baseY - h, w, h);

    // Chimney
    const cx = x + w * (0.2 + rng() * 0.55);
    ctx.fillStyle = '#1d2b30';
    ctx.fillRect(cx, baseY - h - roofH - 22, 18, 34);
    ctx.fillStyle = '#293a40';
    ctx.fillRect(cx - 3, baseY - h - roofH - 26, 24, 6);

    // Steep pitched slate roof
    ctx.fillStyle = roofCol;
    ctx.beginPath();
    ctx.moveTo(x - 10, baseY - h + 4);
    ctx.lineTo(x + w * 0.5, baseY - h - roofH);
    ctx.lineTo(x + w + 10, baseY - h + 4);
    ctx.closePath();
    ctx.fill();

    // Subtle roof shingle strokes
    for (let i = 0; i < 8; i++) {
      const t = 0.15 + (i / 8) * 0.78;
      const ry = baseY - h - roofH * (1 - t);
      const half = (w * 0.5 + 8) * t;
      oilStroke(ctx, x + w * 0.5 - half, ry, x + w * 0.5 + half, ry, 2.5, '#334d54', 0.28);
    }

    // Glowing amber windows
    const cols = w > 120 ? 3 : 2;
    const rows = h > 115 ? 2 : 1;
    const winW = 20;
    const winH = 26;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = x + ((c + 1) / (cols + 1)) * w - winW * 0.5;
        const wy = baseY - h + 22 + r * 48;
        const lit = G.U.hash2(winSeed + c * 3.1, r * 7.7) > 0.22;
        if (lit) {
          // Warm outer halo on wall
          const g = ctx.createRadialGradient(wx + winW * 0.5, wy + winH * 0.5, 4, wx + winW * 0.5, wy + winH * 0.5, 38);
          g.addColorStop(0, 'rgba(255, 198, 96, 0.36)');
          g.addColorStop(1, 'rgba(255, 170, 60, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(wx - 30, wy - 30, winW + 60, winH + 60);

          const wg = ctx.createLinearGradient(wx, wy, wx, wy + winH);
          wg.addColorStop(0, '#ffe39c');
          wg.addColorStop(0.6, '#f5b349');
          wg.addColorStop(1, '#cf7d29');
          ctx.fillStyle = wg;
        } else {
          ctx.fillStyle = '#18282d';
        }
        ctx.fillRect(wx, wy, winW, winH);

        // Window muntins
        ctx.strokeStyle = '#1c2426';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, wy, winW, winH);
        ctx.beginPath();
        ctx.moveTo(wx + winW * 0.5, wy);
        ctx.lineTo(wx + winW * 0.5, wy + winH);
        ctx.moveTo(wx, wy + winH * 0.5);
        ctx.lineTo(wx + winW, wy + winH * 0.5);
        ctx.stroke();

        // Sill
        ctx.fillStyle = '#2d3f45';
        ctx.fillRect(wx - 3, wy + winH, winW + 6, 4);
      }
    }

    // Cozy arched door on lower floor
    const dx = x + w * 0.5 - 12;
    const dy = baseY - 38;
    ctx.fillStyle = '#241e1a';
    ctx.beginPath();
    ctx.moveTo(dx, baseY);
    ctx.lineTo(dx, dy + 10);
    ctx.arc(dx + 12, dy + 10, 12, Math.PI, 0);
    ctx.lineTo(dx + 24, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#384b50';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }

  function drawStreetlampPost(ctx, lx, baseY) {
    ctx.save();
    const topY = baseY - 268;
    const iron = '#141e21';
    const ironHi = '#2c4147';

    // Fluted base pedestal
    ctx.fillStyle = iron;
    ctx.beginPath();
    ctx.moveTo(lx - 13, baseY);
    ctx.lineTo(lx - 9, baseY - 22);
    ctx.lineTo(lx - 6, baseY - 46);
    ctx.lineTo(lx + 6, baseY - 46);
    ctx.lineTo(lx + 9, baseY - 22);
    ctx.lineTo(lx + 13, baseY);
    ctx.closePath();
    ctx.fill();

    // Main post shaft
    ctx.fillRect(lx - 4, topY + 26, 8, baseY - topY - 70);
    ctx.fillStyle = ironHi;
    ctx.fillRect(lx - 2, topY + 30, 2, baseY - topY - 76);

    // Ornate wrought-iron cross-scrolls below lantern
    ctx.strokeStyle = iron;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx - 20, topY + 46);
    ctx.bezierCurveTo(lx - 20, topY + 30, lx - 6, topY + 34, lx - 4, topY + 56);
    ctx.moveTo(lx + 20, topY + 46);
    ctx.bezierCurveTo(lx + 20, topY + 30, lx + 6, topY + 34, lx + 4, topY + 56);
    ctx.stroke();

    // Collar ring
    ctx.fillStyle = iron;
    ctx.fillRect(lx - 10, topY + 26, 20, 5);

    // Hexagonal lantern housing
    const lTop = topY - 6;
    const lBot = topY + 26;
    // Glowing warm glass panes
    const lg = ctx.createRadialGradient(lx, topY + 10, 2, lx, topY + 10, 18);
    lg.addColorStop(0, '#fff7d6');
    lg.addColorStop(0.55, '#ffca64');
    lg.addColorStop(1, '#d97a26');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(lx - 11, lTop);
    ctx.lineTo(lx + 11, lTop);
    ctx.lineTo(lx + 8, lBot);
    ctx.lineTo(lx - 8, lBot);
    ctx.closePath();
    ctx.fill();

    // Lantern iron bars & finial cap
    ctx.strokeStyle = iron;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx, lTop);
    ctx.lineTo(lx, lBot);
    ctx.stroke();

    // Pagoda cap & finial
    ctx.fillStyle = iron;
    ctx.beginPath();
    ctx.moveTo(lx - 15, lTop);
    ctx.quadraticCurveTo(lx, lTop - 16, lx + 15, lTop);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(lx, lTop - 12);
    ctx.lineTo(lx, lTop - 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lx, lTop - 22, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function buildBackground(W, H) {
    const bw = W + PAD * 2;
    const c = document.createElement('canvas');
    c.width = bw;
    c.height = H;
    const ctx = c.getContext('2d');
    const rng = G.U.mulberry32(8088);

    ctx.save();
    ctx.translate(PAD, 0);

    // 1. Deep teal-slate night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, '#16262a');
    sky.addColorStop(0.48, '#1d3136');
    sky.addColorStop(0.82, '#253b3f');
    sky.addColorStop(1, '#283f42');
    ctx.fillStyle = sky;
    ctx.fillRect(-PAD, 0, bw, 630);

    // Painterly oil sky dabs & soft horizontal cloud bands
    const cloudCols = ['#1b2e33', '#23393e', '#2d464b', '#334e52', '#192a2f'];
    for (let i = 0; i < 110; i++) {
      const cx = -PAD + rng() * bw;
      const cy = 25 + rng() * 440;
      const len = 70 + rng() * 210;
      const h = 8 + rng() * 22;
      const col = cloudCols[Math.floor(rng() * cloudCols.length)];
      oilStroke(ctx, cx, cy, cx + len, cy + (rng() - 0.5) * 14, h, col, 0.26 + rng() * 0.24);
    }

    // Soft distant stars (subtle oil-painted specks)
    for (let i = 0; i < 95; i++) {
      const sx = -PAD + rng() * bw;
      const sy = 14 + rng() * 340;
      const sr = 0.7 + rng() * 1.6;
      ctx.fillStyle = rng() > 0.3 ? 'rgba(235, 240, 226, 0.65)' : 'rgba(255, 224, 168, 0.7)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Distant hillside ridges across the harbor bay
    const ridgeLayers = [
      { yBase: 515, amp: 85, col: '#18292e', seed: 12.1 },
      { yBase: 558, amp: 58, col: '#1d3035', seed: 34.7 },
    ];
    for (const layer of ridgeLayers) {
      ctx.fillStyle = layer.col;
      ctx.beginPath();
      ctx.moveTo(-PAD, 630);
      for (let x = -PAD; x <= W + PAD; x += 24) {
        const n = G.U.fbm1D(x * 0.0022 + layer.seed, 3);
        const y = layer.yBase - n * layer.amp;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W + PAD, 630);
      ctx.closePath();
      ctx.fill();
    }

    // Distant hillside town silhouettes & tiny warm lit windows
    for (let i = 0; i < 34; i++) {
      const tx = 540 + i * 42 + (rng() - 0.5) * 16;
      const hillY = 558 - G.U.fbm1D(tx * 0.0022 + 34.7, 3) * 58;
      const tw = 22 + rng() * 28;
      const th = 22 + rng() * 38;
      const by = hillY + 24 + rng() * 28;
      ctx.fillStyle = rng() > 0.5 ? '#152429' : '#1b2d32';
      ctx.fillRect(tx, by - th, tw, th);
      // Pitched roof
      ctx.beginPath();
      ctx.moveTo(tx - 2, by - th);
      ctx.lineTo(tx + tw * 0.5, by - th - 10 - rng() * 8);
      ctx.lineTo(tx + tw + 2, by - th);
      ctx.closePath();
      ctx.fill();

      // Tiny warm lit windows
      const wins = 1 + Math.floor(rng() * 3);
      for (let w = 0; w < wins; w++) {
        const wx = tx + 4 + rng() * (tw - 10);
        const wy = by - th + 5 + rng() * (th - 12);
        ctx.fillStyle = rng() > 0.35 ? '#ffcf73' : '#f09c3e';
        ctx.fillRect(wx, wy, 3.5, 4.5);
        // Tiny warm glow
        ctx.fillStyle = 'rgba(255, 195, 95, 0.16)';
        ctx.beginPath();
        ctx.arc(wx + 1.8, wy + 2.2, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Small distant harbor lighthouse on far right headland
    const lhx = 1785, lhy = 528;
    ctx.fillStyle = '#1e3035';
    ctx.beginPath();
    ctx.moveTo(lhx - 9, lhy + 40);
    ctx.lineTo(lhx - 5, lhy - 22);
    ctx.lineTo(lhx + 5, lhy - 22);
    ctx.lineTo(lhx + 9, lhy + 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffdf94';
    ctx.fillRect(lhx - 4, lhy - 30, 8, 8);
    ctx.fillStyle = '#142024';
    ctx.beginPath();
    ctx.moveTo(lhx - 7, lhy - 30);
    ctx.lineTo(lhx, lhy - 39);
    ctx.lineTo(lhx + 7, lhy - 30);
    ctx.closePath();
    ctx.fill();

    // 3. Dark harbor water (midground bay y=600..825 and foreground lapping water y=865..1080)
    const waterGrad = ctx.createLinearGradient(0, 600, 0, H);
    waterGrad.addColorStop(0, '#182b31');
    waterGrad.addColorStop(0.28, '#132429');
    waterGrad.addColorStop(0.6, '#101f24');
    waterGrad.addColorStop(1, '#0b161a');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(-PAD, 600, bw, H - 600);

    // Oil-painted horizontal water strokes
    const waterCols = ['#1e363d', '#244047', '#15272d', '#0e1c21', '#2c4a52'];
    for (let i = 0; i < 240; i++) {
      const wx = -PAD + rng() * bw;
      const wy = 605 + rng() * (H - 610);
      const len = 35 + rng() * 115;
      const col = waterCols[Math.floor(rng() * waterCols.length)];
      oilStroke(ctx, wx, wy, wx + len, wy + (rng() - 0.5) * 3, 2.5 + rng() * 5.5, col, 0.25 + rng() * 0.25);
    }

    // Soft reflected glows from distant hillside town in midground harbor
    for (let i = 0; i < 26; i++) {
      const rx = 560 + rng() * 1300;
      const ry = 608 + rng() * 58;
      oilStroke(ctx, rx, ry, rx + 10 + rng() * 22, ry, 2 + rng() * 2.5, '#f2b150', 0.14 + rng() * 0.14);
    }

    // 4. Cozy waterside cottages on the left (behind the promenade quay)
    drawCottage(ctx, 18,  796, 148, 152, 68, '#2b3e42', '#1a272b', 11, rng);
    drawCottage(ctx, 152, 798, 128, 124, 54, '#334445', '#1d2b2e', 23, rng);
    drawCottage(ctx, 272, 796, 158, 142, 62, '#283a3e', '#172327', 37, rng);
    drawCottage(ctx, 422, 800, 108, 104, 48, '#2f4144', '#1b282c', 51, rng);

    // Warm spilled cottage window reflection on left midground water
    for (let i = 0; i < 16; i++) {
      const rx = 30 + rng() * 470;
      const ry = 760 + rng() * 35;
      oilStroke(ctx, rx, ry, rx + 18 + rng() * 32, ry, 3, '#f0aa48', 0.15);
    }

    // 5. Stone Harbor Quay / Promenade along G.C.roadY(8*1920 + lx)
    // Back low stone parapet wall along the harbor edge
    ctx.fillStyle = '#25353a';
    ctx.beginPath();
    ctx.moveTo(-PAD, rY(-PAD) - 42);
    for (let x = -PAD; x <= W + PAD; x += 48) {
      ctx.lineTo(x, rY(x) - 42);
    }
    for (let x = W + PAD; x >= -PAD; x -= 48) {
      ctx.lineTo(x, rY(x) - 18);
    }
    ctx.closePath();
    ctx.fill();

    // Parapet cap stones
    ctx.strokeStyle = '#3a4f54';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = -PAD; x <= W + PAD; x += 48) {
      if (x === -PAD) ctx.moveTo(x, rY(x) - 41);
      else ctx.lineTo(x, rY(x) - 41);
    }
    ctx.stroke();

    // Promenade cobblestone deck (roadY - 22 to roadY + 40)
    const deckGrad = ctx.createLinearGradient(0, 810, 0, 880);
    deckGrad.addColorStop(0, '#2a393e');
    deckGrad.addColorStop(0.5, '#334247');
    deckGrad.addColorStop(1, '#253237');
    ctx.fillStyle = deckGrad;
    ctx.beginPath();
    ctx.moveTo(-PAD, rY(-PAD) - 22);
    for (let x = -PAD; x <= W + PAD; x += 48) {
      ctx.lineTo(x, rY(x) - 22);
    }
    for (let x = W + PAD; x >= -PAD; x -= 48) {
      ctx.lineTo(x, rY(x) + 40);
    }
    ctx.closePath();
    ctx.fill();

    // Oil-painted flagstone blocks on promenade
    for (let row = 0; row < 4; row++) {
      const dy = -16 + row * 14;
      for (let x = -PAD + (row % 2) * 18; x < W + PAD; x += 38) {
        const y = rY(x) + dy;
        ctx.fillStyle = rng() > 0.5 ? 'rgba(68, 86, 90, 0.32)' : 'rgba(22, 32, 36, 0.28)';
        ctx.fillRect(x + 2, y, 32, 11);
      }
    }

    // Warm pools of amber lamplight painted on the stone promenade
    for (const lx of LAMP_XS) {
      const py = rY(lx) + 4;
      const pool = ctx.createRadialGradient(lx, py, 10, lx, py, 165);
      pool.addColorStop(0, 'rgba(255, 200, 105, 0.30)');
      pool.addColorStop(0.55, 'rgba(240, 158, 65, 0.12)');
      pool.addColorStop(1, 'rgba(240, 158, 65, 0)');
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.ellipse(lx, py, 165, 36, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vertical stone quay wall descending into the foreground water (roadY + 40 to roadY + 78)
    const wallGrad = ctx.createLinearGradient(0, 875, 0, 916);
    wallGrad.addColorStop(0, '#2a383c');
    wallGrad.addColorStop(0.55, '#1b282c');
    wallGrad.addColorStop(1, '#111d21');
    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    ctx.moveTo(-PAD, rY(-PAD) + 40);
    for (let x = -PAD; x <= W + PAD; x += 48) {
      ctx.lineTo(x, rY(x) + 40);
    }
    for (let x = W + PAD; x >= -PAD; x -= 48) {
      ctx.lineTo(x, rY(x) + 78);
    }
    ctx.closePath();
    ctx.fill();

    // Quay masonry seams & mossy waterline
    ctx.strokeStyle = 'rgba(12, 20, 23, 0.55)';
    ctx.lineWidth = 2;
    for (let x = -PAD; x < W + PAD; x += 46) {
      const wy = rY(x) + 40;
      ctx.beginPath();
      ctx.moveTo(x, wy);
      ctx.lineTo(x, wy + 38);
      ctx.stroke();
    }
    // Highlight coping edge along quay lip
    ctx.strokeStyle = 'rgba(122, 146, 148, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = -PAD; x <= W + PAD; x += 48) {
      if (x === -PAD) ctx.moveTo(x, rY(x) + 41);
      else ctx.lineTo(x, rY(x) + 41);
    }
    ctx.stroke();

    // 6. Stone bollards along the pier parapet & draped mooring ropes
    const bollards = [150, 465, 835, 1235, 1615];
    for (let i = 0; i < bollards.length; i++) {
      const bx = bollards[i];
      const by = rY(bx) - 34;
      ctx.fillStyle = '#1e2c30';
      ctx.beginPath();
      ctx.roundRect(bx - 10, by - 26, 20, 28, [6, 6, 2, 2]);
      ctx.fill();
      ctx.fillStyle = '#384e54';
      ctx.fillRect(bx - 12, by - 28, 24, 6);
      ctx.fillStyle = 'rgba(255, 208, 120, 0.22)';
      ctx.fillRect(bx - 8, by - 27, 8, 4);
    }

    // Mooring rope loops between adjacent bollards
    ctx.strokeStyle = '#474238';
    ctx.lineWidth = 2.6;
    for (let i = 0; i < bollards.length - 1; i += 2) {
      const x1 = bollards[i], x2 = bollards[i + 1];
      const y1 = rY(x1) - 52, y2 = rY(x2) - 52;
      ctx.beginPath();
      ctx.moveTo(x1 + 8, y1);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + 26, x2 - 8, y2);
      ctx.stroke();
    }

    // 7. Ornate wrought-iron harbor streetlamps
    for (const lx of LAMP_XS) {
      drawStreetlampPost(ctx, lx, rY(lx) - 22);
    }

    // 8. Subtle canvas weave oil texture overlay
    const tex = G.U.getTexture('canvas');
    const pat = ctx.createPattern(tex, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(-PAD, 0, bw, H);
    }

    ctx.restore();
    return c;
  }

  function drawBoat(ctx, ox, boat, t) {
    const x = ox + boat.x;
    const bob = Math.sin(t * boat.speed + boat.phase) * 3.2;
    const tilt = Math.sin(t * boat.speed * 0.85 + boat.phase + 0.7) * 0.045;
    const y = boat.y + bob;
    const s = boat.scale;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(s, s);

    // Dark reflection beneath hull
    ctx.fillStyle = 'rgba(8, 16, 20, 0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden hull
    ctx.fillStyle = boat.color;
    ctx.beginPath();
    ctx.moveTo(-42, -4);
    ctx.quadraticCurveTo(-34, 14, 0, 14);
    ctx.quadraticCurveTo(36, 14, 44, -6);
    ctx.lineTo(36, -10);
    ctx.lineTo(-36, -8);
    ctx.closePath();
    ctx.fill();

    // Gunwale stripe
    ctx.strokeStyle = '#d4c3a3';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-39, -5);
    ctx.lineTo(41, -7);
    ctx.stroke();

    if (boat.type === 'sail') {
      // Mast
      ctx.strokeStyle = '#252f33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.lineTo(-2, -96);
      ctx.stroke();

      // Furled / softly glowing nocturnal sail
      ctx.fillStyle = 'rgba(218, 212, 196, 0.82)';
      ctx.beginPath();
      ctx.moveTo(-1, -90);
      ctx.quadraticCurveTo(22, -55, 28, -14);
      ctx.lineTo(-1, -14);
      ctx.closePath();
      ctx.fill();

      // Tiny masthead/bow lantern
      const glow = ctx.createRadialGradient(34, -12, 1, 34, -12, 14);
      glow.addColorStop(0, 'rgba(255, 224, 138, 0.9)');
      glow.addColorStop(1, 'rgba(255, 175, 65, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(34, -12, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff1bd';
      ctx.beginPath();
      ctx.arc(34, -12, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cabin/bench & resting oar
      ctx.fillStyle = '#222f33';
      ctx.fillRect(-14, -14, 24, 8);
      ctx.strokeStyle = '#9c7d56';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-22, -8);
      ctx.lineTo(20, -14);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawBlackCat(ctx, ox, t, rig) {
    const cx = ox + 1150;
    const cy = rY(1150) - 41; // Sitting on top of the stone pier parapet wall
    ctx.save();
    ctx.translate(cx, cy);

    // Gentle swaying tail
    const tailWag = Math.sin(t * 2.1) * 7;
    ctx.strokeStyle = '#0e1316';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.bezierCurveTo(28, -2, 34 + tailWag, -22, 24 + tailWag * 1.2, -32);
    ctx.stroke();

    // Seated body silhouette
    ctx.fillStyle = '#0e1316';
    ctx.beginPath();
    ctx.ellipse(0, -14, 13, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front paws
    ctx.beginPath();
    ctx.ellipse(-6, -1, 5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(4, -1, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.arc(-2, -35, 11, 0, Math.PI * 2);
    ctx.fill();

    // Pointy ears
    ctx.beginPath();
    ctx.moveTo(-11, -41);
    ctx.lineTo(-13, -53);
    ctx.lineTo(-3, -44);
    ctx.moveTo(7, -41);
    ctx.lineTo(10, -53);
    ctx.lineTo(1, -44);
    ctx.fill();

    // Subtle warm amber rim-light on cat silhouette from nearby streetlamp
    ctx.strokeStyle = 'rgba(255, 206, 115, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-2, -35, 11, -Math.PI * 0.85, -Math.PI * 0.25);
    ctx.stroke();

    // Glowing yellow blinking eyes tracking the pelican
    const blinkCycle = (t * 0.45) % 1;
    const eyeOpen = (blinkCycle > 0.92 && blinkCycle < 0.97) ? 0.12 : 1.0;
    const lookDir = rig ? G.U.clamp((rig.x - cx) / 420, -1, 1) * 2.2 : 0;

    ctx.fillStyle = '#ffd859';
    ctx.save();
    ctx.translate(-6 + lookDir * 0.5, -36);
    ctx.scale(1, eyeOpen);
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.7, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillRect(lookDir * 0.35 - 0.5, -2, 1.1, 4);
    ctx.restore();

    ctx.fillStyle = '#ffd859';
    ctx.save();
    ctx.translate(2 + lookDir * 0.5, -36);
    ctx.scale(1, eyeOpen);
    ctx.beginPath();
    ctx.ellipse(0, 0, 2.7, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.fillRect(lookDir * 0.35 - 0.5, -2, 1.1, 4);
    ctx.restore();

    ctx.restore();
  }

  function drawLampWaterReflection(ctx, sx, yTop, yBot, t, phase, widthScale) {
    ctx.save();
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const u = i / steps;
      const ry = G.U.lerp(yTop, yBot, u);
      const sway = Math.sin(t * 2.4 + u * 9.5 + phase) * (4 + u * 10);
      const halfW = (18 + u * 26) * widthScale * (0.7 + 0.3 * Math.sin(t * 3.1 + i * 1.7 + phase));
      const alpha = (1 - u * 0.72) * 0.34;
      ctx.strokeStyle = i % 3 === 0 ? `rgba(255, 224, 148, ${alpha})` : `rgba(245, 168, 66, ${alpha * 0.85})`;
      ctx.lineWidth = 2.8 + u * 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx + sway - halfW, ry);
      ctx.lineTo(sx + sway + halfW, ry);
      ctx.stroke();
    }
    ctx.restore();
  }

  G.WORLDS[WORLD_IDX] = {
    id: WORLD_IDX,
    key: 'harbor',

    pelicanStyle: {
      mode: 'harbor',
      ink: '#161c1f',
      inkWidth: 2.2,
      jitter: 0.9,
      bodyFill: '#dfe3dc',
      bodyShade: '#8c9c9e',
      beakFill: '#e0913a',
      beakPouch: '#b56324',
      legColor: '#c97834',
      bikeColor: '#b83730',
      tireColor: '#1b2024',
      spokeColor: '#525f66',
      basketColor: '#ad844a',
      scarfColor: '#365f96',
      scarfStripe: '#d9e3eb',
      rimLight: '#ffcf75',
      shadowAlpha: 0.32,
    },

    // Warm cozy Eb-major musicbox lullaby + gentle harp bass + sparse bell chimes
    music: {
      timbre: 'musicbox',
      bassTimbre: 'harp',
      melody: [
        70, null, 75, null, 74, null, 70, null,
        67, null, 70, null, 68, null, null, null,
        72, null, 75, null, 77, null, 75, null,
        74, null, 70, null, 75, null, null, null,
      ],
      bass: [
        51, null, null, null, 58, null, null, null,
        48, null, null, null, 55, null, null, null,
        44, null, null, null, 51, null, null, null,
        46, null, null, null, 53, null, null, null,
      ],
      foley: [
        null, null, null, null, null, null, null, null,
        null, null, null, null, null, null, 'bell', null,
        null, null, null, null, null, null, null, null,
        null, null, null, null, null, null, null, 'bell',
      ],
    },

    init(W, H) {
      bgCanvas = buildBackground(W, H);

      const rng = G.U.mulberry32(8192);
      fireflies = [];
      for (const lx of LAMP_XS) {
        const ly = rY(lx) - 278;
        for (let k = 0; k < 5; k++) {
          fireflies.push({
            cx: lx,
            cy: ly,
            rx: 18 + rng() * 44,
            ry: 14 + rng() * 34,
            speed: 0.9 + rng() * 1.4,
            phase: rng() * Math.PI * 2,
            size: 1.5 + rng() * 1.8,
          });
        }
      }

      waterGlints = [];
      for (let i = 0; i < 28; i++) {
        waterGlints.push({
          x: 40 + rng() * 1840,
          y: 895 + rng() * 165,
          len: 18 + rng() * 42,
          phase: rng() * Math.PI * 2,
          speed: 1.1 + rng() * 1.2,
        });
      }
    },

    drawBg(ctx, ox, t, W, H, rig) {
      if (bgCanvas) {
        ctx.drawImage(bgCanvas, ox - PAD, 0);
      }

      // Shimmering vertical lamp reflections in the midground harbor bay
      for (let i = 0; i < LAMP_XS.length; i++) {
        const sx = ox + LAMP_XS[i];
        if (sx < -160 || sx > W + 160) continue;
        drawLampWaterReflection(ctx, sx, 635, 785, t, i * 1.37, 0.72);
      }

      // Gently bobbing painted harbor boats
      for (let i = 0; i < BOATS.length; i++) {
        const b = BOATS[i];
        if (ox + b.x < -120 || ox + b.x > W + 120) continue;
        drawBoat(ctx, ox, b, t);
      }

      // Warm radial amber halos behind the pelican around each streetlamp
      for (let i = 0; i < LAMP_XS.length; i++) {
        const lx = LAMP_XS[i];
        const sx = ox + lx;
        if (sx < -260 || sx > W + 260) continue;
        const sy = rY(lx) - 280;
        const pulse = 0.92 + 0.08 * Math.sin(t * 2.2 + i * 1.4);

        const halo = ctx.createRadialGradient(sx, sy, 6, sx, sy, 185 * pulse);
        halo.addColorStop(0, 'rgba(255, 232, 165, 0.52)');
        halo.addColorStop(0.28, 'rgba(255, 186, 82, 0.24)');
        halo.addColorStop(0.65, 'rgba(235, 140, 48, 0.07)');
        halo.addColorStop(1, 'rgba(235, 140, 48, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, 185 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cute black cat sitting on the pier parapet watching the pelican
      drawBlackCat(ctx, ox, t, rig);
    },

    drawFg(ctx, ox, t, W, H, rig) {
      // Shimmering vertical amber lamp reflections on foreground water below quay wall (y > roadY + 40)
      for (let i = 0; i < LAMP_XS.length; i++) {
        const lx = LAMP_XS[i];
        const sx = ox + lx;
        if (sx < -180 || sx > W + 180) continue;
        const yStart = rY(lx) + 78;
        drawLampWaterReflection(ctx, sx, yStart, H - 18, t, i * 1.91 + 0.5, 1.05);
      }

      // Gentle lapping water ripples along the base of the stone quay wall
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < waterGlints.length; i++) {
        const g = waterGlints[i];
        const gx = ox + g.x + Math.sin(t * g.speed + g.phase) * 8;
        if (gx < -80 || gx > W + 80) continue;
        const alpha = 0.12 + 0.12 * Math.sin(t * g.speed * 1.3 + g.phase);
        ctx.strokeStyle = `rgba(148, 188, 194, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gx - g.len * 0.5, g.y);
        ctx.lineTo(gx + g.len * 0.5, g.y);
        ctx.stroke();
      }
      ctx.restore();

      // Delicate starburst glints on streetlamp lanterns
      ctx.save();
      for (let i = 0; i < LAMP_XS.length; i++) {
        const lx = LAMP_XS[i];
        const sx = ox + lx;
        if (sx < -100 || sx > W + 100) continue;
        const sy = rY(lx) - 280;
        const pulse = 0.85 + 0.15 * Math.sin(t * 2.8 + i * 1.7);
        const r = 34 * pulse;

        ctx.strokeStyle = 'rgba(255, 236, 178, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx - r, sy); ctx.lineTo(sx + r, sy);
        ctx.moveTo(sx, sy - r * 0.85); ctx.lineTo(sx, sy + r * 0.85);
        ctx.stroke();
      }
      ctx.restore();

      // Drifting fireflies / moths fluttering around the warm lamps
      ctx.save();
      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i];
        const fx = ox + f.cx + Math.cos(t * f.speed + f.phase) * f.rx;
        const fy = f.cy + Math.sin(t * f.speed * 1.3 + f.phase * 1.4) * f.ry;
        if (fx < -20 || fx > W + 20) continue;
        const glow = 0.45 + 0.55 * Math.sin(t * 4.2 + f.phase);
        ctx.fillStyle = `rgba(255, 228, 140, ${glow * 0.85})`;
        ctx.beginPath();
        ctx.arc(fx, fy, f.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
  };
})(window);
