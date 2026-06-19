-- ============================================================
-- 004_payment_methods.sql
-- Métodos de pago configurados por el admin
-- (cuentas de pago móvil y transferencias bancarias)
-- ============================================================

create table if not exists public.payment_methods (
  id           uuid primary key default gen_random_uuid(),
  type         text not null check (type in ('pago_movil', 'transferencia')),
  is_active    boolean not null default true,
  label        text not null,         -- nombre visible al cliente ej: "Cuenta Banesco Principal"

  -- Campos para pago móvil
  bank_name    text,                  -- ej: "Banesco", "Banco de Venezuela"
  phone        text,                  -- número de teléfono
  id_number    text,                  -- cédula o RIF

  -- Campos para transferencia bancaria
  account_number  text,              -- número de cuenta
  account_type    text,              -- "corriente" o "ahorro"
  account_holder  text,              -- nombre del titular
  rif             text,              -- RIF de la empresa/persona

  -- Instrucciones adicionales para el cliente
  instructions text,

  sort_order   int not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger payment_methods_updated_at
  before update on public.payment_methods
  for each row execute procedure public.set_updated_at();

-- RLS
alter table public.payment_methods enable row level security;

create policy "Métodos de pago activos son públicos"
  on public.payment_methods for select
  using (is_active = true);

create policy "Admin gestiona métodos de pago"
  on public.payment_methods for all
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
