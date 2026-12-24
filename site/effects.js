// Shared by both pages. style.css draws every effect; this only tells it where things are.
const CARDS = '.tile, .chart, .replay';

// Marks <html> with .js, then each .reveal block with .in once it is on screen. Without this
// script (or without IntersectionObserver) no block is ever hidden.
function revealOnScroll() {
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  const seen = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      seen.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach((block) => seen.observe(block));
}

// Gives the card under the pointer the pointer's position inside it, as --mx and --my.
function followPointer() {
  document.addEventListener('pointermove', (event) => {
    const card = event.target instanceof Element ? event.target.closest(CARDS) : null;
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - box.left}px`);
    card.style.setProperty('--my', `${event.clientY - box.top}px`);
  }, { passive: true });
}

export function startEffects() {
  revealOnScroll();
  followPointer();
}
