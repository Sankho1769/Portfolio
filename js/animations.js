/* ==========================================================================
   Animations: Scroll Reveals, Process Timeline &
   Cinematic 1940s–1950s Vintage Newspaper ("THE DAILY SANKHO")
   Unfold -> Read -> Bottom-Right Corner Fire-Burn -> Live Portfolio Reveal
   ========================================================================== */

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const SESSION_KEY = 'sb_newspaper_burn_v1';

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
    }, { threshold: 0.2 });

    observer.observe(timeline);
  };

  /* ------------------------------------------------------------------------
     Asset Preloaders (graceful fallbacks if offline/blocked)
     ------------------------------------------------------------------------ */
  let portraitImg = null;
  let grainImg = null;

  const loadImage = src => new Promise(resolve => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

  const preloadAssets = () => Promise.all([
    portraitImg ? Promise.resolve(portraitImg) : loadImage('assets/images/shubham-portrait.webp').then(i => { portraitImg = i; }),
    grainImg ? Promise.resolve(grainImg) : loadImage('assets/textures/parchment-grain.webp').then(i => { grainImg = i; })
  ]);

  /* ------------------------------------------------------------------------
     Typography Wrap Helper for Canvas
     ------------------------------------------------------------------------ */
  const wrapText = (ctx, text, maxWidth) => {
    const words = String(text).split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  /* ------------------------------------------------------------------------
     Black-and-White Halftone Portrait Renderer (preserves authentic face)
     ------------------------------------------------------------------------ */
  const drawHalftonePortrait = (ctx, x, y, w, h, img) => {
    ctx.save();
    ctx.fillStyle = '#d3c2a1';
    ctx.fillRect(x, y, w, h);

    if (img && img.naturalWidth > 0) {
      // Cover-crop portrait focusing naturally on face (upper-center)
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(w / iw, h / ih);
      const sw = w / scale;
      const sh = h / scale;
      const sx = (iw - sw) * 0.5;
      const sy = Math.max(0, (ih - sh) * 0.14);

      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.round(w));
      off.height = Math.max(1, Math.round(h));
      const octx = off.getContext('2d');
      if (octx) {
        octx.filter = 'grayscale(100%) contrast(1.18) brightness(0.98) sepia(16%)';
        octx.drawImage(img, sx, sy, sw, sh, 0, 0, off.width, off.height);
        octx.filter = 'none';

        ctx.drawImage(off, x, y, w, h);

        // Subtle vintage newsprint halftone screen dots
        ctx.fillStyle = 'rgba(28, 22, 16, 0.12)';
        const step = 4;
        for (let py = y + 2; py < y + h; py += step) {
          for (let px = x + ((Math.round((py - y) / step) % 2) * 2); px < x + w; px += step) {
            ctx.fillRect(px, py, 1.35, 1.35);
          }
        }
      }
    } else {
      // Graceful ink fallback if image unavailable
      ctx.fillStyle = '#221c16';
      ctx.font = `900 ${Math.round(Math.min(w, h) * 0.34)}px "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SB.', x + w * 0.5, y + h * 0.5);
    }

    // Subtle aged sepia edge vignette & crisp double ink border
    const vig = ctx.createRadialGradient(x + w * 0.5, y + h * 0.45, Math.min(w, h) * 0.25, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(30,22,14,0)');
    vig.addColorStop(1, 'rgba(30,22,14,0.28)');
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = '#221c16';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.strokeStyle = 'rgba(34, 28, 22, 0.42)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    ctx.restore();
  };

  /* ------------------------------------------------------------------------
     Signature Renderer ("built with sankho." — guaranteed zero overlap)
     ------------------------------------------------------------------------ */
  const drawSignature = (ctx, centerX, baselineY, serifSize = 26) => {
    const prefix = 'built with';
    const word = 'sankho.';
    const prefixSize = Math.max(9.5, Math.round(serifSize * 0.42));
    const gap = Math.max(6, Math.round(serifSize * 0.26));

    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    ctx.font = `400 ${prefixSize}px "DM Sans", sans-serif`;
    const pw = ctx.measureText(prefix).width;

    ctx.font = `italic 700 ${serifSize}px "Playfair Display", Georgia, serif`;
    const ww = ctx.measureText(word).width;

    const startX = centerX - (pw + gap + ww) * 0.5;

    ctx.font = `400 ${prefixSize}px "DM Sans", sans-serif`;
    ctx.fillStyle = '#4a3e31';
    ctx.fillText(prefix, startX, baselineY);

    ctx.font = `italic 700 ${serifSize}px "Playfair Display", Georgia, serif`;
    ctx.fillStyle = '#9a3b18';
    ctx.fillText(word, startX + pw + gap, baselineY);
    ctx.restore();
  };

  /* ------------------------------------------------------------------------
     Offscreen 1940s–1950s Broadsheet Renderer — "THE DAILY SANKHO"
     ------------------------------------------------------------------------ */
  const createNewspaperCanvas = (width, height, dpr, tier) => {
    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(width * dpr));
    off.height = Math.max(1, Math.round(height * dpr));
    const ctx = off.getContext('2d');
    if (!ctx) return { canvas: off, rect: { sx: 0, sy: 0, sw: width, sh: height } };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Broadsheet proportions framed generously in the warm dark room
    const padX = tier === 'mobile' ? Math.max(10, width * 0.035) : tier === 'tablet' ? Math.max(22, width * 0.045) : Math.max(44, width * 0.065);
    const padY = tier === 'mobile' ? Math.max(14, height * 0.035) : Math.max(24, height * 0.045);
    const maxW = tier === 'desktop' ? 1140 : width - padX * 2;
    const sw = Math.min(width - padX * 2, maxW);
    const sh = Math.min(height - padY * 2, tier === 'desktop' ? Math.min(sw * 0.72, height - padY * 2) : height - padY * 2);
    const sx = (width - sw) * 0.5;
    const sy = (height - sh) * 0.5;

    // Slight deckled / imperfect vintage paper edge clipping path
    const traceDeckledRect = () => {
      ctx.beginPath();
      const seg = 22;
      const jig = (i, s) => Math.sin(i * 1.9 + s) * 1.4 + Math.cos(i * 3.7 + s) * 0.7;
      ctx.moveTo(sx, sy);
      for (let i = 1; i <= seg; i++) ctx.lineTo(sx + (sw * i) / seg, sy + jig(i, 1));
      for (let i = 1; i <= seg; i++) ctx.lineTo(sx + sw + jig(i, 2), sy + (sh * i) / seg);
      for (let i = seg - 1; i >= 0; i--) ctx.lineTo(sx + (sw * i) / seg, sy + sh + jig(i, 3));
      for (let i = seg - 1; i >= 0; i--) ctx.lineTo(sx + jig(i, 4), sy + (sh * i) / seg);
      ctx.closePath();
    };

    ctx.save();
    traceDeckledRect();
    ctx.clip();

    // Aged 1940s newsprint base gradient
    const paperGrad = ctx.createRadialGradient(
      sx + sw * 0.45, sy + sh * 0.38, Math.min(sw, sh) * 0.1,
      sx + sw * 0.5, sy + sh * 0.5, Math.max(sw, sh) * 0.78
    );
    paperGrad.addColorStop(0, '#eee2cb');
    paperGrad.addColorStop(0.65, '#e2d2b4');
    paperGrad.addColorStop(1, '#c8b28c');
    ctx.fillStyle = paperGrad;
    ctx.fillRect(sx, sy, sw, sh);

    // Optional real parchment grain texture overlay
    if (grainImg && grainImg.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.globalCompositeOperation = 'multiply';
      const pat = ctx.createPattern(grainImg, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(sx, sy, sw, sh);
      }
      ctx.restore();
    }

    // Subtle vintage sepia stains & foxing spots
    const stains = [
      { cx: 0.16, cy: 0.22, r: 0.14, a: 0.08 },
      { cx: 0.86, cy: 0.78, r: 0.18, a: 0.11 },
      { cx: 0.74, cy: 0.18, r: 0.11, a: 0.07 },
      { cx: 0.22, cy: 0.84, r: 0.13, a: 0.07 }
    ];
    stains.forEach(st => {
      const gx = sx + sw * st.cx;
      const gy = sy + sh * st.cy;
      const gr = Math.max(sw, sh) * st.r;
      const sg = ctx.createRadialGradient(gx, gy, gr * 0.1, gx, gy, gr);
      sg.addColorStop(0, `rgba(128, 92, 52, ${st.a})`);
      sg.addColorStop(1, 'rgba(128, 92, 52, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle aged ink noise speckles & fine fiber lines
    ctx.fillStyle = 'rgba(42, 30, 18, 0.05)';
    const speckCount = tier === 'mobile' ? 140 : 280;
    for (let i = 0; i < speckCount; i++) {
      ctx.fillRect(sx + Math.random() * sw, sy + Math.random() * sh, Math.random() * 1.8 + 0.5, 1);
    }

    // Delicate ink frame inside newsprint margin
    const mX = Math.max(16, sw * 0.042);
    const mY = Math.max(14, sh * 0.036);
    const ix = sx + mX;
    const iy = sy + mY;
    const iw = sw - mX * 2;
    const ih = sh - mY * 2;
    const ink = '#1d1712';
    const inkMuted = '#4a3e31';

    ctx.strokeStyle = 'rgba(29, 23, 18, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(ix - 4, iy - 4, iw + 8, ih + 8);

    // ----------------------------------------------------------------------
    // MASTHEAD: "THE DAILY SANKHO"
    // ----------------------------------------------------------------------
    const mastFontSize = Math.min(tier === 'mobile' ? 31 : 64, Math.max(24, iw * (tier === 'mobile' ? 0.088 : 0.068)));
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    // Top thick + thin double rule
    ctx.fillRect(ix, iy, iw, 2.6);
    ctx.fillRect(ix, iy + 5, iw, 0.9);

    // Tiny vintage ears on tablet/desktop
    const mastTop = iy + (tier === 'mobile' ? 12 : 14);
    if (tier !== 'mobile') {
      ctx.font = `700 ${Math.max(8, Math.round(iw * 0.0095))}px "DM Sans", sans-serif`;
      ctx.fillStyle = inkMuted;
      ctx.textAlign = 'left';
      ctx.fillText('KOLKATA, INDIA', ix + 2, mastTop + 6);
      ctx.fillText('ARCHIVE EDITION', ix + 2, mastTop + 19);
      ctx.textAlign = 'right';
      ctx.fillText('SPECIAL ISSUE', ix + iw - 2, mastTop + 6);
      ctx.fillText('PORTFOLIO PRESS', ix + iw - 2, mastTop + 19);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = ink;
    ctx.font = `900 ${mastFontSize}px "Playfair Display", Georgia, "Times New Roman", serif`;
    ctx.fillText('THE DAILY SANKHO', ix + iw * 0.5, mastTop);

    const subBarY = mastTop + mastFontSize + (tier === 'mobile' ? 8 : 10);
    ctx.fillRect(ix, subBarY, iw, 1);
    ctx.font = `600 ${Math.max(7.5, Math.min(11, iw * (tier === 'mobile' ? 0.025 : 0.0115)))}px "DM Sans", sans-serif`;
    ctx.fillStyle = inkMuted;
    ctx.fillText('KOLKATA  ·  SPECIAL CREATIVE EDITION  ·  EST. FOR THE WEB', ix + iw * 0.5, subBarY + 6);
    const mastEndY = subBarY + 22;
    ctx.fillRect(ix, mastEndY, iw, 2);

    // ----------------------------------------------------------------------
    // MAIN HEADLINE
    // ----------------------------------------------------------------------
    const hlY = mastEndY + (tier === 'mobile' ? 12 : 16);
    const hlSize = Math.min(tier === 'mobile' ? 24 : 42, Math.max(19, iw * (tier === 'mobile' ? 0.072 : 0.044)));
    ctx.font = `900 ${hlSize}px "Playfair Display", Georgia, serif`;
    ctx.fillStyle = ink;
    const hlLines = wrapText(ctx, 'A NEW PERSPECTIVE ON THE DIGITAL WORLD.', iw * 0.96);
    let cy = hlY;
    hlLines.forEach(line => {
      ctx.fillText(line, ix + iw * 0.5, cy);
      cy += hlSize * 1.06;
    });

    // Byline strip below headline
    cy += 4;
    ctx.fillStyle = 'rgba(29,23,18,0.6)';
    ctx.fillRect(ix, cy, iw, 0.8);
    cy += 6;
    ctx.font = `700 ${Math.max(8, Math.min(11, iw * 0.014))}px "DM Sans", sans-serif`;
    ctx.fillStyle = ink;
    ctx.fillText('BY SHUBHAM BANERJEE   ·   INDEPENDENT WEB DEVELOPER', ix + iw * 0.5, cy);
    cy += 17;
    ctx.fillRect(ix, cy, iw, 1.2);
    cy += tier === 'mobile' ? 12 : 14;

    // ----------------------------------------------------------------------
    // MULTI-COLUMN BROADSHEET BODY
    // ----------------------------------------------------------------------
    const bodyH = Math.max(100, iy + ih - cy - 18);

    const drawFakeNewsLines = (colX, startY, colW, maxY) => {
      ctx.fillStyle = 'rgba(38, 29, 20, 0.24)';
      let ly = startY;
      while (ly + 6 < maxY) {
        const wFactor = (Math.sin(ly * 0.7) * 0.5 + 0.5) > 0.82 ? 0.68 : 0.96;
        ctx.fillRect(colX, ly, colW * wFactor, 2.2);
        ly += 8.5;
      }
    };

    if (tier === 'mobile') {
      // Balanced full-page mobile newspaper front page
      const pW = Math.min(iw * 0.72, bodyH * 0.52);
      const pH = Math.min(bodyH * 0.5, pW * 1.12);
      const pX = ix + (iw - pW) * 0.5;
      drawHalftonePortrait(ctx, pX, cy, pW, pH, portraitImg);

      ctx.font = '600 9px "DM Sans", sans-serif';
      ctx.fillStyle = inkMuted;
      ctx.textAlign = 'center';
      ctx.fillText('FIG. I — SHUBHAM BANERJEE · KOLKATA', ix + iw * 0.5, cy + pH + 8);

      const noteY = cy + pH + 30;
      ctx.fillStyle = ink;
      ctx.fillRect(ix + iw * 0.08, noteY - 8, iw * 0.84, 0.9);

      ctx.font = '400 11.5px "DM Sans", sans-serif';
      ctx.fillStyle = inkMuted;
      const mLines = wrapText(ctx, 'Thoughtful, responsive websites crafted around real people, clear communication, and calm design.', iw * 0.88);
      let my = noteY + 4;
      mLines.forEach(l => {
        ctx.fillText(l, ix + iw * 0.5, my);
        my += 17;
      });

      const sigBoxY = my + 12;
      if (sigBoxY + 52 < iy + ih - 24) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1;
        ctx.strokeRect(ix + iw * 0.1, sigBoxY, iw * 0.8, 48);
        drawSignature(ctx, ix + iw * 0.5, sigBoxY + 32, 23);
        drawFakeNewsLines(ix + iw * 0.08, sigBoxY + 64, iw * 0.84, iy + ih - 26);
      }
    } else if (tier === 'tablet') {
      const gap = 18;
      const leftW = iw * 0.44;
      const rightX = ix + leftW + gap;
      const rightW = iw - leftW - gap;

      // Vertical hairline column separator
      ctx.fillStyle = 'rgba(29,23,18,0.3)';
      ctx.fillRect(ix + leftW + gap * 0.5, cy, 0.9, bodyH);

      // Left halftone portrait
      const pH = Math.min(bodyH - 22, leftW * 1.12);
      drawHalftonePortrait(ctx, ix, cy, leftW, pH, portraitImg);
      ctx.textAlign = 'center';
      ctx.font = '600 9px "DM Sans", sans-serif';
      ctx.fillStyle = inkMuted;
      ctx.fillText('FIG. I — SHUBHAM BANERJEE', ix + leftW * 0.5, cy + pH + 8);

      // Right editorial column
      ctx.textAlign = 'left';
      ctx.font = '700 12px "Playfair Display", Georgia, serif';
      ctx.fillStyle = ink;
      ctx.fillText('INSIDE THIS EDITION', rightX, cy);
      ctx.fillRect(rightX, cy + 16, rightW, 1);

      ctx.font = '400 12.5px "DM Sans", sans-serif';
      ctx.fillStyle = inkMuted;
      const copyLines = wrapText(ctx, 'An independent creative developer crafting thoughtful, responsive websites with care for typography, clarity, and real-world people.', rightW);
      let ty = cy + 28;
      copyLines.forEach(l => {
        ctx.fillText(l, rightX, ty);
        ty += 19;
      });

      ty += 12;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1;
      ctx.strokeRect(rightX, ty, rightW, 58);
      drawSignature(ctx, rightX + rightW * 0.5, ty + 38, 25);

      drawFakeNewsLines(rightX, ty + 74, rightW, cy + bodyH);
    } else {
      // Full Desktop 3-Column Broadsheet
      const gap = 22;
      const colL = iw * 0.285;
      const colC = iw * 0.38;
      const colR = iw - colL - colC - gap * 2;
      const xL = ix;
      const xC = ix + colL + gap;
      const xR = xC + colC + gap;

      // Vertical ink dividers
      ctx.fillStyle = 'rgba(29,23,18,0.28)';
      ctx.fillRect(xC - gap * 0.5, cy, 0.9, bodyH);
      ctx.fillRect(xR - gap * 0.5, cy, 0.9, bodyH);

      // LEFT COLUMN — Drop-cap editorial note + print filler
      ctx.textAlign = 'left';
      ctx.font = '700 11px "Playfair Display", Georgia, serif';
      ctx.fillStyle = ink;
      ctx.fillText('THE NOTE FROM KOLKATA', xL, cy);
      ctx.fillRect(xL, cy + 16, colL, 1);

      ctx.font = '900 40px "Playfair Display", Georgia, serif';
      ctx.fillStyle = ink;
      ctx.fillText('T', xL, cy + 26);

      ctx.font = '400 12.2px "DM Sans", sans-serif';
      ctx.fillStyle = inkMuted;
      const firstLine = wrapText(ctx, 'houghtful digital work begins with listening carefully to what a business wants to say and how visitors feel arriving there.', colL - 34);
      let ly = cy + 29;
      firstLine.slice(0, 3).forEach(l => {
        ctx.fillText(l, xL + 33, ly);
        ly += 17.5;
      });
      const restLeft = wrapText(ctx, 'Good design removes noise so stories, products, and ideas stand clearly on every screen.', colL);
      ly += 6;
      restLeft.forEach(l => {
        if (ly + 18 < cy + bodyH - 40) {
          ctx.fillText(l, xL, ly);
          ly += 17.5;
        }
      });
      drawFakeNewsLines(xL, ly + 12, colL, cy + bodyH);

      // CENTER COLUMN — Real Halftone Portrait
      const pH = Math.min(bodyH - 22, colC * 0.98);
      drawHalftonePortrait(ctx, xC, cy, colC, pH, portraitImg);
      ctx.textAlign = 'center';
      ctx.font = '600 9.5px "DM Sans", sans-serif';
      ctx.fillStyle = inkMuted;
      ctx.fillText('FIG. I — SHUBHAM BANERJEE, INDEPENDENT WEB DEVELOPER', xC + colC * 0.5, cy + pH + 8);

      // RIGHT COLUMN — Creative Signature Box + Editorial Bullets
      ctx.textAlign = 'left';
      ctx.font = '700 11px "Playfair Display", Georgia, serif';
      ctx.fillStyle = ink;
      ctx.fillText('PORTFOLIO HIGHLIGHTS', xR, cy);
      ctx.fillRect(xR, cy + 16, colR, 1);

      const boxY = cy + 26;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(xR, boxY, colR, 64);
      ctx.strokeStyle = 'rgba(29,23,18,0.3)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(xR + 4, boxY + 4, colR - 8, 56);

      drawSignature(ctx, xR + colR * 0.5, boxY + 42, 27);

      ctx.textAlign = 'left';
      ctx.font = '600 10.5px "DM Sans", sans-serif';
      ctx.fillStyle = ink;
      let ry = boxY + 82;
      ['•  Selected Live Websites', '•  35mm Interactive Project Reel', '•  Responsive Craft & Calm UI', '•  Direct Email Collaboration'].forEach(item => {
        if (ry + 16 < cy + bodyH - 20) {
          ctx.fillText(item, xR, ry);
          ry += 20;
        }
      });
      drawFakeNewsLines(xR, ry + 10, colR, cy + bodyH);
    }

    // Bottom folio line
    ctx.fillStyle = ink;
    ctx.fillRect(ix, iy + ih - 14, iw, 0.9);
    ctx.font = '600 8px "DM Sans", sans-serif';
    ctx.fillStyle = inkMuted;
    ctx.textAlign = 'left';
    ctx.fillText('VOL. I · NO. 01', ix, iy + ih - 9);
    ctx.textAlign = 'center';
    ctx.fillText('THE DAILY SANKHO', ix + iw * 0.5, iy + ih - 9);
    ctx.textAlign = 'right';
    ctx.fillText('PAGE 1 OF 1', ix + iw, iy + ih - 9);

    // Subtle permanent paper crease lines (horizontal & vertical folds)
    const vCrease = ctx.createLinearGradient(sx + sw * 0.485, sy, sx + sw * 0.515, sy);
    vCrease.addColorStop(0, 'rgba(30,22,14,0)');
    vCrease.addColorStop(0.46, 'rgba(30,22,14,0.12)');
    vCrease.addColorStop(0.54, 'rgba(255,248,232,0.22)');
    vCrease.addColorStop(1, 'rgba(30,22,14,0)');
    ctx.fillStyle = vCrease;
    ctx.fillRect(sx + sw * 0.485, sy, sw * 0.03, sh);

    const hCrease = ctx.createLinearGradient(sx, sy + sh * 0.485, sx, sy + sh * 0.515);
    hCrease.addColorStop(0, 'rgba(30,22,14,0)');
    hCrease.addColorStop(0.46, 'rgba(30,22,14,0.1)');
    hCrease.addColorStop(0.54, 'rgba(255,248,232,0.18)');
    hCrease.addColorStop(1, 'rgba(30,22,14,0)');
    ctx.fillStyle = hCrease;
    ctx.fillRect(sx, sy + sh * 0.485, sw, sh * 0.03);

    ctx.restore();

    return { canvas: off, rect: { sx, sy, sw, sh } };
  };

  /* ------------------------------------------------------------------------
     Cinematic Folded-Newspaper Arrival -> Unfold -> Corner Fire-Burn Engine
     ------------------------------------------------------------------------ */
  let activeRaf = null;
  let activeRunId = 0;
  let keydownHandler = null;
  let fadeTimer = null;

  const stopPlayback = () => {
    activeRunId += 1;
    if (fadeTimer) {
      clearTimeout(fadeTimer);
      fadeTimer = null;
    }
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
    const intro = document.getElementById('paper-burn-intro');
    if (intro) {
      intro.classList.add('is-fading');
      fadeTimer = window.setTimeout(() => {
        intro.hidden = true;
        intro.classList.remove('is-fading');
        fadeTimer = null;
      }, 300);
    }
    document.body.classList.remove('intro-active');
    document.body.classList.add('loaded');
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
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

    intro.classList.remove('is-fading');
    intro.hidden = false;
    if (room) room.style.opacity = '1';
    document.body.classList.add('intro-active');

    await Promise.all([
      preloadAssets(),
      document.fonts && document.fonts.ready
        ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 550))]).catch(() => {})
        : Promise.resolve()
    ]);
    if (runId !== activeRunId) return;

    const tier = getDeviceTier();
    const config = {
      mobile:  { dprCap: 1.25, unfoldMs: 850,  holdMs: 700, burnMs: 2200, maxEmbers: 40, maxAsh: 18, maxSmoke: 14, flameStep: 0.16 },
      tablet:  { dprCap: 1.5,  unfoldMs: 1000, holdMs: 850, burnMs: 2550, maxEmbers: 65, maxAsh: 28, maxSmoke: 22, flameStep: 0.11 },
      desktop: { dprCap: 2.0,  unfoldMs: 1120, holdMs: 950, burnMs: 2750, maxEmbers: 95, maxAsh: 40, maxSmoke: 30, flameStep: 0.08 }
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
    const built = createNewspaperCanvas(width, height, dpr, tier);
    const paperSource = built.canvas;
    const { sx, sy, sw, sh } = built.rect;

    document.body.classList.add('loaded');
    if (forceReplay && window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    skipBtn?.addEventListener('click', finishIntro, { once: true });
    keydownHandler = event => {
      if (event.key === 'Escape') finishIntro();
    };
    document.addEventListener('keydown', keydownHandler);

    // Random seeds so every burn feels organic
    const rand = (min, max) => min + Math.random() * (max - min);
    const s1 = rand(0, 12);
    const s2 = rand(0, 12);
    const s3 = rand(0, 12);

    // Corner ignition anchor (bottom-right of the broadsheet)
    const originX = sx + sw - 4;
    const originY = sy + sh - 4;
    const maxDiag = Math.hypot(sw, sh) * 1.24;

    // Organic wavy radius along angle theta (in [0, 2*PI])
    const getRadius = (theta, baseR, t) => {
      const w1 = Math.sin(theta * 5 + s1 + t * 0.9) * (tier === 'mobile' ? 16 : 26);
      const w2 = Math.sin(theta * 11 - s2 + t * 1.6) * (tier === 'mobile' ? 9 : 15);
      const w3 = Math.cos(theta * 21 + s3 - t * 2.1) * 5.5;
      // Slightly faster burn creeping diagonally across the headline
      const bias = 1 + Math.cos(theta - Math.PI * 1.25) * 0.08;
      return Math.max(0, baseR * bias + w1 + w2 + w3);
    };

    const traceRadialHole = (ctx, baseR, t, offsetR = 0, steps = 96) => {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * Math.PI * 2; // full closed organic curve (zero straight chord)
        const r = Math.max(0, getRadius(theta, baseR, t) + offsetR);
        const px = originX + Math.cos(theta) * r;
        const py = originY + Math.sin(theta) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };

    // Small organic burn-through holes opening just ahead of the advancing radial edge
    const holeCount = tier === 'mobile' ? 2 : 4;
    const holes = Array.from({ length: holeCount }, (_, i) => ({
      theta: Math.PI * (0.98 + (i / Math.max(1, holeCount - 1)) * 0.44) + rand(-0.04, 0.04),
      lead: rand(tier === 'mobile' ? 22 : 34, tier === 'mobile' ? 48 : 82),
      rx: rand(tier === 'mobile' ? 7 : 10, tier === 'mobile' ? 12 : 18),
      ry: rand(tier === 'mobile' ? 9 : 13, tier === 'mobile' ? 16 : 24),
      rot: rand(-0.6, 0.6),
      phase: rand(0, Math.PI * 2)
    }));

    const drawOrganicHole = (ctx, hx, hy, rx, ry, rot, scale, phase) => {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let s = 0; s <= 12; s++) {
        const a = (s / 12) * Math.PI * 2;
        const wob = 0.8 + Math.sin(a * 3 + phase) * 0.16 + Math.cos(a * 5 - phase) * 0.08;
        const px = Math.cos(a) * rx * scale * wob;
        const py = Math.sin(a) * ry * scale * wob;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.restore();
    };

    const embers = [];
    const smoke = [];
    const ash = [];
    const burnStartMs = config.unfoldMs + config.holdMs;
    const totalMs = burnStartMs + config.burnMs;
    const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
    const easeInOut = x => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;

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

      sheetCtx.clearRect(0, 0, width, height);
      fxCtx.clearRect(0, 0, width, height);

      /* --------------------------------------------------------------------
         SCENE 1: Folded 1940s Newspaper Arrival & 3D Hinged Unfold
         -------------------------------------------------------------------- */
      if (elapsed < config.unfoldMs) {
        const u = Math.min(1, elapsed / config.unfoldMs);
        const hOpen = easeOutCubic(Math.min(1, u / 0.58));                // horizontal crease opens first
        const vOpen = easeInOut(Math.max(0, Math.min(1, (u - 0.3) / 0.7))); // vertical center opens smoothly
        const arrival = easeOutCubic(Math.min(1, u / 0.45));
        const tilt = (1 - arrival) * -0.055;
        const liftY = (1 - arrival) * 34;

        sheetCtx.save();
        sheetCtx.translate(width * 0.5, height * 0.5 + liftY);
        sheetCtx.rotate(tilt);

        const scaleX = 0.52 + vOpen * 0.48;
        const scaleY = 0.5 + hOpen * 0.5;
        sheetCtx.scale(scaleX, scaleY);
        sheetCtx.translate(-width * 0.5, -height * 0.5);

        // Warm deep studio shadow underneath the unfolding paper
        sheetCtx.save();
        sheetCtx.shadowColor = `rgba(0, 0, 0, ${(0.72 - u * 0.14).toFixed(2)})`;
        sheetCtx.shadowBlur = tier === 'mobile' ? 28 : 54;
        sheetCtx.shadowOffsetY = 18 - u * 6;
        sheetCtx.fillStyle = '#c8b28c';
        sheetCtx.fillRect(sx, sy, sw, sh);
        sheetCtx.restore();

        sheetCtx.drawImage(paperSource, 0, 0, width, height);

        // Dynamic unfolding crease shadow & soft specular light sweep
        const creaseAlpha = (1 - easeOutCubic(u)) * 0.36;
        if (creaseAlpha > 0.01) {
          const vg = sheetCtx.createLinearGradient(sx + sw * 0.4, sy, sx + sw * 0.6, sy);
          vg.addColorStop(0, 'rgba(0,0,0,0)');
          vg.addColorStop(0.5, `rgba(18,12,8,${creaseAlpha})`);
          vg.addColorStop(1, 'rgba(0,0,0,0)');
          sheetCtx.fillStyle = vg;
          sheetCtx.fillRect(sx + sw * 0.4, sy, sw * 0.2, sh);

          const hg = sheetCtx.createLinearGradient(sx, sy + sh * 0.4, sx, sy + sh * 0.6);
          hg.addColorStop(0, 'rgba(0,0,0,0)');
          hg.addColorStop(0.5, `rgba(18,12,8,${creaseAlpha * 0.9})`);
          hg.addColorStop(1, 'rgba(0,0,0,0)');
          sheetCtx.fillStyle = hg;
          sheetCtx.fillRect(sx, sy + sh * 0.4, sw, sh * 0.2);
        }

        sheetCtx.restore();
        activeRaf = requestAnimationFrame(frame);
        return;
      }

      /* --------------------------------------------------------------------
         SCENE 2 & 3: Hold Readable Broadsheet -> Bottom-Right Corner Fire Burn
         -------------------------------------------------------------------- */
      const burnRaw = Math.max(0, Math.min(1, (elapsed - burnStartMs) / config.burnMs));
      const eased = burnRaw < 0.14
        ? (burnRaw / 0.14) * (burnRaw / 0.14) * 0.09
        : 0.09 + 0.91 * (1 - Math.pow(1 - (burnRaw - 0.14) / 0.86, 1.18));

      const baseR = burnRaw === 0 ? 0 : 18 + eased * maxDiag;
      const fireStrength = burnRaw === 0 ? 0 : burnRaw < 0.86 ? 1 : Math.max(0, (1 - burnRaw) / 0.14);

      if (room) {
        const roomAlpha = burnRaw === 0 ? 1 : Math.max(0, 1 - Math.pow(burnRaw, 0.86) * 1.16);
        room.style.opacity = roomAlpha.toFixed(3);
      }

      if (burnRaw < 0.995) {
        // Broadsheet drop shadow while unburned
        sheetCtx.save();
        sheetCtx.globalCompositeOperation = 'source-over';
        if (burnRaw === 0) {
          sheetCtx.shadowColor = 'rgba(0, 0, 0, 0.58)';
          sheetCtx.shadowBlur = tier === 'mobile' ? 24 : 46;
          sheetCtx.shadowOffsetY = 12;
          sheetCtx.fillStyle = '#c8b28c';
          sheetCtx.fillRect(sx, sy, sw, sh);
        }
        sheetCtx.restore();

        sheetCtx.globalCompositeOperation = 'source-over';
        sheetCtx.drawImage(paperSource, 0, 0, width, height);

        if (burnRaw > 0) {
          // Carve curved corner hole revealing the REAL live HTML homepage underneath
          sheetCtx.globalCompositeOperation = 'destination-out';
          traceRadialHole(sheetCtx, baseR, t, 0, 76);
          sheetCtx.fillStyle = '#000';
          sheetCtx.fill();

          // Small organic burn-through holes catching ahead of the curved flame front
          const activeHoles = [];
          if (burnRaw > 0.06 && burnRaw < 0.86) {
            holes.forEach(h => {
              const hr = getRadius(h.theta, baseR, t) + h.lead;
              const hx = originX + Math.cos(h.theta) * hr;
              const hy = originY + Math.sin(h.theta) * hr;
              if (hx > sx + 14 && hx < sx + sw - 14 && hy > sy + 14 && hy < sy + sh - 14) {
                const sc = Math.min(1, burnRaw / 0.2) * (0.76 + Math.sin(t * 7 + h.phase) * 0.24);
                drawOrganicHole(sheetCtx, hx, hy, h.rx, h.ry, h.rot, sc, h.phase);
                sheetCtx.fillStyle = '#000';
                sheetCtx.fill();
                activeHoles.push({ hx, hy, rx: h.rx, ry: h.ry, rot: h.rot, sc, phase: h.phase });
              }
            });
          }

          // Multi-layer feathered firelight, scorch, curl, char & glowing ember rim ONLY on paper
          sheetCtx.globalCompositeOperation = 'source-atop';
          sheetCtx.lineCap = 'round';
          sheetCtx.lineJoin = 'round';

          const strokeRim = (lw, color, offsetR, blur, shadowCol) => {
            sheetCtx.save();
            if (blur > 0) {
              sheetCtx.shadowColor = shadowCol;
              sheetCtx.shadowBlur = blur;
            }
            traceRadialHole(sheetCtx, baseR, t, offsetR, 76);
            sheetCtx.lineWidth = lw;
            sheetCtx.strokeStyle = color;
            sheetCtx.stroke();
            sheetCtx.restore();
          };

          // Wide warm amber illumination cast onto unburned newsprint
          strokeRim(tier === 'mobile' ? 12 : 18, `rgba(255, 146, 46, ${0.14 * fireStrength})`, 14, tier === 'mobile' ? 42 : 76, `rgba(255, 128, 30, ${0.4 * fireStrength})`);
          strokeRim(tier === 'mobile' ? 10 : 14, `rgba(118, 56, 18, ${0.44 * fireStrength})`, 6, tier === 'mobile' ? 18 : 28, `rgba(98, 44, 14, ${0.6 * fireStrength})`);
          strokeRim(tier === 'mobile' ? 7 : 10, `rgba(42, 18, 8, ${0.8 * fireStrength})`, 2.5, 12, 'rgba(34, 14, 6, 0.85)');
          strokeRim(2.5, `rgba(255, 244, 218, ${0.22 * fireStrength})`, 16, 10, 'rgba(255, 244, 218, 0.3)');
          strokeRim(tier === 'mobile' ? 5 : 7, 'rgba(14, 10, 8, 0.96)', 0.5, 4, 'rgba(10, 7, 5, 0.95)');
          strokeRim(tier === 'mobile' ? 3 : 4, `rgba(202, 42, 10, ${0.88 * fireStrength})`, 0, 10, `rgba(255, 84, 14, ${0.85 * fireStrength})`);
          strokeRim(tier === 'mobile' ? 1.8 : 2.3, `rgba(255, 138, 30, ${0.95 * fireStrength})`, -0.2, 6, `rgba(255, 186, 66, ${0.9 * fireStrength})`);
          strokeRim(1.0, `rgba(255, 244, 198, ${0.96 * fireStrength})`, -0.4, 2, 'rgba(255, 248, 210, 0.92)');

          // Singed glowing rims around burn-through holes
          activeHoles.forEach(hp => {
            sheetCtx.save();
            drawOrganicHole(sheetCtx, hp.hx, hp.hy, hp.rx, hp.ry, hp.rot, hp.sc, hp.phase);
            sheetCtx.lineWidth = tier === 'mobile' ? 6 : 9;
            sheetCtx.strokeStyle = `rgba(74, 34, 12, ${0.42 * fireStrength})`;
            sheetCtx.shadowColor = `rgba(220, 96, 22, ${0.55 * fireStrength})`;
            sheetCtx.shadowBlur = 16;
            sheetCtx.stroke();
            sheetCtx.lineWidth = 2;
            sheetCtx.strokeStyle = 'rgba(16, 11, 8, 0.9)';
            sheetCtx.shadowBlur = 3;
            sheetCtx.stroke();
            sheetCtx.lineWidth = 1.2;
            sheetCtx.strokeStyle = `rgba(255, 138, 36, ${0.88 * fireStrength})`;
            sheetCtx.shadowColor = `rgba(255, 182, 64, ${0.82 * fireStrength})`;
            sheetCtx.shadowBlur = 7;
            sheetCtx.stroke();
            sheetCtx.restore();
          });

          sheetCtx.globalCompositeOperation = 'source-over';
        }
      }

      /* --------------------------------------------------------------------
         FX LAYER: Smoke, Volumetric Flame Puffs, Organic Ash & Rising Embers
         -------------------------------------------------------------------- */
      if (burnRaw > 0 && fireStrength > 0.02) {
        const pickEdgePoint = () => {
          for (let tries = 0; tries < 6; tries++) {
            const theta = rand(Math.PI * 0.95, Math.PI * 1.56);
            const r = getRadius(theta, baseR, t);
            const ex = originX + Math.cos(theta) * r;
            const ey = originY + Math.sin(theta) * r;
            if (ex >= sx - 12 && ex <= sx + sw + 12 && ey >= sy - 12 && ey <= sy + sh + 12) {
              return { x: ex, y: ey };
            }
          }
          return null;
        };

        if (smoke.length < config.maxSmoke && Math.random() < (tier === 'mobile' ? 0.45 : 0.7)) {
          const p = pickEdgePoint();
          if (p) {
            smoke.push({
              x: p.x + rand(-8, 18),
              y: p.y + rand(-8, 8),
              vx: rand(0.35, 1.2),
              vy: rand(-2.0, -0.75),
              r: rand(tier === 'mobile' ? 16 : 24, tier === 'mobile' ? 38 : 66),
              age: 0,
              life: rand(34, 62),
              warm: Math.random() < 0.35
            });
          }
        }

        if (embers.length < config.maxEmbers) {
          const spawnCount = tier === 'mobile' ? 2 : tier === 'tablet' ? 3 : 4;
          for (let i = 0; i < spawnCount; i++) {
            const p = pickEdgePoint();
            if (p) {
              embers.push({
                x: p.x + rand(-6, 8),
                y: p.y + rand(-6, 6),
                vx: rand(-1.4, 2.1),
                vy: rand(-3.5, -0.7),
                sway: rand(0, Math.PI * 2),
                size: rand(0.9, tier === 'mobile' ? 2.1 : 2.7),
                soft: Math.random() < 0.3,
                age: 0,
                life: rand(24, 54)
              });
            }
          }
        }

        if (ash.length < config.maxAsh && Math.random() < (tier === 'mobile' ? 0.4 : 0.68)) {
          const p = pickEdgePoint();
          if (p) {
            ash.push({
              x: p.x + rand(0, 16),
              y: p.y + rand(-6, 10),
              vx: rand(0.7, 2.5),
              vy: rand(-1.2, 1.2),
              rot: rand(0, Math.PI * 2),
              vrot: rand(-0.08, 0.08),
              w: rand(2.5, tier === 'mobile' ? 5.5 : 8),
              h: rand(1.6, 4.2),
              emberTip: Math.random() < 0.16,
              age: 0,
              life: rand(42, 84)
            });
          }
        }
      }

      // Draw rising translucent smoke
      fxCtx.globalCompositeOperation = 'source-over';
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.age += dt / 16.67;
        s.x += s.vx;
        s.y += s.vy;
        s.r += 0.32;
        const lifeLeft = Math.max(0, 1 - s.age / s.life);
        const fadeIn = Math.min(1, s.age / 8);
        const alpha = lifeLeft * fadeIn * (s.warm ? 0.12 : 0.1);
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

      // Draw organic radial flame puffs hugging the curved corner burn edge
      if (burnRaw > 0 && fireStrength > 0.02) {
        fxCtx.globalCompositeOperation = 'lighter';
        for (let theta = Math.PI * 0.92; theta <= Math.PI * 1.58; theta += config.flameStep) {
          if (Math.random() > 0.72) continue;
          const r = getRadius(theta, baseR, t);
          const bx = originX + Math.cos(theta) * r;
          const by = originY + Math.sin(theta) * r;
          if (bx < sx - 16 || bx > sx + sw + 16 || by < sy - 16 || by > sy + sh + 16) continue;

          const flick = Math.sin(theta * 14 + t * 18) * 0.5 + 0.5;
          const radius = rand(tier === 'mobile' ? 14 : 20, tier === 'mobile' ? 30 : 46) * (0.65 + flick * 0.55) * fireStrength;
          const driftX = bx + rand(2, radius * 0.45);
          const driftY = by - rand(6, radius * 0.6);

          const fg = fxCtx.createRadialGradient(bx, by, radius * 0.08, driftX, driftY, radius);
          fg.addColorStop(0, `rgba(255, 228, 138, ${0.36 * fireStrength})`);
          fg.addColorStop(0.3, `rgba(255, 128, 28, ${0.32 * fireStrength})`);
          fg.addColorStop(0.65, `rgba(182, 34, 6, ${0.14 * fireStrength})`);
          fg.addColorStop(1, 'rgba(90, 8, 2, 0)');

          fxCtx.fillStyle = fg;
          fxCtx.beginPath();
          fxCtx.ellipse(driftX, driftY, radius * 0.75, radius * 1.15, 0.25, 0, Math.PI * 2);
          fxCtx.fill();
        }
      }

      // Draw organic curved ash flecks (zero rectangular confetti)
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
        const g = Math.round(96 + lifeLeft * 150);
        const b = Math.round(18 + lifeLeft * lifeLeft * 140);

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
