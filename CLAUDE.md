# CLAUDE.md — Puerquito Shop

Guía operativa para Claude Code cuando trabaja en este repo.

## Qué es

E-commerce Venezuela. Permite buscar productos en Amazon (EE.UU.), mostrar precios en USD y Bs., y procesar pedidos con Pago Móvil, Transferencia o Stripe. El flujo de envío es **cotización manual** por el admin: la orden nace en `awaiting_shipping_quote`, el admin fija el `shipping_usd`, la orden pasa a `pendiente_pago`, y recién entonces el cliente escoge método y paga.

## Stack

- **Next.js 14+ App Router** con Server Components por defecto, `'use client'` sólo donde se necesita interactividad/estado.
- **TypeScript** estricto.
- **Tailwind + shadcn/ui** (Radix primitives) sobre variables HSL `--brand-1..6`.
- **Supabase** (Postgres + Auth + Storage + RLS + Edge Functions). Migraciones numeradas en `supabase/migrations/NNN_*.sql`.
- **n8n** (opcional) para webhooks de WhatsApp en transiciones de estado de orden.

## Reglas de diseño

**Este proyecto es mobile-first.** Toda interfaz debe diseñarse primero para pantallas pequeñas y luego escalar a desktop.

- Estilos Tailwind: escribir primero las clases sin prefijo (aplican en móvil), luego variantes `sm:`, `md:`, `lg:` para ampliar/reorganizar. No al revés.
- Navegación principal siempre accesible en móvil (botones/íconos visibles o menú hamburguesa, nunca ocultar enlaces críticos sólo porque "en desktop ya hay").
- Tamaños de toque mínimos: 40×40 px para botones táctiles importantes.
- Probar layouts a 360 px de ancho antes de dar por terminada una feature UI.
- Formularios: una columna por defecto, `sm:grid-cols-2` sólo cuando sobra espacio.
- Modales: usar `max-h-[90vh] overflow-y-auto` y `max-w-md`/`sm:max-w-lg` para que se adapten al viewport.

## Convenciones de código

- No introducir abstracciones prematuras. Tres líneas repetidas son mejor que un helper especulativo.
- No agregar error handling/fallbacks para escenarios que no pueden ocurrir. Validar sólo en bordes del sistema (input de usuario, APIs externas).
- Default: sin comentarios. Sólo comentar el *por qué* cuando no es obvio (bug histórico, invariante oculta).
- Nombres en español para UI visible al cliente final, inglés para código/tipos/logs.

## Routing

- `app/(public)/` — rutas públicas (home, búsqueda, producto, checkout público, login/register como fallback).
- `app/(auth)/` — requiere sesión (dashboard, órdenes, wishlist, perfil).
- `app/admin/` — rol `admin` (órdenes, cupones, payment-methods, métricas, settings).
- `app/api/` — rutas internas y webhooks.

Login y registro viven principalmente en el modal global (`components/auth/auth-modal.tsx`) abierto desde el header. Las páginas `/login` y `/register` existen sólo como fallback para redirects externos (emails de confirmación, `redirect_to=...`). Ambas montan los mismos `<LoginForm>` y `<RegisterForm>`.

## Flujo de orden (importante, no cambiar sin avisar)

`awaiting_shipping_quote` → (admin fija envío) → `pendiente_pago` → (cliente paga) → `pendiente_verificacion` → `en_proceso` → `enviada` → `entregada`.

El método de pago NO se elige en checkout — se elige en `/dashboard/orders/[id]/pay` una vez que la orden está en `pendiente_pago`. Por eso `orders.payment_method` es nullable.

## Autenticación y acciones protegidas

Cuando una acción necesita sesión (agregar al carrito, guardar favorito), **NO redirigir a `/login`**. Abrir el `AuthModal` con `redirectTo` apuntando a la página actual. Patrones existentes:
- `components/product/add-to-cart-button.tsx`
- `components/search/quick-add-button.tsx`
- `components/search/wishlist-heart.tsx` (guarda en localStorage sin modal)

## Supabase

- Claves (Stripe, n8n, exchange rate, etc.) viven en `app_settings`, editables en `/admin/settings`. No poner en `.env`.
- RLS activado en todas las tablas con datos de usuario. Usar `createAdminClient()` sólo en rutas de servidor que lo justifiquen.
- Plantillas de email en `supabase/email-templates/*.html` (pegar manualmente en dashboard).

## Integraciones externas

- **Amazon**: scraping directo (`lib/amazon/scraper.ts`) **exclusivamente contra `amazon.com` (marketplace US)**. Sólo se pueden importar productos desde Amazon EE.UU. porque es de donde se trae la mercancía. El scraper envía cookies `i18n-prefs=USD; lc-main=en_US` para evitar localización automática según IP. URLs de `amazon.es`, `amazon.com.mx`, `amazon.co.uk`, etc. son rechazadas por `lib/search/url-parser.ts` (tipo `amazon_foreign_url`) con mensaje explicativo. Puede fallar por CAPTCHA — la página de producto debe degradar con mensaje informativo, no con 404.
- Prefijo de ID: `amazon_<asin>`. La página `/product/[id]` espera este prefijo.

## Testing / verificación

- `npx tsc --noEmit` antes de cerrar una tarea.
- Para cambios de UI: abrir en móvil (DevTools a 360 px) y desktop.
