/* ==========================================================================
   Animated 35mm Film Reel Engine — 100% Driven by data/projects.json
   - Any new project added to data/projects.json automatically appears in
     the animated film reel, spotlight screening stage, filters, and grid.
   - Smooth infinite horizontal loop (requestAnimationFrame)
   - Pointer drag / touch swipe scrubbing
   - Pause/Play, Speed toggle, Prev/Next step buttons & Arrow/Space keys
   - Auto-pauses on hover, focus, hidden tab, or prefers-reduced-motion
   ========================================================================== */

(() => {
  const resolveRepoUrl = relativePath => {
    const clean = String(relativePath || '').replace(/^\/+/, '');
    if (window.location.protocol === 'file:' || !window.location.origin || window.location.origin === 'null') {
      return clean;
    }
    const { origin, pathname } = window.location;
    const dir = pathname.endsWith('/') || pathname.includes('.')
      ? pathname.replace(/[^/]*$/, '')
      : `${pathname}/`;
    return `${origin}${dir}${clean}`;
  };

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[ch]);

  const validateUrl = url => {
    try {
      const parsed = new URL(String(url || '').trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch {
      return null;
    }
    return null;
  };

  const resolveImg = raw => {
    const s = typeof raw === 'string' ? raw.trim() : '';
    if (!s) return '';
    return /^https?:\/\//i.test(s) ? s : s.replace(/^\/+/, '');
  };

  const arrowSvg = `
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const buildSprocketHoles = (count = 7) =>
    Array.from({ length: count }, () => '<span class="sprocket-hole" aria-hidden="true"></span>').join('');

  const buildFrameCell = (project, index, isClone = false) => {
    const projNo = String(index + 1).padStart(2, '0');
    const name = escapeHTML(project.name);
    const cat = escapeHTML(project.categoryShort || project.category || 'PROJECT');
    const imgSrc = resolveImg(project.image);
    const imgAlt = escapeHTML(project.imageAlt || `Screenshot of ${project.name}`);
    const w = Number(project.imageWidth) || 1280;
    const h = Number(project.imageHeight) || 800;

    const thumbHTML = imgSrc
      ? `<img src="${escapeHTML(imgSrc)}" alt="${imgAlt}" width="${w}" height="${h}" loading="eager" decoding="async" draggable="false" data-fallback-name="${name}" data-fallback-cat="${cat}">`
      : `<div class="film-thumb-fallback"><div><strong>${name}</strong><span>${cat}</span></div></div>`;

    return `
      <div class="film-frame-cell" data-frame-index="${index}" ${isClone ? 'data-clone="true" aria-hidden="true"' : ''}>
        <div class="sprocket-rail" aria-hidden="true">${buildSprocketHoles(7)}</div>
        <button class="film-frame-btn" type="button" data-select-index="${index}" ${isClone ? 'tabindex="-1"' : ''} aria-label="Select Project ${projNo}: ${name}">
          <div class="film-thumb-window">
            ${thumbHTML}
          </div>
          <div class="film-frame-caption">
            <span class="film-frame-name"><em class="film-frame-num">${projNo}</em> ${name}</span>
            <span class="film-frame-cat">${cat}</span>
          </div>
        </button>
        <div class="sprocket-rail sprocket-rail--bottom" aria-hidden="true">
          <span class="sprocket-code">SANKHO · ARCHIVE</span>
          <span class="sprocket-code">PROJECT ${projNo}</span>
        </div>
      </div>`;
  };

  const attachThumbFallbacks = scope => {
    scope.querySelectorAll('img[data-fallback-name]').forEach(img => {
      img.addEventListener('error', () => {
        const box = document.createElement('div');
        box.className = 'film-thumb-fallback';
        const inner = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = img.dataset.fallbackName || 'Project';
        const span = document.createElement('span');
        span.textContent = img.dataset.fallbackCat || 'PORTFOLIO';
        inner.append(strong, span);
        box.appendChild(inner);
        img.replaceWith(box);
      }, { once: true });
    });
  };

  const buildSheetCard = (project, index) => {
    const safeUrl = validateUrl(project.url);
    const name = escapeHTML(project.name);
    const category = escapeHTML(project.category || 'Web Development');
    const categoryShort = escapeHTML(project.categoryShort || project.category || 'PROJECT');
    const status = escapeHTML(project.status || 'Live project');
    const description = escapeHTML(project.description || '');
    const frameNo = String(index + 1).padStart(2, '0');
    const imgSrc = resolveImg(project.image);
    const imgAlt = escapeHTML(project.imageAlt || `Screenshot of ${project.name}`);
    const w = Number(project.imageWidth) || 1280;
    const h = Number(project.imageHeight) || 800;
    const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
    const isHome = document.getElementById('contact') !== null;
    const contactHref = isHome ? '#contact' : 'index.html#contact';
    const linkAttrs = safeUrl
      ? `href="${escapeHTML(safeUrl)}" target="_blank" rel="noopener noreferrer"`
      : `href="${contactHref}"`;

    const thumbHTML = imgSrc
      ? `<img src="${escapeHTML(imgSrc)}" alt="${imgAlt}" width="${w}" height="${h}" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async" data-fallback-name="${name}" data-fallback-cat="${categoryShort}">`
      : `<div class="film-thumb-fallback"><div><strong>${name}</strong><span>${categoryShort}</span></div></div>`;

    const tagsHTML = tags.length
      ? `<ul class="project-tags" aria-label="Highlights">${tags.map(t => `<li>${escapeHTML(t)}</li>`).join('')}</ul>`
      : '';

    return `
      <article class="sheet-card" data-category="${category}">
        <a class="sheet-thumb" ${linkAttrs} aria-label="Open ${name} live website">
          ${thumbHTML}
        </a>
        <div class="sheet-card-body">
          <div class="project-meta-top">
            <span class="project-index">PROJECT ${frameNo} · ${categoryShort}</span>
            <span class="project-status">${status}</span>
          </div>
          <h3>${name}</h3>
          <p>${description}</p>
          ${tagsHTML}
          <div class="sheet-card-foot">
            <a class="project-link" style="margin-top:0" ${linkAttrs}>
              <span>${safeUrl ? 'View Live Project' : 'Discuss Project'}</span>
              ${arrowSvg}
            </a>
            <button class="under-link" type="button" data-jump-frame="${index}" style="border-bottom-color:var(--line)">
              <span>Preview on reel</span>
            </button>
          </div>
        </div>
      </article>`;
  };

  let spotlightTimer = null;

  const renderSpotlight = (host, project, index, total) => {
    if (!host || !project) return;
    const safeUrl = validateUrl(project.url);
    const name = escapeHTML(project.name);
    const categoryShort = escapeHTML(project.categoryShort || project.category || 'PROJECT');
    const status = escapeHTML(project.status || 'Live project');
    const description = escapeHTML(project.description || '');
    const projNo = String(index + 1).padStart(2, '0');
    const totalStr = String(total).padStart(2, '0');
    const imgSrc = resolveImg(project.image);
    const imgAlt = escapeHTML(project.imageAlt || `Screenshot of ${project.name}`);
    const w = Number(project.imageWidth) || 1280;
    const h = Number(project.imageHeight) || 800;
    const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
    const barLabel = escapeHTML(safeUrl ? `${project.name.toUpperCase()} · VIEW LIVE PROJECT` : `${project.name.toUpperCase()} · DETAILS`);
    const isHome = document.getElementById('contact') !== null;
    const contactHref = isHome ? '#contact' : 'index.html#contact';
    const linkAttrs = safeUrl
      ? `href="${escapeHTML(safeUrl)}" target="_blank" rel="noopener noreferrer"`
      : `href="${contactHref}"`;

    const tagsHTML = tags.length
      ? `<ul class="project-tags" aria-label="Highlights">${tags.map(t => `<li>${escapeHTML(t)}</li>`).join('')}</ul>`
      : '';

    const mediaHTML = imgSrc
      ? `<img src="${escapeHTML(imgSrc)}" alt="${imgAlt}" width="${w}" height="${h}" decoding="async" data-fallback-name="${name}" data-fallback-cat="${categoryShort}">`
      : `<div class="film-thumb-fallback"><div><strong>${name}</strong><span>${categoryShort}</span></div></div>`;

    const objective = escapeHTML(project.objective || '');
    const built = escapeHTML(project.built || '');
    const storyGridHTML = (objective || built)
      ? `<dl class="spotlight-story-grid">
          ${objective ? `<div class="spotlight-story-item"><dt>Objective</dt><dd>${objective}</dd></div>` : ''}
          ${built ? `<div class="spotlight-story-item"><dt>What Was Built</dt><dd>${built}</dd></div>` : ''}
        </dl>`
      : `<dl class="spotlight-brief">
          <div><dt>Type</dt><dd>${status}</dd></div>
          <div><dt>Category</dt><dd>${escapeHTML(project.category || 'Web Development')}</dd></div>
          <div><dt>Focus</dt><dd>${tags.slice(0, 2).map(escapeHTML).join(', ') || 'Responsive Web'}</dd></div>
        </dl>`;

    if (spotlightTimer) {
      clearTimeout(spotlightTimer);
      spotlightTimer = null;
    }

    host.classList.add('is-switching');
    spotlightTimer = window.setTimeout(() => {
      spotlightTimer = null;
      host.innerHTML = `
        <a class="spotlight-media" ${linkAttrs} aria-label="Open ${name} live website in a new tab">
          <div class="spotlight-screen">${mediaHTML}</div>
          <div class="project-frame-bar">
            <span>${barLabel}</span>
            <span class="project-frame-arrow">${safeUrl ? 'Open' : 'Details'} ${arrowSvg}</span>
          </div>
        </a>
        <div class="spotlight-body">
          <div class="spotlight-kicker">
            <span class="project-index">PROJECT ${projNo} OF ${totalStr} · ${categoryShort}</span>
            <span class="project-status">${status}</span>
          </div>
          <h2 class="spotlight-title">${name}</h2>
          <p class="spotlight-desc">${description}</p>
          ${storyGridHTML}
          ${tagsHTML}
          <div class="spotlight-actions">
            <a class="button button-primary magnetic" ${linkAttrs}>
              <span>${safeUrl ? 'View Live Project' : 'Discuss Project'}</span>
              ${arrowSvg}
            </a>
            <a class="text-cta" href="${contactHref}">
              <span>Start Something Similar</span>
              ${arrowSvg}
            </a>
          </div>
        </div>`;
      attachThumbFallbacks(host);
      host.classList.remove('is-switching');
    }, 110);
  };

  const buildFilters = (filterHost, sheetGrid, projects) => {
    if (!filterHost || !sheetGrid) return;
    const categories = [...new Set(projects.map(p => p.category).filter(Boolean))];
    const allCount = String(projects.length).padStart(2, '0');

    filterHost.innerHTML = [
      `<button class="project-filter active" type="button" data-filter="all" aria-pressed="true"><span>All Work</span><small>${allCount}</small></button>`,
      ...categories.map(cat => {
        const count = String(projects.filter(p => p.category === cat).length).padStart(2, '0');
        return `<button class="project-filter" type="button" data-filter="${escapeHTML(cat)}" aria-pressed="false"><span>${escapeHTML(cat)}</span><small>${count}</small></button>`;
      })
    ].join('');

    filterHost.querySelectorAll('.project-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.filter;
        filterHost.querySelectorAll('.project-filter').forEach(b => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        sheetGrid.querySelectorAll('.sheet-card').forEach(card => {
          card.hidden = !(selected === 'all' || card.dataset.category === selected);
        });
      });
    });
  };

  const initFilmReel = async () => {
    const reelSection = document.getElementById('film-reel-section');
    const viewport = document.getElementById('film-strip-viewport');
    const track = document.getElementById('film-track');
    const spotlight = document.getElementById('spotlight-card');
    const sheetGrid = document.getElementById('sheet-grid');
    const filterHost = document.getElementById('sheet-filters');
    const countLabel = document.getElementById('reel-frame-count');
    const catCountLabel = document.getElementById('reel-category-count');
    const playToggle = document.getElementById('reel-play-toggle');
    const speedToggle = document.getElementById('reel-speed-toggle');
    const prevBtn = document.getElementById('reel-prev-btn');
    const nextBtn = document.getElementById('reel-next-btn');
    const statusLabel = document.getElementById('reel-status-label');

    if (!viewport || !track) return;

    let payload = null;
    let lastError = null;

    // On HTTP/HTTPS, always fetch live data/projects.json so new entries appear immediately
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      const candidates = [resolveRepoUrl('data/projects.json'), './data/projects.json'];
      for (const url of candidates) {
        try {
          const res = await fetch(url, { cache: 'no-store', headers: { Accept: 'application/json' } });
          if (!res.ok) throw new Error(`HTTP ${res.status} at ${url}`);
          payload = await res.json();
          break;
        } catch (err) {
          lastError = err;
        }
      }
    }

    if (!payload && window.__PORTFOLIO_PROJECTS_FALLBACK__) {
      payload = window.__PORTFOLIO_PROJECTS_FALLBACK__;
      if (lastError) console.warn('[projects-reel.js] Using fallback snapshot:', lastError);
    }

    if (!payload) {
      track.innerHTML = '';
      if (spotlight) {
        spotlight.innerHTML = '<div class="projects-state projects-error"><p>Unable to load projects from <code>data/projects.json</code>. Please refresh the page.</p></div>';
      }
      return;
    }

    const list = Array.isArray(payload) ? payload : (Array.isArray(payload.projects) ? payload.projects : []);
    const projects = list.filter(p => p && typeof p === 'object' && p.name);

    if (!projects.length) {
      track.innerHTML = '';
      if (spotlight) {
        spotlight.innerHTML = '<div class="projects-state"><p>No projects listed in <code>data/projects.json</code> yet.</p></div>';
      }
      return;
    }

    const total = projects.length;
    const categoryCount = new Set(projects.map(p => p.category).filter(Boolean)).size;
    if (countLabel) countLabel.textContent = `${String(total).padStart(2, '0')} ${total === 1 ? 'PROJECT' : 'PROJECTS'}`;
    if (catCountLabel) catCountLabel.textContent = `${String(categoryCount).padStart(2, '0')} ${categoryCount === 1 ? 'CATEGORY' : 'CATEGORIES'}`;

    // Repeat enough copies so even 1–3 projects fill ultrawide screens seamlessly
    const minCopiesPerHalf = Math.max(1, Math.ceil(6 / total));
    const singleSetHTML = Array.from({ length: minCopiesPerHalf }, () =>
      projects.map((p, i) => buildFrameCell(p, i, false)).join('')
    ).join('');
    const cloneSetHTML = Array.from({ length: minCopiesPerHalf }, () =>
      projects.map((p, i) => buildFrameCell(p, i, true)).join('')
    ).join('');

    track.innerHTML = singleSetHTML + cloneSetHTML;
    attachThumbFallbacks(track);

    if (sheetGrid) {
      sheetGrid.innerHTML = projects.map(buildSheetCard).join('');
      attachThumbFallbacks(sheetGrid);
      buildFilters(filterHost, sheetGrid, projects);
    }

    let selectedIndex = 0;
    const markSelected = index => {
      selectedIndex = ((index % total) + total) % total;
      track.querySelectorAll('.film-frame-cell').forEach(cell => {
        cell.classList.toggle('is-selected', Number(cell.dataset.frameIndex) === selectedIndex);
      });
    };

    const selectFrame = (index, scrollToSpotlight = false) => {
      markSelected(index);
      renderSpotlight(spotlight, projects[selectedIndex], selectedIndex, total);
      if (scrollToSpotlight) {
        reelSection?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    };

    markSelected(0);
    renderSpotlight(spotlight, projects[0], 0, total);

    const pauseForUser = () => {
      if (isPlaying) {
        isPlaying = false;
        syncControlUI();
      }
    };

    // Click/tap selects the project & updates the Screening Spotlight (separate View Live Project button opens URL)
    track.addEventListener('click', event => {
      if (dragMoved) return;
      const btn = event.target.closest('[data-select-index]');
      if (!btn) return;
      pauseForUser();
      selectFrame(Number(btn.dataset.selectIndex), false);
    });

    // Hover previews the hovered project in Spotlight on desktop
    track.addEventListener('pointerover', event => {
      if (event.pointerType !== 'mouse' || isDragging) return;
      const btn = event.target.closest('[data-select-index]');
      if (!btn) return;
      const idx = Number(btn.dataset.selectIndex);
      if (idx !== selectedIndex) {
        markSelected(idx);
        renderSpotlight(spotlight, projects[selectedIndex], selectedIndex, total);
      }
    });

    // Keyboard focus pauses autoplay and updates the preview smoothly
    track.addEventListener('focusin', event => {
      const btn = event.target.closest('[data-select-index]');
      if (!btn) return;
      pauseForUser();
      const idx = Number(btn.dataset.selectIndex);
      if (idx !== selectedIndex) {
        markSelected(idx);
        renderSpotlight(spotlight, projects[selectedIndex], selectedIndex, total);
      }
    });

    // Click "Focus on reel" in contact sheet below
    sheetGrid?.addEventListener('click', event => {
      const btn = event.target.closest('[data-jump-frame]');
      if (!btn) return;
      selectFrame(Number(btn.dataset.jumpFrame), true);
    });

    /* ----------------------------------------------------------------------
       Smooth Infinite rAF Marquee + Drag Scrubbing + Controls
       ---------------------------------------------------------------------- */
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isPlaying = !reducedMotion;
    let isHovered = false;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartOffset = 0;
    let dragMoved = false;
    let speedMultiplier = 1; // 1 = normal (52 px/s), 0.45 = slow
    let offset = 0;
    let halfWidth = 1;
    let lastTs = 0;
    let rafId = null;

    const measure = () => {
      const totalWidth = track.scrollWidth;
      halfWidth = Math.max(1, totalWidth / 2);
      offset = ((offset % halfWidth) + halfWidth) % halfWidth;
    };

    const applyTransform = () => {
      track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
    };

    const syncControlUI = () => {
      reelSection?.classList.toggle('is-paused', !isPlaying);
      if (playToggle) {
        playToggle.setAttribute('aria-pressed', String(!isPlaying));
        const label = playToggle.querySelector('span');
        if (label) label.textContent = isPlaying ? 'Pause' : 'Play';
      }
      if (statusLabel) {
        statusLabel.textContent = isPlaying ? 'Now Rolling · Auto' : 'Reel Paused';
      }
    };

    const stepLoop = ts => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      if (isPlaying && !isHovered && !isDragging && !document.hidden) {
        const pxPerSec = 52 * speedMultiplier;
        offset += pxPerSec * dt;
        if (offset >= halfWidth) offset -= halfWidth;
        applyTransform();
      }
      rafId = requestAnimationFrame(stepLoop);
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });
    // Re-measure once images finish laying out
    window.addEventListener('load', measure, { once: true });

    syncControlUI();
    rafId = requestAnimationFrame(stepLoop);

    // Pause on hover/focus inside reel
    viewport.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') isHovered = true;
    });
    viewport.addEventListener('pointerleave', () => {
      isHovered = false;
    });

    // Pointer drag / touch swipe scrubbing
    viewport.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartOffset = offset;
      viewport.classList.add('is-dragging');
      pauseForUser();
    });

    window.addEventListener('pointermove', e => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) dragMoved = true;
      offset = ((dragStartOffset - dx) % halfWidth + halfWidth) % halfWidth;
      applyTransform();
    }, { passive: true });

    const endDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      viewport.classList.remove('is-dragging');
      window.setTimeout(() => { dragMoved = false; }, 50);
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Toolbar controls
    playToggle?.addEventListener('click', () => {
      isPlaying = !isPlaying;
      syncControlUI();
    });

    speedToggle?.addEventListener('click', () => {
      const isSlow = speedMultiplier < 0.8;
      speedMultiplier = isSlow ? 1 : 0.45;
      speedToggle.setAttribute('aria-pressed', String(!isSlow));
      const label = speedToggle.querySelector('span');
      if (label) label.textContent = isSlow ? '1x' : '0.5x';
    });

    const nudgeReel = dir => {
      pauseForUser();
      const cell = track.querySelector('.film-frame-cell');
      const step = cell ? cell.getBoundingClientRect().width : 320;
      offset = ((offset + dir * step) % halfWidth + halfWidth) % halfWidth;
      applyTransform();
      selectFrame(selectedIndex + dir, false);
    };

    prevBtn?.addEventListener('click', () => nudgeReel(-1));
    nextBtn?.addEventListener('click', () => nudgeReel(1));

    // Keyboard shortcuts (ArrowLeft / ArrowRight / Space when not typing)
    document.addEventListener('keydown', e => {
      if (e.target.closest('input, textarea, select, button, a')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nudgeReel(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        nudgeReel(-1);
      } else if (e.key === ' ') {
        e.preventDefault();
        isPlaying = !isPlaying;
        syncControlUI();
      }
    });

    document.addEventListener('visibilitychange', () => {
      lastTs = 0;
    });
  };

  document.addEventListener('DOMContentLoaded', initFilmReel);
})();
