-- ============================================================
-- 008_exchange_rate.sql
-- Log del tipo de cambio (historial para auditoría y caché)
-- ============================================================

create table if not exists public.exchange_rate_log (
  id              uuid primary key default gen_random_uuid(),
  rate            numeric(10,4) not null,       -- BsD por 1 USD (tasa paralelo)
  source          text not null,                -- URL de donde se obtuvo
  raw_response    jsonb,                        -- respuesta cruda de la API
  fetched_at      timestamptz not null default now(),
  is_manual       boolean not null default false,  -- true si fue ingresado manualmente por el admin
  note            text                          -- nota del admin si fue manual
);

-- Índice para obtener el más reciente rápidamente
create index if not exists exchange_rate_fetched_idx on public.exchange_rate_log(fetched_at desc);

-- Vista: tasa actual (la más reciente)
create or replace view public.current_exchange_rate as
select
  id,
  rate,
  source,
  fetched_at,
  is_manual,
  note,
  extract(epoch from (now() - fetched_at)) / 60 as minutes_old
from public.exchange_rate_log
order by fetched_at desc
limit 1;

-- Función para calcular precio en BsD
create or replace function public.usd_to_bsd(
  p_usd          numeric,
  p_surcharge    numeric default null  -- si null, toma el valor de app_settings
)
returns jsonb language plpgsql stable as $$
declare
  v_rate          numeric;
  v_surcharge     numeric;
  v_rate_with_fee numeric;
  v_bsd           numeric;
begin
  -- Obtener tasa más reciente
  select rate into v_rate from public.exchange_rate_log
  order by fetched_at desc limit 1;

  if v_rate is null then
    return jsonb_build_object('error', 'No hay tipo de cambio disponible');
  end if;

  -- Obtener cargo de conversión
  v_surcharge := coalesce(
    p_surcharge,
    (select value::numeric from public.app_settings where key = 'conversion_surcharge_percent'),
    0
  );

  v_rate_with_fee := v_rate * (1 + v_surcharge / 100);
  v_bsd           := round(p_usd * v_rate_with_fee, 2);

  return jsonb_build_object(
    'usd',              p_usd,
    'rate',             v_rate,
    'surcharge_pct',    v_surcharge,
    'effective_rate',   round(v_rate_with_fee, 4),
    'bsd',              v_bsd
  );
end;
$$;

-- RLS
alter table public.exchange_rate_log enable row level security;

-- La tasa actual es pública (necesaria para mostrar precios en BsD)
create policy "Tipo de cambio público para lectura"
  on public.exchange_rate_log for select
  using (true);

create policy "Solo sistema y admin insertan tasas"
  on public.exchange_rate_log for insert
  with check (
    -- Service role (edge function) o admin
    auth.role() = 'service_role'
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
