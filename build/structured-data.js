export function createStructuredData({ business, zones, faqs }) {
  const areaServed = [
    ...zones.CABA.map((name) => ({ '@type': 'Place', name: `${name}, CABA` })),
    ...zones.GBA.map((name) => ({ '@type': 'Place', name: `${name}, Buenos Aires` })),
  ];

  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MovingCompany',
        '@id': `${business.url}/#business`,
        name: business.name,
        description: business.description,
        url: business.url,
        image: `${business.url}/og-image.png`,
        telephone: business.mobile.e164,
        email: business.email,
        address: {
          '@type': 'PostalAddress',
          streetAddress: business.address.street,
          postalCode: business.address.postalCode,
          addressLocality: business.address.locality,
          addressCountry: business.address.country,
        },
        openingHoursSpecification: {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: business.hours.opens,
          closes: business.hours.closes,
        },
        sameAs: [business.instagramUrl],
        areaServed,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Servicios de mudanza',
          itemListElement: business.services.map((name) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name, areaServed: 'CABA y Gran Buenos Aires' },
          })),
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${business.url}/#faq`,
        mainEntity: faqs.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };

  return JSON.stringify(data).replaceAll('<', '\\u003c');
}
