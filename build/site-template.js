import { business, defaultWhatsAppMessage } from '../src/data/business.js';
import { faqs } from '../src/data/faqs.js';
import { reviews } from '../src/data/reviews.js';
import { zones } from '../src/data/zones.js';
import { createStructuredData } from './structured-data.js';

const whatsappUrl = `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(defaultWhatsAppMessage)}`;

const renderFaqs = () =>
  faqs
    .map(
      ({ question, answer }) =>
        `<details class="faq__item"><summary>${question}</summary><p>${answer}</p></details>`,
    )
    .join('');

const renderZones = (names) => names.map((name) => `<li>${name}</li>`).join('');

const tickerHighlights = [
  'Mudanzas de 1, 2 y 3 ambientes',
  'Subimos y bajamos muebles y electrodomésticos por balcón',
];

// Repeated so a single copy of the track is wider than large viewports; the
// markup renders it twice for the seamless CSS loop.
const renderTicker = () =>
  Array.from({ length: 3 }, () => tickerHighlights)
    .flat()
    .map((text) => `<span>${text}</span><span class="ticker__dot">•</span>`)
    .join('');

const stars = '<svg class="icon"><use href="#i-star" /></svg>'.repeat(5);

const renderReviewMedia = ({ photo, alt }, hidden) => {
  const base = `/src/assets/reviews/${photo}`;
  return `<img src="${base}-840.webp" srcset="${base}-420.webp 420w, ${base}-840.webp 840w" sizes="(width >= 900px) 26rem, 82vw" width="840" height="630" loading="lazy" decoding="async" alt="${hidden ? '' : alt}" />`;
};

const renderReviews = ({ hidden }) =>
  reviews
    .map(
      (review) => `<blockquote class="review"${hidden ? ' aria-hidden="true"' : ''}>
        ${renderReviewMedia(review, hidden)}
        <div class="review__body">
          <div class="review__stars" aria-hidden="true">${stars}</div>
          <p>${review.text}</p>
          <footer>${review.author}, en Google Maps</footer>
        </div>
      </blockquote>`,
    )
    .join('');

const tokens = {
  addressShort: business.address.short,
  description: business.description,
  email: business.email,
  faqs: renderFaqs(),
  instagramUrl: business.instagramUrl,
  mapsUrl: business.mapsUrl,
  phoneDisplay: business.mobile.display,
  phoneHref: business.mobile.href,
  ratingCount: String(business.rating.count),
  ratingNumber: String(business.rating.value),
  ratingValue: business.rating.value.toLocaleString('es-AR', { minimumFractionDigits: 1 }),
  reviews: renderReviews({ hidden: false }),
  reviewsClone: renderReviews({ hidden: true }),
  siteUrl: business.url,
  structuredData: createStructuredData({ business, zones, faqs }),
  whatsappUrl,
  year: String(new Date().getFullYear()),
  zonesCaba: renderZones(zones.CABA),
  zonesGba: renderZones(zones.GBA),
  highlightsTicker: renderTicker(),
};

export function siteTemplate() {
  return {
    name: 'site-template',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => {
          if (!(key in tokens)) {
            throw new Error(`Unknown template token: ${key}`);
          }
          return tokens[key];
        }),
    },
  };
}
