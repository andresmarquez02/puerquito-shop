-- ============================================================
-- 013_wishlist.sql
-- Tabla de favoritos por usuario (registrados).
-- ============================================================

create table if not exists public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  product_source text not null check (product_source in ('amazon', 'ebay')),
  title text not null,
  image_url text not null default '',
  price_usd numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists wishlist_items_user_id_idx on public.wishlist_items(user_id);

alter table public.wishlist_items enable row level security;

create policy "wishlist_select_own" on public.wishlist_items
  for select using (auth.uid() = user_id);

create policy "wishlist_insert_own" on public.wishlist_items
  for insert with check (auth.uid() = user_id);

create policy "wishlist_delete_own" on public.wishlist_items
  for delete using (auth.uid() = user_id);
