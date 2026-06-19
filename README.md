# Puerquito Shop

E-commerce Venezuela: busca productos en Amazon (EE.UU.), muestra precios en USD y BsD, acepta pago móvil / transferencia / Stripe.

Stack: **Next.js 14 App Router · TypeScript · Tailwind + shadcn/ui · Supabase (Postgres + Auth + Edge Functions + Storage) · Stripe · n8n (opcional)**.

## Setup

```bash
# 1. Instalar dependencias
npm install

# 2. Crear proyecto en https://supabase.com y copiar credenciales
cp .env.example .env.local
# Rellena NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

# 3. Aplicar migraciones (SQL Editor de Supabase, en orden 001 → 016)
#    Ver supabase/migrations/*.sql

# 4. Activar extensiones en Supabase Dashboard → Database → Extensions:
#    pg_cron, pg_net, uuid-ossp

# 5. Correr en desarrollo
npm run dev
```

## Crear el primer admin

Después de registrarte con tu email en la app:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'tu@email.com');
```

## Configurar API keys

Todas las claves (Stripe, n8n, tipo de cambio, etc.) se administran desde **/admin/settings** (tabla `app_settings`). No hay que tocar el código.

- **Tipo de cambio**: default es `https://ve.dolarapi.com/v1/dolares/paralelo`, configurable
- **Stripe**: opcional, si no se configura no aparece en el checkout
- **Amazon**: solo scraping (no PA-API). Puede fallar si Amazon bloquea IP — mostrar aviso al usuario.

## Cron de tipo de cambio (cada 30 min)

Desplegar la Edge Function y crear el schedule con `pg_cron`:

```bash
npx supabase functions deploy update-exchange-rate
npx supabase functions deploy clean-cache
```

```sql
select cron.schedule(
  'update-exchange-rate', '*/30 * * * *',
  $$ select net.http_post(
    url := current_setting('app.supabase_url') || '/functions/v1/update-exchange-rate',
    headers := jsonb_build_object('Authorization', 'Bearer ' || current_setting('app.service_role_key'))
  ); $$
);
```

## Estructura

```
app/
  (public)/        home, search, product, cart, checkout, login, register
  (auth)/          dashboard + orders + profile
  admin/           orders, metrics, coupons, payment-methods, settings
  api/             orders/create, coupons/validate, webhooks/stripe, admin/*
components/        ui (shadcn), search, product, cart, checkout, admin, site-header/footer
lib/
  supabase/        client, server, admin, settings
  amazon/          scraper con cheerio
  exchange-rate/   API ve.dolarapi con fallback + override manual
  search/          búsqueda + detección URL Amazon
  shipping/        cálculo por peso
  payments/        stripe
  notifications/   webhook n8n
supabase/
  migrations/      archivos SQL con RLS
  functions/       update-exchange-rate, clean-cache
```

## Notas de diseño

- **Precios**: siempre se muestran USD y Bs. El Bs = `USD × tasa × (1 + cargo%/100)`.
- **Envío**: cobro a destino por paqueterías nacionales, aviso en todas las páginas.
- **Pago móvil/transferencia**: el usuario llena comprobante → orden queda `pendiente_verificacion` hasta que el admin la apruebe.
- **Stripe**: pago inmediato, webhook actualiza `payment_status` a `pagado`.
- **WhatsApp (n8n)**: webhook POST opcional en `order_created` y `order_status_changed`. Si no está configurado, se omite.
- **Realtime**: el admin recibe toast en vivo al llegar nuevas órdenes (Supabase Realtime).
