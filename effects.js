(() => {
  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const hero = document.querySelector('.hero');
  const photoArea = hero?.querySelector('.hero-photos');
  const content = '.top, .footer, .category, .history-panel, .supplier-strip, .hero-controls, .photo-credits, .partner-art, a, button, h1, h2, h3, p, address, summary';
  let blurFrame;
  let dentFrame;
  let pointer;

  if (photoArea) {
    const layer = document.createElement('div');
    layer.className = 'dent-photos';

    for (const original of photoArea.querySelectorAll('.hero-photo')) {
      const copy = original.cloneNode();
      const sync = () => {
        copy.className = 'dent-photo' + original.className.replace('hero-photo', '');
      };
      sync();
      new MutationObserver(sync).observe(original, {attributes:true, attributeFilter:['class']});
      layer.append(copy);
    }

    photoArea.append(layer);
  }

  function hideDent() {
    root.classList.remove('dent-active', 'dent-over-photo');
  }

  function clearBlur() {
    window.cancelAnimationFrame(blurFrame);
    root.classList.remove('page-scrolling');
  }

  function updateDent() {
    dentFrame = undefined;
    if (!pointer) return;
    const {x, y} = pointer;
    const target = document.elementFromPoint(x, y);
    if (!target || target.closest(content)) {
      hideDent();
      return;
    }

    root.style.setProperty('--dent-x', x + 'px');
    root.style.setProperty('--dent-y', y + 'px');
    root.classList.add('dent-active');

    if (!photoArea) return;
    const photo = photoArea.getBoundingClientRect();
    const overPhoto = x >= photo.left && x < photo.right && y >= photo.top && y < photo.bottom;
    root.classList.toggle('dent-over-photo', overPhoto);
    if (!overPhoto) return;

    const bounds = hero.getBoundingClientRect();
    hero.style.setProperty('--hero-dent-x', (x - bounds.left) + 'px');
    hero.style.setProperty('--hero-dent-y', (y - bounds.top) + 'px');
    photoArea.style.setProperty('--photo-dent-x', (x - photo.left) + 'px');
    photoArea.style.setProperty('--photo-dent-y', (y - photo.top) + 'px');
  }

  function queueDent() {
    if (pointer && dentFrame === undefined) {
      dentFrame = window.requestAnimationFrame(updateDent);
    }
  }

  function clearDent() {
    pointer = undefined;
    window.cancelAnimationFrame(dentFrame);
    dentFrame = undefined;
    hideDent();
  }

  document.addEventListener('scroll', () => {
    queueDent();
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
    queueDent();
  }, {passive:true});
  window.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) clearDent();
  }, {passive:true});
  window.addEventListener('resize', queueDent, {passive:true});
  window.addEventListener('blur', () => {
    clearBlur();
    clearDent();
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      clearBlur();
      clearDent();
    }
  });
  mouse.addEventListener('change', () => {
    if (!mouse.matches) clearDent();
  });
})();
