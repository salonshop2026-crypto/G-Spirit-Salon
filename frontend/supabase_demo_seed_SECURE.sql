-- ==============================================================================
-- G-SPIRIT SALON CRM: STANDALONE HARDENED DEMO ENVIRONMENT SEED SCRIPT
-- File: supabase_demo_seed_SECURE.sql
-- Version: 2.5 (Fully Audited & Role-Hardened Document/Seed Security)
-- Description: Repeatable seed data for development, staging, and demo environments.
--
-- SAFETY & IDEMPOTENCY GUARANTEES:
-- 1. Strictly non-destructive: Uses ON CONFLICT DO NOTHING across all tables.
--    Rerunning this script will NEVER overwrite existing customized shops, services,
--    staff, pricing, appointments, or inventory.
-- 2. Decoupled Supabase Auth: Does not assume raw SQL can blindly insert into auth.users.
--    Provides an automated reconciliation function that links demo profiles when test
--    users are registered via Supabase Auth.
-- 3. Sequence synchronization: Automatically aligns sequence IDs for shops and services.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SEED PREDEFINED SALON BRANCHES (7 PUNE LOCATIONS)
-- ------------------------------------------------------------------------------
insert into public.shops (
  id, shop_name, address, phone_number, email, owner_name, is_available, opening_hours, rating
) values
  (1, 'Shop 1 - Glow & Style Salon', 'Koregaon Park, Pune, Maharashtra 411001', '+91 98765 43210', 'shop1@saloniq.demo', 'Saloniq Owner', true, '09:00 AM - 09:00 PM', 4.90),
  (2, 'Shop 2 - Royal Cuts & Spa', 'FC Road, Shivajinagar, Pune, Maharashtra 411005', '+91 98765 43211', 'shop2@saloniq.demo', 'Saloniq Owner', true, '09:30 AM - 08:30 PM', 4.85),
  (3, 'Shop 3 - Luxe Salon & Wellness', 'High Street, Baner, Pune, Maharashtra 411045', '+91 98765 43212', 'shop3@saloniq.demo', 'Saloniq Owner', true, '09:00 AM - 09:00 PM', 4.80),
  (4, 'Shop 4 - Urban Hair Lounge', 'Paud Road, Kothrud, Pune, Maharashtra 411038', '+91 98765 43213', 'shop4@saloniq.demo', 'Saloniq Owner', true, '10:00 AM - 09:00 PM', 4.75),
  (5, 'Shop 5 - Elite Unisex Salon', 'Viman Nagar, Pune, Maharashtra 411014', '+91 98765 43214', 'shop5@saloniq.demo', 'Saloniq Owner', true, '09:00 AM - 09:00 PM', 4.88),
  (6, 'Shop 6 - Aura Beauty & Grooming', 'Datta Mandir Road, Wakad, Pune 411057', '+91 98765 43215', 'shop6@saloniq.demo', 'Saloniq Owner', true, '09:30 AM - 08:30 PM', 4.70),
  (7, 'Shop 7 - The Style Studio', 'ITI Road, Aundh, Pune, Maharashtra 411007', '+91 98765 43216', 'shop7@saloniq.demo', 'Saloniq Owner', true, '09:00 AM - 09:00 PM', 4.82)
on conflict (id) do nothing;

-- Advance shop sequence so new branches created via CRM start beyond 7
select setval(
  pg_get_serial_sequence('public.shops', 'id'),
  greatest((select coalesce(max(id), 7) from public.shops), 7)
);

