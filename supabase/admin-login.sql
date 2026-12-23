-- Inicio de sesión de Admin. Se puede ejecutar más de una vez.
-- Antes: crea el usuario en Authentication > Users > Add user.

create table if not exists admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table admins enable row level security;
revoke all on admins from anon, authenticated;
grant select on admins to authenticated;
drop policy if exists "admins_select_own" on admins;
create policy "admins_select_own" on admins for select to authenticated
  using (user_id = auth.uid());

-- Todos leen el menú; solo los administradores lo cambian
drop policy if exists "catalog_select" on catalog;
drop policy if exists "catalog_insert" on catalog;
drop policy if exists "catalog_update" on catalog;
revoke all on catalog from anon, authenticated;
grant select on catalog to anon, authenticated;
grant insert, update on catalog to authenticated;
create policy "catalog_select" on catalog for select to anon, authenticated using (true);
create policy "catalog_insert" on catalog for insert to authenticated
  with check (exists (select 1 from admins where user_id = auth.uid()));
create policy "catalog_update" on catalog for update to authenticated
  using (exists (select 1 from admins where user_id = auth.uid()))
  with check (exists (select 1 from admins where user_id = auth.uid()));

-- Cambia el correo por el del usuario que creaste. Debe responder una fila.
insert into admins (user_id)
select id from auth.users where email = 'TU_CORREO'
on conflict (user_id) do update set user_id = excluded.user_id
returning user_id;
