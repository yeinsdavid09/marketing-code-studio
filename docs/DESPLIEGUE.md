# Despliegue de un cliente (F1)

Guía para el desarrollador. Login del panel: Sveltia CMS Additions (D-007).
Fuente: [guía de instalación de Additions](https://github.com/sveltia/sveltia-cms-additions/blob/main/docs/setup.md). Ante cualquier duda, manda la guía oficial.

## Una sola vez: el Worker de Additions

Un solo Worker sirve a todos los clientes. Cada cliente es un *tenant* con sus propios usuarios, datos y GitHub App.

1. Activar 2FA en tus cuentas de Cloudflare y GitHub.
2. Generar el secreto de administración y guardarlo **solo** en tu gestor de contraseñas:
   ```bash
   openssl rand -base64 32
   ```
3. Usar el botón **Deploy to Cloudflare** del repo de Additions. Copia un repo pequeño en tu GitHub, crea el Durable Object y despliega el Worker. Pide `ADMIN_SECRET`: pegá el secreto del paso 2.
4. Anotar la URL del Worker, por ejemplo `https://sveltia-cms-additions.<tu-subdominio>.workers.dev`.

## Por cada cliente

### 1. Repo
- **Cliente sin GitHub:** "Use this template" en una organización tuya para sitios de clientes. Se le puede transferir después.
- **Cliente con GitHub:** "Use this template" en su cuenta, o crearlo en la tuya y transferírselo. Quedá como colaborador para soporte.

### 2. Tenant en Additions
Con el secreto de administración, desde el panel de cualquier sitio ya configurado: **Use Admin Secret → Manage Other Sites → agregar sitio**. O por API:

```bash
curl -X POST https://<worker>/v1/tenants \
  -H "Authorization: Bearer $ADMIN_SECRET" \
  -H 'Content-Type: application/json' \
  -d '{ "id": "marca-ejemplo", "name": "Marca Ejemplo" }'
```

El `id` usa de 1 a 32 caracteres en minúsculas, números y guiones. La respuesta trae la `url` del tenant (`https://<worker>/t/marca-ejemplo`).

### 3. Ajustes del repo del cliente
- `public/admin/config.yml`: `backend.repo` y `backend.base_url` (la URL del tenant). El template trae los valores de su propio sitio demo (`yeinsdavid09/simple-headless-cms` y el Worker sin `/t/`): **siempre** hay que reemplazarlos.
- `astro.config.mjs`: `site` con el dominio final.
- `src/config/site.ts`: `schemaType`, `currency`, `region`.

### 4. Cloudflare: el sitio
Conectar el repo en Cloudflare. Build: `npm run build` · salida: `dist`. Activar la notificación de deploy fallido (D-004).

### 5. Asistente de Additions
1. Abrir `https://<dominio>/admin/` → **Use Admin Secret**.
2. El asistente crea el primer admin del sitio, agrega el dominio a los dominios permitidos y registra la GitHub App.
3. Instalar la GitHub App en **Only select repositories**, solo con el repo del sitio. La instala el dueño del repo: si es el cliente, tiene que hacerlo él.
4. Crear un *ruleset* en el repo que bloquee los *force push* y restrinja borrar la rama por defecto y los tags, **sin** la app en la lista de excepciones.

### 6. Usuarios
En **Administración → Usuarios**: crear al cliente con rol `editor` y una contraseña temporal. Al entrar, el cliente la cambia.

## Verificado en el primer despliegue (2026-12-09)
- Worker: `https://sveltia-cms-additions.yeinsdavid09.workers.dev` (Additions 1.3.2). `GET /version` muestra el estado del asistente en `setup`.
- El asistente se corre en el dominio de producción del sitio, no en `localhost`, porque registra como permitido el dominio desde donde se ejecuta.
- Los commits del panel quedan con el usuario del panel como autor y un correo `noreply` del Worker, por ejemplo `usuario <usuario@users.noreply.sveltia-cms-additions...>`.
- Flujo completo probado: editar en el panel, commit, build de Cloudflare y cambio en vivo en 1 a 2 minutos.
- El cliente hace commits en `main`: antes de trabajar en local, siempre `git pull`.

## Marketing Code Studio (2026-12-09)
- Tenant: `marketing-code-studio` → `base_url` `https://sveltia-cms-additions.yeinsdavid09.workers.dev/t/marketing-code-studio`.
- Hosting: Cloudflare Workers (D-022), configurado en `wrangler.jsonc`. El asistente del paso 5 se corre en `https://marketing-code-studio.yeinsdavid09.workers.dev/admin/`.

## Pendiente
- Si `localhost` necesita estar en los dominios permitidos para probar con login real (en local se puede usar el modo local).
- Login por correo: es opcional. Necesita Resend o Postmark, o el plan pago de Cloudflare Email para enviar a cualquier dirección. Por ahora: usuario y contraseña.
- CSP en `/admin` (checklist de seguridad de Additions; revisar en la F3 con `claude-security`).

## SEO e IA: revisar antes de entregar
1. `site` configurado en `astro.config.mjs` con el dominio final. Si falta, el build muestra un aviso.
2. `/robots.txt`, `/llms.txt` y `/sitemap-index.xml` responden en producción.
3. En Cloudflare, cuando haya dominio propio: **Security > Settings**, filtrar por **Bot traffic** y abrir **AI Crawler and Agent access policies**. Las tres políticas (Search, Agents, Training) deben estar en **Allow**. Es el valor por defecto en dominios nuevos, pero si alguien lo cambia, los asistentes de IA dejan de leer el sitio y Cloudflare puede agregar reglas al `robots.txt` ([documentación](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/)).
4. Dar de alta el sitio en Google Search Console y Bing Webmaster Tools, y enviar el sitemap.
5. Crear o completar el Perfil de Empresa en Google del cliente, con el mismo nombre, teléfono y dirección que el sitio.
