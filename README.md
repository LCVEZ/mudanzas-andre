# Mudanzas André

Sitio web de [Mudanzas André](https://mudanzasandre.com.ar): mudanzas y ascenso de muebles por balcón, terraza o ventana en CABA y GBA. Es un sitio estático sin backend. El formulario de presupuesto arma un mensaje y lo abre en WhatsApp, por lo que no se almacenan datos personales.

![Portada del sitio](docs/captura.webp)

La marca, los textos, las fotos y las reseñas pertenecen a Mudanzas André.

## Stack

- HTML semántico, CSS y JavaScript con módulos ES, sin frameworks.
- [Vite](https://vite.dev) para el empaquetado, y [Beasties](https://github.com/danielroe/beasties) para incluir el CSS crítico en línea.
- ESLint, Stylelint y Prettier para la calidad del código, y Vitest para las pruebas.
- GitHub Actions para integración continua y despliegue.

## Desarrollo

Requiere Node.js 22 o superior.

```bash
npm ci
npm run dev
```

| Comando           | Descripción                      |
| ----------------- | -------------------------------- |
| `npm run dev`     | Servidor de desarrollo           |
| `npm run build`   | Compila el sitio en `dist/`      |
| `npm run preview` | Sirve la compilación local       |
| `npm test`        | Ejecuta las pruebas unitarias    |
| `npm run lint`    | Revisa JavaScript, CSS y formato |
| `npm run format`  | Aplica el formato de Prettier    |

## Estructura

```text
build/          Plugin de plantillas de Vite y datos estructurados
public/         Archivos servidos sin procesar (cabeceras, SEO, íconos)
scripts/        Pasos posteriores a la compilación
src/data/       Datos del negocio, zonas, preguntas frecuentes y reseñas
src/js/         Módulos de interfaz, formulario y medición
src/styles/     Tokens de diseño y estilos por área
tests/          Pruebas unitarias
```

## Editar el contenido

Los datos que se repiten en el sitio viven en `src/data/`. Las marcas `{{ token }}` del HTML se resuelven al compilar desde `build/site-template.js`, y una marca desconocida interrumpe la compilación.

Si cambia el script de tema incluido en `<head>`, hay que actualizar su hash en `public/_headers` y `public/.htaccess`. `npm test` falla mientras no coincidan.

## Medición

Google Analytics 4, Microsoft Clarity y el Píxel de Meta se administran desde Google Tag Manager, que carga tras la primera interacción o a los pocos segundos. El contenedor se define en `VITE_GTM_ID`, dentro de `.env.production`. En desarrollo la variable está vacía y no se carga ninguna etiqueta.

| Evento           | Cuándo se dispara             |
| ---------------- | ----------------------------- |
| `generate_lead`  | Envío del formulario          |
| `click_whatsapp` | Clic en un enlace de WhatsApp |
| `click_llamar`   | Clic en un enlace telefónico  |

Cada evento lleva un `event_id` para deduplicar con la API de Conversiones de Meta.

## Despliegue

**Vista previa:** Cloudflare Workers con archivos estáticos (Worker `moving-company-website`, definido en `wrangler.jsonc`), con `npm run build` como comando de compilación y `npx wrangler deploy` como comando de despliegue. Las URL `*.workers.dev` y `*.pages.dev` se sirven con `noindex`, y `public/.assetsignore` evita publicar `.htaccess`.

**Producción:** el flujo `Deploy to Hostinger` publica `dist/` por SSH y se ejecuta manualmente desde GitHub Actions. Usa los secretos `SSH_HOST`, `SSH_PORT`, `SSH_USER`, `SSH_PRIVATE_KEY` y `SSH_TARGET_DIR`.

La política de seguridad de contenido se publica en modo `Report-Only`. Una vez verificadas las etiquetas en producción, puede pasar a modo obligatorio.
