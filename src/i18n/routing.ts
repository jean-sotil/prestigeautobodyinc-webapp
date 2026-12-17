import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ['en', 'es'],

  // Used when no locale matches
  defaultLocale: 'en',

  // The localePrefix option set to 'always' means that
  // all pathnames will be prefixed with the locale,
  // including the default locale
  localePrefix: 'always',

  // Pages declare hreflang (en-US / es-US / x-default) in generateMetadata.
  // The middleware's own Link header used bare en/es and an x-default that
  // redirects, which contradicted the HTML, so it is switched off.
  alternateLinks: false,

  // Pathnames configuration for localized slugs
  pathnames: {
    '/': '/',
    '/collision-repair': {
      en: '/collision-repair',
      es: '/reparacion-de-colisiones',
    },
    '/auto-body-services': {
      en: '/auto-body-services',
      es: '/servicios-de-carroceria',
    },
    '/auto-painting': {
      en: '/auto-painting',
      es: '/pintura-de-autos',
    },
    '/towing': {
      en: '/towing',
      es: '/remolque',
    },
    '/insurance-claims': {
      en: '/insurance-claims',
      es: '/reclamos-de-seguro',
    },
    '/rental-assistance': {
      en: '/rental-assistance',
      es: '/asistencia-de-alquiler',
    },
    '/about': {
      en: '/about',
      es: '/nosotros',
    },
    '/our-team': {
      en: '/our-team',
      es: '/nuestro-equipo',
    },
    '/certifications': {
      en: '/certifications',
      es: '/certificaciones',
    },
    '/contact': {
      en: '/contact',
      es: '/contacto',
    },
    '/locations': {
      en: '/locations',
      es: '/ubicaciones',
    },
    '/gallery': {
      en: '/gallery',
      es: '/galeria',
    },
    '/get-a-quote': {
      en: '/get-a-quote',
      es: '/obtener-cotizacion',
    },
    '/privacy-policy': {
      en: '/privacy-policy',
      es: '/politica-de-privacidad',
    },
    '/terms-of-service': {
      en: '/terms-of-service',
      es: '/terminos-de-servicio',
    },
    '/blog': {
      en: '/blog',
      es: '/blog',
    },
    '/aluminum-repair': {
      en: '/aluminum-repair',
      es: '/reparacion-de-aluminio',
    },
    '/areas': {
      en: '/areas',
      es: '/areas',
    },
    '/areas/[city]': {
      en: '/areas/[city]',
      es: '/areas/[city]',
    },
    '/car-wash-detailing': {
      en: '/car-wash-detailing',
      es: '/lavado-y-detallado',
    },
  },
});

export type Locale = (typeof routing.locales)[number];
