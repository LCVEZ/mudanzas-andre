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

const renderTicker = () =>
  [...zones.CABA, ...zones.GBA]
    .filter((_, index) => index % 4 === 0)
    .map((name) => `<span>${name}</span>`)
    .join('');

const stars = '<svg class="icon"><use href="#i-star" /></svg>'.repeat(5);

const renderReviewMedia = ({ author, photo, alt }, hidden) => {
  if (!photo) return `<span class="review__initial" aria-hidden="true">${author[0]}</span>`;

  const base = `/src/assets/reviews/${photo}`;
  return `<img src="${base}-840.webp" srcset="${base}-420.webp 420w, ${base}-840.webp 840w" sizes="(width >= 900px) 26rem, 82vw" width="840" height="630" loading="lazy" decoding="async" alt="${hidden ? '' : alt}" />`;
};

const renderReviews = ({ hidden }) =>
  reviews
    .map(
      (
        review,
      ) => `<blockquote class="review${review.photo ? '' : ' review--text'}"${hidden ? ' aria-hidden="true"' : ''}>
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
  emailContact: business.emails.contact,
  emailQuotes: business.emails.quotes,
  faqs: renderFaqs(),
  instagramUrl: business.instagramUrl,
  landlineDisplay: business.landline.display,
  landlineHref: business.landline.href,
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
  zonesTicker: renderTicker(),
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
