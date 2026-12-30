/* ==========================================================================
   Main Bootstrap: Site Config Loader, Portrait, Verified Contact Channels,
   Paper-Burn Opening, Year & Module Initialization
   ========================================================================== */

(() => {
  const resolveRepoUrl = relativePath => {
    const clean = String(relativePath || '').replace(/^\/+/, '');
    const { origin, pathname } = window.location;
    const dir = pathname.endsWith('/') || pathname.includes('.')
      ? pathname.replace(/[^/]*$/, '')
      : `${pathname}/`;
    return `${origin}${dir}${clean}`;
  };

  const CONFIG_URL = resolveRepoUrl('data/site-config.json');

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
    if (img.getAttribute('src') !== src) {
      img.src = src;
    } else if (img.complete) {
      if (img.naturalWidth > 0) {
        img.hidden = false;
        emblem.hidden = true;
      } else {
        img.hidden = true;
        emblem.hidden = false;
      }
    }
  };

  const arrowSvg = `
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[ch]);

  const applyContactConfig = contact => {
    const email = typeof contact?.email === 'string' ? contact.email.trim() : '';
    const phone = typeof contact?.phone === 'string' ? contact.phone.trim() : '';
    const phoneHref = typeof contact?.phoneHref === 'string'
      ? contact.phoneHref.replace(/[^\d+]/g, '')
      : phone.replace(/[^\d+]/g, '');
    const whatsapp = typeof contact?.whatsapp === 'string'
      ? contact.whatsapp.replace(/[^\d]/g, '')
      : '';
    const subject = encodeURIComponent(contact?.emailSubject || 'Project Inquiry');
    const github = isSafeHttpUrl(contact?.github) ? contact.github.trim() : '';
    const linkedin = isSafeHttpUrl(contact?.linkedin) ? contact.linkedin.trim() : '';

    const ctaHost = document.getElementById('contact-primary-cta');
    const emailCard = document.getElementById('contact-email-card');
    const emailLink = document.getElementById('contact-email');
    const copyBtn = document.getElementById('copy-email-btn');
    const phoneCard = document.getElementById('contact-phone-card');
    const phoneLink = document.getElementById('contact-phone');
    const copyPhoneBtn = document.getElementById('copy-phone-btn');
    const socialCard = document.getElementById('contact-social-card');
    const socialsHost = document.getElementById('contact-socials');
    const footerSocials = document.getElementById('footer-socials');
    const mobileNavLinks = document.getElementById('mobile-nav-links');

    if (email && emailCard && emailLink) {
      emailCard.hidden = false;
      emailLink.textContent = email;
      emailLink.href = `mailto:${email}`;
      if (copyBtn) {
        copyBtn.dataset.copy = email;
        copyBtn.setAttribute('aria-label', `Copy ${email}`);
      }
    }

    if (phone && phoneHref && phoneCard && phoneLink) {
      phoneCard.hidden = false;
      phoneLink.textContent = phone;
      phoneLink.href = `tel:${phoneHref}`;
      if (copyPhoneBtn) {
        copyPhoneBtn.dataset.copy = phoneHref.replace(/^\+91/, '');
        copyPhoneBtn.setAttribute('aria-label', `Copy phone number ${phone}`);
      }
    }

    const socialItems = [];
    if (whatsapp) socialItems.push({ label: 'WhatsApp', url: `https://wa.me/${whatsapp}` });
    if (linkedin) socialItems.push({ label: 'LinkedIn', url: linkedin });
    if (github) socialItems.push({ label: 'GitHub', url: github });

    if (socialItems.length && socialCard && socialsHost) {
      socialCard.hidden = false;
      socialsHost.innerHTML = socialItems.map(item => `
        <a class="ledger-social-link" href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">
          <span>${escapeHTML(item.label)}</span>
          ${arrowSvg}
        </a>
      `).join('');
    }

    if (ctaHost && email) {
      ctaHost.innerHTML = `
        <a class="button button-primary magnetic" href="mailto:${escapeHTML(email)}?subject=${subject}">
          <span>Email Me Directly</span>
          <svg class="icon" width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </a>
        ${whatsapp ? `<a class="text-cta" href="https://wa.me/${escapeHTML(whatsapp)}?text=${encodeURIComponent('Hi Shubham, I would like to discuss a website project.')}" target="_blank" rel="noopener noreferrer"><span>Chat on WhatsApp</span>${arrowSvg}</a>` : ''}`;
    }

    if (footerSocials) {
      const links = [];
      if (email) links.push(`<a href="mailto:${escapeHTML(email)}">${escapeHTML(email)}</a>`);
      if (phone && phoneHref) links.push(`<a href="tel:${escapeHTML(phoneHref)}">${escapeHTML(phone)}</a>`);
      if (whatsapp) links.push(`<a href="https://wa.me/${escapeHTML(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`);
      if (linkedin) links.push(`<a href="${escapeHTML(linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`);
      if (github) links.push(`<a href="${escapeHTML(github)}" target="_blank" rel="noopener noreferrer">GitHub</a>`);
      if (links.length) footerSocials.innerHTML = links.join('');
    }

    if (mobileNavLinks) {
      const parts = [];
      if (phone && phoneHref) parts.push(`<a href="tel:${escapeHTML(phoneHref)}">${escapeHTML(phone)}</a>`);
      if (whatsapp) parts.push(`<a href="https://wa.me/${escapeHTML(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`);
      if (linkedin) parts.push(`<a href="${escapeHTML(linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`);
      if (github) parts.push(`<a href="${escapeHTML(github)}" target="_blank" rel="noopener noreferrer">GitHub</a>`);
      if (parts.length) mobileNavLinks.innerHTML = parts.join('<span aria-hidden="true">·</span>');
    }
  };

  const applySiteConfig = async () => {
    // Avoid noisy CORS errors when double-clicking index.html locally via file://
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      return;
    }
    try {
      const res = await fetch(CONFIG_URL, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const cfg = await res.json();

      if (cfg.brand?.wordmark) {
        document.querySelectorAll('[data-config-wordmark]').forEach(el => { el.textContent = cfg.brand.wordmark; });
      }
      if (cfg.brand?.location) {
        document.querySelectorAll('[data-config-location]').forEach(el => { el.textContent = cfg.brand.location; });
        document.querySelectorAll('[data-config-location-full]').forEach(el => { el.textContent = cfg.brand.location; });
      }
      if (cfg.brand?.availability) {
        document.querySelectorAll('[data-config-availability]').forEach(el => { el.textContent = cfg.brand.availability; });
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
