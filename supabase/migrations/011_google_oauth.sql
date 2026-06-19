-- ============================================================
-- 011_google_oauth.sql
-- Ajustes para soportar login/registro con Google OAuth
-- ============================================================

-- El trigger existente en 001 ya crea el perfil al registrarse,
-- pero con Google OAuth llegan datos adicionales (nombre, avatar)
-- que debemos aprovechar. Actualizamos el trigger para manejar ambos casos.

-- Agregar campo avatar_url al perfil (viene de Google)
alter table public.profiles
  add column if not exists avatar_url text,
  add column if not exists google_id   text unique,   -- sub de Google para evitar duplicados
  add column if not exists auth_provider text not null default 'email'
    check (auth_provider in ('email', 'google'));

-- Reemplazar el trigger de nuevo usuario para manejar Google OAuth
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
declare
  v_provider    text;
  v_full_name   text;
  v_phone       text;
  v_avatar      text;
  v_google_id   text;
begin
  -- Detectar proveedor
  v_provider  := coalesce(new.raw_app_meta_data->>'provider', 'email');
  v_full_name := coalesce(
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'name',   -- Google envía "name"
    ''
  );
  v_phone     := coalesce(new.raw_user_meta_data->>'phone', '');
  v_avatar    := coalesce(
    new.raw_user_meta_data->>'avatar_url',
    new.raw_user_meta_data->>'picture', -- Google envía "picture"
    ''
  );
  v_google_id := new.raw_user_meta_data->>'sub';  -- ID único de Google

  insert into public.profiles (
    id, full_name, phone, avatar_url, google_id, auth_provider
  ) values (
    new.id, v_full_name, v_phone, v_avatar, v_google_id, v_provider
  )
  on conflict (id) do update set
    full_name    = excluded.full_name,
    avatar_url   = excluded.avatar_url,
    google_id    = excluded.google_id,
    auth_provider = excluded.auth_provider,
    updated_at   = now();

  return new;
end;
$$;

-- Tabla para rastrear si el usuario de Google aún necesita completar su perfil
-- (Google no da el teléfono, así que hay que pedírselo)
create table if not exists public.profile_completion (
  user_id           uuid primary key references public.profiles(id) on delete cascade,
  needs_phone       boolean not null default false,
  redirect_after    text,               -- a dónde ir después de completar perfil
  created_at        timestamptz not null default now()
);

alter table public.profile_completion enable row level security;

create policy "Usuario gestiona su propio completion"
  on public.profile_completion for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Función: verificar si el perfil de Google está completo (tiene teléfono)
create or replace function public.check_profile_complete(p_user_id uuid)
returns jsonb language plpgsql stable as $$
declare
  v_profile public.profiles%rowtype;
begin
  select * into v_profile from public.profiles where id = p_user_id;

  if not found then
    return jsonb_build_object('complete', false, 'missing', array['profile']);
  end if;

  -- El teléfono es el único campo requerido que Google no provee
  if v_profile.phone is null or v_profile.phone = '' then
    return jsonb_build_object(
      'complete', false,
      'missing', array['phone'],
      'provider', v_profile.auth_provider
    );
  end if;

  return jsonb_build_object('complete', true);
end;
$$;
