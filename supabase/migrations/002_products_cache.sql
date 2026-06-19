-- ============================================================
-- 002_products_cache.sql
-- Caché de productos obtenidos de eBay API o scraping de Amazon
-- ============================================================

create table if not exists public.products_cache (
  id              text primary key,          -- ID externo: "ebay_<itemId>" o "amazon_<ASIN>"
  source          text not null check (source in ('ebay', 'amazon')),
  title           text not null,
  description     text,
  price_usd       numeric(12,2) not null,
  currency        text default 'USD',
  images          jsonb default '[]',        -- array de URLs
  category        text,
  brand           text,
  weight_g        numeric(10,2),             -- gramos, para calcular envío
  dimensions      jsonb,                     -- { length, width, height, unit }
  rating          numeric(3,2),
  review_count    int,
  availability    text,
  url             text,                      -- URL original en eBay/Amazon
  raw_data        jsonb,                     -- respuesta completa de la API (para debugging)
  cached_at       timestamptz not null default now(),
  expires_at      timestamptz not null default (now() + interval '6 hours')
);

-- Índices para búsquedas frecuentes
create index if not exists products_cache_source_idx on public.products_cache(source);
create index if not exists products_cache_category_idx on public.products_cache(category);
create index if not exists products_cache_expires_idx on public.products_cache(expires_at);

-- Función para limpiar caché expirado (llamada por cron)
create or replace function public.clean_expired_products_cache()
returns void language plpgsql as $$
begin
  delete from public.products_cache where expires_at < now();
end;
$$;

-- RLS: productos son públicos (solo lectura)
alter table public.products_cache enable row level security;

create policy "Productos son públicos"
  on public.products_cache for select
  using (true);

create policy "Solo sistema puede insertar/actualizar productos"
  on public.products_cache for all
  using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );
