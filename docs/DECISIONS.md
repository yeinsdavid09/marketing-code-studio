# Decisiones

Registro de decisiones técnicas. La más reciente va al final.

## D-001 · Astro 7 en lugar de Astro 6 (2026-12-09)
- **Contexto:** el PRD pide Astro 6, pero `create-astro` instala hoy Astro 7.4 como versión estable.
- **Decisión:** usar Astro 7. Content Layer, los loaders `glob`/`file`, Zod 4 y `astro:assets` funcionan igual para este caso.
- **Consecuencia:** consultar la documentación de Astro 7. Si un cliente exige Astro 6, fijar `astro@6` en `package.json`.

## D-002 · Imágenes en `src/` con `image()` (2026-12-09)
- **Contexto:** sección 6 del PRD. Se buscaba que las imágenes del cliente pasaran por `astro:assets`.
- **Decisión:** cada colección de `config.yml` define `media_folder: ../../assets/uploads`. En una colección de archivos, Sveltia toma esa ruta como relativa al archivo de contenido y guarda en el YAML `../../assets/uploads/<archivo>`. Desde `src/content/<colección>/`, esa ruta apunta a `src/assets/uploads/`, y `image()` la resuelve.
- **Verificado:** `npm run build` resuelve `hero.fondo` y genera tres variantes WebP.
- **Actualización (D-008):** con una carpeta por idioma el contenido baja un nivel, así que la ruta pasa a `../../../assets/uploads`.
- **Pendiente:** confirmar en el panel, ya en producción, que una imagen subida guarda exactamente esa ruta.
- **Respaldo:** `public/uploads` con `z.string()`, sin optimización.

## D-003 · Objetos estrictos en Zod (2026-12-09)
- **Contexto:** `config.yml` y `content.config.ts` se mantienen a mano. `z.object()` descarta en silencio los campos que no conoce.
- **Decisión:** usar `z.strictObject()` en todos los objetos. Si se agrega un campo en el panel y falta en el esquema, el build falla.
- **Verificado:** un campo extra en `hero` y un título de más de 60 caracteres hacen fallar el build con `InvalidContentEntryDataError`.

## D-004 · Validar también en el panel (2026-12-09)
- **Contexto:** si el build falla, Cloudflare mantiene publicada la versión anterior. El cliente guarda en el panel y no ve el cambio.
- **Decisión:** replicar las reglas de Zod en `config.yml` (`maxlength`, `pattern`, `min`, `required`) para que el error aparezca en el formulario antes de llegar al build.
- **Pendiente F1:** activar en Cloudflare la notificación de deploy fallido hacia el desarrollador.

## D-005 · Sveltia CMS con versión fija (2026-12-09)
- **Decisión:** `public/admin/index.html` carga `@sveltia/cms@5.6.8` desde unpkg, nunca `latest`. Las actualizaciones se hacen a propósito y se prueban.

## D-006 · Solo `motion` para animación en la v1 (2026-12-09)
- **Decisión:** usar `motion` y dejar fuera GSAP y Lenis hasta que una sección los necesite de verdad. Objetivo: Lighthouse móvil ≥ 95.

## D-007 · Login del panel: Sveltia CMS Additions (2026-12-09)
- **Contexto:** se buscaba que el cliente edite sin cuenta de GitHub. Additions (MIT, plan gratuito de Workers) es un Worker de Cloudflare registrado como GitHub App. Gestiona usuarios y roles (`admin`, `editor`, `viewer`) y le da al navegador un token temporal de GitHub limitado al repo y al rol.
- **Decisión:** usar `auth_type: additions` en todos los clientes, con un solo Worker propio y un *tenant* por cliente (`base_url: https://<worker>/t/<id>`). El cliente entra con usuario y contraseña.
- **Dónde vive el repo:** es independiente del login. Un cliente sin GitHub queda en una organización del desarrollador, y se le puede transferir el repo. Un cliente con GitHub lo tiene en su cuenta y debe instalar la GitHub App del tenant en ese repo.
- **Contras aceptadas:** con clientes sin GitHub, el desarrollador hospeda el repo y el login. Additions salió el 2026-11-23, así que es reciente. La versión 5.6.8 de Sveltia cumple el mínimo (v0.271.0).
- **Descartado por ahora:** login por correo, porque necesita Resend o Postmark o el plan pago de Cloudflare Email. El OAuth worker solo sirve con cuenta de GitHub.
- **Verificado:** con esta configuración, el panel muestra el formulario de usuario y contraseña y conserva el modo local.
- **Pasos:** `docs/DESPLIEGUE.md`.

