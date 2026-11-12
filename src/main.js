import './styles/main.css';
import { initContactTracking, loadTagManagerWhenIdle } from './js/analytics.js';
import { initReveal, initLiftScene, initReviewRail, initSmoothLinks } from './js/motion.js';
import { initQuoteForm } from './js/quote/form.js';
import { initThemeToggle } from './js/theme.js';

initThemeToggle();
initReveal();
initReviewRail();
initLiftScene();
initSmoothLinks();
initQuoteForm();
initContactTracking();
loadTagManagerWhenIdle(import.meta.env.VITE_GTM_ID);
