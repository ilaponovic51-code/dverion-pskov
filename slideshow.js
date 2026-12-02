const slides = Array.from(document.querySelectorAll('.hero-photo'));
const button = document.querySelector('.hero-toggle');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const interval = 10_000;
let current = 0;
let previous;
let timer;
let playing = !motion.matches;

function advance() {
  const nextIndex = (current + 1) % slides.length;
  const next = slides[nextIndex];
  if (!next.complete || !next.naturalWidth) return;
  previous?.classList.remove('is-previous');
  previous = slides[current];
  previous.classList.replace('is-active', 'is-previous');
  next.classList.add('is-active');
  current = nextIndex;
}

function updateTimer() {
  window.clearInterval(timer);
  if (playing && !document.hidden) timer = window.setInterval(advance, interval);
  button.textContent = playing ? 'Остановить смену фото' : 'Возобновить смену фото';
}

button.hidden = false;
button.addEventListener('click', () => {
  playing = !playing;
  updateTimer();
});
motion.addEventListener('change', () => {
  if (motion.matches) {
    playing = false;
    updateTimer();
  }
});
document.addEventListener('visibilitychange', updateTimer);
updateTimer();
