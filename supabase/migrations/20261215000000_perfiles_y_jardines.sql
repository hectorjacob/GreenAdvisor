-- Etapa 1: perfiles y jardines, con reglas de acceso por fila.
-- Regla fija del proyecto: toda tabla tiene RLS activado.

-- Perfiles: uno por cuenta, con los datos que entrega Google.
create table public.perfiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  correo     text not null,
  nombre     text,
  foto_url   text,
  creado_en  timestamptz not null default now()
);

-- Jardines: hoy uno por usuario; tabla aparte para poder compartirlos en la etapa 7.
create table public.jardines (
  id         uuid primary key default gen_random_uuid(),
  dueno_id   uuid not null references public.perfiles (id) on delete cascade,
  nombre     text not null default 'Mi jardín' check (char_length(nombre) between 1 and 80),
  creado_en  timestamptz not null default now()
);

create index jardines_dueno_id_idx on public.jardines (dueno_id);

alter table public.perfiles enable row level security;
alter table public.jardines enable row level security;

-- Perfiles: cada usuario ve y edita solo el suyo. El alta la hace el trigger.
create policy "perfiles: ver el propio"
  on public.perfiles for select to authenticated
  using (id = (select auth.uid()));

create policy "perfiles: editar el propio"
  on public.perfiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Jardines: solo el dueño (en la etapa 7 se suman los miembros).
create policy "jardines: ver los propios"
  on public.jardines for select to authenticated
  using (dueno_id = (select auth.uid()));

create policy "jardines: crear propios"
  on public.jardines for insert to authenticated
  with check (dueno_id = (select auth.uid()));

create policy "jardines: editar los propios"
  on public.jardines for update to authenticated
  using (dueno_id = (select auth.uid()))
  with check (dueno_id = (select auth.uid()));

create policy "jardines: borrar los propios"
  on public.jardines for delete to authenticated
  using (dueno_id = (select auth.uid()));

-- Cuenta nueva (primer inicio de sesión con Google): crea su perfil y su jardín.
create function public.crear_perfil_y_jardin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, correo, nombre, foto_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  );

  insert into public.jardines (dueno_id) values (new.id);

  return new;
end;
$$;

revoke execute on function public.crear_perfil_y_jardin() from public, anon, authenticated;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil_y_jardin();
