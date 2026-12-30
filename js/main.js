/* ==========================================================================
   Main Bootstrap: Portrait Fallback, Paper-Burn Opening, Year & Module Init
   ========================================================================== */

(() => {
  const initPortraitFallback = () => {
    const img = document.getElementById('portrait-img');
    const placeholder = document.getElementById('portrait-placeholder');
    if (!img || !placeholder) return;

    const showPlaceholder = () => {
      img.hidden = true;
      placeholder.hidden = false;
    };

    const showPortrait = () => {
      img.hidden = false;
      placeholder.hidden = true;
    };

    img.addEventListener('error', showPlaceholder);
    img.addEventListener('load', showPortrait);

    if (img.complete) {
      if (img.naturalWidth > 0) showPortrait();
      else showPlaceholder();
    }
  };

  const initFooterYear = () => {
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  };

  document.addEventListener('DOMContentLoaded', () => {
    initFooterYear();
    initPortraitFallback();
    window.initPortfolioAnimations?.();
    window.initPortfolioNavigation?.();
    window.initPortfolioInteractions?.();
    window.loadPortfolioProjects?.();

    // Start cinematic right-to-left paper burn reveal (skipped on reduced-motion or repeat session visits)
    window.playPaperBurnReveal?.(false);
  });
})();
