(() => {
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let blurFrame;

  function clearBlur() {
    window.cancelAnimationFrame(blurFrame);
    root.classList.remove('page-scrolling');
  }

  document.addEventListener('scroll', () => {
    if (motion.matches) return;
    root.classList.add('page-scrolling');
    window.cancelAnimationFrame(blurFrame);
    // Let scrolling render for one frame when scrollend is unavailable.
    blurFrame = window.requestAnimationFrame(() => {
      blurFrame = window.requestAnimationFrame(clearBlur);
    });
  }, {passive:true});
  document.addEventListener('scrollend', clearBlur, {passive:true});

  window.addEventListener('blur', clearBlur);
  motion.addEventListener('change', () => {
    if (motion.matches) clearBlur();
  });
})();
