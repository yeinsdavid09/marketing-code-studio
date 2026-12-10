// Must mirror public/admin/config.yml. Change both in the same commit.
// Objects are strict so a field added in the CMS but missing here fails the build
// instead of being silently dropped.
// Content is one file per locale: src/content/<collection>/<locale>/<file>.yaml,
// so entry ids look like "es/general" or "en/home".
import { defineCollection, type SchemaContext } from 'astro:content';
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
    /** Where the menu button leads: a WhatsApp chat or an Instagram direct message. */
    boton_destino: z.enum(['whatsapp', 'instagram']).default('whatsapp'),
  }),
});

const seo = (image: SchemaContext['image']) =>
  z
    .strictObject({
      titulo: z.string().max(60).optional(),
      descripcion: z.string().max(160).optional(),
      imagen: image().optional(),
    })
    .optional();

/** Instagram and WhatsApp call to action, shared by the hero, each service and the closing band. */
const llamado = z.strictObject({
  titulo: z.string().min(1).max(90),
  texto: z.string().min(1),
  cta_instagram: z.string().min(1).max(30),
  cta_whatsapp: z.string().min(1).max(30),
});

export const serviceIcons = ['chart', 'share', 'computer', 'workflow'] as const;
export const pillarIcons = ['flask', 'leadership', 'target'] as const;

const pages = defineCollection({
  loader: glob({ pattern: '*/home.yaml', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.strictObject({
      seo: seo(image),
      hero: z.strictObject({
        lema: z.string().min(1).max(60),
        titulo: z.string().min(1).max(70),
        subtitulo: z.string().min(1).max(220),
        cta_instagram: z.string().min(1).max(30),
        cta_whatsapp: z.string().min(1).max(30),
        imagen: image(),
        imagen_alt: z.string().min(1),
      }),
      servicios: z.strictObject({
        titulo: z.string().min(1).max(70),
        intro: z.string().min(1),
        items: z
          .array(
            z.strictObject({
              ancla: z.string().regex(/^[a-z0-9-]+$/),
              icono: z.enum(serviceIcons),
              nombre: z.string().min(1).max(40),
              frase: z.string().min(1).max(90),
              texto: z.string().min(1),
              incluye: z.array(z.string().min(1)).min(1).max(6),
              imagen: image(),
              imagen_alt: z.string().min(1),
              mensaje_whatsapp: z.string().min(1),
            }),
          )
          .min(1),
      }),
      proceso: z.strictObject({
        titulo: z.string().min(1).max(70),
        pasos: z
          .array(
            z.strictObject({
              titulo: z.string().min(1).max(50),
              texto: z.string().min(1),
            }),
          )
          .min(2)
          .max(6),
      }),
      datos: z.strictObject({
        titulo: z.string().min(1).max(70),
        intro: z.string().min(1),
        items: z
          .array(
            z.strictObject({
              prefijo: z.string().max(3).optional(),
              valor: z.number().min(0),
              sufijo: z.string().max(3).optional(),
              texto: z.string().min(1).max(60),
            }),
          )
          .min(1)
          .max(4),
      }),
      cierre: llamado,
    }),
});

const about = defineCollection({
  loader: glob({ pattern: '*/about.yaml', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.strictObject({
      seo: seo(image),
      cabecera: z.strictObject({
        titulo: z.string().min(1).max(70),
        parrafos: z.array(z.string().min(1)).min(1),
        imagen: image(),
        imagen_alt: z.string().min(1),
      }),
      pilares: z.strictObject({
        titulo: z.string().min(1).max(70),
        items: z
          .array(
            z.strictObject({
              icono: z.enum(pillarIcons),
              titulo: z.string().min(1).max(40),
              texto: z.string().min(1),
            }),
          )
          .min(1)
          .max(6),
      }),
    }),
});

const legal = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/legal' }),
  schema: z.strictObject({
    titulo: z.string().min(1).max(60),
    descripcion: z.string().min(1).max(160),
    actualizado: z.coerce.date(),
  }),
});

export const collections = { settings, navigation, pages, about, legal };
