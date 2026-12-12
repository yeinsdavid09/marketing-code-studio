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
- **Reemplazada por D-022:** el sitio se publica en Cloudflare.
- **Contexto:** no hay dominio propio. El sitio Angular ya está indexado en `marketing-code-studio.netlify.app` y ese enlace está en la bio de Instagram.
- **Decisión:** `site` apunta a ese subdominio. `public/_redirects` manda `/home` (la portada de Angular) a `/` con 301; Netlify y Cloudflare Pages leen ese archivo. `/privacy-policy` conserva su URL.
- **Pendiente:** conectar este repo al sitio de Netlify existente (build `npm run build`, salida `dist`). El login del panel (Additions) es independiente del hosting.

## D-020 · Convenciones fijas de todos los sitios del desarrollador (2026-12-10)
- **Contexto:** son pedidos que se repiten en cada proyecto nuevo. Quedan en el template para no tener que volver a pedirlos.
- **Decisión:**
  - **Derechos reservados centrados en mobile:** la barra inferior del footer va centrada (`text-center`) en mobile y dividida izquierda/derecha desde `sm`. En mobile lleva espacio inferior extra para que el botón flotante de WhatsApp no la tape.
  - **Crédito del desarrollador** en el footer de todos los sitios: "Desarrollado por @yeinsdavidllano" / "Developed by @yeinsdavidllano", con enlace a `https://instagram.com/yeinsdavidllano` (sin la @). Está en `siteConfig.credit` (`src/config/site.ts`) y en `developedBy` (`src/i18n/ui.ts`). No se edita desde el panel.
  - **Banderas en el selector de idioma:** España para `es` y Estados Unidos para `en`, junto al código. Son SVG en línea (`components/layout/Flag.astro`), no emojis, porque Windows no muestra las banderas emoji. Cada idioma se asocia a su bandera en `localeFlags` de `src/i18n/config.ts`. Para agregar un idioma, primero hay que dibujar su bandera en `Flag.astro`.
- **Verificado:** en mobile (375 px) el texto queda centrado con márgenes iguales y el botón flotante no tapa el selector; en desktop las banderas aparecen en el header y en el footer.
  - **Iconos en "Síguenos":** cada red social lleva un icono de línea al lado del nombre (`components/layout/SocialIcon.astro`), con el mismo estilo de los demás iconos del sitio (Lucide: trazo de 2 px, color del texto). No se usan los logos oficiales rellenos ni sus colores de marca, porque desentonan con el resto. Lucide ya no trae iconos de marcas, así que los trazos están copiados en el componente: Instagram, Facebook, YouTube y LinkedIn de versiones anteriores de Lucide (licencia ISC), X de Tabler Icons (MIT) y TikTok dibujado en el mismo estilo. Para sumar una red, hay que agregarla en `socialNetworks` (`content.config.ts`), en el `select` de `config.yml` y en `SocialIcon.astro`.

## D-021 · Movimiento, iconos, accesibilidad y SEO estándar en todos los sitios (2026-12-11)
- **Contexto:** muchos visitantes no reconocen que algo es clicable si no se mueve, y se pierden al explorar. En celular no existe el hover, así que los efectos al pasar el mouse no alcanzan.
- **Decisión sobre movimiento:**
  - Las secciones aparecen al hacer scroll: se agrega `data-reveal` a cada bloque o tarjeta, y los hermanos entran escalonados. Lo que está arriba de todo usa la clase `motion-enter`.
  - Los botones de WhatsApp usan `CtaLink.astro`: icono, texto y flecha. Con `data-attention` un brillo recorre el botón y la flecha se mueve cada vez que entra en pantalla. Se usa en un solo botón destacado por grupo, para que no compitan.
  - La portada termina con un enlace "Ver más" animado hacia la sección siguiente (`nextHref`).
  - Las pistas se repiten 3 veces y paran antes de 5 segundos. WCAG 2.2.2 (nivel A) exige un control de pausa para lo que se mueve más tiempo, así que no deben ser infinitas.
  - Son animaciones CSS (`styles/motion.css`) activadas por `scripts/motion.ts`. `motion/mini` queda para animaciones a medida de cada cliente (complementa D-009).
  - El contenido nunca se oculta en el HTML, solo desde el script. Sin JavaScript, para los bots y con movimiento reducido, se ve todo.
