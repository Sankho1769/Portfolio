/* ==========================================================================
   Animations: Scroll Reveals, Process Timeline &
   Cinematic Full-Viewport Paper Burn Reveal (Right -> Left)
   ========================================================================== */

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const SESSION_KEY = 'sb_paper_burn_seen_v1';

  const getDeviceTier = () => {
    const w = window.innerWidth;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    if (w <= 599) return 'mobile';
    if (w <= 1024 || coarse) return 'tablet';
    return 'desktop';
  };

  window.PortfolioMotion = {
    reducedMotion,
    finePointer,
    getDeviceTier
  };

  /* ------------------------------------------------------------------------
     Scroll-triggered Reveal Observer
     ------------------------------------------------------------------------ */
  let revealObserver = null;

  const initReveals = () => {
    const items = document.querySelectorAll('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      items.forEach(item => item.classList.add('visible'));
      return;
    }

    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -36px 0px'
    });

    items.forEach(item => revealObserver.observe(item));
  };

  window.observeReveals = (scope = document) => {
    if (!revealObserver || reducedMotion) {
      scope.querySelectorAll('.reveal').forEach(item => item.classList.add('visible'));
      return;
    }
    scope.querySelectorAll('.reveal:not(.visible)').forEach(item => revealObserver.observe(item));
  };

  /* ------------------------------------------------------------------------
     Process Timeline Progress Animation
     ------------------------------------------------------------------------ */
  const initTimeline = () => {
    const timeline = document.getElementById('process-timeline');
    if (!timeline) return;

    if (reducedMotion || !('IntersectionObserver' in window)) {
      timeline.classList.add('in-view');
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          timeline.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    observer.observe(timeline);
  };

  /* ------------------------------------------------------------------------
     Offscreen Paper Sheet Renderer (Natural Texture + Editorial Typography)
     ------------------------------------------------------------------------ */
  const createPaperTextureCanvas = (width, height, dpr, tier) => {
    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(width * dpr));
    off.height = Math.max(1, Math.round(height * dpr));
    const ctx = off.getContext('2d');
    if (!ctx) return off;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Subtle sheet inset inside dark atmospheric surround
    const padX = tier === 'mobile' ? Math.max(10, width * 0.032) : tier === 'tablet' ? Math.max(18, width * 0.035) : Math.max(26, width * 0.042);
    const padY = tier === 'mobile' ? Math.max(14, height * 0.03) : Math.max(22, height * 0.04);
    const sx = padX;
    const sy = padY;
    const sw = width - padX * 2;
    const sh = height - padY * 2;

    // Soft atmospheric drop shadow under the parchment sheet
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
    ctx.shadowBlur = tier === 'mobile' ? 24 : 50;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#f1e7d6';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();

    // Clip texture & typography strictly to the sheet bounds
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();

    // Warm parchment base (#F1E7D6) with gentle directional vignette
    const baseGrad = ctx.createRadialGradient(
      sx + sw * 0.4, sy + sh * 0.42, Math.min(sw, sh) * 0.08,
      sx + sw * 0.5, sy + sh * 0.5, Math.max(sw, sh) * 0.88
    );
    baseGrad.addColorStop(0, '#f5ecdd');
    baseGrad.addColorStop(0.62, '#f1e7d6');
    baseGrad.addColorStop(1, '#dfd1b9');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(sx, sy, sw, sh);

    // Optional real tiled parchment grain texture
    if (cachedParchmentImg && cachedParchmentImg.naturalWidth > 0) {
      const pattern = ctx.createPattern(cachedParchmentImg, 'repeat');
      if (pattern) {
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.fillStyle = pattern;
        ctx.fillRect(sx, sy, sw, sh);
        ctx.restore();
      }
    }

    // Procedural subtle cotton/rag paper grain & fibers
    const speckCount = tier === 'mobile' ? 1400 : tier === 'tablet' ? 2800 : 4800;
    for (let i = 0; i < speckCount; i++) {
      const gx = sx + Math.random() * sw;
      const gy = sy + Math.random() * sh;
      const alpha = 0.015 + Math.random() * 0.035;
      ctx.fillStyle = Math.random() < 0.55
        ? `rgba(72, 62, 48, ${alpha})`
        : `rgba(255, 255, 250, ${alpha + 0.02})`;
      const s = 0.7 + Math.random() * 1.3;
      ctx.fillRect(gx, gy, s, s);
    }

    // Delicate fine paper fibers
    const fiberCount = tier === 'mobile' ? 45 : tier === 'tablet' ? 85 : 140;
    ctx.lineWidth = 0.6;
    for (let i = 0; i < fiberCount; i++) {
      const fx = sx + Math.random() * sw;
      const fy = sy + Math.random() * sh;
      const len = 6 + Math.random() * 18;
      const ang = Math.random() * Math.PI * 2;
      ctx.strokeStyle = `rgba(92, 82, 66, ${0.03 + Math.random() * 0.04})`;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(ang) * len, fy + Math.sin(ang) * len);
      ctx.stroke();
    }

    // Very subtle inner hairline border
    ctx.strokeStyle = 'rgba(23, 24, 27, 0.08)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, sh - 1);

    // Editorial composition on the paper sheet
    const innerPadX = Math.max(24, sw * 0.075);
    const innerPadY = Math.max(24, sh * 0.07);
    const ink = '#17181b';
    const mutedInk = 'rgba(23, 24, 27, 0.52)';
    const hairline = 'rgba(23, 24, 27, 0.14)';

    // Top metadata rail
    ctx.font = `500 ${tier === 'mobile' ? 9.5 : 11}px "DM Sans", sans-serif`;
    ctx.fillStyle = mutedInk;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillText('PORTFOLIO', sx + innerPadX, sy + innerPadY);
    ctx.textAlign = 'right';
    ctx.fillText('KOLKATA, INDIA', sx + sw - innerPadX, sy + innerPadY);

    ctx.strokeStyle = hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx + innerPadX, sy + innerPadY + 26);
    ctx.lineTo(sx + sw - innerPadX, sy + innerPadY + 26);
    ctx.stroke();

    // Center editorial name & signature
    const centerX = sx + sw * 0.5;
    const centerY = sy + sh * 0.49;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Small eyebrow
    ctx.font = `500 ${tier === 'mobile' ? 10 : 11.5}px "DM Sans", sans-serif`;
    ctx.fillStyle = mutedInk;
    ctx.fillText('CREATIVE WEB DEVELOPER', centerX, centerY - (tier === 'mobile' ? 58 : 82));

    // Main editorial name (scales cleanly without overflowing)
    const nameSize = Math.max(26, Math.min(tier === 'mobile' ? 42 : 82, sw * (tier === 'mobile' ? 0.092 : 0.069)));
    ctx.font = `600 ${nameSize}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = ink;
    if (tier === 'mobile' && sw < 420) {
      ctx.fillText('SHUBHAM', centerX, centerY - nameSize * 0.48);
      const line2 = 'BANERJEE.';
      ctx.fillText(line2, centerX, centerY + nameSize * 0.5);
    } else {
      const nMain = 'SHUBHAM BANERJEE';
      const nDot = '.';
      const wMain = ctx.measureText(nMain).width;
      const wDot = ctx.measureText(nDot).width;
      ctx.textAlign = 'left';
      ctx.fillStyle = ink;
      ctx.fillText(nMain, centerX - (wMain + wDot) * 0.5, centerY - 6);
      ctx.fillStyle = '#b5461e';
      ctx.fillText(nDot, centerX - (wMain + wDot) * 0.5 + wMain, centerY - 6);
      ctx.textAlign = 'center';
    }

    // Editorial signature: "built with " (sans) + "sankho" (italic serif) + "." (ember)
    const sigY = centerY + (tier === 'mobile' && sw < 420 ? nameSize * 1.48 : nameSize * 0.78 + 20);
    const prefixSize = tier === 'mobile' ? 12.5 : 15;
    const wordSize = tier === 'mobile' ? 30 : 44;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `500 ${prefixSize}px "DM Sans", sans-serif`;
    const prefixText = 'built with ';
    const prefixW = ctx.measureText(prefixText).width;

    ctx.font = `italic 400 ${wordSize}px "Instrument Serif", Georgia, serif`;
    const wordText = 'sankho';
    const wordW = ctx.measureText(wordText).width;
    const dotText = '.';
    const dotW = ctx.measureText(dotText).width;

    const totalW = prefixW + wordW + dotW;
    const startX = centerX - totalW * 0.5;

    ctx.font = `500 ${prefixSize}px "DM Sans", sans-serif`;
    ctx.fillStyle = 'rgba(23, 20, 17, 0.58)';
    ctx.fillText(prefixText, startX, sigY);

    ctx.font = `italic 400 ${wordSize}px "Instrument Serif", Georgia, serif`;
    ctx.fillStyle = ink;
    ctx.fillText(wordText, startX + prefixW, sigY + 1);

    ctx.fillStyle = '#b5461e';
    ctx.fillText(dotText, startX + prefixW + wordW, sigY + 1);

    // Bottom rail
    ctx.strokeStyle = hairline;
    ctx.beginPath();
    ctx.moveTo(sx + innerPadX, sy + sh - innerPadY - 26);
    ctx.lineTo(sx + sw - innerPadX, sy + sh - innerPadY - 26);
    ctx.stroke();

    ctx.font = `500 ${tier === 'mobile' ? 9 : 10.5}px "DM Sans", sans-serif`;
    ctx.fillStyle = mutedInk;
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'left';
    ctx.fillText('HTML · CSS · VANILLA JS', sx + innerPadX, sy + sh - innerPadY);
    ctx.textAlign = 'right';
    ctx.fillText(`© ${new Date().getFullYear()}`, sx + sw - innerPadX, sy + sh - innerPadY);

    ctx.restore();
    return off;
  };

  /* ------------------------------------------------------------------------
     Paper Burn Reveal Engine
     ------------------------------------------------------------------------ */
  let activeRaf = null;
  let activeRunId = 0;
  let keydownHandler = null;
  let cachedParchmentImg = null;

  const preloadParchment = () => {
    if (cachedParchmentImg) return Promise.resolve(cachedParchmentImg);
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => { cachedParchmentImg = img; resolve(img); };
      img.onerror = () => resolve(null);
      img.src = 'assets/textures/parchment-grain.webp';
      setTimeout(() => resolve(cachedParchmentImg), 300);
    });
  };

  const stopPlayback = () => {
    if (activeRaf) {
      cancelAnimationFrame(activeRaf);
      activeRaf = null;
    }
    if (keydownHandler) {
      document.removeEventListener('keydown', keydownHandler);
      keydownHandler = null;
    }
  };

  const finishIntro = () => {
    stopPlayback();
    activeRunId++;
    const intro = document.getElementById('paper-burn-intro');
    const sheetCanvas = document.getElementById('paper-sheet-canvas');
    const fxCanvas = document.getElementById('paper-fx-canvas');
    const room = document.getElementById('paper-burn-room');

    document.body.classList.remove('intro-active');
    document.body.classList.add('loaded');

    if (intro && !intro.hidden) {
      intro.classList.add('is-fading');
      setTimeout(() => {
        intro.hidden = true;
        intro.classList.remove('is-fading');
        if (room) room.style.opacity = '1';
        sheetCanvas?.getContext('2d')?.clearRect(0, 0, sheetCanvas.width, sheetCanvas.height);
        fxCanvas?.getContext('2d')?.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      }, 280);
    }

    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  window.playPaperBurnReveal = async (forceReplay = false) => {
    const intro = document.getElementById('paper-burn-intro');
    const room = document.getElementById('paper-burn-room');
    const sheetCanvas = document.getElementById('paper-sheet-canvas');
    const fxCanvas = document.getElementById('paper-fx-canvas');
    const skipBtn = document.getElementById('skip-intro-btn');

    if (!intro || !sheetCanvas || !fxCanvas || reducedMotion) {
      finishIntro();
      return;
    }

    // Don't force full animation on every repeat visit in the same session unless replayed
    if (!forceReplay) {
      let seen = false;
      try { seen = sessionStorage.getItem(SESSION_KEY) === '1'; } catch {}
      if (seen) {
        finishIntro();
        return;
      }
    }

    const sheetCtx = sheetCanvas.getContext('2d');
    const fxCtx = fxCanvas.getContext('2d');
    if (!sheetCtx || !fxCtx) {
      finishIntro();
      return;
    }

    stopPlayback();
    const runId = ++activeRunId;

    // Show atmospheric room immediately so homepage never flashes during font load
    intro.classList.remove('is-fading');
    intro.hidden = false;
    if (room) room.style.opacity = '1';
    document.body.classList.add('intro-active');

    // Wait briefly for web fonts & subtle parchment texture
    await Promise.all([
      preloadParchment(),
      document.fonts && document.fonts.ready
        ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 420))]).catch(() => {})
        : Promise.resolve()
    ]);
    if (runId !== activeRunId) return;

    const tier = getDeviceTier();
    const config = {
      mobile:  { dprCap: 1.25, holdMs: 200, burnMs: 2250, yStep: 12, flameStep: 22, maxEmbers: 40, maxAsh: 18, maxSmoke: 14 },
      tablet:  { dprCap: 1.5,  holdMs: 240, burnMs: 2550, yStep: 9,  flameStep: 17, maxEmbers: 68, maxAsh: 28, maxSmoke: 22 },
      desktop: { dprCap: 2.0,  holdMs: 280, burnMs: 2800, yStep: 7,  flameStep: 13, maxEmbers: 105, maxAsh: 44, maxSmoke: 30 }
    }[tier];

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, config.dprCap);

    const setupSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, config.dprCap);
      [sheetCanvas, fxCanvas].forEach(c => {
        c.width = Math.max(1, Math.round(width * dpr));
        c.height = Math.max(1, Math.round(height * dpr));
        c.style.width = `${width}px`;
        c.style.height = `${height}px`;
      });
      sheetCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();
    const paperSource = createPaperTextureCanvas(width, height, dpr, tier);

    // Prepare overlay
    intro.classList.remove('is-fading');
    intro.hidden = false;
    if (room) room.style.opacity = '1';
    document.body.classList.add('intro-active');
    document.body.classList.add('loaded');
    // Scroll to top when replaying so the revealed hero aligns perfectly
    if (forceReplay && window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    // Wire skip controls
    skipBtn?.addEventListener('click', finishIntro, { once: true });
    keydownHandler = event => {
      if (event.key === 'Escape') finishIntro();
    };
    document.addEventListener('keydown', keydownHandler);

    // Paper sheet vertical bounds (so fire/glow hugs the actual paper edge, never empty air above/below)
    const padY = tier === 'mobile' ? Math.max(14, height * 0.03) : Math.max(22, height * 0.04);
    const sheetTop = padY;
    const sheetBottom = height - padY;

    // Random seeds so every burn feels organic & unique
    const seed1 = Math.random() * 12;
    const seed2 = Math.random() * 12;
    const seed3 = Math.random() * 12;
    const rand = (min, max) => min + Math.random() * (max - min);

    // Irregular vertical burning edge moving Right -> Left (multi-harmonic organic curl)
    const slantDir = Math.random() < 0.5 ? 1 : -0.8;
    const getBurnX = (y, baseEdgeX, t, amp) => {
      const ny = y / Math.max(1, height);
      const slant = (0.5 - ny) * (tier === 'mobile' ? 54 : 108) * slantDir;
      const w1 = Math.sin(ny * 4.2 + seed1 + t * 0.55) * (tier === 'mobile' ? 28 : 48);
      const w2 = Math.sin(ny * 9.8 + seed2 - t * 0.95) * (tier === 'mobile' ? 14 : 24);
      const w3 = Math.sin(ny * 21.5 + seed3 + t * 1.75) * 8.5;
      const bite = Math.cos(ny * Math.PI * 3.1 + seed2) * (tier === 'mobile' ? 12 : 20);
      return baseEdgeX + slant + (w1 + w2 + w3 + bite) * amp;
    };

    // Small organic burn-through holes catching ahead of the main advancing flame front
    const holeCount = tier === 'mobile' ? 2 : 3;
    const burnHoles = Array.from({ length: holeCount }, (_, i) => ({
      ny: 0.16 + (i / holeCount) * 0.68 + rand(-0.07, 0.07),
      lead: rand(tier === 'mobile' ? 20 : 32, tier === 'mobile' ? 46 : 78),
      rx: rand(tier === 'mobile' ? 6 : 8, tier === 'mobile' ? 12 : 17),
      ry: rand(tier === 'mobile' ? 8 : 11, tier === 'mobile' ? 16 : 22),
      phase: rand(0, Math.PI * 2),
      rot: rand(-0.6, 0.6)
    }));

    const drawOrganicHole = (ctx, hx, hy, rx, ry, rot, scale, phase) => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(rot);
      ctx.beginPath();
      const steps = 12;
      for (let s = 0; s <= steps; s++) {
        const ang = (s / steps) * Math.PI * 2;
        const wob = 0.8 + Math.sin(ang * 3 + phase) * 0.16 + Math.cos(ang * 5 - phase) * 0.08;
        const px = Math.cos(ang) * rx * scale * wob;
        const py = Math.sin(ang) * ry * scale * wob;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.restore();
    };

    const traceSmoothVertical = (ctx, pts, offsetX = 0, startPath = true) => {
      if (pts.length < 2) return;
      if (startPath) {
        ctx.moveTo(pts[0].x + offsetX, pts[0].y);
      } else {
        ctx.lineTo(pts[0].x + offsetX, pts[0].y);
      }
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) * 0.5 + offsetX;
        const my = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x + offsetX, pts[i].y, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x + offsetX, last.y);
    };

    const embers = [];
    const smoke = [];
    const ash = [];
    const totalMs = config.holdMs + config.burnMs;
    let elapsed = 0;
    let lastTime = performance.now();

    const frame = now => {
      if (runId !== activeRunId) return;

      if (document.hidden) {
        lastTime = now;
        activeRaf = requestAnimationFrame(frame);
        return;
      }

      const dt = Math.min(48, Math.max(0, now - lastTime));
      lastTime = now;
      elapsed += dt;

      const t = elapsed / 1000;
      const burnRaw = Math.max(0, Math.min(1, (elapsed - config.holdMs) / config.burnMs));
      // Smooth ignition ease: catches quickly on the right edge, cruises smoothly across, exits cleanly left
      const eased = burnRaw < 0.1
        ? (burnRaw / 0.1) * (burnRaw / 0.1) * 0.06
        : 0.06 + 0.94 * (1 - Math.pow(1 - (burnRaw - 0.1) / 0.9, 1.28));

      const marginX = tier === 'mobile' ? 110 : 190;
      const baseEdgeX = (width + marginX) - eased * (width + marginX * 2.15);
      const fireStrength = burnRaw === 0 ? 0 : burnRaw < 0.88 ? 1 : Math.max(0, (1 - burnRaw) / 0.12);
      const edgeAmp = 0.72 + Math.sin(burnRaw * Math.PI) * 0.45;

      // Fade the dark atmospheric room surround smoothly as fire consumes the sheet
      if (room) {
        const roomAlpha = Math.max(0, 1 - Math.pow(burnRaw, 0.88) * 1.15);
        room.style.opacity = roomAlpha.toFixed(3);
      }

      // Compute smooth vertical edge points
      const pts = [];
      for (let y = -config.yStep; y <= height + config.yStep; y += config.yStep) {
        pts.push({ x: getBurnX(y, baseEdgeX, t, edgeAmp), y });
      }

      /* --------------------------------------------------------------------
         LAYER 1: Off-white Paper Sheet + Cutout + Curl + Scorch + Char Rim
         -------------------------------------------------------------------- */
      sheetCtx.clearRect(0, 0, width, height);

      if (burnRaw < 0.995) {
        sheetCtx.globalCompositeOperation = 'source-over';
        sheetCtx.drawImage(paperSource, 0, 0, width, height);

        if (burnRaw > 0) {
          // Carve away burned right-hand portion to expose the REAL live homepage underneath
          sheetCtx.globalCompositeOperation = 'destination-out';
          sheetCtx.beginPath();
          sheetCtx.moveTo(width + 320, -40);
          traceSmoothVertical(sheetCtx, pts, 0, false);
          sheetCtx.lineTo(width + 320, height + 40);
          sheetCtx.closePath();
          sheetCtx.fillStyle = '#000';
          sheetCtx.fill();

          // Organic small burn-through holes opening just ahead of the advancing front
          const holePositions = [];
          if (burnRaw > 0.08 && burnRaw < 0.88) {
            burnHoles.forEach(h => {
              const hy = h.ny * height;
              const edgeAtY = getBurnX(hy, baseEdgeX, t, edgeAmp);
              const hx = edgeAtY - h.lead;
              if (hx > 30 && hx < width - 20) {
                const pulse = 0.72 + Math.sin(burnRaw * 12 + h.phase) * 0.28;
                const sc = Math.min(1, burnRaw / 0.22) * pulse;
                drawOrganicHole(sheetCtx, hx, hy, h.rx, h.ry, h.rot, sc, h.phase);
                sheetCtx.fillStyle = '#000';
                sheetCtx.fill();
                holePositions.push({ hx, hy, rx: h.rx, ry: h.ry, rot: h.rot, sc, phase: h.phase });
              }
            });
          }

          // Paint soft, feathered organic heat, curl, scorch, char & ember glow ONLY on remaining paper
          sheetCtx.globalCompositeOperation = 'source-atop';
          sheetCtx.lineCap = 'round';
          sheetCtx.lineJoin = 'round';

          holePositions.forEach(hp => {
            sheetCtx.save();
            drawOrganicHole(sheetCtx, hp.hx, hp.hy, hp.rx, hp.ry, hp.rot, hp.sc, hp.phase);
            sheetCtx.lineWidth = tier === 'mobile' ? 6 : 9;
            sheetCtx.strokeStyle = `rgba(74, 34, 12, ${0.42 * fireStrength})`;
            sheetCtx.shadowColor = `rgba(220, 96, 22, ${0.55 * fireStrength})`;
            sheetCtx.shadowBlur = 18;
            sheetCtx.stroke();
            sheetCtx.lineWidth = 2.0;
            sheetCtx.strokeStyle = 'rgba(18, 12, 9, 0.88)';
            sheetCtx.shadowBlur = 3;
            sheetCtx.stroke();
            sheetCtx.lineWidth = 1.2;
            sheetCtx.strokeStyle = `rgba(255, 134, 36, ${0.85 * fireStrength})`;
            sheetCtx.shadowColor = `rgba(255, 178, 62, ${0.8 * fireStrength})`;
            sheetCtx.shadowBlur = 7;
            sheetCtx.stroke();
            sheetCtx.restore();
          });

          const strokeSoft = (lw, color, offsetX = 0, blur = 0, shadowCol = color) => {
            sheetCtx.save();
            if (blur > 0) {
              sheetCtx.shadowColor = shadowCol;
              sheetCtx.shadowBlur = blur;
            }
            sheetCtx.beginPath();
            traceSmoothVertical(sheetCtx, pts, offsetX, true);
            sheetCtx.lineWidth = lw;
            sheetCtx.strokeStyle = color;
            sheetCtx.stroke();
            sheetCtx.restore();
          };

          // 1. Wide feathered warm amber firelight cast across unburned paper
          strokeSoft(tier === 'mobile' ? 10 : 14, `rgba(255, 148, 48, ${0.14 * fireStrength})`, -14, tier === 'mobile' ? 46 : 82, `rgba(255, 128, 30, ${0.42 * fireStrength})`);
          strokeSoft(tier === 'mobile' ? 8 : 12, `rgba(210, 96, 28, ${0.22 * fireStrength})`, -8, tier === 'mobile' ? 26 : 44, `rgba(180, 74, 18, ${0.52 * fireStrength})`);

          // 2. Feathered toasted brown drying/scorch gradient (no hard stripes!)
          strokeSoft(tier === 'mobile' ? 10 : 15, `rgba(98, 46, 16, ${0.48 * fireStrength})`, -5, tier === 'mobile' ? 16 : 26, `rgba(92, 42, 14, ${0.65 * fireStrength})`);
          strokeSoft(tier === 'mobile' ? 8 : 12, `rgba(42, 18, 8, ${0.78 * fireStrength})`, -2, tier === 'mobile' ? 8 : 14, 'rgba(36, 16, 8, 0.85)');

          // 3. Delicate curled paper inner crease highlight
          strokeSoft(tier === 'mobile' ? 2.5 : 3.5, `rgba(255, 245, 224, ${0.26 * fireStrength})`, -16, 12, 'rgba(255, 248, 228, 0.35)');

          // 4. Charred black carbon border right along the eaten edge
          strokeSoft(tier === 'mobile' ? 6 : 8, 'rgba(12, 9, 8, 0.96)', -0.5, 4, 'rgba(8, 6, 5, 0.95)');

          // 5. Incandescent glowing ember rim
          strokeSoft(tier === 'mobile' ? 3.2 : 4.2, `rgba(198, 38, 8, ${0.88 * fireStrength})`, 0, 10, `rgba(255, 86, 14, ${0.85 * fireStrength})`);
          strokeSoft(tier === 'mobile' ? 1.8 : 2.3, `rgba(255, 134, 28, ${0.95 * fireStrength})`, 0.2, 6, `rgba(255, 180, 62, ${0.88 * fireStrength})`);
          strokeSoft(1.0, `rgba(255, 242, 190, ${0.96 * fireStrength})`, 0.4, 2, 'rgba(255, 245, 200, 0.9)');

          sheetCtx.globalCompositeOperation = 'source-over';
        }
      }

      /* --------------------------------------------------------------------
         LAYER 2: Smoke Plumes, Volumetric Flames, Embers & Drifting Ash
         -------------------------------------------------------------------- */
      fxCtx.clearRect(0, 0, width, height);

      if (burnRaw > 0 && fireStrength > 0.02) {
        // Spawn translucent smoke wisps drifting up & right
        if (smoke.length < config.maxSmoke && Math.random() < (tier === 'mobile' ? 0.45 : 0.72)) {
          const sy = rand(sheetTop, sheetBottom);
          const sx = getBurnX(sy, baseEdgeX, t, edgeAmp);
          if (sx > -40 && sx < width + 40) {
            smoke.push({
              x: sx + rand(4, 26),
              y: sy + rand(-10, 10),
              vx: rand(0.45, 1.35),
              vy: rand(-1.9, -0.7),
              r: rand(tier === 'mobile' ? 18 : 26, tier === 'mobile' ? 44 : 74),
              age: 0,
              life: rand(34, 66),
              warm: Math.random() < 0.35
            });
          }
        }

        // Spawn glowing ember sparks
        if (embers.length < config.maxEmbers) {
          const spawnCount = tier === 'mobile' ? 2 : tier === 'tablet' ? 3 : 5;
          for (let i = 0; i < spawnCount; i++) {
            const ey = rand(sheetTop, sheetBottom);
            const ex = getBurnX(ey, baseEdgeX, t, edgeAmp);
            if (ex > -20 && ex < width + 20) {
              embers.push({
                x: ex + rand(-6, 12),
                y: ey,
                vx: rand(-1.8, 2.4),
                vy: rand(-3.6, -0.6),
                sway: rand(0, Math.PI * 2),
                size: rand(0.9, tier === 'mobile' ? 2.2 : 2.8),
                soft: Math.random() < 0.28,
                age: 0,
                life: rand(24, 58)
              });
            }
          }
        }

        // Spawn tumbling dark charred ash flakes drifting across revealed homepage
        if (ash.length < config.maxAsh && Math.random() < (tier === 'mobile' ? 0.45 : 0.75)) {
          const ay = rand(sheetTop, sheetBottom);
          const ax = getBurnX(ay, baseEdgeX, t, edgeAmp);
          if (ax > -20 && ax < width + 20) {
            ash.push({
              x: ax + rand(2, 22),
              y: ay,
              vx: rand(0.8, 2.9),
              vy: rand(-1.2, 1.35),
              rot: rand(0, Math.PI * 2),
              vrot: rand(-0.08, 0.08),
              w: rand(2.5, tier === 'mobile' ? 6 : 8.5),
              h: rand(1.6, 4.5),
              emberTip: Math.random() < 0.16,
              age: 0,
              life: rand(44, 88)
            });
          }
        }
      }

      // Draw rising smoke (normal alpha blend)
      fxCtx.globalCompositeOperation = 'source-over';
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.age += dt / 16.67;
        s.x += s.vx;
        s.y += s.vy;
        s.r += 0.35;
        const lifeLeft = Math.max(0, 1 - s.age / s.life);
        const fadeIn = Math.min(1, s.age / 8);
        const alpha = lifeLeft * fadeIn * (s.warm ? 0.13 : 0.11);
        const g = fxCtx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
        if (s.warm) {
          g.addColorStop(0, `rgba(128, 86, 56, ${alpha})`);
          g.addColorStop(1, 'rgba(60, 44, 34, 0)');
        } else {
          g.addColorStop(0, `rgba(74, 72, 68, ${alpha})`);
          g.addColorStop(1, 'rgba(32, 32, 34, 0)');
        }
        fxCtx.fillStyle = g;
        fxCtx.beginPath();
        fxCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        fxCtx.fill();
        if (s.age >= s.life) smoke.splice(i, 1);
      }

      // Draw soft, volumetric flickering flames & warm ambient bloom along the burning edge
      if (burnRaw > 0 && fireStrength > 0.02) {
        fxCtx.globalCompositeOperation = 'lighter';

        // Continuous soft orange heat-glow halo hugging ONLY the burning paper edge
        const sheetPts = pts.filter(p => p.y >= sheetTop - 4 && p.y <= sheetBottom + 4);
        if (sheetPts.length > 1) {
          fxCtx.save();
          fxCtx.beginPath();
          traceSmoothVertical(fxCtx, sheetPts, 4, true);
          fxCtx.lineWidth = tier === 'mobile' ? 22 : 30;
          fxCtx.strokeStyle = `rgba(255, 96, 20, ${0.22 * fireStrength})`;
          fxCtx.shadowColor = `rgba(255, 108, 24, ${0.52 * fireStrength})`;
          fxCtx.shadowBlur = tier === 'mobile' ? 26 : 38;
          fxCtx.lineCap = 'round';
          fxCtx.stroke();
          fxCtx.restore();
        }

        // Soft organic flame puffs rising naturally along the glowing edge (zero sharp spikes)
        for (let y = sheetTop; y <= sheetBottom; y += config.flameStep) {
          if (Math.random() > 0.78) continue;
          const bx = getBurnX(y, baseEdgeX, t, edgeAmp);
          if (bx < -80 || bx > width + 80) continue;

          const flick = Math.sin(y * 0.16 + t * 19) * 0.5 + 0.5;
          const radius = rand(tier === 'mobile' ? 14 : 20, tier === 'mobile' ? 32 : 48) * (0.65 + flick * 0.55) * fireStrength;
          const driftX = bx + rand(4, radius * 0.7);
          const driftY = y - rand(4, radius * 0.55);

          const outer = fxCtx.createRadialGradient(bx + 2, y, radius * 0.08, driftX, driftY, radius);
          outer.addColorStop(0, `rgba(255, 224, 132, ${0.36 * fireStrength})`);
          outer.addColorStop(0.28, `rgba(255, 128, 28, ${0.32 * fireStrength})`);
          outer.addColorStop(0.62, `rgba(182, 34, 6, ${0.14 * fireStrength})`);
          outer.addColorStop(1, 'rgba(90, 8, 2, 0)');

          fxCtx.fillStyle = outer;
          fxCtx.beginPath();
          fxCtx.ellipse(driftX, driftY, radius * 0.78, radius * 1.15, 0.32, 0, Math.PI * 2);
          fxCtx.fill();
        }
      }

      // Draw organic irregular charred ash specks (no rectangular confetti)
      fxCtx.globalCompositeOperation = 'source-over';
      for (let i = ash.length - 1; i >= 0; i--) {
        const a = ash[i];
        a.age += dt / 16.67;
        a.x += a.vx;
        a.y += a.vy + Math.sin(a.age * 0.14 + i) * 0.45;
        a.rot += a.vrot;
        const lifeLeft = Math.max(0, 1 - a.age / a.life);

        fxCtx.save();
        fxCtx.translate(a.x, a.y);
        fxCtx.rotate(a.rot);
        fxCtx.fillStyle = a.emberTip
          ? `rgba(186, 68, 20, ${lifeLeft * 0.78})`
          : `rgba(34, 30, 27, ${lifeLeft * 0.72})`;
        const rw = a.w * 0.55;
        const rh = a.h * 0.5;
        fxCtx.beginPath();
        fxCtx.moveTo(-rw, -rh * 0.2);
        fxCtx.quadraticCurveTo(-rw * 0.2, -rh * 1.15, rw * 0.8, -rh * 0.35);
        fxCtx.quadraticCurveTo(rw * 1.1, rh * 0.45, rw * 0.1, rh);
        fxCtx.quadraticCurveTo(-rw * 0.85, rh * 0.75, -rw, -rh * 0.2);
        fxCtx.closePath();
        fxCtx.fill();
        fxCtx.restore();

        if (a.age >= a.life || a.x > width + 40) ash.splice(i, 1);
      }

      // Draw glowing ember sparks
      fxCtx.globalCompositeOperation = 'lighter';
      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i];
        e.age += dt / 16.67;
        e.x += e.vx + Math.sin(e.age * 0.22 + e.sway) * 0.5;
        e.y += e.vy;
        e.vy -= 0.015;
        const lifeLeft = Math.max(0, 1 - e.age / e.life);
        const r = 255;
        const g = Math.round(92 + lifeLeft * 155);
        const b = Math.round(16 + lifeLeft * lifeLeft * 145);

        if (e.soft) {
          const halo = fxCtx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.size * 3.1);
          halo.addColorStop(0, `rgba(${r},${g},${b},${lifeLeft * 0.58})`);
          halo.addColorStop(1, 'rgba(255,70,10,0)');
          fxCtx.fillStyle = halo;
          fxCtx.beginPath();
          fxCtx.arc(e.x, e.y, e.size * 3.1, 0, Math.PI * 2);
          fxCtx.fill();
        } else {
          fxCtx.fillStyle = `rgba(${r},${g},${b},${lifeLeft})`;
          fxCtx.beginPath();
          fxCtx.arc(e.x, e.y, Math.max(0.5, e.size * (0.45 + lifeLeft * 0.55)), 0, Math.PI * 2);
          fxCtx.fill();
        }

        if (e.age >= e.life || e.y < -30 || e.x > width + 40) embers.splice(i, 1);
      }

      fxCtx.globalCompositeOperation = 'source-over';

      if (elapsed < totalMs || embers.length > 0 || smoke.length > 0 || ash.length > 0) {
        activeRaf = requestAnimationFrame(frame);
      } else {
        finishIntro();
      }
    };

    activeRaf = requestAnimationFrame(frame);
  };

  window.initPortfolioAnimations = () => {
    initReveals();
    initTimeline();
  };
})();
