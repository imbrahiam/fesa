/** FESA's public contact details, as published on its own site and profile. */
export const company = {
  address: 'Calle Juanico Dolores esq. D, Santo Domingo',
  phone: '(809) 530-7676',
  phoneHref: 'tel:+18095307676',
  email: 'info@fesa.do',
  website: 'https://fesa.do',
  instagram: 'https://www.instagram.com/fesasrl/',
  /** Google Maps resolves the place from its name and street; no API key is involved. */
  mapEmbed:
    'https://www.google.com/maps?q=FESA+SRL,+Calle+Juanico+Dolores,+Santo+Domingo&hl=es-419&z=16&output=embed',
} as const;
