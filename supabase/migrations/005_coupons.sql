-- ============================================================
-- 005_coupons.sql
-- Sistema de cupones de descuento
-- ============================================================

create table if not exists public.coupons (
  id                uuid primary key default gen_random_uuid(),
  code              text unique not null,       -- código que escribe el usuario (ej: "CYBER20")
  description       text,                       -- descripción interna para el admin

  -- Tipo de descuento
  discount_type     text not null check (discount_type in ('percentage', 'fixed_usd')),
  discount_value    numeric(10,2) not null,      -- % o monto en USD

  -- Límites
  min_order_usd     numeric(10,2) default 0,     -- monto mínimo de orden para aplicar
  max_discount_usd  numeric(10,2),               -- tope máximo de descuento (para % con límite)
  max_uses_total    int,                          -- null = ilimitado
  max_uses_per_user int not null default 1,

  -- Vigencia
  valid_from        timestamptz not null default now(),
  valid_until       timestamptz,                  -- null = sin vencimiento

  -- Estado
  is_active         boolean not null default true,

  -- Estadísticas (actualizadas por trigger)
  times_used        int not null default 0,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Registro de uso de cupones por usuario/orden
create table if not exists public.coupon_usages (
  id         uuid primary key default gen_random_uuid(),
  coupon_id  uuid not null references public.coupons(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  order_id   uuid references public.orders(id) on delete set null,
  used_at    timestamptz not null default now(),
  unique(coupon_id, user_id, order_id)
);

-- Trigger: incrementar contador de usos al registrar uso
create or replace function public.increment_coupon_usage()
returns trigger language plpgsql as $$
begin
  update public.coupons
  set times_used = times_used + 1
  where id = new.coupon_id;
  return new;
end;
$$;

create trigger coupon_usage_increment
  after insert on public.coupon_usages
  for each row execute procedure public.increment_coupon_usage();

create trigger coupons_updated_at
  before update on public.coupons
  for each row execute procedure public.set_updated_at();

-- Función para validar cupón (usada desde Edge Function)
create or replace function public.validate_coupon(
  p_code text,
  p_user_id uuid,
  p_order_subtotal_usd numeric
)
returns jsonb language plpgsql as $$
declare
  v_coupon public.coupons%rowtype;
  v_user_uses int;
  v_discount numeric;
begin
  -- Buscar cupón
  select * into v_coupon
  from public.coupons
  where upper(code) = upper(p_code) and is_active = true;

  if not found then
    return jsonb_build_object('valid', false, 'error', 'Cupón no encontrado o inactivo');
  end if;

  -- Verificar vigencia
  if v_coupon.valid_from > now() then
    return jsonb_build_object('valid', false, 'error', 'El cupón aún no está vigente');
  end if;
  if v_coupon.valid_until is not null and v_coupon.valid_until < now() then
    return jsonb_build_object('valid', false, 'error', 'El cupón ha vencido');
  end if;

  -- Verificar monto mínimo
  if p_order_subtotal_usd < v_coupon.min_order_usd then
    return jsonb_build_object(
      'valid', false,
      'error', 'El pedido debe ser mínimo $' || v_coupon.min_order_usd || ' USD para usar este cupón'
    );
  end if;

  -- Verificar límite total de usos
  if v_coupon.max_uses_total is not null and v_coupon.times_used >= v_coupon.max_uses_total then
    return jsonb_build_object('valid', false, 'error', 'Este cupón ya alcanzó su límite de usos');
  end if;

  -- Verificar usos por usuario
  select count(*) into v_user_uses
  from public.coupon_usages
  where coupon_id = v_coupon.id and user_id = p_user_id;

  if v_user_uses >= v_coupon.max_uses_per_user then
    return jsonb_build_object('valid', false, 'error', 'Ya usaste este cupón el máximo de veces permitido');
  end if;

  -- Calcular descuento
  if v_coupon.discount_type = 'percentage' then
    v_discount := round(p_order_subtotal_usd * v_coupon.discount_value / 100, 2);
    if v_coupon.max_discount_usd is not null then
      v_discount := least(v_discount, v_coupon.max_discount_usd);
    end if;
  else
    v_discount := least(v_coupon.discount_value, p_order_subtotal_usd);
  end if;

  return jsonb_build_object(
    'valid', true,
    'coupon_id', v_coupon.id,
    'code', v_coupon.code,
    'discount_type', v_coupon.discount_type,
    'discount_value', v_coupon.discount_value,
    'discount_usd', v_discount,
    'description', v_coupon.description
  );
end;
$$;

-- Índices
create index if not exists coupons_code_idx on public.coupons(upper(code));
create index if not exists coupon_usages_user_idx on public.coupon_usages(user_id, coupon_id);

-- RLS
alter table public.coupons enable row level security;

create policy "Cupones activos son públicos para validación"
  on public.coupons for select
  using (is_active = true);

create policy "Admin gestiona cupones"
  on public.coupons for all
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

alter table public.coupon_usages enable row level security;

create policy "Usuario ve sus propios usos"
  on public.coupon_usages for select
  using (auth.uid() = user_id);

create policy "Sistema inserta usos de cupones"
  on public.coupon_usages for insert
  with check (auth.uid() = user_id);

create policy "Admin ve todos los usos"
  on public.coupon_usages for select
  using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