## D-008 · Multi-idioma desde la v1: español principal e inglés secundario (2026-12-09)
- **Contexto:** casi todos los sitios van a necesitar un idioma principal y uno secundario, normalmente español e inglés. Antes estaba en el backlog.
- **Decisión:**
  - **Contenido:** un archivo por idioma, `src/content/<colección>/<idioma>/<archivo>.yaml`. En `config.yml` cada archivo usa `{{locale}}` en `file`. El esquema de Zod es el mismo para todos los idiomas y valida cada archivo por separado.
  - **Panel:** cada campo declara `i18n` de forma explícita. `true` se traduce (textos, `alt`). `duplicate` se edita solo en español y se copia al resto (precio, WhatsApp, imágenes, destacados).
  - **Rutas:** `src/pages/[...locale]/index.astro` genera `/` en español, sin prefijo, y `/en/` en inglés.
  - **Fuente única de idiomas en Astro:** `src/i18n/config.ts`. Se repite en `i18n.locales` de `config.yml`.
- **Cliente con un solo idioma:** quitar el idioma de `src/i18n/config.ts` y de `config.yml`, y borrar su carpeta de contenido.
- **Agregar un idioma:** sumarlo en esos dos lugares y crear su carpeta, copiando la del idioma principal.
- **`hreflang`:** se emite solo si `site` está definido en `astro.config.mjs`, para no publicar URLs de `localhost`.
- **Ojo:** en una colección de archivos, `i18n: true` va en la colección **y** en cada archivo. Si falta en el archivo, Sveltia no carga y muestra un error de configuración.
- **Pendiente:** confirmar en el panel que `duplicate` dentro de listas (`planes[].precio`) se copie bien entre idiomas.

## D-009 · Motion: `motion/mini` en scripts de Astro (2026-12-09)
- **Contexto:** `animate` de `motion` agrega unos 80 KB al script de la portada.
- **Decisión:** en `<script>` de Astro usar `animate` de `motion/mini`, que se apoya en las animaciones nativas del navegador (12 KB, unos 4 KB comprimido). Usar propiedades CSS estándar (`transform`, `opacity`), no atajos como `y`. El `animate` completo de `motion` queda para cuando se necesiten springs o animar valores que no son CSS.

## D-010 · shadcn con el preset Nova y Geist (2026-12-09)
- **Decisión:** `shadcn init -t astro -b radix -p nova`. Instala Geist vía `@fontsource-variable` y `cn` (paquete oficial de shadcn que reemplaza `clsx` + `tailwind-merge`).
- **Uso:** los componentes de shadcn se renderizan sin directiva `client:*` cuando no necesitan interacción, así no envían JS. Ejemplo: el botón de WhatsApp de la portada.
- **Ojo con `asChild`:** no funciona cuando el hijo viene de un `.astro`, porque React recibe HTML ya renderizado y no puede fusionar clases. Para enlaces con estilo de botón, usar `buttonVariants()` sobre el `<a>`.
- **Pendiente F2:** la tipografía y los tokens del cliente reemplazan a Geist y a la paleta neutral (skills `frontend-design` y `design-system`).

## D-011 · Lo compartido vive en el starter; las secciones son por cliente (2026-12-09)
- **Contexto:** el repo es una plantilla para cualquier negocio, no para un gimnasio.
- **Decisión:** el starter trae listo todo lo que se repite en cualquier sitio:
  - `layouts/Base.astro`: SEO (title, description, canonical, `hreflang`, Open Graph), JSON-LD, enlace para saltar al contenido.
  - `components/layout/Header.astro`: barra horizontal en desktop (`md` en adelante) y menú lateral en mobile.
  - `components/layout/Footer.astro`: descripción, contacto, horarios, redes y derechos.
  - `components/layout/WhatsAppFloat.astro` y `LanguageSwitcher.astro`.
  - Página `404.astro`, sitemap (`@astrojs/sitemap`) y textos fijos de interfaz en `src/i18n/ui.ts`.
  - El menú y los datos del negocio se editan en el panel: Información general → Datos del negocio y Menú.
- **Por cliente:** hero, secciones de `components/sections/`, páginas, tokens del tema, `site` y `siteConfig` (`schemaType`, moneda, región).
- **Contenido de relleno:** el starter usa lorem ipsum y "Marca Ejemplo". `Planes.astro` queda como sección de ejemplo del patrón.

