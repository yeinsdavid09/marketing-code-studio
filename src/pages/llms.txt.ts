// Plain-text summary of the business for AI assistants (https://llmstxt.org), built
// from the CMS so it never goes stale. It complements the HTML and JSON-LD.
import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import { defaultLocale, homePath, localeNames, locales, localizePath } from '@/i18n/config';
import { useTranslations } from '@/i18n/ui';

export const GET: APIRoute = async ({ site }) => {
  const settings = await getEntry('settings', `${defaultLocale}/general`);
  const home = await getEntry('pages', `${defaultLocale}/home`);
  if (!settings || !home) throw new Error(`Missing settings/${defaultLocale}/general.yaml or pages/${defaultLocale}/home.yaml`);

  const { data } = settings;
  const ui = useTranslations(defaultLocale);
  const absolute = (path: string) => (site ? new URL(path, site).href : path);

  const services = home.data.servicios.items.map(
    (servicio) => `- [${servicio.nombre}](${absolute(`${homePath(defaultLocale)}#${servicio.ancla}`)}): ${servicio.texto}`,
  );
  const contact = [
    `- WhatsApp: ${data.whatsapp}`,
    data.email && `- Email: ${data.email}`,
    data.direccion && `- ${ui.address}: ${data.direccion}`,
    ...(data.redes ?? []).map((red) => `- ${red.red}: ${red.url}`),
  ].filter(Boolean);
  const hours = (data.horarios ?? []).map((horario) => `- ${horario.dias}: ${horario.horas}`);

  const pages: string[] = [];
  for (const locale of locales) {
    const about = await getEntry('about', `${locale}/about`);
    const policy = await getEntry('legal', `${locale}/privacy-policy`);
    const entries = [
      { title: data.nombre, path: '/' },
      about && { title: about.data.seo?.titulo ?? about.data.cabecera.titulo, path: '/about/' },
      policy && { title: policy.data.titulo, path: '/privacy-policy/' },
    ];
    for (const entry of entries) {
      if (entry) pages.push(`- [${entry.title} (${localeNames[locale]})](${absolute(localizePath(entry.path, locale))})`);
    }
  }

  const text = [
    `# ${data.nombre}`,
    `> ${data.descripcion}`,
    `## ${home.data.servicios.titulo}\n\n${services.join('\n')}`,
    `## ${ui.contact}\n\n${contact.join('\n')}`,
    hours.length > 0 && `## ${ui.hours}\n\n${hours.join('\n')}`,
    `## ${ui.pages}\n\n${pages.join('\n')}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  return new Response(`${text}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
