// Per-client choices made by the developer, not editable in the CMS.
// The production domain goes in `site` in astro.config.mjs.
export const siteConfig = {
  /** schema.org type for the JSON-LD, e.g. 'ExerciseGym', 'Restaurant', 'Dentist'. */
  schemaType: 'ProfessionalService',
  /** ISO 4217 currency for prices. */
  currency: 'USD',
  /** BCP 47 region used to format numbers and prices together with the page language. */
  region: 'US',
  /** Developer credit shown in every site's footer (D-020). Same for all clients. */
  credit: {
    handle: 'yeinsdavidllano',
    url: 'https://instagram.com/yeinsdavidllano',
  },
} as const;
