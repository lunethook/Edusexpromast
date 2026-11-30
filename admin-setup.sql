-- EDUSEX: estructura para administración de contenido, roles y configuración
-- Ejecuta este archivo en Supabase SQL Editor. No elimina tablas ni datos existentes.

-- Ampliar roles disponibles sin permitir que usuarios normales se asignen roles.
alter table public.user_roles drop constraint if exists user_roles_role_check;
alter table public.user_roles add constraint user_roles_role_check
  check (role in ('admin','editor','author','collaborator','user'));

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.site_content (
 id uuid primary key default gen_random_uuid(),
 content_type text not null check(content_type in ('page','post','text','image','video','catalog')),
 title text not null,
 body text,
 media_url text,
 published boolean not null default false,
 metadata jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "Contenido publicado visible" on public.site_content;
create policy "Contenido publicado visible" on public.site_content for select to anon,authenticated using (published = true or public.is_admin());
drop policy if exists "Administradores gestionan contenido" on public.site_content;
create policy "Administradores gestionan contenido" on public.site_content for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.site_content to anon,authenticated;
grant insert,update,delete on public.site_content to authenticated;

create table if not exists public.site_settings (
 key text primary key,
 value text not null,
 updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;
drop policy if exists "Configuración pública visible" on public.site_settings;
create policy "Configuración pública visible" on public.site_settings for select to anon,authenticated using (true);
drop policy if exists "Administradores cambian configuración" on public.site_settings;
create policy "Administradores cambian configuración" on public.site_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.site_settings to anon,authenticated;
grant insert,update,delete on public.site_settings to authenticated;

-- Bucket público para multimedia publicada; escritura solo para administradores.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('contenido-media','contenido-media',true,26214400,array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict(id) do update set public=true,file_size_limit=26214400,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Multimedia pública EduSex" on storage.objects;
create policy "Multimedia pública EduSex" on storage.objects for select to anon,authenticated using(bucket_id='contenido-media');
drop policy if exists "Administradores suben multimedia EduSex" on storage.objects;
create policy "Administradores suben multimedia EduSex" on storage.objects for insert to authenticated with check(bucket_id='contenido-media' and public.is_admin());
drop policy if exists "Administradores actualizan multimedia EduSex" on storage.objects;
create policy "Administradores actualizan multimedia EduSex" on storage.objects for update to authenticated using(bucket_id='contenido-media' and public.is_admin()) with check(bucket_id='contenido-media' and public.is_admin());
drop policy if exists "Administradores eliminan multimedia EduSex" on storage.objects;
create policy "Administradores eliminan multimedia EduSex" on storage.objects for delete to authenticated using(bucket_id='contenido-media' and public.is_admin());
