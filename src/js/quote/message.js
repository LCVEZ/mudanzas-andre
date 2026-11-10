function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function buildQuoteMessage({ name, origin, destination, date, service, details }) {
  const lines = [
    `Hola, soy ${name} y quiero pedir un presupuesto.`,
    '',
    `Servicio: ${service}`,
    `Origen: ${origin}`,
    `Destino: ${destination}`,
    `Fecha: ${formatDate(date)}`,
  ];

  if (details) {
    lines.push(`Detalle: ${details}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(phone, message) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
