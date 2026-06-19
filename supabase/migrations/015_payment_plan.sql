-- ============================================================
-- 015_payment_plan.sql
-- Soporte para pago 50/50: 50% al iniciar + 50% cuando el producto
-- llega a Venezuela. Opcional por orden, configurable desde admin.
-- ============================================================

-- Nuevos estados de orden tras la llegada a casillero Miami y en adelante.
-- 'awaiting_shipping_quote' y 'pendiente_pago' ya existen desde 012.
alter type order_status add value if not exists 'en_casillero_miami' after 'en_proceso';
alter type order_status add value if not exists 'en_transito_ve' after 'en_casillero_miami';
alter type order_status add value if not exists 'en_venezuela' after 'en_transito_ve';
alter type order_status add value if not exists 'pendiente_pago_final' after 'en_venezuela';
alter type order_status add value if not exists 'pendiente_verificacion_final' after 'pendiente_pago_final';
alter type order_status add value if not exists 'entrega_nacional' after 'pendiente_verificacion_final';

-- Campos del plan de pago en la orden
alter table public.orders
  add column if not exists payment_plan text not null default 'full'
    check (payment_plan in ('full', 'split_50_50'));

alter table public.orders
  add column if not exists amount_paid_usd numeric(12,2) not null default 0;

-- Tabla de pagos: una orden full tiene 1 registro, una split tiene 2.
create table if not exists public.order_payments (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null references public.orders(id) on delete cascade,
  sequence        int  not null check (sequence in (1, 2)),
  amount_usd      numeric(12,2) not null,
  amount_bs       numeric(14,2) not null,
  exchange_rate   numeric(10,4) not null,
  payment_method  payment_method_type,
  status          text not null default 'pendiente'
                    check (status in ('pendiente', 'verificado', 'rechazado')),
  payment_proof   jsonb,
  paid_at         timestamptz,
  verified_at     timestamptz,
  verified_by     uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  unique(order_id, sequence)
);

create index if not exists order_payments_order_idx on public.order_payments(order_id);
create index if not exists order_payments_status_idx on public.order_payments(status);

alter table public.order_payments enable row level security;

create policy "Usuario ve pagos de sus órdenes"
  on public.order_payments for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

create policy "Usuario inserta pagos de sus órdenes"
  on public.order_payments for insert
  with check (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

create policy "Admin gestiona todos los pagos"
  on public.order_payments for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
