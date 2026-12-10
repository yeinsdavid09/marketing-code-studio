# headless-cms — PRD v1

> Plantilla para landing pages a medida que el cliente puede actualizar
> solo, sin servidor, sin base de datos y sin costos de infraestructura.
> El desarrollador controla la forma; el cliente controla el contenido.

**Primer proyecto:** landing de un gimnasio.
**Restricciones duras:** $0 de infraestructura, cero mantenimiento,
cliente autónomo para editar, entrega rápida.

---

## 1. Objetivo y modelo

- Cada cliente recibe un sitio Astro hecho a medida (diseño y animaciones
  únicos) con un panel en `/admin` (Sveltia CMS) para editar su contenido.
- El contenido vive como archivos YAML en el propio repo. Guardar en el
  panel crea un commit, y Cloudflare reconstruye y publica el sitio.
- El repo queda a nombre del cliente si tiene GitHub; si no, en una
  organización del desarrollador, transferible cuando el cliente quiera
  (D-007). El desarrollador cobra el desarrollo.
- Este repo es la **plantilla base**: cada cliente nuevo arranca con
  "Use this template" y se le cambia el diseño, no la infraestructura.

### No-objetivos
- No es un page builder libre. El cliente no crea diseños nuevos.
- No hay backend, base de datos, logins de visitantes ni pagos propios.
- No hay SSR. Todo es HTML estático.

---

## 2. Arquitectura

```
Cliente en /admin (Sveltia CMS)
        │  guarda
        ▼
Commit en GitHub (repo del cliente)
        │  webhook automático
        ▼
Cloudflare build (astro build)
        │
        ▼
Sitio estático en el CDN de Cloudflare (dominio del cliente)
```

- Login del panel: **Sveltia CMS Additions**, un solo Worker en la cuenta
  de Cloudflare del desarrollador (plan gratuito) con un *tenant* por
  cliente. El cliente entra con usuario y contraseña, sin cuenta de
  GitHub (D-007).

---

## 3. Stack

| Capa | Elección |
|---|---|
| Framework | Astro 7 (`output: 'static'`), Node 22+ — ver D-001 |
| Estilos | Tailwind CSS v4 (`@tailwindcss/vite`) |
| UI interactiva | `@astrojs/react` + shadcn/ui (solo como islas) |
| Componentes animados | Magic UI, Aceternity UI, React Bits (copiar/pegar) |
| Animaciones | `motion` (`motion/react` en islas; `animate`/`inView`/`scroll` en `<script>`). GSAP y Lenis fuera de la v1 — ver D-006 |
| Transiciones | View Transitions de Astro |
| Iconos | `@lucide/astro` / `lucide-react` |
| Fuentes | API de Fonts de Astro |
| Imágenes | `astro:assets` (`<Image>`, `<Picture>`) |
| SEO | `@astrojs/sitemap`, meta en el layout, JSON-LD por tipo de negocio |
| CMS | Sveltia CMS con versión fija (cargado en `public/admin/index.html`) — ver D-005 |
| Hosting | Cloudflare (Workers static assets o Pages, lo que Cloudflare recomiende al momento) |
| Formularios | Enlace a WhatsApp por defecto; servicio externo gratuito si se necesita formulario |

**Regla de rendimiento:** las secciones son componentes `.astro`. Solo se
hidrata con React lo que necesita interacción (acordeón, carrusel, tabs,
modal), con `client:visible` por defecto.

---

## 4. Estructura del repo

```
/
├─ public/
│  └─ admin/
│     ├─ index.html          # carga Sveltia CMS
│     └─ config.yml          # esquema editable (fuente de verdad del panel)
├─ src/
│  ├─ assets/uploads/        # imágenes subidas por el cliente
│  ├─ content/
│  │  ├─ settings/<idioma>/general.yaml   # datos globales del negocio
│  │  ├─ settings/<idioma>/navegacion.yaml # enlaces del menú
│  │  └─ pages/<idioma>/home.yaml         # contenido de cada página
│  ├─ content.config.ts      # colecciones + Zod (debe reflejar config.yml)
│  ├─ i18n/config.ts         # idiomas del sitio (debe reflejar config.yml)
│  ├─ components/
│  │  ├─ layout/             # Header, Footer, WhatsAppFloat, LanguageSwitcher (compartidos)
│  │  ├─ sections/           # Hero.astro, Planes.astro... (por cliente)
│  │  └─ ui/                 # shadcn y componentes animados
│  ├─ config/site.ts         # schemaType, moneda y región (por cliente)
│  ├─ i18n/ui.ts             # textos fijos de interfaz (es/en)
│  ├─ layouts/Base.astro     # SEO, fuentes, JSON-LD, transiciones
│  └─ pages/
│     ├─ [...locale]/index.astro   # / (es) y /en/
│     └─ 404.astro
├─ docs/
│  ├─ PRD.md
│  ├─ DECISIONS.md
│  ├─ DESPLIEGUE.md          # pasos de la F1 por cliente (desarrollador)
│  └─ ENTREGA.md             # guía para el cliente (cómo editar)
└─ CLAUDE.md                 # apunta a este PRD
```