- **Decisión sobre iconos:** títulos de sección con `SectionHeading.astro` y su icono, e iconos de Lucide en listas, enlaces y botones. Son decorativos (`aria-hidden`) y acompañan al texto, no lo reemplazan.
- **Decisión sobre SEO e IA:**
  - `robots.txt` abierto a buscadores y bots de IA. No bloquea `/admin/`: esa página ya tiene `noindex`, y un bot necesita poder leerla para verlo.
  - JSON-LD con el negocio, el sitio y las ofertas. Cada sección nueva agrega sus datos con `structuredData` de `Base.astro` (por ejemplo, `FAQPage`).
  - `hreflang` incluye `x-default`. Las páginas `noindex` no llevan canonical ni hreflang.
  - `llms.txt` generado desde el CMS. Es una propuesta sin adopción confirmada por los grandes buscadores: cuesta poco, pero lo que más pesa es el HTML estático y los datos estructurados.
  - El build avisa si falta `site`, porque sin ese dato no hay canonical, hreflang, imagen para compartir ni sitemap.
- **Adaptaciones en este sitio:**
  - `CtaLink` recibe `channel` (`instagram` o `whatsapp`), porque el embudo tiene dos salidas. La pista de atención va en el botón de Instagram; el de WhatsApp solo la lleva si no hay Instagram.
  - `SectionHeading` usa la tipografía y los colores del sitio, y acepta `centered` para el cierre.
  - Los botones mantienen la forma de píldora. Las listas de "Qué incluye" mantienen los cuadrados dorados y los pasos del proceso, sus rombos numerados: son parte de la marca (D-018).
  - La portada conserva sus animaciones (letras, entrada y foto que se inclina) y las cifras conservan el conteo. Ninguno de esos elementos lleva además `data-reveal`.
  - Datos estructurados: `Service` por cada servicio y `AboutPage`. No hay `OfferCatalog` ni `FAQPage` porque el sitio no tiene planes ni preguntas frecuentes.
  - `llms.txt` suma los servicios y las páginas internas.
  - `scripts/motion.ts` lee todas las posiciones antes de escribir estilos, para no forzar un reflow por cada bloque. Conviene llevar esta mejora al template.

## D-022 · Hosting en Cloudflare Workers, solo archivos estáticos (2026-12-11)
- **Contexto:** el sitio está desplegado en `https://marketing-code-studio.yeinsdavid09.workers.dev`. Sin un `wrangler.jsonc` en el repo, `wrangler deploy` arma su propia configuración en cada build e instala la última versión de `@astrojs/cloudflare`. Las versiones nuevas de ese adaptador fallan cuando encuentran un `wrangler.jsonc`, y el deploy se rompe sin que cambie nada en el repo. Pasó en otro sitio del mismo template.
- **Decisión:** `wrangler.jsonc` propio que solo publica `dist/`, sin `main` ni adaptador. `not_found_handling: "404-page"` sirve `404.html`. `site` apunta a la URL de Cloudflare, para que canonical, hreflang y sitemap no señalen al sitio Angular de Netlify. `_redirects` funciona igual en Workers.
- **No hacer:** instalar `@astrojs/cloudflare` ni correr `cf migrate`: el sitio es estático y no los necesita.
- **Pendiente:** el Angular viejo sigue publicado en `marketing-code-studio.netlify.app`. Conviene redirigirlo con 301 a la URL nueva y actualizar el enlace de la bio de Instagram. La política de privacidad también menciona la URL vieja.
