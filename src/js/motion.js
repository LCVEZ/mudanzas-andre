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
const RAIL_FRICTION_MS = 325;
const RAIL_MIN_VELOCITY = 0.02;
const RAIL_VELOCITY_WINDOW_MS = 100;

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

// The rail is positioned with a transform instead of native overflow
// scrolling. Native scrolling cannot wrap seamlessly across engines: Safari
// and Firefox rubber-band at the edges, reset momentum when scrollLeft is
// written mid-fling and expose the end of the duplicated track. Driving the
// offset from one place gives the same endless loop, in both directions, on
// every browser and input (mouse, touch, trackpad).
export function initReviewRail() {
  const rail = document.querySelector('[data-review-rail]');
  if (!rail) return;

  const track = rail.firstElementChild;
  const cards = track.children;
  const half = cards.length / 2;

  // Distance between a card and its clone: one full copy plus its gap.
  let period = 0;
  const measure = () => {
    period = half ? cards[half].offsetLeft - cards[0].offsetLeft : 0;
  };

  let offset = 0;
  let velocity = 0;
  let autoplay = !reducedMotion.matches;
  let visible = false;
  let lastFrame = performance.now();
  let resumeTimer;
  let drag = null;

  const render = () => {
    if (period > 0) offset = ((offset % period) + period) % period;
    const ratio = window.devicePixelRatio || 1;
    track.style.transform = `translate3d(${-Math.round(offset * ratio) / ratio}px, 0, 0)`;
  };

  const hold = () => {
    autoplay = false;
    clearTimeout(resumeTimer);
  };

  const resumeLater = () => {
    clearTimeout(resumeTimer);
    if (reducedMotion.matches) return;
    resumeTimer = setTimeout(() => {
      autoplay = true;
    }, RAIL_RESUME_DELAY_MS);
  };

  const tick = (now) => {
    const elapsed = Math.min(now - lastFrame, 64);
    lastFrame = now;

    if (visible && !drag) {
      if (velocity !== 0) {
        offset += velocity * elapsed;
        velocity *= Math.exp(-elapsed / RAIL_FRICTION_MS);
        if (Math.abs(velocity) < RAIL_MIN_VELOCITY) {
          velocity = 0;
          resumeLater();
        }
        render();
      } else if (autoplay) {
        offset += (RAIL_SPEED_PX_PER_S * elapsed) / 1000;
        render();
      }
    }
    requestAnimationFrame(tick);
  };

  // Drag with mouse, pen or finger. touch-action: pan-y keeps vertical page
  // scrolling with the browser; horizontal gestures arrive as pointer events.
  rail.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    hold();
    velocity = 0;
    drag = { id: event.pointerId, x: event.clientX, samples: [] };
    rail.setPointerCapture(event.pointerId);
    rail.classList.add('is-dragging');
  });

  rail.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const delta = event.clientX - drag.x;
    drag.x = event.clientX;
    offset -= delta;
    drag.samples.push({ time: event.timeStamp, delta });
    render();
  });

  const release = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const recent = drag.samples.filter(
      (sample) => event.timeStamp - sample.time <= RAIL_VELOCITY_WINDOW_MS,
    );
    if (event.type === 'pointerup' && recent.length > 1) {
      const span = Math.max(event.timeStamp - recent[0].time, 16);
      velocity = -recent.reduce((sum, sample) => sum + sample.delta, 0) / span;
    }
    drag = null;
    rail.classList.remove('is-dragging');
    if (velocity === 0) resumeLater();
  };
  rail.addEventListener('pointerup', release);
  rail.addEventListener('pointercancel', release);

  // Horizontal trackpad swipes and shift + wheel move the rail; vertical
  // wheel input is left alone so the page keeps scrolling.
  rail.addEventListener(
    'wheel',
    (event) => {
      let { deltaX, deltaY } = event;
      if (event.shiftKey && deltaX === 0) [deltaX, deltaY] = [deltaY, 0];
      if (Math.abs(deltaX) <= Math.abs(deltaY)) return;
      event.preventDefault();
      hold();
      velocity = 0;
      offset += event.deltaMode === WheelEvent.DOM_DELTA_LINE ? deltaX * 16 : deltaX;
      render();
      resumeLater();
    },
    { passive: false },
  );

  // Hover pause is for real mice only. iOS dispatches compatibility mouse
  // events after a tap, and a synthetic mouseenter with no matching
  // mouseleave would otherwise leave the rail paused for good.
  rail.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') hold();
  });
  rail.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse' && !drag) resumeLater();
  });

  measure();
  render();
  new ResizeObserver(() => {
    measure();
    render();
  }).observe(track);

  preloadRailImages(rail);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(rail);

  requestAnimationFrame(tick);
}

const LIFT_GROUND_FLOOR = 1;
const LIFT_TOP_FLOOR = 6;
const LIFT_RISE_PX = 300;

// The floor badge follows the load's actual position on screen. Animating a
// registered custom property inside a CSS counter is not reliable in Safari,
// which skipped from 1 to 6 instead of counting each floor.
function trackLiftFloor(scene) {
  const load = scene.querySelector('.lift__load');
  const label = scene.querySelector('.lift__floor');
  if (!load || !label) return () => {};

  const floors = LIFT_TOP_FLOOR - LIFT_GROUND_FLOOR;
  let frame = 0;

  const update = () => {
    const { transform } = getComputedStyle(load);
    const rise = transform === 'none' ? 0 : -new DOMMatrixReadOnly(transform).m42;
    const progress = Math.min(Math.max(rise / LIFT_RISE_PX, 0), 1);
    const floor = String(LIFT_GROUND_FLOOR + Math.round(progress * floors));
    if (label.textContent !== floor) label.textContent = floor;
    frame = requestAnimationFrame(update);
  };

  return (playing) => {
    cancelAnimationFrame(frame);
    if (playing) frame = requestAnimationFrame(update);
  };
}

export function initLiftScene() {
  const scene = document.querySelector('.lift');
  if (!scene || reducedMotion.matches) return;

  const followFloor = trackLiftFloor(scene);

  if (!('IntersectionObserver' in window)) {
    scene.classList.add('is-playing');
    followFloor(true);
    return;
  }

  // Runs the loop only while the scene is on screen, so the SVG animation
  // does not keep the main thread busy elsewhere on the page.
  new IntersectionObserver(([entry]) => {
    scene.classList.toggle('is-playing', entry.isIntersecting);
    followFloor(entry.isIntersecting);
  }).observe(scene);
}
