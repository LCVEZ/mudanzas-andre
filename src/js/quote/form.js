import { business } from '../../data/business.js';
import { zones } from '../../data/zones.js';
import { createEventId, track } from '../analytics.js';
import { buildQuoteMessage, buildWhatsAppUrl } from './message.js';
import { validateQuote } from './validation.js';

const STEP_FIELDS = [['service'], ['origin', 'destination', 'date'], ['name']];
const FIELDS = [...STEP_FIELDS.flat(), 'details'];
const HEADER_OFFSET_PX = 80;

function localIsoDate(date = new Date()) {
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
}

function fillZoneOptions(select) {
  for (const [group, names] of Object.entries(zones)) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group;
    optgroup.append(...names.map((name) => new Option(name, `${name}, ${group}`)));
    select.append(optgroup);
  }
}

function showErrors(form, fields, errors) {
  for (const field of fields) {
    form.querySelector(`[data-error-for="${field}"]`).textContent = errors[field] ?? '';

    const control = form.elements[field];
    if (control instanceof RadioNodeList) continue;
    control.toggleAttribute('aria-invalid', Boolean(errors[field]));
  }
}

function focusField(form, field) {
  const control = form.elements[field];
  (control instanceof RadioNodeList ? control[0] : control).focus();
}

export function initQuoteForm() {
  const form = document.querySelector('[data-quote-form]');
  if (!form) return;

  const steps = [...form.querySelectorAll('[data-quote-step]')];
  const bar = form.querySelector('[data-quote-bar]');
  const counter = form.querySelector('[data-quote-counter]');
  const back = form.querySelector('[data-quote-back]');
  const next = form.querySelector('[data-quote-next]');
  const send = form.querySelector('[data-quote-send]');
  const status = form.querySelector('[data-quote-status]');
  const today = localIsoDate();
  let current = 0;

  const readValues = () =>
    Object.fromEntries(FIELDS.map((field) => [field, form.elements[field].value.trim()]));

  const showStep = (index, { moveFocus = true } = {}) => {
    current = index;
    const isLast = index === steps.length - 1;

    steps.forEach((step, stepIndex) => {
      step.hidden = stepIndex !== index;
    });
    back.hidden = index === 0;
    next.hidden = isLast;
    send.hidden = !isLast;
    counter.textContent = `Paso ${index + 1} de ${steps.length}`;
    bar.style.transform = `scaleX(${(index + 1) / steps.length})`;

    if (!moveFocus) return;

    steps[index].focus({ preventScroll: true });
    if (form.getBoundingClientRect().top < HEADER_OFFSET_PX) {
      form.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const stepIsValid = () => {
    const fields = STEP_FIELDS[current];
    const errors = validateQuote(readValues(), today);
    showErrors(form, fields, errors);

    const firstInvalid = fields.find((field) => errors[field]);
    if (firstInvalid) focusField(form, firstInvalid);
    return !firstInvalid;
  };

  const submit = () => {
    const values = readValues();
    const url = buildWhatsAppUrl(business.whatsapp, buildQuoteMessage(values));
    track('generate_lead', { event_id: createEventId(), service: values.service });

    status.hidden = false;
    status.querySelector('a').href = url;
    window.open(url, '_blank', 'noopener');
  };

  form.elements.date.min = today;
  fillZoneOptions(form.elements.origin);
  fillZoneOptions(form.elements.destination);

  back.addEventListener('click', () => showStep(current - 1));

  form.addEventListener('click', (event) => {
    const isPointerChoice = event.detail > 0 && event.target.matches('input[type="radio"]');
    if (isPointerChoice && stepIsValid()) showStep(current + 1);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!stepIsValid()) return;

    if (current < steps.length - 1) {
      showStep(current + 1);
    } else {
      submit();
    }
  });

  showStep(0, { moveFocus: false });
}