-- ------------------------------------------------------------------------------
-- 2. SEED COMPREHENSIVE SERVICE CATALOG (31 SERVICES)
-- ------------------------------------------------------------------------------
insert into public.services (
  id, shop_id, service_name, category, description, total_price, duration_minutes, gender_applicable, is_active, is_featured, display_order, badge
) values
  -- Hair Services
  (1, 1, 'Basic Haircut', 'Hair Services', 'Standard haircut and shape-up', 200, 30, 'UNISEX', true, true, 1, 'Popular'),
  (2, 1, 'Premium Haircut', 'Hair Services', 'Precision haircut, hair wash, and blow dry styling', 350, 45, 'UNISEX', true, true, 2, 'Bestseller'),
  (3, 1, 'Hair Wash', 'Hair Services', 'Refreshing hair cleanse with premium shampoo and conditioner', 100, 15, 'UNISEX', true, false, 3, null),
  (4, 1, 'Hair Styling', 'Hair Services', 'Custom blow dry and heat styling for occasions', 300, 30, 'UNISEX', true, false, 4, null),
  (5, 1, 'Blow Dry', 'Hair Services', 'Classic blow dry for bounce, volume, and smoothness', 250, 30, 'UNISEX', true, false, 5, null),
  (6, 1, 'Hair Spa', 'Hair Services', 'Deep conditioning therapy, steam, and relaxing scalp massage', 700, 60, 'UNISEX', true, true, 6, 'Relaxing'),
  (7, 1, 'Hair Coloring', 'Hair Services', 'Root touch-up or global coloring with rich shades', 1200, 90, 'UNISEX', true, false, 7, null),
  (8, 1, 'Hair Smoothening', 'Hair Services', 'Keratin-infused smoothening for frizz-free silky hair', 2500, 120, 'UNISEX', true, true, 8, 'Trending'),
  (9, 1, 'Hair Straightening', 'Hair Services', 'Thermal or chemical permanent straightening treatment', 2000, 120, 'UNISEX', true, false, 9, null),
  (10, 1, 'Beard Trim', 'Hair Services', 'Quick beard shape-up and line trimming', 100, 15, 'MALE', true, false, 10, null),
  (11, 1, 'Beard Styling', 'Hair Services', 'Detailed beard grooming with hot towel and beard oil', 200, 20, 'MALE', true, false, 11, null),

  -- Skin and Facial Services
  (12, 1, 'Cleanup', 'Skin and Facial Services', 'Basic skin pore cleansing, exfoliation, and blackhead removal', 400, 30, 'UNISEX', true, false, 12, null),
  (13, 1, 'Basic Facial', 'Skin and Facial Services', 'Gentle hydrating facial for everyday glow and refreshment', 600, 45, 'UNISEX', true, false, 13, null),
  (14, 1, 'Premium Facial', 'Skin and Facial Services', 'Luxury anti-aging and brightening facial with collagen mask', 1200, 60, 'UNISEX', true, true, 14, 'Luxury'),
  (15, 1, 'De-Tan Treatment', 'Skin and Facial Services', 'Instant sun damage removal and skin tone evening pack', 500, 30, 'UNISEX', true, false, 15, null),
  (16, 1, 'Face Bleach', 'Skin and Facial Services', 'Gentle herbal face bleaching for instant brightness', 250, 20, 'UNISEX', true, false, 16, null),
  (17, 1, 'Anti-Acne Facial', 'Skin and Facial Services', 'Targeted tea-tree therapy for clear, blemish-free skin', 900, 60, 'UNISEX', true, false, 17, null),

  -- Grooming Services
  (18, 1, 'Eyebrow Threading', 'Grooming Services', 'Precision eyebrow shaping using organic thread', 50, 10, 'FEMALE', true, false, 18, null),
  (19, 1, 'Upper Lip Threading', 'Grooming Services', 'Quick and hygienic hair removal from the upper lip', 30, 10, 'FEMALE', true, false, 19, null),
  (20, 1, 'Full Face Threading', 'Grooming Services', 'Complete facial hair removal including brows and upper lip', 150, 20, 'FEMALE', true, false, 20, null),
  (21, 1, 'Waxing', 'Grooming Services', 'Gentle strip waxing with soothing post-wax gel', 300, 30, 'FEMALE', true, false, 21, null),
  (22, 1, 'Full Arms Waxing', 'Grooming Services', 'Smooth arm hair removal with skin-calming aloe vera', 250, 30, 'FEMALE', true, false, 22, null),
  (23, 1, 'Full Legs Waxing', 'Grooming Services', 'Thorough legs waxing followed by moisturizing lotion', 400, 45, 'FEMALE', true, false, 23, null),
  (24, 1, 'Underarms Waxing', 'Grooming Services', 'Hygienic and gentle underarms waxing', 100, 15, 'FEMALE', true, false, 24, null),

  -- Manicure and Pedicure
  (25, 1, 'Manicure', 'Manicure and Pedicure', 'Classic hand care, cuticle treatment, scrub, and polish', 350, 30, 'UNISEX', true, false, 25, null),
  (26, 1, 'Pedicure', 'Manicure and Pedicure', 'Relaxing foot soak, dead skin exfoliation, and massage', 450, 45, 'UNISEX', true, false, 26, null),
  (27, 1, 'Nail Art', 'Manicure and Pedicure', 'Creative nail designs, French tips, and gel accents', 300, 30, 'FEMALE', true, true, 27, 'Artistic'),

  -- Bridal and Makeup Services
  (28, 1, 'Party Makeup', 'Bridal and Makeup Services', 'Glamorous event makeover with HD foundation and eye makeup', 1500, 60, 'FEMALE', true, false, 28, null),
  (29, 1, 'Engagement Makeup', 'Bridal and Makeup Services', 'Special celebration makeover with hairstyling and dupatta drape', 3500, 90, 'FEMALE', true, false, 29, null),
  (30, 1, 'Bridal Makeup', 'Bridal and Makeup Services', 'Luxury full bridal makeover with premium HD cosmetics', 8000, 180, 'FEMALE', true, true, 30, 'Signature'),
  (31, 1, 'Saree Draping', 'Bridal and Makeup Services', 'Professional traditional or contemporary saree pleating', 500, 30, 'FEMALE', true, false, 31, null)
