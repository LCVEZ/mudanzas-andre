const REQUIRED_MESSAGES = {
  name: 'Decinos tu nombre.',
  origin: 'Elegí el barrio o partido de origen.',
  destination: 'Elegí el barrio o partido de destino.',
  date: 'Elegí una fecha.',
  service: 'Elegí el tipo de servicio.',
};

export function validateQuote(values, today) {
  const errors = {};

  for (const [field, message] of Object.entries(REQUIRED_MESSAGES)) {
    if (!values[field]) errors[field] = message;
  }

  if (values.date && values.date < today) {
    errors.date = 'La fecha no puede ser anterior a hoy.';
  }

  return errors;
}