## D-012 · Menú lateral con `<dialog>` nativo, no con el Sheet de shadcn (2026-12-09)
- **Contexto:** el Sheet de shadcn es una isla de React. Hidratarla carga el runtime de React en todas las páginas solo para abrir un menú.
- **Decisión:** usar `<dialog>` con `showModal()`. El navegador ya da foco atrapado, cierre con Escape y la capa superior. Unas líneas de JS agregan el cierre al tocar un enlace o el fondo y el estado de `aria-expanded`. La animación usa `@starting-style` y se desactiva con `prefers-reduced-motion`.
- **Verificado:** abre y cierra con el botón, Escape y los enlaces; devuelve el foco al botón; bloquea el scroll; al tocar un enlace baja a la sección respetando la altura del header.

## D-013 · Tema con tokens de shadcn, claro por defecto (2026-12-09)
- **Decisión:** los componentes compartidos solo usan tokens (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`), nunca colores fijos. Para cambiar la identidad del cliente se cambian las variables en `src/styles/global.css`. El hero es la única excepción: su texto es blanco sobre una capa oscura, porque va encima de una foto.
- **Excepción documentada:** el botón flotante usa el verde de WhatsApp (`#25d366`) con un ícono verde oscuro para cumplir el contraste.

## D-014 · YAML: entrecomillar valores con ` #` (2026-12-09)
- **Contexto:** en YAML, ` #` empieza un comentario. `direccion: Calle 10 # 20-30` se leía como "Calle 10".
- **Decisión:** el contenido escrito a mano entrecomilla esos valores. Sveltia ya los entrecomilla al guardar desde el panel.

## D-015 · Inglés como idioma por defecto (2026-12-09)
- **Contexto:** la clienta está en Estados Unidos y el sitio Angular era inglés con opción de español.
- **Decisión:** `locales = ['en', 'es']`, `defaultLocale = 'en'` en `src/i18n/config.ts` y en `config.yml`. El español vive en `/es/`. Los campos `duplicate` del panel se editan en inglés.
- **Excepción a la regla del starter:** el texto que ven los visitantes es bilingüe (inglés primero), no solo español.

## D-016 · `resolveLink` traduce las rutas del sitio (2026-12-09)
- **Contexto:** el destino de un enlace del menú es `duplicate`: el mismo valor en todos los idiomas. `/about/` llevaba a la página en inglés también desde `/es/`.
- **Decisión:** `resolveLink` antepone el prefijo del idioma a las rutas que empiezan con `/` (`/about/` → `/es/about/`). Los anclajes (`#services`) y las URL completas no cambian.

## D-017 · `buttonVariants` fusiona clases con `cn` (2026-12-09)
- **Contexto:** `buttonVariants({ className })` concatenaba sin resolver conflictos: `rounded-lg` ganaba a `rounded-full` y `h-9` a `h-12` según el orden del CSS (también en el 404).
- **Decisión:** `buttonVariants` envuelve el `cva` con `cn`, igual que ya hacía `<Button>`.

## D-018 · Fondo de constelación en canvas propio, sin tsParticles (2026-12-09)
- **Contexto:** el sitio Angular usaba tsParticles (unos 60 KB de JS) para la red de cuadrados dorados, que es parte de la identidad.
- **Decisión:** `components/sections/Constellation.astro`: canvas fijo con la misma densidad (100 estrellas en 1920 × 1080), líneas doradas, enlace al puntero con mouse, pausa con la pestaña oculta, se atenúa al hacer scroll y dibuja un cuadro fijo con `prefers-reduced-motion`.
- **Contadores:** `Datos.astro` cuenta con `requestAnimationFrame` porque anima un número, no una propiedad CSS (D-009 no aplica).

## D-019 · Hosting en el subdominio de Netlify (2026-12-09)
- **Contexto:** no hay dominio propio. El sitio Angular ya está indexado en `marketing-code-studio.netlify.app` y ese enlace está en la bio de Instagram.
- **Decisión:** `site` apunta a ese subdominio. `public/_redirects` manda `/home` (la portada de Angular) a `/` con 301; Netlify y Cloudflare Pages leen ese archivo. `/privacy-policy` conserva su URL.
- **Pendiente:** conectar este repo al sitio de Netlify existente (build `npm run build`, salida `dist`). El login del panel (Additions) es independiente del hosting.