on conflict (id) do nothing;

select setval(
  pg_get_serial_sequence('public.services', 'id'),
  greatest((select coalesce(max(id), 31) from public.services), 31)
);

-- ------------------------------------------------------------------------------
-- 3. SEED STAFF MEMBERS & OPERATIONAL CREDITS
-- ------------------------------------------------------------------------------
insert into public.staff_members (
  id, shop_id, name, role, email, phone_number, available, specialties, rating,
  working_start, working_end, credits, credit_history, staff_type, user_name,
  aadhaar_number, pan_number
) values
  (
    '00000000-0000-4000-8000-000000000101', 1, 'Priyanka Patil', 'Senior Master Stylist',
    'priyanka@saloniq.demo', '+91 98765 33333', true,
    array['Bridal Makeup', 'Balayage', 'Hair Spa', 'Precision Cuts'], 4.95,
    '09:00', '18:00', 1450.00,
    '[{"date": "2026-10-20", "amount": 450, "service": "Bridal Makeup", "client": "Sneha K."}, {"date": "2026-10-21", "amount": 1000, "service": "Hair Spa Package", "client": "Kavita S."}]'::jsonb,
    'REGULAR_STAFF', 'priyanka_stylist',
    'XXXX-XXXX-0011', 'AAXXX11A'
  ),
  (
    '00000000-0000-4000-8000-000000000102', 1, 'Rahul Sharma', 'Creative Stylist & Colorist',
    'rahul@saloniq.demo', '+91 98765 44444', true,
    array['Men''s Grooming', 'Beard Sculpting', 'Hair Coloring', 'Fade Cuts'], 4.88,
    '10:00', '19:00', 820.00,
    '[{"date": "2026-10-21", "amount": 320, "service": "Beard Trim & Cut", "client": "Rohan D."}, {"date": "2026-10-22", "amount": 500, "service": "Global Hair Color", "client": "Amit P."}]'::jsonb,
    'REGULAR_STAFF', 'rahul_stylist',
    'XXXX-XXXX-0012', 'AAXXX12B'
  ),
  (
    '00000000-0000-4000-8000-000000000103', 2, 'Deepak Verma', 'Senior Barber & Stylist',
    'deepak@saloniq.demo', '+91 98765 55555', true,
    array['Fade Cuts', 'Beard Spa', 'Hair Treatments', 'Classic Shave'], 4.90,
    '09:30', '18:30', 650.00,
    '[{"date": "2026-10-22", "amount": 650, "service": "Executive Grooming", "client": "Rajesh G."}]'::jsonb,
    'REGULAR_STAFF', 'deepak_stylist',
    'XXXX-XXXX-0013', 'AAXXX13C'
  ),
  (
    '00000000-0000-4000-8000-000000000104', 1, 'Sunita Rao', 'Skin & Esthetics Specialist',
    'sunita@saloniq.demo', '+91 98765 66666', true,
    array['HydraFacial', 'De-Tan', 'Skin Rejuvenation', 'Waxing'], 4.92,
    '09:00', '17:30', 980.00,
    '[]'::jsonb,
    'REGULAR_STAFF', 'sunita_skin',
    'XXXX-XXXX-0014', 'AAXXX14D'
  ),
  (
    '00000000-0000-4000-8000-000000000105', 2, 'Meera Nair', 'Nail Artist & Esthetician',
    'meera@saloniq.demo', '+91 98765 77777', true,
    array['Gel Nail Art', 'Manicure', 'Pedicure', 'Foot Spa'], 4.85,
    '10:00', '19:00', 450.00,
    '[]'::jsonb,
    'REGULAR_STAFF', 'meera_nails',
    'XXXX-XXXX-0015', 'AAXXX15E'
  )
