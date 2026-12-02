(() => {
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const hero = document.querySelector('.hero');
  let blurFrame;
  let lightFrame;
  let pointer;

  function clearBlur() {
    window.cancelAnimationFrame(blurFrame);
    root.classList.remove('page-scrolling');
  }

  function updateLight() {
    lightFrame = undefined;
    if (!pointer) return;
    root.style.setProperty('--light-x', `${pointer.x}px`);
    root.style.setProperty('--light-y', `${pointer.y}px`);
    if (hero) {
      const bounds = hero.getBoundingClientRect();
      hero.style.setProperty('--hero-light-x', `${pointer.x - bounds.left}px`);
      hero.style.setProperty('--hero-light-y', `${pointer.y - bounds.top}px`);
    }
    root.classList.add('cursor-light');
  }

  function queueLight() {
    if (pointer && lightFrame === undefined) {
      lightFrame = window.requestAnimationFrame(updateLight);
    }
  }

  function clearLight() {
    pointer = undefined;
    window.cancelAnimationFrame(lightFrame);
    lightFrame = undefined;
    root.classList.remove('cursor-light');
  }

  document.addEventListener('scroll', () => {
    queueLight();
    if (motion.matches) return;
    root.classList.add('page-scrolling');
    window.cancelAnimationFrame(blurFrame);
    // Let scrolling render for one frame when scrollend is unavailable.
    blurFrame = window.requestAnimationFrame(() => {
      blurFrame = window.requestAnimationFrame(clearBlur);
    });
  }, {passive:true});
  document.addEventListener('scrollend', clearBlur, {passive:true});

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !mouse.matches || motion.matches) return;
    pointer = {x:event.clientX, y:event.clientY};
    queueLight();
  }, {passive:true});
  window.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) clearLight();
  }, {passive:true});
  window.addEventListener('resize', queueLight, {passive:true});
  window.addEventListener('blur', () => {
    clearBlur();
    clearLight();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      clearBlur();
      clearLight();
    }
  });
  mouse.addEventListener('change', () => {
    if (!mouse.matches) clearLight();
  });
})();
