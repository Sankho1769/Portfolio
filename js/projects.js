/* ==========================================================================
   Dynamic JSON-Powered Selected Work Showcase
   Supports four distinct editorial layouts driven by data/projects.json
   ========================================================================== */

(() => {
  const DATA_URL = 'data/projects.json';
  const LAYOUT_CYCLE = ['panoramic', 'split-right', 'offset-left', 'gallery'];
  const ACCENT_CYCLE = ['warm', 'charcoal', 'amber', 'parchment'];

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
    const accent = escapeHTML(project.accent || ACCENT_CYCLE[index % ACCENT_CYCLE.length]);
    const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
    const imageSrc = typeof project.image === 'string' ? project.image.trim() : '';
    const imageAlt = escapeHTML(project.imageAlt || `Screenshot of ${project.name} website`);
    const width = Number(project.imageWidth) || 1280;
    const height = Number(project.imageHeight) || 800;
    const displayHost = escapeHTML(safeUrl ? formatDisplayUrl(safeUrl) : 'unavailable');
    const linkAttrs = safeUrl
      ? `href="${escapeHTML(safeUrl)}" target="_blank" rel="noopener noreferrer"`
      : 'href="#contact"';
    const mediaAria = safeUrl
      ? `Open ${name} live website in a new tab`
      : `Inquire about ${name}`;

    const mediaInner = imageSrc
      ? `<img
          src="${escapeHTML(imageSrc)}"
          alt="${imageAlt}"
          width="${width}"
          height="${height}"
          loading="lazy"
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
      ? `<ul class="project-tags" aria-label="Technologies and focus">${tags.map(t => `<li>${escapeHTML(t)}</li>`).join('')}</ul>`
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
              <span>${safeUrl ? 'Visit live website' : 'Discuss project'}</span>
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
            <span>${safeUrl ? 'Visit live website' : 'Discuss project'}</span>
            ${arrowIcon}
          </a>
        </div>`;

    return `
      <article class="project-item reveal" data-layout="${layout}" data-category="${category}">
        <a class="project-media" data-accent="${accent}" ${linkAttrs} aria-label="${mediaAria}">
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

  const renderErrorState = (grid, message) => {
    grid.innerHTML = `<div class="projects-state projects-error"><p>${escapeHTML(message)}</p></div>`;
  };

  window.loadPortfolioProjects = async () => {
    const grid = document.getElementById('project-grid');
    const filterHost = document.getElementById('project-filters');
    if (!grid || !filterHost) return;

    try {
      const response = await fetch(DATA_URL, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!payload || !Array.isArray(payload.projects)) throw new Error('Invalid JSON structure.');

      const validProjects = payload.projects.filter(item => item && typeof item === 'object' && item.name);
      if (!validProjects.length) {
        filterHost.innerHTML = '';
        renderErrorState(grid, 'New projects are being prepared and will appear here shortly.');
        return;
      }

      grid.innerHTML = validProjects.map(buildProjectMarkup).join('');
      attachImageFallbacks(grid);
      buildFilters(filterHost, grid, validProjects);
      window.observeReveals?.(grid);
    } catch (error) {
      console.error('[projects.js]', error);
      filterHost.innerHTML = '';
      renderErrorState(grid, 'Selected work is temporarily unavailable right now. Please refresh or check back shortly.');
    }
  };
})();