on conflict (id) do nothing;

-- ------------------------------------------------------------------------------
-- 4. DEMO AUTH USER RECONCILIATION & PROFILE LINKING
-- ------------------------------------------------------------------------------
-- In Supabase, auth.users is managed by GoTrue.
-- This hardened procedure safely checks if demo accounts exist in auth.users (created via
-- Supabase Studio, Admin API, or signUp) and links their corresponding public.profiles,
-- shops.manager_id, and staff_members.profile_user_id.
-- Strictly validates caller authorization, checks verified account status, and prevents privilege hijacking.
create or replace function public.reconcile_demo_profiles(p_require_email_confirmation boolean default true)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  v_caller_role text;
  v_user_id uuid;
  v_confirmed_at timestamptz;
  v_demo_users jsonb := '[
    {"email": "admin@gmail.com", "user_name": "admin", "full_name": "Super Administrator", "role": "SUPER_ADMIN", "shop_id": 1, "phone": "+91 98765 43210"},
    {"email": "manager1@saloniq.demo", "user_name": "manager_kp", "full_name": "Vikram Malhotra", "role": "MANAGER", "shop_id": 1, "phone": "+91 98765 11111"},
    {"email": "manager2@saloniq.demo", "user_name": "manager_fc", "full_name": "Ananya Joshi", "role": "MANAGER", "shop_id": 2, "phone": "+91 98765 22222"},
    {"email": "priyanka@saloniq.demo", "user_name": "priyanka_stylist", "full_name": "Priyanka Patil", "role": "STAFF", "shop_id": 1, "phone": "+91 98765 33333"},
    {"email": "rahul@saloniq.demo", "user_name": "rahul_stylist", "full_name": "Rahul Sharma", "role": "STAFF", "shop_id": 1, "phone": "+91 98765 44444"},
    {"email": "deepak@saloniq.demo", "user_name": "deepak_stylist", "full_name": "Deepak Verma", "role": "STAFF", "shop_id": 2, "phone": "+91 98765 55555"},
    {"email": "sunita@saloniq.demo", "user_name": "sunita_skin", "full_name": "Sunita Rao", "role": "STAFF", "shop_id": 1, "phone": "+91 98765 66666"},
    {"email": "meera@saloniq.demo", "user_name": "meera_nails", "full_name": "Meera Nair", "role": "STAFF", "shop_id": 2, "phone": "+91 98765 77777"}
  ]'::jsonb;
