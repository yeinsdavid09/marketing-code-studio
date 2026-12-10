# headless-cms

Read `docs/PRD.md` before writing code, and `docs/DECISIONS.md` before changing the stack.

## Rules
- `public/admin/config.yml` and `src/content.config.ts` describe the same schema. Change both in the same commit.
- Use `z.strictObject()` for every object in the content schema (see D-003).
- Site languages live in `src/i18n/config.ts` and `i18n.locales` in `config.yml`; keep both equal. Every CMS field sets `i18n` explicitly: `true` for text, `duplicate` for shared values (see D-008).
- In Astro `<script>` tags, animate with `motion/mini` and standard CSS properties (see D-009).
- Mirror Zod constraints in `config.yml` (`maxlength`, `pattern`, `min`, `required`) so editors see errors in the panel.
- This repo is a generic starter (D-011): shared shell in `components/layout/` and `layouts/Base.astro`; client-specific work goes in `components/sections/`, content, theme tokens, `site` and `src/config/site.ts`. Starter content stays lorem ipsum.
- Fixed interface text (aria labels, shared headings) goes in `src/i18n/ui.ts` for every locale; editable text goes in the CMS.
- Use theme tokens (`bg-background`, `text-foreground`, `bg-primary`...), never hard-coded colors, in shared components (D-013).
- Do not hydrate shadcn overlays just to open/close: prefer native `<dialog>`/`popover` (D-012). For button-styled links use `buttonVariants()`, not `asChild`.
- Quote YAML values containing ` #` (D-014).
- Sections are `.astro` components. Hydrate with React only what needs interaction, `client:visible` by default.
- Respect `prefers-reduced-motion` in every animation.
- Visitors read English (default) and Spanish under `/es/` (D-015); CMS labels for the client are in Spanish.
- Record ambiguous choices in `docs/DECISIONS.md`.

## Commands
- `npm run dev` — dev server; the panel is at `/admin/index.html` (the `[...locale]` route catches `/admin/` in dev only; production serves `/admin/`).
- `npm run build` — fails if content does not match the schema.
