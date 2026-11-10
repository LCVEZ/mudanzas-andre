import { describe, expect, it } from 'vitest';
import { buildQuoteMessage, buildWhatsAppUrl } from '../src/js/quote/message.js';

const quote = {
  name: 'Ana',
  origin: 'Caballito, CABA',
  destination: 'Lanús, GBA',
  date: '2026-12-05',
  service: 'Mudanza de 2 ambientes',
  details: '',
};

describe('buildQuoteMessage', () => {
  it('lists the request with the date in local format', () => {
    expect(buildQuoteMessage(quote)).toBe(
      [
        'Hola, soy Ana y quiero pedir un presupuesto.',
        '',
        'Servicio: Mudanza de 2 ambientes',
        'Origen: Caballito, CABA',
        'Destino: Lanús, GBA',
        'Fecha: 05/12/2026',
      ].join('\n'),
    );
  });

  it('appends details only when present', () => {
    const message = buildQuoteMessage({ ...quote, details: 'Sillón por balcón, piso 6' });
    expect(message.endsWith('Detalle: Sillón por balcón, piso 6')).toBe(true);
  });
});

describe('buildWhatsAppUrl', () => {
  it('encodes accents, spaces and line breaks', () => {
    expect(buildWhatsAppUrl('5491100000000', 'Sillón\nañejo')).toBe(
      'https://wa.me/5491100000000?text=Sill%C3%B3n%0Aa%C3%B1ejo',
    );
  });
});