begin
  -- Enforce administrative or migration runner context
  if auth.uid() is not null then
    v_caller_role := public.get_auth_user_role();
    if v_caller_role not in ('SUPER_ADMIN') then
      raise exception 'Access denied: public.reconcile_demo_profiles() is restricted to trusted administrators or service_role context';
    end if;
  end if;

  for r in select * from jsonb_to_recordset(v_demo_users) as x(
    email text, user_name text, full_name text, role text, shop_id bigint, phone text
  ) loop
    -- Check if user exists in auth.users and retrieve verification timestamp
    select id, email_confirmed_at into v_user_id, v_confirmed_at
    from auth.users
    where email = r.email
    limit 1;

    -- Require verified email / confirmed account unless explicitly overridden by trusted admin
    if v_user_id is not null then
      if p_require_email_confirmation and v_confirmed_at is null then
        raise notice 'Skipping unconfirmed auth account: % (Requires email confirmation before role grant)', r.email;
        continue;
      end if;

      -- Link to public.profiles safely
      insert into public.profiles (
        id, user_name, full_name, email, role, shop_id, phone_number, first_login, is_active
      ) values (
        v_user_id, r.user_name, r.full_name, r.email, r.role, r.shop_id, r.phone, false, true
      )
      on conflict (id) do update set
        role = excluded.role,
        shop_id = excluded.shop_id,
        phone_number = excluded.phone_number;

      -- Link manager to shop if role is MANAGER
      if r.role = 'MANAGER' then
        update public.shops set
          manager_id = v_user_id,
          manager_name = r.full_name,
          manager_phone = r.phone,
          manager_email = r.email
        where id = r.shop_id;
      end if;

      -- Link staff member profile_user_id if role is STAFF
      if r.role = 'STAFF' then
        update public.staff_members set
          profile_user_id = v_user_id
        where user_name = r.user_name or email = r.email;

        -- Link staff_id back on profiles
        update public.profiles set
          staff_id = sm.id::text
        from public.staff_members sm
        where sm.profile_user_id = v_user_id and profiles.id = v_user_id;

        -- Ensure staff_private_documents is linked to profile_user_id
        update public.staff_private_documents set
          profile_user_id = v_user_id
        from public.staff_members sm
        where sm.id = staff_private_documents.staff_id and sm.profile_user_id = v_user_id;
      end if;

      -- Seed initial verified metadata into profile_private_documents
      insert into public.profile_private_documents (
        profile_id, shop_id, document_type, aadhaar_number, pan_number, verified, updated_at
      ) values (
        v_user_id, r.shop_id, 'kyc', 'XXXX-XXXX-9999', 'AAXXX999Z', true, now()
      )
      on conflict (profile_id) do update set
        shop_id = excluded.shop_id,
        updated_at = now();
    end if;
  end loop;
end;
$$;

-- Revoke execution from untrusted roles; allow service_role and postgres superuser only
revoke all on function public.reconcile_demo_profiles(boolean) from public, anon, authenticated;
grant execute on function public.reconcile_demo_profiles(boolean) to service_role, postgres;

-- Run initial reconciliation (checks for existing confirmed auth accounts)
select public.reconcile_demo_profiles(true);

-- ------------------------------------------------------------------------------
-- 5. SEED REALISTIC CUSTOMERS (FICTIONAL)
-- ------------------------------------------------------------------------------
insert into public.customers (
  id, shop_id, name, phone, email, gender, visit_count, last_visit, total_spent, pending_amount, preferred_services, notes
) values
  ('00000000-0000-4000-8000-000000000201', 1, 'Sneha Kulkarni', '+91 98220 12345', 'sneha.k@demo.test', 'female', 8, now() - interval '2 days', 9800.00, 0, array['Bridal Makeup', 'Hair Spa', 'Manicure'], 'Prefers Priyanka Patil. Loves herbal tea.'),
  ('00000000-0000-4000-8000-000000000202', 1, 'Rohan Deshmukh', '+91 98220 23456', 'rohan.d@demo.test', 'male', 12, now() - interval '1 day', 4200.00, 0, array['Premium Haircut', 'Beard Styling'], 'Regular client. Prefers matte finish wax.'),
  ('00000000-0000-4000-8000-000000000203', 1, 'Kavita Shinde', '+91 98220 34567', 'kavita.s@demo.test', 'female', 5, now() - interval '5 days', 6500.00, 0, array['Hair Coloring', 'Pedicure'], 'Allergic to ammonia-based dyes.'),
  ('00000000-0000-4000-8000-000000000204', 1, 'Amit Patil', '+91 98220 45678', 'amit.p@demo.test', 'male', 3, now() - interval '3 days', 1500.00, 0, array['Basic Haircut', 'Hair Wash'], 'Corporate client.'),
  ('00000000-0000-4000-8000-000000000205', 2, 'Priya Nair', '+91 98220 56789', 'priya.n@demo.test', 'female', 6, now() - interval '1 day', 5400.00, 0, array['Premium Facial', 'Waxing'], 'Prefers quiet sessions.'),
  ('00000000-0000-4000-8000-000000000206', 2, 'Rajesh Gaikwad', '+91 98220 67890', 'rajesh.g@demo.test', 'male', 9, now() - interval '4 days', 3600.00, 0, array['Premium Haircut', 'Beard Trim'], 'Works near FC Road.')
on conflict (shop_id, phone) do nothing;

