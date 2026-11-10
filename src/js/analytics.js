const LOAD_FALLBACK_MS = 4000;
const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'scroll'];

window.dataLayer = window.dataLayer || [];

export function track(event, params = {}) {
  window.dataLayer.push({ event, ...params });
}

export function createEventId() {
  return crypto.randomUUID();
}

function injectTagManager(containerId) {
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`;
  document.head.append(script);
}

export function loadTagManagerWhenIdle(containerId) {
  if (!containerId) return;

  let loaded = false;
  const load = () => {
    if (loaded) return;
    loaded = true;
    INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, load));
    injectTagManager(containerId);
  };

  INTERACTION_EVENTS.forEach((type) =>
    window.addEventListener(type, load, { once: true, passive: true }),
  );
  setTimeout(load, LOAD_FALLBACK_MS);
}

export function initContactTracking() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;

    const { href } = link;
    if (href.startsWith('https://wa.me/')) {
      track('click_whatsapp', { event_id: createEventId() });
    } else if (href.startsWith('tel:')) {
      track('click_llamar', { event_id: createEventId() });
    }
  });
}
