import type { CollectionEntry } from 'astro:content';
import { instagramDmLink, instagramHandle } from './instagram';
import { whatsappLink } from './whatsapp';

export interface Contact {
  whatsappNumber: string;
  whatsappUrl: string;
  instagramProfile?: string;
  instagramHandle?: string;
  /** Direct message link, the funnel's main exit. */
  instagramDm?: string;
  email?: string;
  direccion?: string;
}

/** Every contact link the pages need, derived once from the business settings. */
export function contactFrom(settings: CollectionEntry<'settings'>['data']): Contact {
  const instagramProfile = settings.redes?.find((red) => red.red === 'instagram')?.url;
  const handle = instagramProfile ? instagramHandle(instagramProfile) : undefined;
  return {
    whatsappNumber: settings.whatsapp,
    whatsappUrl: whatsappLink(settings.whatsapp, settings.whatsapp_mensaje),
    instagramProfile,
    instagramHandle: handle,
    instagramDm: handle ? instagramDmLink(handle) : undefined,
    email: settings.email,
    direccion: settings.direccion,
  };
}
