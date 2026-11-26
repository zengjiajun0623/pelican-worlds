// Articulated Pelican + Red Bicycle + Blue Scarf Rig with Medium-Aware Style Renderer
(function (G) {
  'use strict';

  const { lerp, clamp, hash1, wobblyLine, wobblyEllipse } = G.U;

  // Compute kinematic pose of the pelican & bicycle at (worldX, t)
  function computePelicanRig(worldX, t, screenX) {
    const groundY = G.C.roadY(worldX);
    const slope = G.C.roadSlope(worldX);
    const idx = Math.floor(G.C.wrapX(worldX) / G.C.WORLD_WIDTH);
    const localU = (G.C.wrapX(worldX) - idx * G.C.WORLD_WIDTH) / G.C.WORLD_WIDTH;

    // Wheel rotation directly locked to distance traveled -> zero foot/tire slip!
    const wheelR = 54;
    const wheelAngle = worldX / wheelR;
    const pedalAngle = wheelAngle * 1.15;

    // Emotional posture adjustments per world
    const isStorm = idx === 4;
    const isClimb = idx === 3;
    const isJoy = idx === 0 || idx === 6 || idx === 7;
    const isNight = idx === 8 || idx === 9;

    const leanFwd = isStorm ? 0.28 : isClimb ? 0.16 : isJoy ? -0.04 : 0.03;
    const windStr = isStorm ? 2.6 : idx === 7 ? 1.5 : 1.0;
    const bounce = Math.sin(pedalAngle * 2) * (isStorm ? 4.5 : 2.8);

    // Occasional expressive beak open (honk/sing) & eye blink
    const blinkCycle = (t * 0.42) % 1;
    const blink = blinkCycle > 0.94;
    const honk = (Math.sin(t * 1.15) > 0.88 && !isStorm) || (idx === 0 && localU > 0.35 && localU < 0.55);
    const wingLift = isJoy ? Math.max(0, Math.sin(t * 2.4)) * 0.55 : isStorm ? -0.15 : Math.sin(t * 1.5) * 0.08;

    return {
      screenX,
      groundY,
      slope,
      worldX,
      t,
      idx,
      localU,
      wheelR,
      wheelAngle,
      pedalAngle,
      leanFwd,
      windStr,
      bounce,
      blink,
      honk,
      wingLift,
      isStorm,
      isNight,
    };
  }

  // Draw the pelican + bicycle in a specific art-style medium
  function drawPelican(ctx, rig, style) {
    const s = Object.assign({
      mode: 'default',       // crayon | sketch | gouache | woodblock | charcoal | watercolor | folk | impasto | harbor | chalk
      ink: '#2b241d',
      inkWidth: 3.0,
      jitter: 1.4,
      bodyFill: '#fcfaf4',
      bodyShade: '#e5dfd2',
      beakFill: '#f2a43c',
      beakPouch: '#d97724',
      legColor: '#e08230',
      bikeColor: '#c9382e',
      tireColor: '#2c2927',
      spokeColor: '#4a4540',
      basketColor: '#c89b5a',
      scarfColor: '#3b6cb7',
      scarfStripe: '#d9e6f7',
      rimLight: null,
      alpha: 1.0,
      shadowAlpha: 0.22,
      reflection: false,
    }, style || {});

    ctx.save();
    ctx.globalAlpha = s.alpha;
    ctx.translate(rig.screenX, rig.groundY);
    ctx.rotate(rig.slope);

    const r = rig.wheelR;
    const rearX = -68, rearY = -r;
    const frontX = 72, frontY = -r;
    const bbX = -10, bbY = -r + 6;      // bottom bracket
    const seatX = -34, seatY = -126;    // saddle
    const headX = 48, headY = -128;     // handlebar stem

    // Ground contact shadow
    if (s.shadowAlpha > 0) {
      ctx.save();
      ctx.fillStyle = s.mode === 'chalk' ? 'rgba(255,255,255,0.12)' : `rgba(25,20,18,${s.shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(2, 4, 128, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Helper for medium-aware line stroke
    function strokeSeg(x1, y1, x2, y2, color, lw, seed) {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (s.jitter > 0.4) {
        wobblyLine(ctx, x1, y1, x2, y2, s.jitter, seed);
        if (s.mode === 'crayon' || s.mode === 'chalk' || s.mode === 'sketch') {
          ctx.save();
          ctx.globalAlpha *= 0.55;
          wobblyLine(ctx, x1, y1, x2, y2, s.jitter * 1.4, seed + 99);
          ctx.restore();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    // Draw a bicycle wheel with rotating spokes
    function drawWheel(wx, wy, seed) {
      ctx.save();
      ctx.translate(wx, wy);

      // Spokes
      const numSpokes = s.mode === 'woodblock' || s.mode === 'folk' ? 8 : 10;
      ctx.strokeStyle = s.spokeColor;
      ctx.lineWidth = s.mode === 'woodblock' ? 2.2 : 1.5;
      for (let i = 0; i < numSpokes; i++) {
        const a = rig.wheelAngle + (i / numSpokes) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
        ctx.stroke();
      }

      // Folk decorative inner ring
      if (s.mode === 'folk') {
        ctx.strokeStyle = '#f2c14e';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Tire
      wobblyEllipse(ctx, 0, 0, r, r, s.jitter * 1.1, seed, 28);
      ctx.strokeStyle = s.tireColor;
      ctx.lineWidth = s.mode === 'woodblock' ? 8 : 6.5;
      ctx.stroke();

      // Inner rim highlight
      if (s.rimLight || s.mode === 'chalk') {
        wobblyEllipse(ctx, 0, 0, r - 4, r - 4, s.jitter * 0.8, seed + 5, 24);
        ctx.strokeStyle = s.rimLight || 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Hub
      ctx.fillStyle = s.bikeColor;
      ctx.beginPath();
      ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Back leg (drawn behind frame)
    const crankR = 22;
    const pBackX = bbX + Math.cos(rig.pedalAngle + Math.PI) * crankR;
    const pBackY = bbY + Math.sin(rig.pedalAngle + Math.PI) * crankR;
    const pFrontX = bbX + Math.cos(rig.pedalAngle) * crankR;
    const pFrontY = bbY + Math.sin(rig.pedalAngle) * crankR;

    const hipX = seatX + 10;
    const hipY = seatY - 12 + rig.bounce;

    function drawLeg(px, py, isFront) {
      // 2-bone IK knee bending forward-upward
      const mx = (hipX + px) * 0.5 + 18;
      const my = (hipY + py) * 0.5 - 6;
      ctx.save();
      ctx.globalAlpha *= isFront ? 1.0 : 0.82;
      strokeSeg(hipX, hipY, mx, my, s.legColor, 6.5, isFront ? 31 : 32);
      strokeSeg(mx, my, px, py, s.legColor, 5.5, isFront ? 33 : 34);
      // Webbed foot on pedal
      ctx.fillStyle = s.legColor;
      ctx.beginPath();
      ctx.ellipse(px + 8, py + 2, 12, 4.5, 0.1, 0, Math.PI * 2);
      ctx.fill();
      if (s.inkWidth > 0) {
        ctx.strokeStyle = s.ink;
        ctx.lineWidth = Math.max(1.2, s.inkWidth * 0.65);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 1. Rear & front wheels
    drawWheel(rearX, rearY, 11);
    drawWheel(frontX, frontY, 12);

    // 2. Back leg
    drawLeg(pBackX, pBackY, false);

    // 3. Bicycle frame (classic step-through / diamond mix)
    const fw = s.mode === 'woodblock' ? 6.5 : 5.5;
    strokeSeg(rearX, rearY, bbX, bbY, s.bikeColor, fw, 21);        // chainstay
    strokeSeg(rearX, rearY, seatX + 4, seatY + 12, s.bikeColor, fw, 22); // seatstay
    strokeSeg(bbX, bbY, seatX, seatY, s.bikeColor, fw, 23);        // seat tube
    strokeSeg(bbX, bbY, headX - 4, headY + 16, s.bikeColor, fw, 24); // down tube
    strokeSeg(seatX + 2, seatY + 14, headX - 2, headY + 14, s.bikeColor, fw, 25); // top tube
    strokeSeg(frontX, frontY, headX, headY - 6, s.bikeColor, fw, 26); // fork & stem

    // Handlebars
    ctx.strokeStyle = s.ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(headX, headY - 6);
    ctx.quadraticCurveTo(headX + 6, headY - 22, headX - 16, headY - 24);
    ctx.stroke();

    // Wicker front basket
    ctx.save();
    ctx.translate(headX + 12, headY + 2);
    ctx.fillStyle = s.basketColor;
    ctx.strokeStyle = s.ink;
    ctx.lineWidth = Math.max(1.5, s.inkWidth * 0.75);
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(30, -14);
    ctx.lineTo(25, 18);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.fill();
    if (s.mode !== 'gouache') ctx.stroke();
    // Basket weave lines
    ctx.strokeStyle = s.mode === 'chalk' ? 'rgba(255,255,255,0.5)' : 'rgba(60,40,20,0.45)';
    ctx.lineWidth = 1.4;
    for (let y = -6; y <= 12; y += 6) {
      ctx.beginPath(); ctx.moveTo(-2, y); ctx.lineTo(27, y); ctx.stroke();
    }
    for (let x = 6; x <= 20; x += 7) {
      ctx.beginPath(); ctx.moveTo(x, -14); ctx.lineTo(x - 1, 18); ctx.stroke();
    }
    ctx.restore();

    // Saddle
    ctx.fillStyle = s.ink;
    ctx.beginPath();
    ctx.ellipse(seatX - 2, seatY - 2, 18, 6.5, -0.08, 0, Math.PI * 2);
    ctx.fill();

    // 4. Pelican body (transforms with lean + bounce)
    ctx.save();
    ctx.translate(seatX + 6, seatY - 6 + rig.bounce);
    ctx.rotate(rig.leanFwd);

    // Tail feathers
    ctx.fillStyle = s.bodyFill;
    ctx.beginPath();
    ctx.moveTo(-34, -20);
    ctx.quadraticCurveTo(-66, -28, -74, -44);
    ctx.quadraticCurveTo(-56, -42, -48, -50);
    ctx.quadraticCurveTo(-40, -36, -24, -36);
    ctx.closePath();
    ctx.fill();
    if (s.inkWidth > 0) {
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = s.inkWidth;
      ctx.stroke();
    }

    // Plump oval torso
    wobblyEllipse(ctx, -4, -44, 44, 48, s.jitter * 1.4, 41, 28);
    ctx.fillStyle = s.bodyFill;
    ctx.fill();

    // Medium-specific body texture/shading
    if (s.mode === 'impasto') {
      // Thick oil brushstrokes on body
      ctx.save();
      ctx.clip();
      for (let i = 0; i < 16; i++) {
        const bx = -40 + hash1(i * 9.1) * 80;
        const by = -86 + hash1(i * 17.3) * 82;
        ctx.fillStyle = i % 3 === 0 ? (s.rimLight || '#ffd685') : i % 2 === 0 ? s.bodyShade : '#ffffff';
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.ellipse(bx, by, 14, 5, -0.4 + hash1(i * 3.7) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (s.mode === 'sketch' || s.mode === 'charcoal') {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = s.ink;
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 1.4;
      for (let i = -35; i < 30; i += 6) {
        ctx.beginPath();
        ctx.moveTo(-45, i - 10);
        ctx.lineTo(15, i - 55);
        ctx.stroke();
      }
      ctx.restore();
    } else if (s.mode === 'folk') {
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = '#d97724';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-6, -44, 34, 38, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      // Soft belly shading
      ctx.save();
      ctx.clip();
      ctx.fillStyle = s.bodyShade;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.ellipse(-18, -32, 34, 42, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (s.inkWidth > 0) {
      wobblyEllipse(ctx, -4, -44, 44, 48, s.jitter * 1.4, 41, 28);
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = s.inkWidth;
      ctx.stroke();
    }

    // Rim light on breast (sunset / harbor)
    if (s.rimLight) {
      ctx.save();
      ctx.strokeStyle = s.rimLight;
      ctx.lineWidth = 4.5;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(-4, -44, 42, -0.9, 0.75);
      ctx.stroke();
      ctx.restore();
    }

    // Neck & Head
    const headBaseX = 18;
    const headBaseY = -104;
    ctx.fillStyle = s.bodyFill;
    ctx.beginPath();
    ctx.moveTo(-8, -80);
    ctx.quadraticCurveTo(2, -108, headBaseX - 6, headBaseY - 14);
    ctx.quadraticCurveTo(headBaseX + 18, headBaseY - 22, headBaseX + 24, headBaseY - 2);
    ctx.quadraticCurveTo(headBaseX + 20, headBaseY + 20, 24, -68);
    ctx.closePath();
    ctx.fill();
    if (s.inkWidth > 0) {
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = s.inkWidth;
      ctx.stroke();
    }

    // Little head crest tufts
    strokeSeg(headBaseX - 4, headBaseY - 16, headBaseX - 15, headBaseY - 26, s.ink, Math.max(1.8, s.inkWidth * 0.8), 51);
    strokeSeg(headBaseX + 2, headBaseY - 18, headBaseX - 6, headBaseY - 30, s.ink, Math.max(1.8, s.inkWidth * 0.8), 52);

    // Iconic Pelican Beak + Pouch
    const beakOpen = rig.honk ? 0.22 : 0.02;
    ctx.save();
    ctx.translate(headBaseX + 18, headBaseY - 4);

    // Lower jaw & throat pouch
    ctx.save();
    ctx.rotate(beakOpen);
    ctx.fillStyle = s.beakPouch;
    ctx.beginPath();
    ctx.moveTo(-2, 2);
    ctx.lineTo(74, 6);
    ctx.quadraticCurveTo(56, 30, 22, 26);
    ctx.quadraticCurveTo(2, 22, -4, 12);
    ctx.closePath();
    ctx.fill();
    if (s.inkWidth > 0) {
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = s.inkWidth * 0.9;
      ctx.stroke();
    }
    ctx.restore();

    // Upper beak with subtle hook tip
    ctx.save();
    ctx.rotate(-beakOpen * 0.65);
    ctx.fillStyle = s.beakFill;
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.quadraticCurveTo(38, -10, 78, 1);
    ctx.quadraticCurveTo(80, 7, 73, 8);
    ctx.lineTo(-2, 3);
    ctx.closePath();
    ctx.fill();
    if (s.inkWidth > 0) {
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = s.inkWidth * 0.9;
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();

    // Expressive Eye
    const eyeX = headBaseX + 10;
    const eyeY = headBaseY - 6;
    if (rig.blink) {
      strokeSeg(eyeX - 5, eyeY, eyeX + 5, eyeY, s.ink, 2.5, 55);
    } else if (rig.isStorm) {
      // Determined furrowed brow
      ctx.fillStyle = s.ink;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY + 1, 3.6, 0, Math.PI * 2);
      ctx.fill();
      strokeSeg(eyeX - 6, eyeY - 6, eyeX + 6, eyeY - 2, s.ink, 2.6, 56);
    } else {
      ctx.fillStyle = s.mode === 'chalk' ? '#1e2824' : '#ffffff';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = s.ink;
      ctx.beginPath();
      ctx.arc(eyeX + 1.5, eyeY, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(eyeX + 2.4, eyeY - 1.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Fluttering Blue Scarf (multi-segment wave behind neck)
    ctx.save();
    ctx.translate(6, -82);
    // Scarf tail
    ctx.beginPath();
    const sLen = 64 * Math.min(1.5, 0.85 + rig.windStr * 0.25);
    const w1 = Math.sin(rig.t * 8.5 * rig.windStr) * 9;
    const w2 = Math.sin(rig.t * 8.5 * rig.windStr - 1.6) * 14;
    ctx.moveTo(-6, -4);
    ctx.bezierCurveTo(-sLen * 0.35, -8 + w1, -sLen * 0.7, -12 + w2, -sLen, -4 + w2 * 0.9);
    ctx.lineTo(-sLen + 4, 12 + w2 * 0.9);
    ctx.bezierCurveTo(-sLen * 0.65, 6 + w2, -sLen * 0.32, 8 + w1, -4, 10);
    ctx.closePath();
    ctx.fillStyle = s.scarfColor;
    ctx.fill();
    if (s.inkWidth > 0) {
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = Math.max(1.5, s.inkWidth * 0.75);
      ctx.stroke();
    }
    // Scarf neck wrap
    ctx.fillStyle = s.scarfColor;
    ctx.beginPath();
    ctx.roundRect(-14, -6, 36, 15, 7);
    ctx.fill();
    if (s.inkWidth > 0) ctx.stroke();
    // Subtle light stripe on scarf
    ctx.strokeStyle = s.scarfStripe;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, 1);
    ctx.lineTo(18, 1);
    ctx.stroke();
    ctx.restore();

    // Wing (either reaching toward handlebar or lifted joyfully)
    ctx.save();
    ctx.translate(8, -56);
    if (rig.wingLift > 0.22) {
      ctx.rotate(-rig.wingLift * 1.1);
      ctx.fillStyle = s.bodyFill;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.quadraticCurveTo(-48, -32, -56, -54);
      ctx.quadraticCurveTo(-24, -46, -12, -26);
      ctx.quadraticCurveTo(6, -12, 14, 4);
      ctx.closePath();
      ctx.fill();
      if (s.inkWidth > 0) {
        ctx.strokeStyle = s.ink;
        ctx.lineWidth = s.inkWidth;
        ctx.stroke();
      }
    } else {
      // Wing tucked / steering handlebar
      ctx.fillStyle = s.bodyShade;
      ctx.beginPath();
      ctx.moveTo(-26, -6);
      ctx.quadraticCurveTo(10, -14, 52, -16);
      ctx.quadraticCurveTo(40, 8, -14, 16);
      ctx.closePath();
      ctx.fill();
      if (s.inkWidth > 0) {
        ctx.strokeStyle = s.ink;
        ctx.lineWidth = s.inkWidth * 0.9;
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.restore(); // end pelican body transform

    // 5. Front leg & crank (drawn in front of frame)
    drawLeg(pFrontX, pFrontY, true);
    strokeSeg(bbX, bbY, pFrontX, pFrontY, s.ink, 3.8, 29);

    ctx.restore();
  }

  G.Pelican = {
    computePelicanRig,
    drawPelican,
  };
})(window);
