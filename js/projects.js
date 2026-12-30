/* ==========================================================================
   Bulletproof JSON-Powered Selected Work Renderer
   - Uses repository-relative URLs safely resolved for GitHub Pages (/Portfolio/)
     AND local servers (handles URLs with or without trailing slash).
   - Never traps project cards at opacity: 0 — always renders visibly.
   - Always shows explicit loading, empty, or error states.
   ========================================================================== */

(() => {
  const LAYOUT_CYCLE = ['panoramic', 'split-right', 'offset-left', 'gallery'];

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

  const validateProjectUrl = url => {
    try {
      const parsed = new URL(String(url || '').trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch {
      return null;
    }
    return null;
  };

  const formatDisplayUrl = url => {
    try {
      const parsed = new URL(url);
      return `${parsed.hostname}${parsed.pathname}`.replace(/\/$/, '');
    } catch {
      return '';
    }
  };

  const arrowIcon = `
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const buildProjectMarkup = (project, index) => {
    const safeUrl = validateProjectUrl(project.url);
    const name = escapeHTML(project.name);
    const category = escapeHTML(project.category || 'Web Development');
    const categoryShort = escapeHTML(project.categoryShort || project.category || 'PROJECT');
    const description = escapeHTML(project.description || '');
    const status = escapeHTML(project.status || 'Live project');
    const layout = escapeHTML(project.layout || LAYOUT_CYCLE[index % LAYOUT_CYCLE.length]);
    const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
    const rawImg = typeof project.image === 'string' ? project.image.trim() : '';
    const resolvedImg = rawImg ? (/^https?:\/\//i.test(rawImg) ? rawImg : rawImg.replace(/^\/+/, '')) : '';
    const imageAlt = escapeHTML(project.imageAlt || `Screenshot of ${project.name} website`);
    const width = Number(project.imageWidth) || 1280;
    const height = Number(project.imageHeight) || 800;
    const displayHost = escapeHTML(safeUrl ? formatDisplayUrl(safeUrl) : 'live-project');
    const linkAttrs = safeUrl
      ? `href="${escapeHTML(safeUrl)}" target="_blank" rel="noopener noreferrer"`
      : 'href="#contact"';
    const mediaAria = safeUrl
      ? `Open ${name} live website in a new tab`
      : `Inquire about ${name}`;

    const mediaInner = resolvedImg
      ? `<img
          src="${escapeHTML(resolvedImg)}"
          alt="${imageAlt}"
          width="${width}"
          height="${height}"
          loading="${index === 0 ? 'eager' : 'lazy'}"
          decoding="async"
          data-fallback-name="${name}"
          data-fallback-cat="${categoryShort}"
        >`
      : `<div class="project-screen-fallback">
          <div>
            <strong>${name}</strong>
            <span>${categoryShort}</span>
          </div>
        </div>`;

    const tagsHTML = tags.length
      ? `<ul class="project-tags" aria-label="Technologies">${tags.map(t => `<li>${escapeHTML(t)}</li>`).join('')}</ul>`
      : '';

    const bodyHTML = layout === 'panoramic'
      ? `
        <div class="project-body">
          <div class="project-body-left">
            <div class="project-meta-top">
              <span class="project-index">${String(index + 1).padStart(2, '0')} / ${categoryShort}</span>
              <span class="project-status">${status}</span>
            </div>
            <h3 class="project-title">${name}</h3>
            ${tagsHTML}
          </div>
          <div class="project-body-right">
            <p class="project-description">${description}</p>
            <a class="project-link" ${linkAttrs}>
              <span>${safeUrl ? 'View live project' : 'Discuss project'}</span>
              ${arrowIcon}
            </a>
          </div>
        </div>`
      : `
        <div class="project-body">
          <div class="project-meta-top">
            <span class="project-index">${String(index + 1).padStart(2, '0')} / ${categoryShort}</span>
            <span class="project-status">${status}</span>
          </div>
          <h3 class="project-title">${name}</h3>
          <p class="project-description">${description}</p>
          ${tagsHTML}
          <a class="project-link" ${linkAttrs}>
            <span>${safeUrl ? 'View live project' : 'Discuss project'}</span>
            ${arrowIcon}
          </a>
        </div>`;

    return `
      <article class="project-item" data-layout="${layout}" data-category="${category}">
        <a class="project-media" ${linkAttrs} aria-label="${mediaAria}">
          <div class="project-screen">${mediaInner}</div>
          <div class="project-frame-bar">
            <span>${displayHost}</span>
            <span class="project-frame-arrow">${safeUrl ? 'Open live' : 'Details'} ${arrowIcon}</span>
          </div>
        </a>
        ${bodyHTML}
      </article>
    `;
  };

  const attachImageFallbacks = container => {
    container.querySelectorAll('.project-screen img').forEach(img => {
      img.addEventListener('error', () => {
        const name = img.dataset.fallbackName || 'Project Preview';
        const cat = img.dataset.fallbackCat || 'SELECTED WORK';
        const fallback = document.createElement('div');
        fallback.className = 'project-screen-fallback';
        const inner = document.createElement('div');
        const strong = document.createElement('strong');
        strong.textContent = name;
        const span = document.createElement('span');
        span.textContent = cat;
        inner.append(strong, span);
        fallback.appendChild(inner);
        img.replaceWith(fallback);
      }, { once: true });
    });
  };

  const buildFilters = (filterHost, grid, projects) => {
    const categories = [...new Set(projects.map(p => p.category).filter(Boolean))];
    const allCount = String(projects.length).padStart(2, '0');

    filterHost.innerHTML = [
      `<button class="project-filter active" type="button" data-filter="all" aria-pressed="true"><span>All Work</span><small>${allCount}</small></button>`,
      ...categories.map(cat => {
        const count = String(projects.filter(p => p.category === cat).length).padStart(2, '0');
        return `<button class="project-filter" type="button" data-filter="${escapeHTML(cat)}" aria-pressed="false"><span>${escapeHTML(cat)}</span><small>${count}</small></button>`;
      })
    ].join('');

    filterHost.querySelectorAll('.project-filter').forEach(button => {
      button.addEventListener('click', () => {
        const selected = button.dataset.filter;
        filterHost.querySelectorAll('.project-filter').forEach(item => {
          const isActive = item === button;
          item.classList.toggle('active', isActive);
          item.setAttribute('aria-pressed', String(isActive));
        });
        grid.querySelectorAll('.project-item').forEach(card => {
          card.hidden = !(selected === 'all' || card.dataset.category === selected);
        });
      });
    });
  };

  const renderState = (grid, type, message) => {
    grid.innerHTML = `<div class="projects-state projects-${type}"><p>${escapeHTML(message)}</p></div>`;
  };

  window.loadPortfolioProjects = async () => {
    const grid = document.getElementById('project-grid');
    const filterHost = document.getElementById('project-filters');
    if (!grid || !filterHost) return;

    let payload = null;
    let lastError = null;

    // On HTTP/HTTPS (GitHub Pages, Live Server), always load fresh data/projects.json first.
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      const candidates = [resolveRepoUrl('data/projects.json'), './data/projects.json'];
      for (const url of candidates) {
        try {
          const response = await fetch(url, { cache: 'no-cache', headers: { Accept: 'application/json' } });
          if (!response.ok) throw new Error(`HTTP ${response.status} at ${url}`);
          payload = await response.json();
          break;
        } catch (err) {
          lastError = err;
        }
      }
    }

    // Fallback cleanly on file:// double-click previews or blocked network requests.
    if (!payload && window.__PORTFOLIO_PROJECTS_FALLBACK__) {
      payload = window.__PORTFOLIO_PROJECTS_FALLBACK__;
      if (lastError) {
        console.warn('[projects.js] Using local fallback snapshot:', lastError);
      }
    }

    if (!payload) {
      console.error('[projects.js] Failed to load project records:', lastError);
      filterHost.innerHTML = '';
      renderState(grid, 'error', 'Unable to load the project gallery right now. Please refresh the page.');
      return;
    }

    const list = Array.isArray(payload) ? payload : (Array.isArray(payload.projects) ? payload.projects : null);
    if (!list) {
      console.error('[projects.js] Unexpected JSON schema:', payload);
      filterHost.innerHTML = '';
      renderState(grid, 'error', 'Project records could not be read due to an unexpected format.');
      return;
    }

    const validProjects = list.filter(item => item && typeof item === 'object' && item.name);
    if (!validProjects.length) {
      filterHost.innerHTML = '';
      renderState(grid, 'empty', 'No projects are listed yet. New work will appear here shortly.');
      return;
    }

    grid.innerHTML = validProjects.map(buildProjectMarkup).join('');
    attachImageFallbacks(grid);
    buildFilters(filterHost, grid, validProjects);
  };
})();