---

## 5. Modelo de contenido

### Principio
`public/admin/config.yml` y `src/content.config.ts` describen **lo mismo**:
uno define el formulario y el otro valida el build. Si alguien cambia uno,
debe cambiar el otro en el mismo commit. Un contenido inválido rompe el
build, nunca el sitio publicado (Cloudflare mantiene la última versión
buena). Los objetos de Zod son estrictos (D-003) y las reglas se repiten
en el panel (D-004).

### Colecciones
- **Ajustes generales** (archivo único): nombre, descripción, logo,
  WhatsApp y mensaje inicial, correo, dirección, horarios, redes e imagen
  para compartir.
- **Menú** (archivo único): enlaces y texto del botón de WhatsApp.
- **Páginas** (archivo por página): SEO y secciones.

### Dos modos para las secciones
1. **Fijo (por defecto):** cada sección es un objeto con sus campos. El
   cliente edita el contenido, pero no el orden.
2. **Bloques controlados (opcional):** `sections` es una lista con
   `types`. El cliente agrega, quita y reordena secciones **prediseñadas**
   por el desarrollador. Cada `type` corresponde a un componente en
   `components/sections/`.

El esquema vigente está en `public/admin/config.yml` y `src/content.config.ts`.

### Correspondencia de widgets con Zod (`content.config.ts`)
| Sveltia | Zod en Astro |
|---|---|
| `string`, `text` | `z.string()` |
| `markdown` / `richtext` | `z.string()` (se renderiza como Markdown) |
| `number` | `z.number()` |
| `boolean` | `z.boolean()` |
| `select` | `z.enum([...])` |
| `color` | `z.string()` (hex) |
| `image` | `image()` si queda en `src/`; `z.string()` si queda en `public/` |
| `list` con campos | `z.array(z.strictObject({...}))` |
| `list` con `types` | `z.array(z.discriminatedUnion('type', [...]))` |
| `object` | `z.strictObject({...})` |

Campos opcionales: `.optional()` en Zod y `required: false` en Sveltia.
Cada sección debe verse bien si un campo opcional falta.

---

## 6. Imágenes

- **Decisión tomada (D-002):** las imágenes se suben a `src/assets/uploads`
  y se validan con `image()`. Cada colección de `config.yml` usa
  `media_folder: ../../../assets/uploads`, relativo al archivo de contenido.
- **Respaldo:** `public/uploads` con `z.string()` y la optimización de
  imágenes al subir de Sveltia.
- Límite recomendado: 5 MB por imagen. Las imágenes siempre llevan `alt`
  (un campo `<nombre>_alt` obligatorio).
- Los videos van en YouTube o Vimeo, nunca en el repo.

---

## 7. Panel (experiencia del cliente)

- Todo en español, con labels claros y un `hint` en cada campo que lo
  necesite (formato del teléfono, largo recomendado, tamaño de imagen).
- Orden del menú: Información general primero y luego las páginas.
- Logo del negocio en el panel.
- `docs/ENTREGA.md`: una guía de una página con capturas que explique
  cómo entrar, editar, guardar y cuánto tarda en verse el cambio
  (aproximadamente 1–2 minutos).

---

## 8. Despliegue y entrega

1. Crear el repo desde la plantilla, dentro de la cuenta u organización
   de GitHub del cliente (o transferirlo al terminar).
2. Conectar el repo en la cuenta de Cloudflare del cliente.
   Build: `npm run build` · salida: `dist`.
3. Crear el *tenant* del cliente en el Worker de Additions y configurar
   `config.yml`. Los pasos completos están en `docs/DESPLIEGUE.md`.
4. Conectar el dominio del cliente, si tiene. Si no, usar el subdominio
   gratuito de Cloudflare.
5. Invitar al cliente al panel y entregarle `docs/ENTREGA.md`.
6. Dejar al desarrollador como colaborador del repo para soporte futuro.
7. Activar la notificación de deploy fallido de Cloudflare hacia el
   desarrollador (D-004).

Costo para el cliente: $0, más el dominio si lo quiere propio.

---

## 9. Fases y criterios de aceptación