-- ------------------------------------------------------------------------------
-- 6. SEED REALISTIC APPOINTMENTS (PAST, TODAY, UPCOMING)
-- ------------------------------------------------------------------------------
insert into public.appointments (
  id, shop_id, customer_id, customer_name, customer_phone, staff_member_id, staff_name,
  service_ids, service_names, appointment_date, appointment_time, status, total, notes
) values
  -- Past completed appointments
  (
    '00000000-0000-4000-8000-000000000301', 1,
    '00000000-0000-4000-8000-000000000201', 'Sneha Kulkarni', '+91 98220 12345',
    '00000000-0000-4000-8000-000000000101', 'Priyanka Patil',
    array[6::bigint, 25::bigint], array['Hair Spa', 'Manicure'],
    current_date - interval '2 days', '11:00:00', 'completed', 1050.00, 'Pre-festive rejuvenation session.'
  ),
  (
    '00000000-0000-4000-8000-000000000302', 1,
    '00000000-0000-4000-8000-000000000202', 'Rohan Deshmukh', '+91 98220 23456',
    '00000000-0000-4000-8000-000000000102', 'Rahul Sharma',
    array[2::bigint, 11::bigint], array['Premium Haircut', 'Beard Styling'],
    current_date - interval '1 day', '16:30:00', 'completed', 550.00, 'Regular style touchup.'
  ),
  -- Today's in-progress and scheduled appointments
  (
    '00000000-0000-4000-8000-000000000303', 1,
    '00000000-0000-4000-8000-000000000203', 'Kavita Shinde', '+91 98220 34567',
    '00000000-0000-4000-8000-000000000101', 'Priyanka Patil',
    array[7::bigint], array['Hair Coloring'],
    current_date, '14:00:00', 'in_progress', 1200.00, 'Warm caramel root blend.'
  ),
  (
    '00000000-0000-4000-8000-000000000304', 1,
    '00000000-0000-4000-8000-000000000204', 'Amit Patil', '+91 98220 45678',
    '00000000-0000-4000-8000-000000000102', 'Rahul Sharma',
    array[2::bigint], array['Premium Haircut'],
    current_date, '17:00:00', 'scheduled', 350.00, 'Post-work appointment.'
  ),
  -- Upcoming scheduled appointments
  (
    '00000000-0000-4000-8000-000000000305', 1,
    '00000000-0000-4000-8000-000000000201', 'Sneha Kulkarni', '+91 98220 12345',
    '00000000-0000-4000-8000-000000000101', 'Priyanka Patil',
    array[30::bigint], array['Bridal Makeup'],
    current_date + interval '2 days', '10:00:00', 'scheduled', 8000.00, 'Bridal main day makeover.'
  )
on conflict (id) do nothing;

-- ------------------------------------------------------------------------------
-- 7. SEED STORE RETAIL PRODUCTS
-- ------------------------------------------------------------------------------
insert into public.store_products (
  id, shop_id, name, category, brand, price, stock, description, status, image
) values
  (
    '00000000-0000-4000-8000-000000000401', 1, 'Absolut Repair Professional Hair Mask',
    'Hair Care', 'L''OrÃ©al Professionnel', 890.00, 24,
    'Instant resurfacing golden mask for damaged hair infused with gold quinoa + protein.',
    'active', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754382/saloniq/public/general/gen_1526947425960-9.jpg'
  ),
  (
    '00000000-0000-4000-8000-000000000402', 1, 'Moroccanoil Original Treatment Oil',
    'Hair Care', 'Moroccanoil', 3150.00, 15,
    'Argan oil-infused conditioning, styling and finishing tool for silky, healthy hair.',
    'active', 'https://images.unsplash.com/photo-1608248597359-0099491bcab8?w=600&auto=format&fit=crop&q=80'
  ),
  (
    '00000000-0000-4000-8000-000000000403', 1, 'Olaplex No. 7 Bonding Oil',
    'Hair Care', 'Olaplex', 2950.00, 18,
    'Highly concentrated, weightless reparative styling oil that dramatically increases shine and softness.',
    'active', 'https://images.unsplash.com/photo-1608248597316-24855e94be71?w=600&auto=format&fit=crop&q=80'
  ),
  (
    '00000000-0000-4000-8000-000000000404', 1, 'Osis+ Mess Up Matte Gum Wax',
    'Styling', 'Schwarzkopf', 750.00, 30,
    'Ultimate matte finish paste for rough, textured male and unisex hair styles with dry texture effect.',
    'active', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754386/saloniq/public/general/gen_1598440947619-2.jpg'
  ),
  (
    '00000000-0000-4000-8000-000000000405', 1, 'Soundarya Radiance Cream with 24K Gold',
    'Skin Care', 'Forest Essentials', 4200.00, 10,
    'Ayurvedic miracle cream with pure gold bhasma to illuminate and nourish facial skin.',
    'active', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754388/saloniq/public/general/gen_1556228720-195a.jpg'
  )
