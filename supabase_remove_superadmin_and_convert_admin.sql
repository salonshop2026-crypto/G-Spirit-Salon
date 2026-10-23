-- SALONIQ CRM: narrowly scoped SUPER_ADMIN -> ADMIN conversion
-- Target project: poplkfmtyfwtabjkohnu
-- REVIEWED MIGRATION ONLY. Do not execute without explicit approval.

begin;

do $migration$
declare
  v_user_id uuid;
  v_auth_count integer;
  v_profile_count integer;
  v_current_role text;
begin
  select count(*)
    into v_auth_count
    from auth.users
   where lower(email) = lower('gspiritsalon06@gmail.com');

  if v_auth_count <> 1 then
    raise exception 'Expected exactly one matching auth user; found %', v_auth_count;
  end if;

  select id into strict v_user_id
    from auth.users
   where lower(email) = lower('gspiritsalon06@gmail.com');

  select count(*)
    into v_profile_count
    from public.profiles
   where id = v_user_id
     and lower(email) = lower('gspiritsalon06@gmail.com');

  if v_profile_count <> 1 then
    raise exception 'Expected exactly one matching linked profile; found %', v_profile_count;
  end if;

  select role into strict v_current_role
    from public.profiles
   where id = v_user_id
     and lower(email) = lower('gspiritsalon06@gmail.com');

  if v_current_role = 'SUPER_ADMIN' then
    update public.profiles
       set role = 'ADMIN', updated_at = now()
     where id = v_user_id
       and lower(email) = lower('gspiritsalon06@gmail.com')
       and role = 'SUPER_ADMIN';

    if not found then
      raise exception 'Target profile changed concurrently; no row converted';
    end if;
  elsif v_current_role <> 'ADMIN' then
    raise exception 'Target has unexpected role %; refusing conversion', v_current_role;
  end if;
end
$migration$;

commit;

-- Read-only verification after approval/execution:
select p.id, p.email, p.role, p.shop_id, p.is_active,
       (u.id = p.id) as auth_profile_linked,
       (s.id is not null) as shop_exists
  from public.profiles p
  join auth.users u on u.id = p.id
  left join public.shops s on s.id = p.shop_id
 where lower(p.email) = lower('gspiritsalon06@gmail.com');

-- Rollback guidance (review before use): while profiles_role_check still permits
-- SUPER_ADMIN, the single target can be restored by UUID in its own transaction.
-- Never use a blanket "where role = 'ADMIN'" rollback.
