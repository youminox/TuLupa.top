# TuLupa.top

Guía especializada en español sobre lupas, microscopios digitales, estereomicroscopios y dispositivos de aumento para estudiantes, coleccionistas, joyeros, relojeros, técnicos electrónicos y personas con baja visión. Incluye portada interactiva inspirada en **Ravel Scroll Film** adaptada a la óptica de precisión (escenario fijado por scroll `700svh` a 60fps con curva monótona cúbica de Hermite, riel rotatorio con lente carmesí y trazo óptico continuo SVG auto-dibujable), un **Selector Interactivo de Aumentos, Distancia de Trabajo y Presupuesto** con conversor de dioptrías (`D ↔ X ↔ mm`) y **300 guías SEO verificadas** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa `server-only`).
- **Selector Interactivo de Aumentos (`/selector-de-aumentos/` y Home `#selector`):** 10 perfiles ópticos reales (microsoldadura SMD, numismática, joyería/gemología 10x, relojería, lectura/baja visión DMAE, biología escolar, insectos/minerales 3D, modelismo/costura, filatelia UV y campo portátil), filtro de distancia de trabajo (`WD`), formato ergonómico, presupuesto, alerta anti-marketing y conversor instantáneo `Dioptrías ↔ Aumentos ↔ Distancia Focal`.
- **300 Artículos Únicos (0% Canibalización · 8 Clusters):**
  - **160 artículos transaccionales** (`16 top-ranking`, `86 single-product`, `29 product-type`, `16 brand`, `13 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **140 artículos informativos** basados en tendencias de búsqueda en español (aumento real vs interpolado, distancia de trabajo SMD, conversión dioptrías-aumentos, polarización cruzada, luz UV 365 nm, estándar GIA 10x, preparación de muestras, baja visión DMAE y mantenimiento óptico) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **60 artículos activos el Día 1 (20%)** + **240 artículos en bóveda (80%)** liberándose automáticamente a **2 artículos diarios (60/mes = 20% mensual)** durante **120 días** en orden Round-Robin entre los 8 clusters.
- **Rastreo Global 100% Clics Amazon + Chat IA (`gpt-4o-mini`):** detector global `0 ms` vía `sendBeacon`/`keepalive` en `ClientEffects.tsx` conectado a `tulupa-chat` → `tulupa_chat_clicks` y reflejado en tiempo real en `charlielingan.com/es/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página de propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario de goteo de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 300 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (300 artículos, 20 WebP `< 100 KB`, Amazon, rastreo de clics, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope estricto de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