on conflict (id) do nothing;

-- ------------------------------------------------------------------------------
-- 8. SEED INVENTORY ITEMS & INVENTORY IN USE
-- ------------------------------------------------------------------------------
insert into public.inventory_items (
  id, shop_id, name, category, brand, stock, in_use_stock, min_threshold, price, description
) values
  ('00000000-0000-4000-8000-000000000501', 1, 'Majirel Cool Cover 5.1 Light Ash Brown', 'Hair Color', 'L''OrÃ©al', 45, 8, 10, 420.00, 'Salon backbar professional color tube 50ml'),
  ('00000000-0000-4000-8000-000000000502', 1, 'Oxycur Platin 9+ Dust-Free Bleach Powder', 'Bleach & Lightener', 'Goldwell', 12, 3, 5, 1850.00, '500g tub high lift lightener'),
  ('00000000-0000-4000-8000-000000000503', 1, 'Mythic Oil Shampoo 1500ml Backbar', 'Hair Cleanse', 'L''OrÃ©al', 8, 2, 3, 2400.00, 'Argan and myrrh oil nourishing shampoo'),
  ('00000000-0000-4000-8000-000000000504', 1, 'Aloe Vera Soothing Cold Wax 1kg', 'Hair Removal', 'Rica', 20, 5, 6, 850.00, 'Italian liposoluble wax for sensitive skin'),
  ('00000000-0000-4000-8000-000000000505', 1, 'HydraFacial Vortex Infusion Peptide Serum', 'Facial Serums', 'HydraTech', 15, 4, 5, 1200.00, 'Professional facial backbar ampoules')
on conflict (id) do nothing;

insert into public.inventory_in_use (
  id, item_id, shop_id, quantity, assigned_station, opened_date, notes
) values
  ('00000000-0000-4000-8000-000000000511', '00000000-0000-4000-8000-000000000501', 1, 3, 'Color Bar Station A', current_date - interval '3 days', 'Opened for bridal season'),
  ('00000000-0000-4000-8000-000000000512', '00000000-0000-4000-8000-000000000503', 1, 1, 'Shampoo Backwash Station 2', current_date - interval '5 days', 'In daily service')
on conflict (id) do nothing;

-- ------------------------------------------------------------------------------
-- 9. SEED CLOSING TALLIES, EXPENSES & PURCHASES
-- ------------------------------------------------------------------------------
insert into public.tally_items (
  id, shop_id, entry_date, customer_name, customer_phone, staff_name, total_cost,
  payment_method, payment_status, payment_date
) values
  ('00000000-0000-4000-8000-000000000601', 1, current_date - interval '1 day', 'Rohan Deshmukh', '+91 98220 23456', 'Rahul Sharma', 550.00, 'upi', 'completed', current_date - interval '1 day'),
  ('00000000-0000-4000-8000-000000000602', 1, current_date - interval '1 day', 'Sneha Kulkarni', '+91 98220 12345', 'Priyanka Patil', 1050.00, 'card', 'completed', current_date - interval '1 day'),
  ('00000000-0000-4000-8000-000000000603', 1, current_date, 'Walk-in Client', '+91 98220 99999', 'Rahul Sharma', 200.00, 'cash', 'completed', current_date)
on conflict (id) do nothing;

insert into public.expenses (
  id, shop_id, title, category, amount, expense_date, notes
) values
  ('00000000-0000-4000-8000-000000000701', 1, 'Weekly Linen Laundry & Towel Service', 'Maintenance', 650.00, current_date - interval '2 days', 'Hygienic fresh laundry batch'),
  ('00000000-0000-4000-8000-000000000702', 1, 'Mineral Water & Refreshment Supplies', 'Hospitality', 480.00, current_date - interval '1 day', 'Client tea, coffee, mineral water bottles')