**F0 — Plantilla base**
- [x] Astro + Tailwind v4 + React + shadcn + Motion funcionando.
- [ ] Sveltia en `/admin` funcionando en modo local.
- [x] Decisión de imágenes (sección 6) verificada y documentada.
- [x] Colecciones `settings` y `pages` con Zod alineado a `config.yml`.
- [x] Multi-idioma español (principal) e inglés (secundario), ver D-008.

**F1 — Despliegue de punta a punta**
- [x] Repo conectado a Cloudflare: un push publica el sitio.
      (Demo: https://simple-headless-cms.yeinsdavid09.workers.dev, verificado 2026-12-09.)
- [x] Login del panel funcionando en producción.
- [x] Editar en el panel, guardar y ver el cambio en vivo.

**F2 — Landing del gimnasio**
- [ ] Dirección visual definida (ver skills, sección 11) antes de
      escribir componentes.
- [ ] Secciones: hero, planes, horarios, galería, entrenadores,
      testimonios, ubicación con mapa, FAQ y CTA flotante a WhatsApp.
- [ ] JSON-LD `ExerciseGym`, sitemap y meta OG.
- [ ] Lighthouse móvil ≥ 95 en Performance, SEO y Accesibilidad.

**F3 — Entrega**
- [ ] Labels y hints del panel revisados.
- [ ] `docs/ENTREGA.md` escrito.
- [ ] Repo en la cuenta del cliente, o en la organización del
      desarrollador si no tiene GitHub, y dominio conectado.

**F4 — Convertir en producto reutilizable**
- [x] Limpiar la plantilla: quitar lo específico del gimnasio y dejar
      secciones de ejemplo (lorem ipsum y Planes de ejemplo, ver D-011).
- [ ] Crear una skill propia que documente cómo arrancar un cliente
      nuevo con esta plantilla (ver sección 11).

---

## 10. Backlog (post-v1)
- Modo bloques controlados (`list` + `types`) como opción estándar.
- Biblioteca de secciones reutilizables entre clientes (hero, precios,
  testimonios, FAQ) con variantes visuales.
- Formulario de contacto con un servicio externo gratuito.
- Vista previa personalizada en el panel.
- Generar `config.yml` a partir del esquema TS para no mantenerlos a mano.

---

## 11. Skills y herramientas para el agente

Usarlas en el momento indicado; no improvisar lo que una skill ya cubre.

### Skills ya disponibles
| Skill | Cuándo usarla |
|---|---|
| `frontend-design` | Al inicio de la F2, antes de escribir componentes: definir la dirección estética, la tipografía y lo que hace única la landing. Repetir para cada cliente nuevo. |
| `design-system` | Justo después: fijar los tokens del cliente (colores, tipografía, espaciado, radios) en el `@theme` de Tailwind y documentarlos. |
| `ux-copy` | Para escribir los labels y hints de `config.yml` (que el cliente entienda cada campo), los CTA y los textos de la landing. |
| `design-critique` | Al terminar cada sección importante: revisar jerarquía, consistencia y usabilidad sobre capturas. |
| `accessibility-review` | Antes de cerrar la F2: auditoría WCAG 2.1 AA (contraste, foco, tamaños táctiles, `alt`, movimiento reducido). |
| `design-handoff` | Opcional: documentar animaciones e interacciones complejas antes de implementarlas. |
| `claude-security` | Antes de la entrega: revisar `config.yml`, scripts externos y CSP del `/admin`. |
| `skill-creator` | En la F4: crear la skill `nueva-landing-cliente` con el procedimiento para arrancar un cliente desde esta plantilla. |

### Para instalar o conectar
- **MCP de shadcn:** para agregar componentes con su código oficial.
  Nunca escribirlos a mano si ya existen.
- **Skill de Sveltia CMS:** Sveltia publica su propia Agent Skill y un
  servidor MCP (ver "Working with AI" en su documentación). Preferirla a
  las de terceros y revisar su contenido antes de confiar en ella.
- **Documentación de Astro:** consultar la oficial ante cualquier duda
  de APIs (Content Layer, Zod 4, Fonts, `astro:assets`).

---

## 12. Reglas para el agente

- Leer este PRD completo antes de escribir código. Trabajar una fase a la
  vez y marcar los checkboxes al terminar.
- `config.yml` y `content.config.ts` siempre cambian juntos.
- No agregar dependencias fuera de la sección 3 sin justificarlo.
- No hidratar secciones completas con React si pueden ser `.astro`.
- Respetar `prefers-reduced-motion` en todas las animaciones.
- Todo el texto visible para el cliente va en español.
- Ante una ambigüedad, elegir la opción más simple que cumpla las
  restricciones duras y registrarla en `docs/DECISIONS.md`.
