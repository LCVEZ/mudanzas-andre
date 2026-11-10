const COUNTER_DURATION_MS = 1200;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const easeOutCubic = (progress) => 1 - (1 - progress) ** 3;

function animateCounter(element) {
  const target = Number(element.dataset.countTo);
  const decimals = Number(element.dataset.decimals ?? 0);
  const format = new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / COUNTER_DURATION_MS, 1);
    element.textContent = format.format(target * easeOutCubic(progress));
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

export function initReveal() {
  const targets = document.querySelectorAll('.reveal, [data-count-to]');

  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    targets.forEach((element) => element.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach(({ target }) => {
          target.classList.add('is-visible');
          if (target.dataset.countTo) animateCounter(target);
          observer.unobserve(target);
        });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );

  targets.forEach((element) => observer.observe(element));
}

export function initSmoothLinks() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  });
}

export function initReviewRail() {
  const rail = document.querySelector('.review-rail');
  if (!rail) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      rail.querySelectorAll('img').forEach((image) => {
        image.loading = 'eager';
      });
      observer.disconnect();
    },
    { rootMargin: '800px 0px' },
  );

  observer.observe(rail);
}
