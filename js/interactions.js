/* ==========================================================================
   Interactions: Custom Cursor, Portrait Tilt, Magnetic Buttons,
   Services Accordion, Copy Email Toast, Live IST Time & Replay Button
   ========================================================================== */

(() => {
  let toastTimer = null;

  const showToast = message => {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  };

  window.showToast = showToast;

  const initCursor = () => {
    const { finePointer, reducedMotion } = window.PortfolioMotion || {};
    if (!finePointer || reducedMotion) return;

    const dot = document.querySelector('.cursor-dot');
    const ring = document.querySelector('.cursor-ring');
    if (!dot || !ring) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let active = false;
    let rafId = null;

    const loop = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
      if (!active) {
        active = true;
        dot.style.opacity = '1';
        ring.style.opacity = '1';
        rafId = requestAnimationFrame(loop);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
      dot.style.opacity = '0';
      ring.style.opacity = '0';
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      active = false;
    });

    // Event delegation so dynamically rendered project cards also get hover feedback
    const interactiveSelector = 'a, button, [role="button"], .project-media';
    document.addEventListener('pointerover', event => {
      if (event.target.closest?.(interactiveSelector)) {
        ring.classList.add('is-hover');
      }
    });
    document.addEventListener('pointerout', event => {
      if (event.target.closest?.(interactiveSelector)) {
        ring.classList.remove('is-hover');
      }
    });
  };

  const initPortraitTilt = () => {
    const { finePointer, reducedMotion } = window.PortfolioMotion || {};
    if (!finePointer || reducedMotion) return;

    const stage = document.querySelector('[data-tilt]');
    const frame = document.getElementById('portrait-frame');
    if (!stage || !frame) return;

    stage.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      frame.style.transform = `rotateY(${(x * 5.5).toFixed(2)}deg) rotateX(${(-y * 5.5).toFixed(2)}deg)`;
    });

    stage.addEventListener('pointerleave', () => {
      frame.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  };

  const initMagneticButtons = () => {
    const { finePointer, reducedMotion } = window.PortfolioMotion || {};
    if (!finePointer || reducedMotion) return;

    document.querySelectorAll('.magnetic').forEach(el => {
      el.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const rect = el.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2;
        const dy = event.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${(dx * 0.08).toFixed(1)}px, ${(dy * 0.12).toFixed(1)}px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  };

  const initServicesAccordion = () => {
    const items = [...document.querySelectorAll('.service-item')];
    if (!items.length) return;

    items.forEach(item => {
      const trigger = item.querySelector('.service-trigger');
      const detail = item.querySelector('.service-detail');
      if (!trigger || !detail) return;

      trigger.addEventListener('click', () => {
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';

        // Close other items for clean editorial focus
        items.forEach(other => {
          if (other === item) return;
          other.classList.remove('is-open');
          const otherBtn = other.querySelector('.service-trigger');
          const otherDetail = other.querySelector('.service-detail');
          otherBtn?.setAttribute('aria-expanded', 'false');
          if (otherDetail) otherDetail.hidden = true;
        });

        trigger.setAttribute('aria-expanded', String(!isOpen));
        item.classList.toggle('is-open', !isOpen);
        detail.hidden = isOpen;
        if (!isOpen) {
          detail.classList.remove('is-animating');
          void detail.offsetWidth;
          detail.classList.add('is-animating');
        }
      });
    });
  };

  const initCopyButtons = () => {
    const buttons = document.querySelectorAll('[data-copy], #copy-email-btn');
    if (!buttons.length) return;

    buttons.forEach(btn => {
      const label = btn.querySelector('.copy-label');
      btn.addEventListener('click', async () => {
        const value = btn.dataset.copy || btn.dataset.email || '';
        const toastMsg = btn.dataset.copyToast || 'Copied to clipboard';
        if (!value) return;

        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(value);
          } else {
            const temp = document.createElement('textarea');
            temp.value = value;
            temp.style.position = 'fixed';
            temp.style.opacity = '0';
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            temp.remove();
          }
          if (label) label.textContent = 'Copied';
          showToast(toastMsg);
          setTimeout(() => {
            if (label) label.textContent = 'Copy';
          }, 2000);
        } catch {
          showToast(value);
        }
      });
    });
  };

  const initProcessSteps = () => {
    const timeline = document.getElementById('process-timeline');
    if (!timeline) return;
    const steps = [...timeline.querySelectorAll('.process-step')];
    if (!steps.length) return;

    const reducedMotion = Boolean(window.PortfolioMotion?.reducedMotion);
    let activeIndex = 0;
    let cycleTimer = null;
    let userInteracted = false;

    const setActive = (index, updateProgress = false) => {
      activeIndex = index;
      timeline.dataset.activeStep = String(index);
      steps.forEach((step, idx) => {
        step.classList.toggle('is-active', idx === index);
      });
      if (updateProgress && steps.length > 1) {
        const ratio = index / (steps.length - 1);
        timeline.style.setProperty('--proc-progress', String(ratio));
      }
    };

    const stopCycle = () => {
      if (cycleTimer) {
        clearInterval(cycleTimer);
        cycleTimer = null;
      }
    };

    const startCycle = () => {
      if (reducedMotion || userInteracted || cycleTimer) return;
      cycleTimer = setInterval(() => {
        if (document.hidden) return;
        const next = (activeIndex + 1) % steps.length;
        setActive(next, false);
      }, 2800);
    };

    steps.forEach((step, index) => {
      const activate = () => {
        userInteracted = true;
        stopCycle();
        setActive(index, true);
      };
      step.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') activate();
      });
      step.addEventListener('click', activate);
      step.addEventListener('focus', activate);
      step.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate();
        }
      });
    });

    if (!reducedMotion && 'IntersectionObserver' in window) {
      const visObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            startCycle();
          } else {
            stopCycle();
          }
        });
      }, { threshold: 0.25 });
      visObserver.observe(timeline);
    }
  };

  const initKolkataClock = () => {
    const el = document.getElementById('local-time');
    if (!el || !('Intl' in window)) return;

    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        }).format(new Date());
        el.textContent = `${formatted.toUpperCase()} IST`;
      } catch {
        el.textContent = 'IST';
      }
    };

    update();
    setInterval(update, 30000);
  };

  const initFireReplay = () => {
    const btn = document.getElementById('replay-fire-btn');
    btn?.addEventListener('click', () => {
      window.playPaperBurnReveal?.(true);
    });
  };

  const initThemeToggle = () => {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    const metaTheme = document.querySelector('meta[name="theme-color"]');

    const applyTheme = theme => {
      const isDark = theme === 'dark';
      if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      if (metaTheme) metaTheme.setAttribute('content', isDark ? '#12110F' : '#F5F0E7');
      try { localStorage.setItem('sb_theme', isDark ? 'dark' : 'light'); } catch {}
    };

    // Sync button state with initial attribute set in <head>
    const initial = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    applyTheme(initial);

    btn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  };

  const initInquiryComposer = () => {
    const form = document.getElementById('inquiry-form');
    if (!form) return;
    const errorEl = document.getElementById('inquiry-error');
    const waBtn = document.getElementById('inquiry-whatsapp-btn');

    const getPayload = () => {
      const name = form.querySelector('#inq-name')?.value.trim() || '';
      const type = form.querySelector('#inq-type')?.value.trim() || 'Website Development';
      const note = form.querySelector('#inq-note')?.value.trim() || '';
      return { name, type, note };
    };

    const validate = ({ name, note }) => {
      if (!name) {
        if (errorEl) { errorEl.textContent = 'Please add your name so I know who to reply to.'; errorEl.hidden = false; }
        form.querySelector('#inq-name')?.focus();
        return false;
      }
      if (!note) {
        if (errorEl) { errorEl.textContent = 'Please share a short line about your idea or website.'; errorEl.hidden = false; }
        form.querySelector('#inq-note')?.focus();
        return false;
      }
      if (errorEl) errorEl.hidden = true;
      return true;
    };

    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = getPayload();
      if (!validate(data)) return;
      const subject = encodeURIComponent(`${data.type} Inquiry — ${data.name}`);
      const body = encodeURIComponent(`Hi Shubham,\n\nMy name is ${data.name}.\nProject type: ${data.type}\n\nDetails:\n${data.note}\n\nSent via built with sankho.`);
      window.location.href = `mailto:sankho920@gmail.com?subject=${subject}&body=${body}`;
      showToast('Opening your email app with your brief ready');
    });

    waBtn?.addEventListener('click', () => {
      const data = getPayload();
      if (!validate(data)) return;
      const text = encodeURIComponent(`Hi Shubham! I'm ${data.name}. I'm interested in: ${data.type}.\n\n${data.note}`);
      window.open(`https://wa.me/916291870191?text=${text}`, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your message ready');
    });
  };

  window.initPortfolioInteractions = () => {
    initCursor();
    initPortraitTilt();
    initMagneticButtons();
    initServicesAccordion();
    initCopyButtons();
    initProcessSteps();
    initInquiryComposer();
    initKolkataClock();
    initFireReplay();
    initThemeToggle();
  };
})();
