// Fixed interface text that the client does not edit (accessibility labels, headings
// of shared components). Content the client edits lives in src/content/.
import type { Locale } from './config';

const es = {
  skipToContent: 'Saltar al contenido',
  mainNav: 'Navegación principal',
  openMenu: 'Abrir menú',
  closeMenu: 'Cerrar menú',
  language: 'Idioma',
  contact: 'Contacto',
  hours: 'Horarios',
  followUs: 'Síguenos',
  whatsappLabel: 'Escríbenos por WhatsApp',
  opensInNewTab: '(se abre en una pestaña nueva)',
  rights: 'Todos los derechos reservados.',
  plansTitle: 'Planes',
  featured: 'Recomendado',
  notFoundTitle: 'Página no encontrada',
  notFoundBody: 'La página que buscas no existe o cambió de dirección.',
  backHome: 'Volver al inicio',
};

type Dictionary = Record<keyof typeof es, string>;

const en: Dictionary = {
  skipToContent: 'Skip to content',
  mainNav: 'Main navigation',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  language: 'Language',
  contact: 'Contact',
  hours: 'Opening hours',
  followUs: 'Follow us',
  whatsappLabel: 'Message us on WhatsApp',
  opensInNewTab: '(opens in a new tab)',
  rights: 'All rights reserved.',
  plansTitle: 'Plans',
  featured: 'Recommended',
  notFoundTitle: 'Page not found',
  notFoundBody: 'The page you are looking for does not exist or has moved.',
  backHome: 'Back to home',
};

const dictionaries: Record<Locale, Dictionary> = { es, en };

export function useTranslations(locale: Locale): Dictionary {
  return dictionaries[locale];
}
