-- ============================================================
-- 009_cart.sql
-- Carrito de compras persistido en base de datos
-- ============================================================

create table if not exists public.cart_items (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  product_id      text not null,
  product_source  text not null check (product_source in ('ebay', 'amazon')),
  title           text not null,
  image_url       text,
  product_url     text,
  price_usd       numeric(12,2) not null,
  quantity        int not null default 1 check (quantity > 0),
  weight_g        numeric(10,2),
  added_at        timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- Un usuario no puede tener el mismo producto dos veces en el carrito
  unique(user_id, product_id, product_source)
);

create trigger cart_items_updated_at
  before update on public.cart_items
  for each row execute procedure public.set_updated_at();

create index if not exists cart_items_user_idx on public.cart_items(user_id);

-- RLS
alter table public.cart_items enable row level security;

create policy "Usuario gestiona su propio carrito"
  on public.cart_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
