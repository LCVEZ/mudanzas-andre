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

const RAIL_SPEED_PX_PER_S = 30;
const RAIL_RESUME_DELAY_MS = 4000;

function preloadRailImages(rail) {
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

function enableMouseDrag(rail, onDrag) {
  let startX = 0;
  let startScroll = 0;

  rail.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') return;
    event.preventDefault();
    startX = event.clientX;
    startScroll = rail.scrollLeft;
    rail.classList.add('is-dragging');
    rail.setPointerCapture(event.pointerId);
    onDrag();
  });

  rail.addEventListener('pointermove', (event) => {
    if (!rail.classList.contains('is-dragging')) return;
    rail.scrollLeft = startScroll - (event.clientX - startX);
  });

  const stop = () => rail.classList.remove('is-dragging');
  rail.addEventListener('pointerup', stop);
  rail.addEventListener('pointercancel', stop);
}

export function initReviewRail() {
  const rail = document.querySelector('[data-review-rail]');
  if (!rail) return;

  const track = rail.firstElementChild;
  const loopWidth = () => track.scrollWidth / 2;

  let position = 0;
  let paused = reducedMotion.matches;
  let visible = false;
  let lastFrame = performance.now();
  let resumeTimer;

  const keepInLoop = () => {
    const width = loopWidth();
    if (rail.scrollLeft >= width) rail.scrollLeft -= width;
    else if (rail.scrollLeft < 1) rail.scrollLeft += width;
  };

  const pause = () => {
    paused = true;
    clearTimeout(resumeTimer);
  };

  const resumeLater = () => {
    clearTimeout(resumeTimer);
    if (reducedMotion.matches) return;
    resumeTimer = setTimeout(() => {
      position = rail.scrollLeft;
      paused = false;
    }, RAIL_RESUME_DELAY_MS);
  };

  const tick = (now) => {
    const elapsed = Math.min(now - lastFrame, 64);
    lastFrame = now;
    if (visible && !paused) {
      position = (position + (RAIL_SPEED_PX_PER_S * elapsed) / 1000) % loopWidth();
      rail.scrollLeft = position;
    }
    requestAnimationFrame(tick);
  };

  preloadRailImages(rail);
  enableMouseDrag(rail, pause);

  rail.addEventListener('scroll', () => paused && keepInLoop(), { passive: true });
  ['touchstart', 'wheel', 'focusin', 'mouseenter'].forEach((type) =>
    rail.addEventListener(type, pause, { passive: true }),
  );
  ['touchend', 'pointerup', 'mouseleave', 'focusout'].forEach((type) =>
    rail.addEventListener(type, resumeLater, { passive: true }),
  );
  rail.addEventListener('wheel', resumeLater, { passive: true });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(rail);

  requestAnimationFrame(tick);
}

export function initLiftScene() {
  const scene = document.querySelector('.lift');
  if (!scene || reducedMotion.matches) return;

  if (!('IntersectionObserver' in window)) {
    scene.classList.add('is-playing');
    return;
  }

  // Runs the loop only while the scene is on screen, so the SVG animation
  // does not keep the main thread busy elsewhere on the page.
  new IntersectionObserver(([entry]) => {
    scene.classList.toggle('is-playing', entry.isIntersecting);
  }).observe(scene);
}
