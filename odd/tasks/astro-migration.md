# Marketing Code Studio — Angular to Astro migration

Objective: rebuild https://marketing-code-studio.netlify.app/ (Angular SSR, source in `../../angular-legacy`, read-only) on this Astro starter, with better SEO and performance, a refreshed look that keeps the brand, and a sales funnel to Instagram and WhatsApp.
Branch: `feat/astro-migration`. Delivery strategy: ask-on-risk. Test runner: `npm run build` (schema validation) + visual checks in the browser.

## Specs

- **S1 — Migration.** "La idea sería simplemente pasarlo a Astro, mejorar el SEO, el rendimiento y darle una reforma a la página". Free hosting; no paid domain ("no tenemos un dominio que se esté pagando").
- **S2 — Keep the brand essence.** "obviamente habría que mantener la esencia, ¿si? Los colores [...] Mira que eso tiene un fondo estrellado". "quisiera de alguna manera poder conservar un poco la esencia de esta marca Aunque modernizandola y actualizandola". Incumbent truth: black `#040404`, gold `#C19630` / `#D8A016` / `#AB8C4B`, white text, Roboto, tsParticles gold squares linked as a network, letter-by-letter wordmark, Atropos tilt on the hero, count-up stats.
- **S3 — Typography.** "con respecto a Roboto, a mi no me molesta la letra". Avoid the look where "todos los sitios se me empiezan a ver igual" (same font everywhere, square endings).
- **S4 — Sales funnel.** "una especie de embudo de ventas Para esos tres servicios Código, marketing y gestión de redes sociales Y [...] también ponele automatización de flujos". "mandemos el embudo de ventas a la página de Instagram". "manejemos tanto el whatsapp como el instagram". No email form for now.
- **S5 — About page.** "lo que ya tengo yo ahí Puede también salir a una página de nosotros Así como hicimos en The Warriors Box tal cual".
- **S6 — Images.** "la clienta si quiere imágenes [...] prefiero meter esas imágenes genéricas y luego reemplazarlas". Free stock (Unsplash License), credited in `docs/CREDITS.md`.
- **S7 — Animations.** "más animaciones, más efectos". Respect `prefers-reduced-motion` (project rule).
- **S8 — Languages.** The incumbent site is English with a Spanish toggle; the client is in the US. English is the default locale, Spanish under `/es/`.
- **S9 — Keep URLs.** Old routes `/home` and `/privacy-policy` keep working (redirect or same path).

## Design plan (frontend-design + impeccable craft floor)

- **Color:** Night `#040404` (brand dark, kept instead of a generic tinted black), Gold `#C19630` (brand), Bright gold `#D8A016` (hover, focus), Bronze `#AB8C4B` (secondary lines), Ivory text `#F3EFE6`, Ash `#A7A29A` (secondary text, ≥4.5:1 on Night).
- **Type:** Roboto Flex (variable, axes wght + wdth + opsz). One family. Its width axis becomes the voice: the wordmark and section headings in a wide cut (wdth ~125) at heavy weight; body at normal width. That keeps Roboto (S3) and gets away from the "same font" look.
- **World — "Constellation":** the brand's gold network of stars is the identity. Services, social, code and automation are stars joined by gold lines. The memorable thing is the hero: a living constellation that reacts to the pointer, behind the letter-by-letter wordmark. Everything else stays quiet.
- **Shape:** rounded, not square (S3): 16px radius on photos, pill CTAs. No card grids. Services are alternating editorial rows with a photo; the process is a real 4-step sequence on a gold line.
- **Motion:** one load sequence in the hero (wordmark letters + constellation), pointer tilt on the hero photo (Atropos essence), count-up stats when they come into view. Reduced motion: static frame, no tilt, final numbers.

## Tasks

| ID | Specs | Route | Status | Evidence |
|---|---|---|---|---|
| T1 | S2, S3, S8 | inline | done | `global.css` brand tokens + Roboto Flex, default locale `en` (D-015), `Constellation.astro` (D-018) |
| T2 | S4, S6, S7 | inline | done | Hero (wordmark + tilt photo), 4 services with per-service WhatsApp message + IG DM, process, count-up stats, closing CTA |
| T3 | S5 | inline | done | `/about/` + `/es/about/`: Beyond Marketing story, 3 pillars with original icons, shared closing CTA |
| T4 | S1, S9 | inline | done | `/privacy-policy/` from the Angular JSON, `site` + `_redirects` `/home` (D-019), robots.txt, sitemap |
| T5 | S6 | delegated (parallel unit: image sourcing) | done | 6 Unsplash photos in `src/assets/uploads/`, `docs/CREDITS.md` |
| T6 | S1, S2, S7 | inline | done | Build green (7 pages); desktop 1440 + mobile 375 reviewed EN/ES; no horizontal overflow; nav/CTA hrefs checked; fixed button class merge (D-017) |

## Log

- **L1 (2026-12-09), original request:** "quiero reformar esta página, es de una cliente, ya es de Estados Unidos y pues que ofrece servicios de marketing [...] marketing y desarrollo de software [...] y gestión de redes [...] lo hice en su momento con Angular, SSR Ahorita quiero pasarlo así como a este flujo que tenemos acá montado con Astro Para mejorar el SEO, para que sea 100% gratuito Y para pues darle como una mejoría a la página No obstante, obviamente habría que mantener la esencia [...] más animaciones, más efectos [...] una especie de embudo de ventas Para esos tres servicios [...] automatización de flujos, puede ser [...] Puede también salir a una página de nosotros Así como hicimos en The Warriors Box tal cual."
- **L2 (2026-12-09):** No paid domain; the client has few clients. Email/form postponed; funnel goes to Instagram. Hero needs images.
- **L3 (2026-12-09):** Both WhatsApp and Instagram. Generic stock images now, replaced later. Roboto is fine. Impeccable available but avoid its "everything looks the same" result; keep the brand essence, modernized.
- **L4 (2026-12-09):** Angular source cloned read-only to `../../angular-legacy` over HTTPS (SSH failed in this shell). Facts: WhatsApp `+17868657323`, Instagram `@marketingcodestudio`, email `marketingcodestudio@gmail.com`, Fort Lauderdale, FL. Stats (80% visibility in 6 months, $2.8 per $1, 6x conversion, 90% UX satisfaction) have no source in the repo: kept as the client's own copy, flagged to the user.
- **L5:** Hosting: recommended keeping the Netlify subdomain so the indexed URL and the Instagram bio link survive; `site` set to it.
- **L6:** Built and reviewed. The privacy policy listed `info@marketingcodestudio.com` (a domain the client does not own); replaced with the Gmail address. Pending for the user: connect this repo to the Netlify site, confirm the stats copy, replace stock photos with real ones.
