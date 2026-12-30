/* ==========================================================================
   Navigation: Sticky Header, Scroll Progress, Active Links & Mobile Drawer
   ========================================================================== */

(() => {
  window.initPortfolioNavigation = () => {
    const header = document.getElementById('site-header');
    const progressBar = document.getElementById('scroll-progress-bar');
    const menuButton = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');
    const backToTop = document.getElementById('back-to-top');
    const navLinks = [...document.querySelectorAll('a[data-nav-link]')];

    /* ----------------------------------------------------------------------
       Mobile drawer open/close
       ---------------------------------------------------------------------- */
    const setMenuOpen = isOpen => {
      if (!menuButton || !mobileNav) return;
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      mobileNav.classList.toggle('open', isOpen);
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
      document.body.classList.toggle('menu-open', isOpen);
    };

    menuButton?.addEventListener('click', () => {
      const currentlyOpen = menuButton.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileNav?.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mobileNav?.classList.contains('open')) {
        setMenuOpen(false);
        menuButton?.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 780 && mobileNav?.classList.contains('open')) {
        setMenuOpen(false);
      }
    }, { passive: true });

    /* ----------------------------------------------------------------------
       Sticky header state & scroll progress indicator
       ---------------------------------------------------------------------- */
    let ticking = false;

    const updateScrollUI = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      header?.classList.toggle('scrolled', scrollY > 28);

      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
        progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollUI);
      }
    }, { passive: true });

    updateScrollUI();

    /* ----------------------------------------------------------------------
       Active navigation link indicator
       Observes ALL main sections (including #work and #faq) so Process never
       stays stuck underlined while the visitor is reading the FAQ.
       ---------------------------------------------------------------------- */
    const setActiveNav = id => {
      const hasLink = Boolean(id) && navLinks.some(link => link.dataset.navLink === id);
      navLinks.forEach(link => {
        link.classList.toggle('is-active', hasLink && link.dataset.navLink === id);
      });
    };

    if ('IntersectionObserver' in window && navLinks.length > 0) {
      const allSections = [...document.querySelectorAll('main > section[id]')];
      const fallbackSections = navLinks
        .map(link => document.getElementById(link.dataset.navLink))
        .filter(Boolean);
      const observedSections = allSections.length ? allSections : fallbackSections;

      const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      }, {
        rootMargin: '-32% 0px -56% 0px',
        threshold: 0
      });

      observedSections.forEach(section => sectionObserver.observe(section));

      window.addEventListener('scroll', () => {
        const scrollY = window.scrollY || document.documentElement.scrollTop;
        const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
        if (scrollY < 160) {
          setActiveNav(null);
        } else if (atBottom) {
          setActiveNav('contact');
        }
      }, { passive: true });
    }

    /* ----------------------------------------------------------------------
       Back to top button
       ---------------------------------------------------------------------- */
    backToTop?.addEventListener('click', () => {
      const reduced = window.PortfolioMotion?.reducedMotion;
      window.scrollTo({
        top: 0,
        behavior: reduced ? 'auto' : 'smooth'
      });
    });
  };
})();
