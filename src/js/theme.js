const STORAGE_KEY = 'theme';
const root = document.documentElement;
const darkScheme = window.matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const currentTheme = () => root.dataset.theme ?? (darkScheme.matches ? 'dark' : 'light');

function persist(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable in private browsing; the choice then lasts for this page view.
  }
}

function revealFrom(button, transition) {
  const { left, top, width, height } = button.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  transition.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 480, easing: 'ease-out', pseudoElement: '::view-transition-new(root)' },
    );
  });
}

export function initThemeToggle() {
  const button = document.querySelector('[data-theme-toggle]');
  if (!button) return;

  const render = () => {
    const theme = currentTheme();
    button.dataset.current = theme;
    button.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro',
    );
  };

  const toggle = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    persist(next);
    render();
  };

  button.addEventListener('click', () => {
    if (document.startViewTransition && !reducedMotion.matches) {
      revealFrom(button, document.startViewTransition(toggle));
    } else {
      toggle();
    }
  });

  darkScheme.addEventListener('change', render);
  render();
}
