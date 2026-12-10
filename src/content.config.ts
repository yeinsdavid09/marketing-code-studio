// Must mirror public/admin/config.yml. Change both in the same commit.
// Objects are strict so a field added in the CMS but missing here fails the build
// instead of being silently dropped.
// Content is one file per locale: src/content/<collection>/<locale>/<file>.yaml,
// so entry ids look like "es/general" or "en/home".
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const socialNetworks = ['instagram', 'facebook', 'tiktok', 'youtube', 'x', 'linkedin'] as const;

const settings = defineCollection({
  loader: glob({ pattern: '*/general.yaml', base: './src/content/settings' }),
  schema: ({ image }) =>
    z.strictObject({
      nombre: z.string().min(1),
      descripcion: z.string().min(1).max(160),
      logo: image().optional(),
      whatsapp: z.string().regex(/^\+\d{8,15}$/),
      whatsapp_mensaje: z.string().optional(),
      email: z.email().optional(),
      direccion: z.string().optional(),
      horarios: z
        .array(
          z.strictObject({
            dias: z.string(),
            horas: z.string(),
          }),
        )
        .optional(),
      redes: z
        .array(
          z.strictObject({
            red: z.enum(socialNetworks),
            url: z.url(),
          }),
        )
        .optional(),
      seo_imagen: image().optional(),
    }),
});

const navigation = defineCollection({
  loader: glob({ pattern: '*/navegacion.yaml', base: './src/content/settings' }),
  schema: z.strictObject({
    enlaces: z.array(
      z.strictObject({
        texto: z.string().min(1),
        // A section anchor (#planes), a site path (/servicios) or a full URL.
        destino: z.string().regex(/^(#|\/|https?:\/\/)/),
      }),
    ),
    boton: z.string().max(30).optional(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*/*.yaml', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.strictObject({
      seo: z
        .strictObject({
          titulo: z.string().max(60).optional(),
          descripcion: z.string().max(160).optional(),
          imagen: image().optional(),
        })
        .optional(),
      hero: z.strictObject({
        titulo: z.string().max(60),
        subtitulo: z.string().optional(),
        cta: z.string().min(1).max(30),
        fondo: image(),
        fondo_alt: z.string().min(1),
      }),
      planes: z.array(
        z.strictObject({
          nombre: z.string(),
          precio: z.number(),
          destacado: z.boolean().default(false),
          beneficios: z.array(z.string()),
        }),
      ),
    }),
});

export const collections = { settings, navigation, pages };
