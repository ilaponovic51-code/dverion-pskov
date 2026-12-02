(() => {
  const button = document.querySelector('.back-to-top');
  const veil = document.querySelector('.return-veil');
  const heading = document.querySelector('main h1');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let returning = false;

  function updateButton() {
    const threshold = Math.min(560, window.innerHeight * .75);
    button.hidden = returning || window.scrollY < threshold;
  }

  function jumpToTop() {
    heading.focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: 'instant'});
    if (window.location.hash) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    }
  }

  button.addEventListener('click', async () => {
    if (returning) return;

    if (reducedMotion.matches || typeof veil.animate !== 'function') {
      jumpToTop();
      updateButton();
      return;
    }

    returning = true;
    veil.hidden = false;
    try {
      const animation = veil.animate([
        {opacity: 0},
        {opacity: 1, offset: .25},
        {opacity: 1, offset: .37},
        {opacity: 0}
      ], {duration: 320, easing: 'linear'});
      await animation.ready;
      await new Promise(resolve => window.setTimeout(resolve, 85));
      jumpToTop();
      updateButton();
      await animation.finished;
    } catch {
      jumpToTop();
    } finally {
      veil.hidden = true;
      returning = false;
      updateButton();
    }
  });

  window.addEventListener('scroll', updateButton, {passive: true});
  window.addEventListener('resize', updateButton, {passive: true});
  window.addEventListener('pageshow', updateButton);
  updateButton();
})();
