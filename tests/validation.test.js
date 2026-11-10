import { describe, expect, it } from 'vitest';
import { validateQuote } from '../src/js/quote/validation.js';

const today = '2026-11-10';
const valid = {
  name: 'Ana',
  origin: 'Caballito, CABA',
  destination: 'Lanús, GBA',
  date: today,
  service: 'Flete',
  details: '',
};

describe('validateQuote', () => {
  it('accepts a complete request dated today', () => {
    expect(validateQuote(valid, today)).toEqual({});
  });

  it('reports every missing required field and ignores details', () => {
    const errors = validateQuote({ details: '' }, today);
    expect(Object.keys(errors).sort()).toEqual([
      'date',
      'destination',
      'name',
      'origin',
      'service',
    ]);
  });

  it('rejects past dates', () => {
    expect(validateQuote({ ...valid, date: '2026-11-09' }, today).date).toBeDefined();
  });
});
