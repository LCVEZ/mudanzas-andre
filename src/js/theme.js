const STORAGE_KEY = 'theme';
const FADE_MS = 320;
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

function fadeColors() {
  if (reducedMotion.matches) return;

  root.classList.add('theme-fading');
  setTimeout(() => root.classList.remove('theme-fading'), FADE_MS);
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

  button.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    fadeColors();
    root.dataset.theme = next;
    persist(next);
    render();
  });

  darkScheme.addEventListener('change', render);
  render();
}