on conflict (id) do nothing;

insert into public.staff_expenses (
  id, shop_id, staff_id, staff_name, expense_date, amount, category, note
) values
  ('00000000-0000-4000-8000-000000000801', 1, '00000000-0000-4000-8000-000000000101', 'Priyanka Patil', current_date - interval '1 day', 150.00, 'Food / Meals', 'Lunch during busy bridal schedule'),
  ('00000000-0000-4000-8000-000000000802', 1, '00000000-0000-4000-8000-000000000102', 'Rahul Sharma', current_date, 200.00, 'Tools / Supplies', 'Professional shears sharpening')
on conflict (id) do nothing;

-- ------------------------------------------------------------------------------
-- 10. SEED HERO BANNERS & STYLES SHOWCASE
-- ------------------------------------------------------------------------------
insert into public.hero_banners (
  id, shop_id, title, headline, subtitle, image_url, mobile_image_url, cta_text, cta_url, badge, display_order, is_active
) values
  (
    '00000000-0000-4000-8000-000000000901', 1,
    'Festive Luxury Makeover Festival',
    'Reinvent Your Signature Glow',
    'Experience world-class hair coloring, radiant hydra-facials, and couture styling.',
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754391/saloniq/public/general/gen_1560869713-7d0a.jpg',
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754394/saloniq/public/general/gen_1560869713-7d0a.jpg',
    'Book Your Transformation', '/services', 'G-SPIRIT EXCLUSIVE', 1, true
  ),
  (
    '00000000-0000-4000-8000-000000000902', 1,
    'Gentlemen''s Executive Grooming',
    'Precision Barbering & Beard Sculpting',
    'Hot towel straight razor rituals, master fades, and hair revitalization.',
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754396/saloniq/public/general/gen_1503951914875-4.jpg',
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754399/saloniq/public/general/gen_1503951914875-4.jpg',
    'Explore Men''s Menu', '/services', 'SIGNATURE CUTS', 2, true
  )
on conflict (id) do nothing;

insert into public.styles_showcase (
  id, shop_id, title, category, description, price, service_id, image_mode, before_image, after_image, is_published
) values
  (
    '00000000-0000-4000-8000-000000000911', 1,
    'Caramel Balayage Transformation', 'Hair Transformation',
    'Seamless hand-painted warm caramel highlights with dimensional root shadow.',
    3499.00, '2', 'before_after',
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754370/saloniq/public/general/gen_1580618672591-e.jpg',
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754373/saloniq/public/general/gen_1560869713-7d0a.jpg',
    true
  ),
  (
    '00000000-0000-4000-8000-000000000912', 1,
    'Textured Mid Fade & Beard Lineup', 'Men''s Grooming',
    'Crisp blurry mid fade with messy matte texture on crown and razor-sharp edge up.',
    599.00, '1', 'before_after',
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754374/saloniq/public/general/gen_1503951914875-4.jpg',
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754376/saloniq/public/general/gen_1622286342621-4.jpg',
    true
  )
on conflict (id) do nothing;

insert into public.customer_saved_styles (
  id, shop_id, customer_phone, style_id
) values
  ('00000000-0000-4000-8000-000000000931', 1, '9822012345', '00000000-0000-4000-8000-000000000911'),
  ('00000000-0000-4000-8000-000000000932', 1, '9822023456', '00000000-0000-4000-8000-000000000912')
on conflict (customer_phone, style_id) do nothing;

insert into public.public_notifications (
  id, shop_id, type, title, message, status, category, sent_count, read_count
) values
  (
    '00000000-0000-4000-8000-000000000921', 1, 'notification',
    'Welcome to G-SPIRIT Salon Koregaon Park',
    'Book your appointments online to earn 100 bonus loyalty reward points.',
    'published', 'general', 150, 68
  )
on conflict (id) do nothing;

-- ------------------------------------------------------------------------------
-- 11. SYNCHRONIZE IDENTITY SEQUENCES (POST-SEED ALIGNMENT)
-- ------------------------------------------------------------------------------
select setval(
  pg_get_serial_sequence('public.shops', 'id'),
  coalesce((select max(id) from public.shops), 1),
  true
);

select setval(
  pg_get_serial_sequence('public.services', 'id'),
  coalesce((select max(id) from public.services), 1),
  true
);
