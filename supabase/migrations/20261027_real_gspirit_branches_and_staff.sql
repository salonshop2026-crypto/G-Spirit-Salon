-- G-Spirit Salon real branch/staff data migration.
-- Idempotent: fixed shop ids are updated; staff inserts are guarded by shop/name.
-- Existing services, customers, profiles and already-assigned appointments are preserved.

begin;

-- Repair the minimal live-schema drift required by the existing staff KYC trigger.
alter table public.staff_members
  add column if not exists private_doc_url text;

update public.shops
set shop_name = 'G-Spirit Salon - Bella Door',
    address = 'Bella Door',
    phone_number = null,
    email = null,
    owner_name = 'Gaurav C. Shinde',
    manager_id = null,
    manager_name = null,
    manager_phone = null,
    manager_email = null,
    is_available = true,
    updated_at = now()
where id = 1;

update public.shops
set shop_name = 'G-Spirit Salon - Sharma Complex',
    address = 'Sharma Complex, Talegaon',
    phone_number = null,
    email = null,
    owner_name = 'Gaurav C. Shinde',
    manager_id = null,
    manager_name = 'Ganesh Lokhande',
    manager_phone = null,
    manager_email = null,
    is_available = true,
    updated_at = now()
where id = 2;

update public.shops
set shop_name = 'G-Spirit Salon - Kalokhewadi',
    address = 'Kalokhewadi, Talegaon',
    phone_number = null,
    email = null,
    owner_name = 'Gaurav C. Shinde',
    manager_id = null,
    manager_name = 'Gulsher',
    manager_phone = null,
    manager_email = null,
    is_available = true,
    updated_at = now()
where id = 3;

update public.shops
set shop_name = 'G-Spirit Salon - Kaka Halvai',
    address = 'Kaka Halvai, Talegaon',
    phone_number = null,
    email = null,
    owner_name = 'Gaurav C. Shinde',
    manager_id = null,
    manager_name = 'Jann Muhammad',
    manager_phone = null,
    manager_email = null,
    is_available = true,
    updated_at = now()
where id = 4;

update public.shops
set shop_name = 'G-Spirit Salon - Manger Baba Chowk',
    address = 'Manger Baba Chowk, Nere',
    phone_number = null,
    email = null,
    owner_name = 'Gaurav C. Shinde',
    manager_id = null,
    manager_name = 'Ganesh Ravut',
    manager_phone = null,
    manager_email = null,
    is_available = true,
    updated_at = now()
where id = 5;

update public.shops
set shop_name = 'G-Spirit Salon - Marungi',
    address = 'Marungi, Kasarsai Road',
    phone_number = null,
    email = null,
    owner_name = 'Gaurav C. Shinde',
    manager_id = null,
    manager_name = 'Ganesh Ravut',
    manager_phone = null,
    manager_email = null,
    is_available = true,
    updated_at = now()
where id = 6;

-- The application has six real branches. Preserve id 7 for referential safety,
-- but remove it from active shop choices instead of deleting historical data.
update public.shops
set shop_name = 'Archived Demo Shop',
    address = null,
    phone_number = null,
    email = null,
    owner_name = null,
    manager_id = null,
    manager_name = null,
    manager_phone = null,
    manager_email = null,
    is_available = false,
    updated_at = now()
where id = 7;

update public.app_settings
set public_catalog_shop_id = 1,
    updated_at = now()
where singleton = true;

insert into public.staff_members (
  shop_id, name, role, available, specialties, rating,
  working_start, working_end, staff_type, user_name
)
select seed.shop_id, seed.name, 'Stylist', true, '{}'::text[], 0,
       time '09:00', time '21:00', 'REGULAR_STAFF', seed.user_name
from (values
  (1::bigint, 'Farad', 'farad.bella'),
  (1::bigint, 'Sanib Malik', 'sanib.malik'),
  (1::bigint, 'Tanjib', 'tanjib.bella'),
  (1::bigint, 'Firoz', 'firoz.bella'),
  (1::bigint, 'Samir', 'samir.bella'),
  (1::bigint, 'Alam', 'alam.bella'),
  (1::bigint, 'Krushna Kashid', 'krushna.kashid'),
  (2::bigint, 'Rehemat Ali', 'rehemat.ali'),
  (2::bigint, 'Gulfam', 'gulfam.sharma'),
  (2::bigint, 'Priyanka Lokhande', 'priyanka.lokhande'),
  (3::bigint, 'Jamal', 'jamal.kalokhewadi'),
  (4::bigint, 'Firoj 2', 'firoj2.kaka'),
  (4::bigint, 'Nasrat', 'nasrat.kaka'),
  (5::bigint, 'Vijay Sharma', 'vijay.sharma'),
  (5::bigint, 'Sahil Sheikh', 'sahil.sheikh'),
  (5::bigint, 'Samir Thakur', 'samir.thakur'),
  (6::bigint, 'Mukaddar Ali', 'mukaddar.ali'),
  (6::bigint, 'Raj Sharma', 'raj.sharma')
) as seed(shop_id, name, user_name)
where not exists (
  select 1
  from public.staff_members existing
  where existing.shop_id = seed.shop_id
    and lower(existing.name) = lower(seed.name)
);

-- Assign only currently unassigned Branch 1 appointments across its seven staff.
with unassigned as (
  select a.id, row_number() over (order by a.appointment_date, a.appointment_time, a.id) as rn
  from public.appointments a
  where a.shop_id = 1 and a.staff_member_id is null
), branch_staff as (
  select sm.id, sm.name,
         row_number() over (order by sm.created_at, sm.name, sm.id) as rn,
         count(*) over () as staff_count
  from public.staff_members sm
  where sm.shop_id = 1 and sm.available = true
), assignments as (
  select u.id as appointment_id, s.id as staff_id, s.name as staff_name
  from unassigned u
  join branch_staff s on s.rn = ((u.rn - 1) % s.staff_count) + 1
)
update public.appointments appointment
set staff_member_id = assignment.staff_id,
    staff_name = assignment.staff_name,
    employee_name = assignment.staff_name,
    updated_at = now()
from assignments assignment
where appointment.id = assignment.appointment_id;

commit;

-- Read-only verification.
select s.id, s.shop_name, s.manager_name, s.is_available,
       count(sm.id) as staff_count
from public.shops s
left join public.staff_members sm on sm.shop_id = s.id
group by s.id, s.shop_name, s.manager_name, s.is_available
order by s.id;

select count(*) filter (where staff_member_id is null) as unassigned_branch_1,
       count(*) filter (where staff_member_id is not null) as assigned_branch_1
from public.appointments
where shop_id = 1;
