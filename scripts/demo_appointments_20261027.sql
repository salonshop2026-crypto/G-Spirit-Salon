-- Temporary demo appointment data for the configured public/Admin shop.
-- Safe to rerun: each row has a unique DEMO marker checked before insert.
-- This does not update or delete any existing appointment, customer, or staff row.

begin;

do $$
declare
  v_shop_id bigint;
  v_staff_id uuid;
  v_staff_name text;
  v_service_id bigint;
  v_service_name text;
  v_service_total numeric(12,2);
begin
  v_shop_id := public.resolve_public_catalog_shop_id();

  select sm.id, sm.name
    into v_staff_id, v_staff_name
  from public.staff_members sm
  where sm.shop_id = v_shop_id and sm.available = true
  order by sm.created_at
  limit 1;

  if v_staff_id is null then
    -- Keep this seed limited to appointments. The live staff table has no rows,
    -- and its unrelated KYC trigger is currently incompatible with its schema.
    -- A nullable staff reference with a display-only name is sufficient for the
    -- dashboard demo without changing staff master data.
    v_staff_name := 'Demo Stylist';
  end if;

  select s.id, s.service_name, s.total_price
    into v_service_id, v_service_name, v_service_total
  from public.services s
  where s.shop_id = v_shop_id and s.is_active = true
  order by s.display_order, s.id
  limit 1;

  if v_service_id is null then
    raise exception 'No active service exists for the configured public/Admin shop';
  end if;

  insert into public.appointments (
    shop_id, customer_name, customer_phone, staff_member_id,
    employee_id, employee_name, staff_name,
    service_ids, service_names, service_name,
    appointment_date, appointment_time, status, total, notes
  )
  select
    v_shop_id, seed.customer_name, seed.customer_phone, v_staff_id,
    v_staff_id::text, v_staff_name, v_staff_name,
    array[v_service_id], array[v_service_name], v_service_name,
    seed.appointment_date, seed.appointment_time, 'scheduled', v_service_total,
    seed.marker || ' | Demo appointment for dashboard presentation'
  from (values
    ('Demo Customer 1', '9000000101', current_date,     time '10:00', '[DEMO-SEED-20261027-T1]'),
    ('Demo Customer 2', '9000000102', current_date,     time '12:00', '[DEMO-SEED-20261027-T2]'),
    ('Demo Customer 3', '9000000103', current_date,     time '15:30', '[DEMO-SEED-20261027-T3]'),
    ('Demo Customer 4', '9000000104', current_date,     time '17:30', '[DEMO-SEED-20261027-T4]'),
    ('Demo Customer 5', '9000000105', current_date + 1, time '10:30', '[DEMO-SEED-20261027-M1]'),
    ('Demo Customer 6', '9000000106', current_date + 1, time '13:30', '[DEMO-SEED-20261027-M2]'),
    ('Demo Customer 7', '9000000107', current_date + 1, time '16:30', '[DEMO-SEED-20261027-M3]'),
    ('Demo Customer 8', '9000000108', current_date + 2, time '11:00', '[DEMO-SEED-20261027-U1]'),
    ('Demo Customer 9', '9000000109', current_date + 3, time '14:00', '[DEMO-SEED-20261027-U2]'),
    ('Demo Customer 10','9000000110', current_date + 4, time '16:00', '[DEMO-SEED-20261027-U3]')
  ) as seed(customer_name, customer_phone, appointment_date, appointment_time, marker)
  where not exists (
    select 1 from public.appointments a where a.notes like seed.marker || '%'
  );
end $$;

commit;

-- Read-only verification:
select appointment_date, count(*) as demo_appointment_count
from public.appointments
where notes like '[DEMO-SEED-20261027-%'
group by appointment_date
order by appointment_date;
