-- ============================================================
-- 003_orders.sql
-- Órdenes de compra y sus líneas de productos
-- ============================================================

-- Tipo ENUM para estatus de orden
create type order_status as enum (
  'pendiente_verificacion',  -- pago móvil/transferencia esperando confirmación admin
  'en_proceso',              -- pago verificado, procesando compra
  'en_camino',               -- enviado por paquetería
  'entregado',               -- recibido por el cliente
  'cancelada'
);

-- Tipo ENUM para método de pago
create type payment_method_type as enum (
  'pago_movil',
  'transferencia',
  'stripe',
  'mercadopago'
);

create table if not exists public.orders (
  id                    uuid primary key default gen_random_uuid(),
  order_number          text unique not null,    -- ej: "ORD-20240115-0042" (legible)
  user_id               uuid not null references public.profiles(id) on delete restrict,

  -- Estatus
  status                order_status not null default 'pendiente_verificacion',

  -- Pago
  payment_method        payment_method_type not null,
  payment_status        text not null default 'pendiente'
                          check (payment_status in ('pendiente', 'verificado', 'rechazado', 'reembolsado')),

  -- Comprobante de pago (para pago_movil / transferencia)
  payment_proof         jsonb,
  -- Estructura esperada:
  -- {
  --   bank: "Banco de Venezuela",
  --   phone: "04141234567",          -- solo para pago móvil
  --   reference_last6: "123456",
  --   date: "2024-01-15",
  --   amount_bs: 162000.00,
  --   attachment_url: "https://..."  -- solo para transferencia
  -- }

  -- Totales
  subtotal_usd          numeric(12,2) not null,
  shipping_usd          numeric(12,2) not null default 0,
  discount_usd          numeric(12,2) not null default 0,
  total_usd             numeric(12,2) not null,
  total_bs              numeric(14,2) not null,

  -- Tipo de cambio usado al momento del pago (para auditoría)
  exchange_rate_used    numeric(10,4) not null,
  conversion_surcharge  numeric(5,2) not null default 0,  -- % aplicado

  -- Cupón aplicado
  coupon_id             uuid references public.coupons(id) on delete set null,
  coupon_code           text,

  -- Dirección de entrega (snapshot al momento de la compra)
  shipping_address      jsonb not null,
  -- Estructura:
  -- {
  --   full_name: "...",
  --   phone: "...",
  --   address: "...",
  --   city: "...",
  --   state: "..."
  -- }

  -- Notas
  admin_notes           text,
  customer_notes        text,

  -- Webhook n8n enviado
  webhook_sent_at       timestamptz,

  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- Líneas de productos de cada orden
create table if not exists public.order_items (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null references public.orders(id) on delete cascade,
  product_id      text not null,               -- ID en products_cache
  product_source  text not null check (product_source in ('ebay', 'amazon')),
  title           text not null,
  image_url       text,
  product_url     text,
  price_usd       numeric(12,2) not null,
  quantity        int not null default 1 check (quantity > 0),
  subtotal_usd    numeric(12,2) not null,      -- price_usd * quantity
  weight_g        numeric(10,2),
  created_at      timestamptz not null default now()
);

-- Función para generar número de orden legible
create or replace function public.generate_order_number()
returns text language plpgsql as $$
declare
  seq int;
  today text;
begin
  today := to_char(now(), 'YYYYMMDD');
  select count(*) + 1 into seq
  from public.orders
  where created_at::date = now()::date;
  return 'ORD-' || today || '-' || lpad(seq::text, 4, '0');
end;
$$;

-- Trigger: generar order_number automáticamente
create or replace function public.set_order_number()
returns trigger language plpgsql as $$
begin
  if new.order_number is null or new.order_number = '' then
    new.order_number := public.generate_order_number();
  end if;
  return new;
end;
$$;

create trigger orders_set_number
  before insert on public.orders
  for each row execute procedure public.set_order_number();

-- Trigger updated_at
create trigger orders_updated_at
  before update on public.orders
  for each row execute procedure public.set_updated_at();

-- Índices
create index if not exists orders_user_idx on public.orders(user_id);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists order_items_order_idx on public.order_items(order_id);

-- RLS para orders
alter table public.orders enable row level security;

create policy "Usuario ve sus propias órdenes"
  on public.orders for select
  using (auth.uid() = user_id);

create policy "Usuario crea sus propias órdenes"
  on public.orders for insert
  with check (auth.uid() = user_id);

create policy "Admin ve todas las órdenes"
  on public.orders for all
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- RLS para order_items
alter table public.order_items enable row level security;

create policy "Usuario ve items de sus órdenes"
  on public.order_items for select
  using (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

create policy "Admin ve todos los items"
  on public.order_items for all
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
