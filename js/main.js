/* ==========================================================================
   Main Bootstrap: Site Config Loader, Portrait, Verified Contact Channels,
   Paper-Burn Opening, Year & Module Initialization
   ========================================================================== */

(() => {
  const CONFIG_URL = 'data/site-config.json';

  const isSafeHttpUrl = value => {
    try {
      const parsed = new URL(String(value || '').trim());
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  };

  const applyPortrait = media => {
    const img = document.getElementById('portrait-img');
    const emblem = document.getElementById('editorial-monogram');
    if (!img || !emblem) return;

    const src = typeof media?.portrait === 'string' ? media.portrait.trim() : '';
    if (!src) {
      img.hidden = true;
      emblem.hidden = false;
      return;
    }

    img.alt = media.portraitAlt || 'Portrait of Shubham Banerjee';
    img.addEventListener('load', () => {
      img.hidden = false;
      emblem.hidden = true;
    }, { once: true });
    img.addEventListener('error', () => {
      img.hidden = true;
      emblem.hidden = false;
    }, { once: true });
    img.src = src;
  };

  const arrowSvg = `
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const githubSvg = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/>
    </svg>`;

  const linkedinSvg = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
    </svg>`;

  const applyContactConfig = contact => {
    const email = typeof contact?.email === 'string' ? contact.email.trim() : '';
    const subject = encodeURIComponent(contact?.emailSubject || 'Project Inquiry');
    const github = isSafeHttpUrl(contact?.github) ? contact.github.trim() : '';
    const linkedin = isSafeHttpUrl(contact?.linkedin) ? contact.linkedin.trim() : '';

    const ctaHost = document.getElementById('contact-primary-cta');
    const emailCard = document.getElementById('contact-email-card');
    const emailLink = document.getElementById('contact-email');
    const copyBtn = document.getElementById('copy-email-btn');
    const socialCard = document.getElementById('contact-social-card');
    const socialsHost = document.getElementById('contact-socials');
    const footerSocials = document.getElementById('footer-socials');

    // Email row (only shown when a verified email is configured)
    if (email && emailCard && emailLink) {
      emailCard.hidden = false;
      emailLink.textContent = email;
      emailLink.href = `mailto:${email}?subject=${subject}`;
      if (copyBtn) copyBtn.dataset.email = email;
    } else if (emailCard) {
      emailCard.hidden = true;
    }

    // Social profile rows (strictly hide unavailable or generic profiles)
    const socialItems = [];
    if (linkedin) socialItems.push({ label: 'LinkedIn', url: linkedin, icon: linkedinSvg });
    if (github) socialItems.push({ label: 'GitHub', url: github, icon: githubSvg });

    if (socialItems.length && socialCard && socialsHost) {
      socialCard.hidden = false;
      socialsHost.innerHTML = socialItems.map(item => `
        <a class="social-row" href="${item.url}" target="_blank" rel="noopener noreferrer" aria-label="${item.label} profile (opens in a new tab)">
          <span class="social-left">${item.icon}<span>${item.label}</span></span>
          ${arrowSvg}
        </a>
      `).join('');
    } else if (socialCard) {
      socialCard.hidden = true;
    }

    // Primary Contact CTA
    if (ctaHost) {
      if (email) {
        ctaHost.innerHTML = `
          <a class="button button-ember magnetic" href="mailto:${email}?subject=${subject}">
            <span>Start a Project Inquiry</span>${arrowSvg}
          </a>`;
      } else if (github) {
        ctaHost.innerHTML = `
          <a class="button button-ember magnetic" href="${github}" target="_blank" rel="noopener noreferrer">
            <span>Connect on GitHub</span>${arrowSvg}
          </a>`;
      } else {
        ctaHost.innerHTML = `
          <a class="button button-ember magnetic" href="#work">
            <span>Explore Selected Work</span>${arrowSvg}
          </a>`;
      }
    }

    // Footer connect links
    if (footerSocials) {
      const heading = '<span class="footer-col-title">CONNECT</span>';
      const links = [];
      if (email) links.push(`<a href="mailto:${email}?subject=${subject}">Email</a>`);
      if (linkedin) links.push(`<a href="${linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`);
      if (github) links.push(`<a href="${github}" target="_blank" rel="noopener noreferrer">GitHub</a>`);
      if (links.length) {
        footerSocials.innerHTML = heading + links.join('');
      } else {
        footerSocials.hidden = true;
      }
    }
  };

  const applySiteConfig = async () => {
    try {
      const res = await fetch(CONFIG_URL, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const cfg = await res.json();

      if (cfg.brand?.wordmark) {
        document.querySelectorAll('[data-config-wordmark]').forEach(el => { el.textContent = cfg.brand.wordmark; });
      }
      if (cfg.brand?.location) {
        document.querySelectorAll('[data-config-location]').forEach(el => { el.textContent = cfg.brand.location.toUpperCase(); });
        document.querySelectorAll('[data-config-location-full]').forEach(el => { el.textContent = cfg.brand.location; });
      }
      if (cfg.brand?.availability) {
        document.querySelectorAll('[data-config-availability]').forEach(el => { el.textContent = cfg.brand.availability.toUpperCase(); });
      }
      if (cfg.brand?.signaturePrefix) {
        document.querySelectorAll('[data-config-sig-prefix]').forEach(el => { el.textContent = cfg.brand.signaturePrefix; });
      }
      if (cfg.brand?.signatureName) {
        document.querySelectorAll('[data-config-sig-name]').forEach(el => { el.textContent = cfg.brand.signatureName; });
      }

      applyPortrait(cfg.media);
      applyContactConfig(cfg.contact);
    } catch (error) {
      console.warn('[main.js] Could not load site configuration:', error);
      applyPortrait(null);
      applyContactConfig({ github: 'https://github.com/Sankho1769' });
    }
  };

  const initFooterYear = () => {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  };

  document.addEventListener('DOMContentLoaded', () => {
    initFooterYear();
    window.initPortfolioAnimations?.();
    window.initPortfolioNavigation?.();
    window.initPortfolioInteractions?.();
    window.loadPortfolioProjects?.();
    applySiteConfig();
    window.playPaperBurnReveal?.(false);
  });
})();
