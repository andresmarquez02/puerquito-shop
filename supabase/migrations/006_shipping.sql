-- ============================================================
-- 006_shipping.sql
-- Reglas de cálculo de costo de envío por peso
-- ============================================================

create table if not exists public.shipping_rules (
  id              uuid primary key default gen_random_uuid(),
  label           text not null,              -- ej: "Hasta 500g"
  min_weight_g    numeric(10,2) not null,     -- gramos, inclusive
  max_weight_g    numeric(10,2),              -- null = sin límite superior
  price_usd       numeric(10,2) not null,
  extra_per_kg    numeric(10,2) default 0,   -- costo extra por cada kg adicional (para rangos abiertos)
  is_active       boolean not null default true,
  sort_order      int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger shipping_rules_updated_at
  before update on public.shipping_rules
  for each row execute procedure public.set_updated_at();

-- Datos iniciales recomendados (configurables desde el dashboard)
insert into public.shipping_rules (label, min_weight_g, max_weight_g, price_usd, extra_per_kg, sort_order) values
  ('Hasta 500g',          0,      500,    8.00,  0,    1),
  ('501g – 1kg',          501,    1000,   12.00, 0,    2),
  ('1kg – 3kg',           1001,   3000,   18.00, 0,    3),
  ('3kg – 5kg',           3001,   5000,   25.00, 0,    4),
  ('Más de 5kg',          5001,   null,   35.00, 5.00, 5);  -- $35 base + $5/kg adicional sobre 5kg

-- Función para calcular costo de envío por peso
create or replace function public.calculate_shipping(p_weight_g numeric)
returns jsonb language plpgsql as $$
declare
  v_rule public.shipping_rules%rowtype;
  v_price numeric;
  v_extra_kg numeric;
begin
  -- Buscar regla que aplique
  select * into v_rule
  from public.shipping_rules
  where is_active = true
    and min_weight_g <= p_weight_g
    and (max_weight_g is null or max_weight_g >= p_weight_g)
  order by sort_order
  limit 1;

  if not found then
    return jsonb_build_object(
      'found', false,
      'price_usd', null,
      'message', 'No se encontró regla de envío para ese peso'
    );
  end if;

  v_price := v_rule.price_usd;

  -- Cargo extra para rangos abiertos (ej: más de 5kg)
  if v_rule.extra_per_kg > 0 and v_rule.max_weight_g is null then
    v_extra_kg := greatest(0, (p_weight_g - v_rule.min_weight_g) / 1000);
    v_price := v_price + (v_extra_kg * v_rule.extra_per_kg);
  end if;

  return jsonb_build_object(
    'found', true,
    'rule_label', v_rule.label,
    'price_usd', round(v_price, 2),
    'weight_g', p_weight_g
  );
end;
$$;

-- RLS
alter table public.shipping_rules enable row level security;

create policy "Reglas de envío son públicas"
  on public.shipping_rules for select
  using (is_active = true);

create policy "Admin gestiona reglas de envío"
  on public.shipping_rules for all
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
