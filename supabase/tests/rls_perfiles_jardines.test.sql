-- Reglas de acceso de la etapa 1, probadas con dos usuarios.
-- Correr con: npm run db:test
begin;
create extension if not exists pgtap with schema extensions;
select plan(12);

-- Dos cuentas nuevas: el trigger debe crear su perfil y su jardín.
insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'hector@example.com', '{"full_name": "Héctor", "avatar_url": "https://example.com/h.png"}'),
  ('22222222-2222-2222-2222-222222222222', 'amigo@example.com',  '{"name": "Amigo"}');

select is((select count(*)::int from public.perfiles), 2, 'el trigger crea un perfil por cuenta');
select is((select count(*)::int from public.jardines), 2, 'el trigger crea un jardín por cuenta');
select is(
  (select nombre from public.perfiles where id = '11111111-1111-1111-1111-111111111111'),
  'Héctor', 'el nombre viene de Google');

-- Como Héctor.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}', true);

select is((select count(*)::int from public.perfiles), 1, 'Héctor ve solo su perfil');
select is((select count(*)::int from public.jardines), 1, 'Héctor ve solo su jardín');
select is(
  (select dueno_id from public.jardines),
  '11111111-1111-1111-1111-111111111111'::uuid, 'el jardín visible es el de Héctor');

-- Intentar tocar lo del amigo no afecta ninguna fila.
update public.jardines set nombre = 'hackeado' where dueno_id = '22222222-2222-2222-2222-222222222222';
update public.perfiles set nombre = 'hackeado' where id = '22222222-2222-2222-2222-222222222222';
delete from public.jardines where dueno_id = '22222222-2222-2222-2222-222222222222';

select throws_ok(
  $$insert into public.jardines (dueno_id) values ('22222222-2222-2222-2222-222222222222')$$,
  '42501', null, 'Héctor no puede crear jardines a nombre de otro');

-- Como el amigo: su jardín sigue intacto y no ve el de Héctor.
select set_config('request.jwt.claims', '{"sub": "22222222-2222-2222-2222-222222222222", "role": "authenticated"}', true);

select is((select nombre from public.jardines), 'Mi jardín', 'el jardín del amigo no fue modificado ni borrado');
select is((select nombre from public.perfiles), 'Amigo', 'el perfil del amigo no fue modificado');
select is(
  (select count(*)::int from public.jardines where dueno_id = '11111111-1111-1111-1111-111111111111'),
  0, 'el amigo no ve el jardín de Héctor');

-- Sin sesión no se ve nada.
reset role;
set local role anon;
select is((select count(*)::int from public.jardines), 0, 'anónimo no ve jardines');
select is((select count(*)::int from public.perfiles), 0, 'anónimo no ve perfiles');

select * from finish();
rollback;
