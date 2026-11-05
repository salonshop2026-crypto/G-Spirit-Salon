-- Generated from the verified Step 3 safety backup.
-- Additive and idempotent: legacy public tables remain untouched.

begin;

set local lock_timeout = '10s';

set local statement_timeout = '120s';

insert into salon_v2.business_profile (singleton, legal_name, display_name, slug, owner_full_name, primary_phone_number, email_address, logo_image_url, logo_image_public_id, currency_code, timezone_name, country_code, is_active, created_at, updated_at)
values (true, 'G-Spirit Salon', 'G-Spirit Salon', 'g_spirit_salon', 'Gaurav C. Shinde', '8408018194', null, null, null, 'INR', 'Asia/Kolkata', 'IN', true, '2026-10-22T17:36:03.205198+00:00', '2026-10-29T18:35:23.565+00:00')
on conflict do nothing;

insert into salon_v2.branches (id, name, slug, branch_code, address_line_1, phone_number, email_address, manager_name, opening_hours_json, cover_image_url, cover_image_public_id, rating, display_order, is_publicly_visible, is_active, created_at, updated_at)
values ('083f75c8-6743-5f73-a4c2-54a662a8a244', 'G-Spirit Salon - Kalokhewadi', 'kalokhewadi', 'BR-03', 'Kalokhewadi, Talegaon', null, null, 'Gulsher', '{"legacy_label":"09:00 AM - 09:00 PM"}'::jsonb, null, null, 4.8, 3, true, true, '2026-10-27T07:42:25.889664+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.branches (id, name, slug, branch_code, address_line_1, phone_number, email_address, manager_name, opening_hours_json, cover_image_url, cover_image_public_id, rating, display_order, is_publicly_visible, is_active, created_at, updated_at)
values ('2f8014fe-3e4e-5733-bafd-89fe0f0c1c54', 'G-Spirit Salon - Kaka Halvai', 'kaka_halvai', 'BR-04', 'Kaka Halvai, Talegaon', null, null, 'Jann Muhammad', '{"legacy_label":"09:00 AM - 09:00 PM"}'::jsonb, null, null, 4.8, 4, true, true, '2026-10-27T07:42:26.344519+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.branches (id, name, slug, branch_code, address_line_1, phone_number, email_address, manager_name, opening_hours_json, cover_image_url, cover_image_public_id, rating, display_order, is_publicly_visible, is_active, created_at, updated_at)
values ('497a64cf-825d-5e74-897b-521d219eeb4c', 'G-Spirit Salon - Manger Baba Chowk', 'manger_baba_chowk', 'BR-05', 'Manger Baba Chowk, Nere', null, null, 'Ganesh Ravut', '{"legacy_label":"09:00 AM - 09:00 PM"}'::jsonb, null, null, 4.8, 5, true, true, '2026-10-27T07:42:26.72762+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.branches (id, name, slug, branch_code, address_line_1, phone_number, email_address, manager_name, opening_hours_json, cover_image_url, cover_image_public_id, rating, display_order, is_publicly_visible, is_active, created_at, updated_at)
values ('99030872-527f-58f3-9344-96b15573db61', 'G-Spirit Salon - Marungi', 'marungi', 'BR-06', 'Marungi, Kasarsai Road', null, null, 'Ganesh Ravut', '{"legacy_label":"09:00 AM - 09:00 PM"}'::jsonb, null, null, 4.8, 6, true, true, '2026-10-27T07:42:27.087842+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.branches (id, name, slug, branch_code, address_line_1, phone_number, email_address, manager_name, opening_hours_json, cover_image_url, cover_image_public_id, rating, display_order, is_publicly_visible, is_active, created_at, updated_at)
values ('a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'G-Spirit Salon - balador', 'balador', 'BR-01', 'Bella Door', '8408018194', null, null, '{"legacy_label":"09:00 AM - 09:00 PM"}'::jsonb, null, null, 4.8, 1, true, true, '2026-10-22T17:36:03.205198+00:00', '2026-10-29T18:35:23.565+00:00')
on conflict do nothing;

insert into salon_v2.branches (id, name, slug, branch_code, address_line_1, phone_number, email_address, manager_name, opening_hours_json, cover_image_url, cover_image_public_id, rating, display_order, is_publicly_visible, is_active, created_at, updated_at)
values ('1c535bf2-bab9-5916-8be5-6ae53137b214', 'G-Spirit Salon - Sharma Complex', 'sharma_complex', 'BR-02', 'Sharma Complex, Talegaon', null, null, 'Ganesh Lokhande', '{"legacy_label":"09:00 AM - 09:00 PM"}'::jsonb, null, null, 4.8, 2, true, true, '2026-10-27T07:42:25.496979+00:00', '2026-10-31T09:54:14.318+00:00')
on conflict do nothing;

insert into salon_v2.business_settings (singleton, public_catalog_branch_id, updated_at)
values (true, 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.user_profiles (id, auth_user_id, full_name, email_address, phone_number, role_code, profile_image_url, profile_image_public_id, date_of_birth, gender_code, is_active, is_first_login, created_at, updated_at)
values ('e2d9c196-3590-4ab6-9377-a2e690b514a7', 'e2d9c196-3590-4ab6-9377-a2e690b514a7', 'G-Spirit Admin', 'gspiritsalon06@gmail.com', null, 'admin', null, null, null, null, true, false, '2026-10-22T17:36:24.736857+00:00', '2026-10-28T10:06:27.158603+00:00')
on conflict do nothing;

insert into salon_v2.user_branch_assignments (id, user_profile_id, branch_id, assignment_role_code, is_primary, created_at)
values ('d0ae5651-c225-52fa-b18c-3cb1e6c57fd8', 'e2d9c196-3590-4ab6-9377-a2e690b514a7', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'admin', true, '2026-10-22T17:36:24.736857+00:00')
on conflict do nothing;

insert into salon_v2.user_profiles (id, auth_user_id, full_name, email_address, phone_number, role_code, profile_image_url, profile_image_public_id, date_of_birth, gender_code, is_active, is_first_login, created_at, updated_at)
values ('fc251c6a-5aac-4b95-879b-c855658c44b6', 'fc251c6a-5aac-4b95-879b-c855658c44b6', 'Ganesh Lokhande', 'manager1@gmail.com', '8845451212', 'manager', null, null, null, null, true, true, '2026-10-31T09:54:14.910792+00:00', '2026-10-31T09:54:11.718+00:00')
on conflict do nothing;

insert into salon_v2.user_branch_assignments (id, user_profile_id, branch_id, assignment_role_code, is_primary, created_at)
values ('65b94994-13ba-5483-8e1c-a9cd0c43109a', 'fc251c6a-5aac-4b95-879b-c855658c44b6', '1c535bf2-bab9-5916-8be5-6ae53137b214', 'manager', true, '2026-10-31T09:54:14.910792+00:00')
on conflict do nothing;

insert into salon_v2.user_profiles (id, auth_user_id, full_name, email_address, phone_number, role_code, profile_image_url, profile_image_public_id, date_of_birth, gender_code, is_active, is_first_login, created_at, updated_at)
values ('dbd3c292-beaa-4136-929d-440775c0e2b2', 'dbd3c292-beaa-4136-929d-440775c0e2b2', 'Priyanka Lokhande', 'priyanka@gmail.com', '8379832095', 'staff', null, null, null, null, true, true, '2026-10-31T09:56:34.667973+00:00', '2026-10-31T09:56:31.12+00:00')
on conflict do nothing;

insert into salon_v2.user_branch_assignments (id, user_profile_id, branch_id, assignment_role_code, is_primary, created_at)
values ('181798f5-9cba-5891-a18c-d8545207dda8', 'dbd3c292-beaa-4136-929d-440775c0e2b2', '1c535bf2-bab9-5916-8be5-6ae53137b214', 'staff', true, '2026-10-31T09:56:34.667973+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('03e23f48-0efd-46ea-ae15-1ee813926e37', null, 'EMP-03E23F48', 'Jamal', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('69a0e220-9698-5faa-a913-8a529253bb8d', '03e23f48-0efd-46ea-ae15-1ee813926e37', '083f75c8-6743-5f73-a4c2-54a662a8a244', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('f41a6822-b57d-4d69-b308-96224f93b821', null, 'EMP-F41A6822', 'Samir Thakur', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('a1018b0a-5503-53af-aa7b-e7ef1309c2b8', 'f41a6822-b57d-4d69-b308-96224f93b821', '497a64cf-825d-5e74-897b-521d219eeb4c', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('998d0b67-53c5-4986-9256-aa394a6f2a9a', null, 'EMP-998D0B67', 'Krushna Kashid', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('f45f0a8c-fbcd-53f3-a1d4-a5552a9b0822', '998d0b67-53c5-4986-9256-aa394a6f2a9a', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('3070a040-1587-48b5-83f6-f63a3e413ade', null, 'EMP-3070A040', 'Vijay Sharma', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('0b50bb19-b539-5b05-8469-21451b11be3a', '3070a040-1587-48b5-83f6-f63a3e413ade', '497a64cf-825d-5e74-897b-521d219eeb4c', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('ee11240d-6cad-4c66-9a1b-a7df8443bb69', null, 'EMP-EE11240D', 'Mukaddar Ali', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('7d45e0e6-a769-5cb0-b35a-a673b6bcadb3', 'ee11240d-6cad-4c66-9a1b-a7df8443bb69', '99030872-527f-58f3-9344-96b15573db61', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('9c92c18d-661b-4596-866f-c01cd03c5f2e', null, 'EMP-9C92C18D', 'Firoj 2', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('c935324e-5e31-5658-ae83-18d881406cd0', '9c92c18d-661b-4596-866f-c01cd03c5f2e', '2f8014fe-3e4e-5733-bafd-89fe0f0c1c54', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('5bf63914-069d-4793-a02d-78153ac3ec33', null, 'EMP-5BF63914', 'Samir', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('9fb7777c-bd06-5531-acf2-cda2f18b4e14', '5bf63914-069d-4793-a02d-78153ac3ec33', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('8ef40348-9cd4-4602-a564-72bd01092524', null, 'EMP-8EF40348', 'Sanib Malik', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('bef6c08d-2a30-5a5b-a03e-164e64df11bf', '8ef40348-9cd4-4602-a564-72bd01092524', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('5f4880e4-6ea8-407e-926d-72cc5d7e84fe', null, 'EMP-5F4880E4', 'Sahil Sheikh', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('d405b643-f999-51e5-af78-7d6814b9b4ab', '5f4880e4-6ea8-407e-926d-72cc5d7e84fe', '497a64cf-825d-5e74-897b-521d219eeb4c', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('aefdff41-ded6-4f77-873d-e18faa40e6a5', null, 'EMP-AEFDFF41', 'Rehemat Ali', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('6047a7fe-d91c-5df2-bcf3-2071533440b8', 'aefdff41-ded6-4f77-873d-e18faa40e6a5', '1c535bf2-bab9-5916-8be5-6ae53137b214', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('b3107d9b-9a98-4346-9346-ef39f6614a4b', null, 'EMP-B3107D9B', 'Alam', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('4e5951ff-4e1e-5523-8e45-026c710fafb7', 'b3107d9b-9a98-4346-9346-ef39f6614a4b', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('8322cad9-7f0f-40bd-b97a-56f8952cf9dc', null, 'EMP-8322CAD9', 'Nasrat', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('d5a4d6c1-735c-5a4c-8d26-0208a56bb6e5', '8322cad9-7f0f-40bd-b97a-56f8952cf9dc', '2f8014fe-3e4e-5733-bafd-89fe0f0c1c54', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('868a8d79-8977-47ef-b0b6-8082741a0bb5', null, 'EMP-868A8D79', 'Gulfam', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('37f92b8b-d41f-58cd-ba86-969706900062', '868a8d79-8977-47ef-b0b6-8082741a0bb5', '1c535bf2-bab9-5916-8be5-6ae53137b214', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('09703178-b0f7-46cf-8be2-b4633213c129', null, 'EMP-09703178', 'Raj Sharma', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('e13f2c31-2568-528f-a8e4-27f6fecd459b', '09703178-b0f7-46cf-8be2-b4633213c129', '99030872-527f-58f3-9344-96b15573db61', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('0b1aa394-7f90-404c-abc3-76dce67d9ea7', null, 'EMP-0B1AA394', 'Farad', null, '88888888888', 'employee', 'Stylist', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870614/g_spirit_salon/production/staff_members/0b1aa394-7f90-404c-abc3-76dce67d9ea7/profile/0b1aa394-7f90-404c-abc3-76dce67d9ea7_profile_669cb51ea7.png', 'g_spirit_salon/production/staff_members/0b1aa394-7f90-404c-abc3-76dce67d9ea7/profile/0b1aa394-7f90-404c-abc3-76dce67d9ea7_profile_669cb51ea7', array[]::text[], 5, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-29T08:19:20.84+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('21fe9273-770b-51a1-bb07-59a3858bf7a2', '0b1aa394-7f90-404c-abc3-76dce67d9ea7', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-29T08:19:20.84+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('d4e52be5-0243-469e-9248-245a58bd42bb', null, 'EMP-D4E52BE5', 'Firoz', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-28T18:33:27.319+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('e8a03c87-1924-50e5-a610-b2e6712fc11a', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-28T18:33:27.319+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('dd198cfd-fb8c-410a-8c64-300f790dade2', 'dbd3c292-beaa-4136-929d-440775c0e2b2', 'EMP-DD198CFD', 'Priyanka Lokhande', 'priyanka@gmail.com', '8379832095', 'employee', 'Stylist', null, null, array['Haircut', 'Styling']::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('d4bd8e26-770e-5a35-91aa-c27af5037f38', 'dd198cfd-fb8c-410a-8c64-300f790dade2', '1c535bf2-bab9-5916-8be5-6ae53137b214', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.staff_members (id, user_profile_id, employee_code, full_name, email_address, phone_number, staff_type_code, job_title, profile_image_url, profile_image_public_id, specialties, rating, is_available, is_active, created_at, updated_at)
values ('efd51db1-fc96-4d8b-8c8d-9815fbac41ba', null, 'EMP-EFD51DB1', 'Tanjib', null, null, 'employee', 'Stylist', null, null, array[]::text[], 0, true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-29T07:06:09.883+00:00')
on conflict do nothing;

insert into salon_v2.staff_branch_assignments (id, staff_member_id, branch_id, working_start_time, working_end_time, is_primary, is_active, created_at, updated_at)
values ('aa49a466-7b44-5335-80b9-9719bad2629c', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '09:00:00', '21:00:00', true, true, '2026-10-27T10:08:48.813097+00:00', '2026-10-29T07:06:09.883+00:00')
on conflict do nothing;

insert into salon_v2.customers (id, auth_user_id, full_name, phone_number, email_address, date_of_birth, gender_code, profile_image_url, profile_image_public_id, preferred_services, notes, last_visit_at, visit_count, total_spent_amount, pending_amount, is_active, created_at, updated_at)
values ('087d6ab3-7325-432b-ac06-8d0b99a99390', 'a52ace51-81ae-46ee-8600-d4ed07588486', 'G-spirit Salon', '+917499129916', 'tejassasane7@gmail.com', null, 'male', null, null, array[]::text[], null, null, 0, 0, 0, true, '2026-10-24T11:21:36.190339+00:00', '2026-10-24T11:21:36.501481+00:00')
on conflict do nothing;

insert into salon_v2.customers (id, auth_user_id, full_name, phone_number, email_address, date_of_birth, gender_code, profile_image_url, profile_image_public_id, preferred_services, notes, last_visit_at, visit_count, total_spent_amount, pending_amount, is_active, created_at, updated_at)
values ('a0da7ad3-ca2a-4244-89e7-f5a53f99e75c', '06695b2e-6f5f-45bd-9e5d-fb2d41d75507', 'Demo', '+916987452164', 'nikopa6922@goldvester.com', '2026-10-04', 'male', null, null, array[]::text[], null, null, 0, 0, 0, true, '2026-10-24T11:29:15.092096+00:00', '2026-10-24T11:29:15.451751+00:00')
on conflict do nothing;

insert into salon_v2.customers (id, auth_user_id, full_name, phone_number, email_address, date_of_birth, gender_code, profile_image_url, profile_image_public_id, preferred_services, notes, last_visit_at, visit_count, total_spent_amount, pending_amount, is_active, created_at, updated_at)
values ('7363ccb5-f8b4-423f-9c49-a03b6889aefe', null, 'Anon Test Customer', '+919876549640', 'anontest@gmail.com', null, 'female', null, null, array[]::text[], null, null, 0, 0, 0, true, '2026-10-26T07:34:13.097388+00:00', '2026-10-26T07:34:13.097388+00:00')
on conflict do nothing;

insert into salon_v2.customers (id, auth_user_id, full_name, phone_number, email_address, date_of_birth, gender_code, profile_image_url, profile_image_public_id, preferred_services, notes, last_visit_at, visit_count, total_spent_amount, pending_amount, is_active, created_at, updated_at)
values ('0df9931f-a175-4700-acac-16ba711a9aa4', null, 'Anon Test Customer', '+919876511843', null, null, 'female', null, null, array[]::text[], 'Legacy duplicate email retained in migration audit: anontest@gmail.com', null, 0, 0, 0, true, '2026-10-26T07:39:27.7851+00:00', '2026-10-26T07:39:27.7851+00:00')
on conflict do nothing;

insert into salon_v2.customers (id, auth_user_id, full_name, phone_number, email_address, date_of_birth, gender_code, profile_image_url, profile_image_public_id, preferred_services, notes, last_visit_at, visit_count, total_spent_amount, pending_amount, is_active, created_at, updated_at)
values ('6d193fe1-e279-4c0a-9d98-9f91051f6331', '29a7dcc2-9d35-4deb-be67-6dc7d530a994', 'G-spirit Salon', '+917499129976', 'tejassasane880@gmail.com', '2000-02-22', 'male', null, null, array[]::text[], null, null, 0, 0, 0, true, '2026-10-26T08:33:55.503853+00:00', '2026-10-28T07:13:15.036537+00:00')
on conflict do nothing;

insert into salon_v2.customers (id, auth_user_id, full_name, phone_number, email_address, date_of_birth, gender_code, profile_image_url, profile_image_public_id, preferred_services, notes, last_visit_at, visit_count, total_spent_amount, pending_amount, is_active, created_at, updated_at)
values ('58cc4029-8137-4a0f-a014-8fb8d8a48af8', '2c10e790-0ffe-4d8e-a53e-acf3e206a3ac', 'hrushikesh more', '+918669505727', 'hrushikeshmore954@gmail.com', '2000-03-26', 'male', null, null, array[]::text[], null, null, 0, 0, 0, true, '2026-10-26T05:50:40.346522+00:00', '2026-10-28T15:25:40.237268+00:00')
on conflict do nothing;

insert into salon_v2.customers (id, auth_user_id, full_name, phone_number, email_address, date_of_birth, gender_code, profile_image_url, profile_image_public_id, preferred_services, notes, last_visit_at, visit_count, total_spent_amount, pending_amount, is_active, created_at, updated_at)
values ('810e8985-4b05-40f6-9da7-a71885ff547d', '4859f5ad-7b0d-46c1-aa74-804f0409e1d6', 'Rohini More', '+918888888888', 'rohinimore041075@gmail.com', '2020-07-06', 'female', null, null, array[]::text[], null, null, 0, 0, 0, true, '2026-10-28T17:41:53.639191+00:00', '2026-10-28T17:41:53.639191+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('c3204a00-493d-57ad-bfaf-ac5408870144', '(Wash Hair Cut)', 'hair_cut', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870566/g_spirit_salon/production/services/42b88c89-b142-51bb-a06e-9395ebfc8594/cover/42b88c89-b142-51bb-a06e-9395ebfc8594_cover_6ce9691731.jpg', 'g_spirit_salon/production/services/42b88c89-b142-51bb-a06e-9395ebfc8594/cover/42b88c89-b142-51bb-a06e-9395ebfc8594_cover_6ce9691731', 40, 'men', null, 2, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('8e86d586-cfaf-51ff-8e7a-3396491f0611', 'c3204a00-493d-57ad-bfaf-ac5408870144', 'Standard', 40, 180, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('49a86e9e-4f6e-5d8d-9467-17abf2815090', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 180, null, 40, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('5e8ee6dd-6a6f-5670-9e6a-76acc433b72e', 'Anti Dandruff Treatment', 'hair_treatment', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870567/g_spirit_salon/production/services/82205ab4-3b9e-533a-9b78-7cef4860de19/cover/82205ab4-3b9e-533a-9b78-7cef4860de19_cover_25dfac625d.jpg', 'g_spirit_salon/production/services/82205ab4-3b9e-533a-9b78-7cef4860de19/cover/82205ab4-3b9e-533a-9b78-7cef4860de19_cover_25dfac625d', 45, 'all', null, 19, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('dae6cca1-1996-595a-bc22-2313b6d333d7', '5e8ee6dd-6a6f-5670-9e6a-76acc433b72e', 'Standard', 45, 1200, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('5f931aa1-1a9d-555a-be5b-bc5d62e07a5b', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'dae6cca1-1996-595a-bc22-2313b6d333d7', 1200, null, 45, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('4123bbde-f4ff-5c2f-920d-4f0b9ad2451e', 'Anti Hair Fall', 'hair_treatment', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870568/g_spirit_salon/production/services/e5a29f79-f620-5a12-9454-5c3e4e9b061b/cover/e5a29f79-f620-5a12-9454-5c3e4e9b061b_cover_25dfac625d.jpg', 'g_spirit_salon/production/services/e5a29f79-f620-5a12-9454-5c3e4e9b061b/cover/e5a29f79-f620-5a12-9454-5c3e4e9b061b_cover_25dfac625d', 45, 'all', null, 20, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('69e3e7f9-8e09-559a-b12c-118775717180', '4123bbde-f4ff-5c2f-920d-4f0b9ad2451e', 'Standard', 45, 1200, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('2b2edbb3-625b-5004-925f-d4392152d5c4', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '69e3e7f9-8e09-559a-b12c-118775717180', 1200, null, 45, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('2d5e8e8e-882a-5b5a-bf9c-52a9d2d58ddf', 'Basic Clean Up/ Face Massage', 'skin_facial', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870569/g_spirit_salon/production/services/553f1005-b843-5355-887e-7be5509cf477/cover/553f1005-b843-5355-887e-7be5509cf477_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/553f1005-b843-5355-887e-7be5509cf477/cover/553f1005-b843-5355-887e-7be5509cf477_cover_e22fca6112', 30, 'all', null, 32, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('456b20db-01b7-56a2-99d6-98e051e764b2', '2d5e8e8e-882a-5b5a-bf9c-52a9d2d58ddf', 'Standard', 30, 350, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('43427584-cec2-5939-a377-a256f759123e', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '456b20db-01b7-56a2-99d6-98e051e764b2', 350, null, 30, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('ba824720-741c-5641-bd9c-511a2cc3dced', 'Beard Shape', 'beard_shave', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870570/g_spirit_salon/production/services/10e8431a-3905-5393-888d-1436f29c9c84/cover/10e8431a-3905-5393-888d-1436f29c9c84_cover_5b17d501cf.jpg', 'g_spirit_salon/production/services/10e8431a-3905-5393-888d-1436f29c9c84/cover/10e8431a-3905-5393-888d-1436f29c9c84_cover_5b17d501cf', 25, 'men', null, 12, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('7937a2d4-08c3-5e2c-8a52-fd2d43dd5109', 'ba824720-741c-5641-bd9c-511a2cc3dced', 'Standard', 25, 120, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('6b191505-115f-54f5-a562-8bbafd0d4c1d', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '7937a2d4-08c3-5e2c-8a52-fd2d43dd5109', 120, null, 25, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('be4ca75a-eff7-5a2b-b353-407736ceb20b', 'Blow Dry', 'hair_styling', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870572/g_spirit_salon/production/services/49d99f81-e91a-523b-bc5c-13b8ca8da966/cover/49d99f81-e91a-523b-bc5c-13b8ca8da966_cover_708c37decb.jpg', 'g_spirit_salon/production/services/49d99f81-e91a-523b-bc5c-13b8ca8da966/cover/49d99f81-e91a-523b-bc5c-13b8ca8da966_cover_708c37decb', 15, 'all', null, 9, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('c37ee0e7-0073-510d-a800-ae0d73062c50', 'be4ca75a-eff7-5a2b-b353-407736ceb20b', 'Standard', 15, 50, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('e12d6e51-9729-59d1-b4ff-44d7f08224e9', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'c37ee0e7-0073-510d-a800-ae0d73062c50', 50, null, 15, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('e76ab7fa-683a-5a2d-83ab-1cc8e6fca81e', 'Botox Treatment', 'hair_textures', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870573/g_spirit_salon/production/services/e80ff34c-ac14-51c0-9df1-17881fa9b55d/cover/e80ff34c-ac14-51c0-9df1-17881fa9b55d_cover_708c37decb.jpg', 'g_spirit_salon/production/services/e80ff34c-ac14-51c0-9df1-17881fa9b55d/cover/e80ff34c-ac14-51c0-9df1-17881fa9b55d_cover_708c37decb', 120, 'all', null, 26, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('ae7cbb35-fbfb-58d7-922f-c6962b6bea89', 'e76ab7fa-683a-5a2d-83ab-1cc8e6fca81e', 'Standard', 120, 2000, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('c0f635fa-ac52-5d79-86bf-06f3d2acd5fb', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'ae7cbb35-fbfb-58d7-922f-c6962b6bea89', 2000, null, 120, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('7ce61abd-ccee-580c-a43d-09fc40e08b09', 'Child Boys', 'hair_cut', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870575/g_spirit_salon/production/services/5e401101-bf8d-5170-8ab9-412d3da91ea1/cover/5e401101-bf8d-5170-8ab9-412d3da91ea1_cover_5b17d501cf.jpg', 'g_spirit_salon/production/services/5e401101-bf8d-5170-8ab9-412d3da91ea1/cover/5e401101-bf8d-5170-8ab9-412d3da91ea1_cover_5b17d501cf', 20, 'men', null, 4, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('544f7d09-0858-5b6b-9619-3937df1b79ba', '7ce61abd-ccee-580c-a43d-09fc40e08b09', 'Standard', 20, 130, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('aa64b259-4a32-5b83-85b1-43db2a8c1b15', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '544f7d09-0858-5b6b-9619-3937df1b79ba', 130, null, 20, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('4e8633ef-cf9f-579b-8dd3-bd435b682ac0', 'Child Girls', 'hair_cut', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870576/g_spirit_salon/production/services/fd70def0-2251-5a98-8fab-8954f2899078/cover/fd70def0-2251-5a98-8fab-8954f2899078_cover_708c37decb.jpg', 'g_spirit_salon/production/services/fd70def0-2251-5a98-8fab-8954f2899078/cover/fd70def0-2251-5a98-8fab-8954f2899078_cover_708c37decb', 25, 'women', null, 5, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('24c94946-55d7-554e-8199-b5d6ead8a592', '4e8633ef-cf9f-579b-8dd3-bd435b682ac0', 'Standard', 25, 150, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('a94a4979-6ec4-5519-8b7d-6d5eb3935ab2', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '24c94946-55d7-554e-8199-b5d6ead8a592', 150, null, 25, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('a6524a50-03a3-5b20-a2df-42ab58b3de80', 'Conditioning', 'hair_wash', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870577/g_spirit_salon/production/services/a08e68a2-824f-55e2-a6d5-7e91157bc98c/cover/a08e68a2-824f-55e2-a6d5-7e91157bc98c_cover_25dfac625d.jpg', 'g_spirit_salon/production/services/a08e68a2-824f-55e2-a6d5-7e91157bc98c/cover/a08e68a2-824f-55e2-a6d5-7e91157bc98c_cover_25dfac625d', 15, 'all', null, 7, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('6d52bb9e-a706-5d24-a879-60cc34b8e372', 'a6524a50-03a3-5b20-a2df-42ab58b3de80', 'Standard', 15, 80, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('1b4af537-094c-572e-9686-5327bb480f82', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '6d52bb9e-a706-5d24-a879-60cc34b8e372', 80, null, 15, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('2b9499ba-0d81-5033-b488-df4504c9ed0d', 'D-TAN', 'skin_facial', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870579/g_spirit_salon/production/services/13beb15f-6f30-5fd8-9fcd-189b2357c57e/cover/13beb15f-6f30-5fd8-9fcd-189b2357c57e_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/13beb15f-6f30-5fd8-9fcd-189b2357c57e/cover/13beb15f-6f30-5fd8-9fcd-189b2357c57e_cover_e22fca6112', 30, 'all', null, 36, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('fe9be707-c9fd-5fd7-8d15-a58cc70138e1', '2b9499ba-0d81-5033-b488-df4504c9ed0d', 'Standard', 30, 350, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('54f055ee-f2df-518f-8672-44c56ea09be9', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'fe9be707-c9fd-5fd7-8d15-a58cc70138e1', 350, null, 30, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('7431910f-fb4c-5c3d-b526-ffcfed781b2f', 'Face', 'bleach', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870580/g_spirit_salon/production/services/1e283e19-4857-566e-beea-606a6760767b/cover/1e283e19-4857-566e-beea-606a6760767b_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/1e283e19-4857-566e-beea-606a6760767b/cover/1e283e19-4857-566e-beea-606a6760767b_cover_e22fca6112', 20, 'all', null, 28, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('3bb90b5e-a352-5d7f-b4f4-b64ce889db95', '7431910f-fb4c-5c3d-b526-ffcfed781b2f', 'Standard', 20, 350, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('0777e333-6665-5a11-8bff-e4cf1df404e2', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '3bb90b5e-a352-5d7f-b4f4-b64ce889db95', 350, null, 20, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('88642f77-a094-54e5-b0fa-07b1a07fbd67', 'Facial Starting', 'skin_facial', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870581/g_spirit_salon/production/services/7c6041b8-56c4-593a-a10b-4a7f9c3b4131/cover/7c6041b8-56c4-593a-a10b-4a7f9c3b4131_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/7c6041b8-56c4-593a-a10b-4a7f9c3b4131/cover/7c6041b8-56c4-593a-a10b-4a7f9c3b4131_cover_e22fca6112', 60, 'all', null, 37, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('04614e5d-9203-561e-bf1d-ddc5c22d1cf0', '88642f77-a094-54e5-b0fa-07b1a07fbd67', 'Standard', 60, 800, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('4c397f88-a5ad-5ac2-9cba-a6577cda4a84', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '04614e5d-9203-561e-bf1d-ddc5c22d1cf0', 800, null, 60, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('438b5de1-eb76-550f-b705-ecd5d64845c8', 'Full Front/Full Back', 'bleach', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870582/g_spirit_salon/production/services/462371f2-7070-5d42-bdc4-277874b1719b/cover/462371f2-7070-5d42-bdc4-277874b1719b_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/462371f2-7070-5d42-bdc4-277874b1719b/cover/462371f2-7070-5d42-bdc4-277874b1719b_cover_e22fca6112', 30, 'all', null, 29, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('25d9bbf4-5f1d-5811-9d3d-e4549dbc33bf', '438b5de1-eb76-550f-b705-ecd5d64845c8', 'Standard', 30, 400, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('29347c11-06aa-51e3-9680-e5edbbce02bb', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '25d9bbf4-5f1d-5811-9d3d-e4549dbc33bf', 400, null, 30, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('4b6ac4f9-4c8f-502a-bb1b-af3c2fca0a11', 'Full Hand', 'bleach', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870584/g_spirit_salon/production/services/586c7ce9-b962-5eff-b6cf-b50dba98b472/cover/586c7ce9-b962-5eff-b6cf-b50dba98b472_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/586c7ce9-b962-5eff-b6cf-b50dba98b472/cover/586c7ce9-b962-5eff-b6cf-b50dba98b472_cover_e22fca6112', 30, 'all', null, 31, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('5ceaade2-3e6a-593b-a291-87b555175c17', '4b6ac4f9-4c8f-502a-bb1b-af3c2fca0a11', 'Standard', 30, 400, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('f65543e2-e09f-54fb-b402-66c1e112b669', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '5ceaade2-3e6a-593b-a291-87b555175c17', 400, null, 30, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('66e10a59-89b3-51e2-850d-65469609bd36', 'Hair Color (Full Hair Coloring)', 'colour', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870585/g_spirit_salon/production/services/6ba843ce-6f49-55dc-9d5e-89accd84f793/cover/6ba843ce-6f49-55dc-9d5e-89accd84f793_cover_4f390b0157.jpg', 'g_spirit_salon/production/services/6ba843ce-6f49-55dc-9d5e-89accd84f793/cover/6ba843ce-6f49-55dc-9d5e-89accd84f793_cover_4f390b0157', 60, 'all', null, 16, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('d21d67d0-6419-5993-bf4b-c0838182a671', '66e10a59-89b3-51e2-850d-65469609bd36', 'Standard', 60, 300, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('a7c86934-c234-5afc-b00d-9661e33db59f', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'd21d67d0-6419-5993-bf4b-c0838182a671', 300, null, 60, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('eb0f162b-e9ba-574d-aac7-b20454351921', 'Hair Oil Massage Steam & Wash Double', 'head_massage', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870586/g_spirit_salon/production/services/44d97026-0c61-507e-b4cb-39d05f3d51ed/cover/44d97026-0c61-507e-b4cb-39d05f3d51ed_cover_f6fe9ffc33.jpg', 'g_spirit_salon/production/services/44d97026-0c61-507e-b4cb-39d05f3d51ed/cover/44d97026-0c61-507e-b4cb-39d05f3d51ed_cover_f6fe9ffc33', 40, 'all', null, 15, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('3cf452b1-dd8c-5ac9-b3b5-61427857c0ef', 'eb0f162b-e9ba-574d-aac7-b20454351921', 'Standard', 40, 250, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('0352041a-5a2e-5123-a35c-d9f2661aefe2', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '3cf452b1-dd8c-5ac9-b3b5-61427857c0ef', 250, null, 40, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('c99c58f5-dced-5ca4-9c7f-506d4f707eef', 'Hair Spa', 'hair_spa', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870588/g_spirit_salon/production/services/26596717-0ed3-5576-85f8-afbd04b5ca11/cover/26596717-0ed3-5576-85f8-afbd04b5ca11_cover_f6fe9ffc33.jpg', 'g_spirit_salon/production/services/26596717-0ed3-5576-85f8-afbd04b5ca11/cover/26596717-0ed3-5576-85f8-afbd04b5ca11_cover_f6fe9ffc33', 60, 'all', null, 18, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('27a007f6-562a-5bce-a64e-b6cdf7a979cf', 'c99c58f5-dced-5ca4-9c7f-506d4f707eef', 'Standard', 60, 700, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('f774c051-7392-5069-ae0e-14bc02e59af5', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '27a007f6-562a-5bce-a64e-b6cdf7a979cf', 700, null, 60, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('f237a042-be21-558b-a45c-0a85a2224c72', 'Hair Styling (Ironing)', 'hair_styling', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870589/g_spirit_salon/production/services/1397fad1-67d3-5515-89dc-072b6aa0b7ec/cover/1397fad1-67d3-5515-89dc-072b6aa0b7ec_cover_708c37decb.jpg', 'g_spirit_salon/production/services/1397fad1-67d3-5515-89dc-072b6aa0b7ec/cover/1397fad1-67d3-5515-89dc-072b6aa0b7ec_cover_708c37decb', 30, 'all', null, 8, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('2700cfd3-c8d5-5a74-afd3-44cfe3dd081b', 'f237a042-be21-558b-a45c-0a85a2224c72', 'Standard', 30, 300, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('e8de5ec7-442e-51f8-b53b-683c2e3d6868', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '2700cfd3-c8d5-5a74-afd3-44cfe3dd081b', 300, null, 30, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('7703538d-6337-55b4-adcf-5b63b667b982', 'Half Front/Half Back', 'bleach', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870590/g_spirit_salon/production/services/cf36809f-b9fa-5c70-8a20-755b6ab5fb82/cover/cf36809f-b9fa-5c70-8a20-755b6ab5fb82_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/cf36809f-b9fa-5c70-8a20-755b6ab5fb82/cover/cf36809f-b9fa-5c70-8a20-755b6ab5fb82_cover_e22fca6112', 20, 'all', null, 30, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('71ad4725-63db-54e2-a53c-a53b65b78aef', '7703538d-6337-55b4-adcf-5b63b667b982', 'Standard', 20, 250, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('3f517a6c-8344-59ae-ac5a-8fa82d5d6e18', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '71ad4725-63db-54e2-a53c-a53b65b78aef', 250, null, 20, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('284fcac5-ec59-5959-bdbf-6491ea09ea09', 'Highlights', 'colour', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870591/g_spirit_salon/production/services/a4fa6db6-54bd-5029-aaf3-0a6e97c723af/cover/a4fa6db6-54bd-5029-aaf3-0a6e97c723af_cover_4f390b0157.jpg', 'g_spirit_salon/production/services/a4fa6db6-54bd-5029-aaf3-0a6e97c723af/cover/a4fa6db6-54bd-5029-aaf3-0a6e97c723af_cover_4f390b0157', 90, 'all', null, 17, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('6332a315-6fe6-5c5f-a0ed-460b1d862ff4', '284fcac5-ec59-5959-bdbf-6491ea09ea09', 'Standard', 90, 500, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('a9299e7c-cc00-5e55-a9fe-211dd46381f7', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '6332a315-6fe6-5c5f-a0ed-460b1d862ff4', 500, null, 90, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('02e88d61-7f89-5036-8cae-650c11464c52', 'Keratin Treatment', 'hair_textures', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870593/g_spirit_salon/production/services/cfeb112b-55fb-538e-a6d1-fcac439fd232/cover/cfeb112b-55fb-538e-a6d1-fcac439fd232_cover_708c37decb.jpg', 'g_spirit_salon/production/services/cfeb112b-55fb-538e-a6d1-fcac439fd232/cover/cfeb112b-55fb-538e-a6d1-fcac439fd232_cover_708c37decb', 120, 'all', null, 25, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('2f88149c-0aa8-507d-8676-88ac551cee01', '02e88d61-7f89-5036-8cae-650c11464c52', 'Standard', 120, 2000, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('5d0a2578-a271-5aac-9f9b-34412f3762d5', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '2f88149c-0aa8-507d-8676-88ac551cee01', 2000, null, 120, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'Men (Dry hair Cut)', 'hair_cut', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870594/g_spirit_salon/production/services/d0debccd-9821-5e0a-ab4a-6041f646f59d/cover/d0debccd-9821-5e0a-ab4a-6041f646f59d_cover_dd0c4a7fe9.jpg', 'g_spirit_salon/production/services/d0debccd-9821-5e0a-ab4a-6041f646f59d/cover/d0debccd-9821-5e0a-ab4a-6041f646f59d_cover_dd0c4a7fe9', 30, 'men', null, 1, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('fd7a4d80-cdee-5707-bf36-40205b0d1531', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'Standard', 30, 130, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('253dbb80-fc99-5152-a419-73761a4d89ad', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 130, null, 30, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('5755b78a-cd6e-5d3b-9c19-25021d828f17', 'Men Shampoo', 'hair_wash', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870595/g_spirit_salon/production/services/b14df3b8-105f-555f-bf70-8910c30d1424/cover/b14df3b8-105f-555f-bf70-8910c30d1424_cover_25dfac625d.jpg', 'g_spirit_salon/production/services/b14df3b8-105f-555f-bf70-8910c30d1424/cover/b14df3b8-105f-555f-bf70-8910c30d1424_cover_25dfac625d', 15, 'men', null, 6, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('b34c8cd0-3560-5f79-9af3-45bc261cb159', '5755b78a-cd6e-5d3b-9c19-25021d828f17', 'Standard', 15, 50, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('a746a6ce-fc56-52b7-a9a4-9c642ccec653', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'b34c8cd0-3560-5f79-9af3-45bc261cb159', 50, null, 15, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('b36e6252-2efa-5d2c-b44c-4bab2c1320ab', 'Nano Plastia Treatment', 'hair_textures', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870596/g_spirit_salon/production/services/10118db3-a20f-542c-8156-cfa4673208a8/cover/10118db3-a20f-542c-8156-cfa4673208a8_cover_708c37decb.jpg', 'g_spirit_salon/production/services/10118db3-a20f-542c-8156-cfa4673208a8/cover/10118db3-a20f-542c-8156-cfa4673208a8_cover_708c37decb', 150, 'all', null, 27, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('a4524e49-abf1-5177-b7bf-6ffef451a394', 'b36e6252-2efa-5d2c-b44c-4bab2c1320ab', 'Standard', 150, 2000, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('bcc049f9-dd04-54b2-b796-93f373670dbb', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'a4524e49-abf1-5177-b7bf-6ffef451a394', 2000, null, 150, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('7be078a0-e2fa-5464-a1dd-8d219848ecfe', 'Oxylife Tan Cleanup', 'skin_facial', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870598/g_spirit_salon/production/services/b488c612-45fd-58c8-8b2d-9bce2aaefd02/cover/b488c612-45fd-58c8-8b2d-9bce2aaefd02_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/b488c612-45fd-58c8-8b2d-9bce2aaefd02/cover/b488c612-45fd-58c8-8b2d-9bce2aaefd02_cover_e22fca6112', 45, 'all', null, 35, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('e5ced77e-d9ec-50e9-bf6a-43f0fa0ed3a0', '7be078a0-e2fa-5464-a1dd-8d219848ecfe', 'Standard', 45, 700, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('b55fca46-473f-5b5b-962e-b398a57ab828', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'e5ced77e-d9ec-50e9-bf6a-43f0fa0ed3a0', 700, null, 45, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('56f585db-e65d-504a-9a62-6f7078bd4c23', 'Perming', 'hair_textures', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870599/g_spirit_salon/production/services/8d9c4b6d-3b7e-5699-8a04-7ecb4e41776e/cover/8d9c4b6d-3b7e-5699-8a04-7ecb4e41776e_cover_4f390b0157.jpg', 'g_spirit_salon/production/services/8d9c4b6d-3b7e-5699-8a04-7ecb4e41776e/cover/8d9c4b6d-3b7e-5699-8a04-7ecb4e41776e_cover_4f390b0157', 120, 'all', null, 24, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('4f5efa60-c5d6-5ddf-81ed-ca952133dbc2', '56f585db-e65d-504a-9a62-6f7078bd4c23', 'Standard', 120, 2000, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('709a3fb1-f81d-5a12-b1ac-e7437e1585cd', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '4f5efa60-c5d6-5ddf-81ed-ca952133dbc2', 2000, null, 120, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('d1625cd6-2e7d-5004-b66d-178adc9eea1e', 'Rebonding', 'hair_textures', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870600/g_spirit_salon/production/services/f8a231d4-5aba-562b-9a09-5d0d8aef9f76/cover/f8a231d4-5aba-562b-9a09-5d0d8aef9f76_cover_708c37decb.jpg', 'g_spirit_salon/production/services/f8a231d4-5aba-562b-9a09-5d0d8aef9f76/cover/f8a231d4-5aba-562b-9a09-5d0d8aef9f76_cover_708c37decb', 150, 'all', null, 23, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('9977ad6d-23d7-5eb1-8c69-264f5f13fa69', 'd1625cd6-2e7d-5004-b66d-178adc9eea1e', 'Standard', 150, 2500, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('a1d9cbd5-0a77-5bc9-96b2-ff7fbafcc7f9', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '9977ad6d-23d7-5eb1-8c69-264f5f13fa69', 2500, null, 150, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('b8aadbb0-c062-50c7-a99a-18756756e407', 'Regular Oil Head Massage', 'head_massage', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870602/g_spirit_salon/production/services/b7772e49-40ca-54c6-ab0f-44c09700fd6e/cover/b7772e49-40ca-54c6-ab0f-44c09700fd6e_cover_f6fe9ffc33.jpg', 'g_spirit_salon/production/services/b7772e49-40ca-54c6-ab0f-44c09700fd6e/cover/b7772e49-40ca-54c6-ab0f-44c09700fd6e_cover_f6fe9ffc33', 20, 'all', null, 13, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('63b77628-9426-5263-8007-4bac0235d26c', 'b8aadbb0-c062-50c7-a99a-18756756e407', 'Standard', 20, 100, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('fce5fd27-9bdc-53a9-b921-b7c4c21e22ec', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '63b77628-9426-5263-8007-4bac0235d26c', 100, null, 20, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('5e68b0ca-f8df-5ed4-a5e6-0437e361e072', 'Shaving', 'beard_shave', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870603/g_spirit_salon/production/services/a94c10aa-01c3-50a8-a6da-087585e5d180/cover/a94c10aa-01c3-50a8-a6da-087585e5d180_cover_ed2df0a78e.jpg', 'g_spirit_salon/production/services/a94c10aa-01c3-50a8-a6da-087585e5d180/cover/a94c10aa-01c3-50a8-a6da-087585e5d180_cover_ed2df0a78e', 20, 'men', null, 10, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('f49de0c6-6f58-5952-82bd-45c1575af4ff', '5e68b0ca-f8df-5ed4-a5e6-0437e361e072', 'Standard', 20, 100, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('505f35ec-e22a-5144-b5d3-55f5f9f4934c', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'f49de0c6-6f58-5952-82bd-45c1575af4ff', 100, null, 20, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('f2454a86-ddcf-5488-8f8c-04813269e4dc', 'Smoothning', 'hair_textures', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870604/g_spirit_salon/production/services/29a6b30a-cd01-5b2a-a0fc-b04a8bc69cf9/cover/29a6b30a-cd01-5b2a-a0fc-b04a8bc69cf9_cover_708c37decb.jpg', 'g_spirit_salon/production/services/29a6b30a-cd01-5b2a-a0fc-b04a8bc69cf9/cover/29a6b30a-cd01-5b2a-a0fc-b04a8bc69cf9_cover_708c37decb', 120, 'all', null, 21, true, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('6ffeb62d-0359-50c6-891a-835c87aef27c', 'f2454a86-ddcf-5488-8f8c-04813269e4dc', 'Standard', 120, 1000, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('df07c3f0-9762-5304-a869-66c20cc81f4e', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '6ffeb62d-0359-50c6-891a-835c87aef27c', 1000, null, 120, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('2ec421dd-6984-5ef2-9a26-056bed352877', 'Straightening', 'hair_textures', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870606/g_spirit_salon/production/services/3e76a723-1326-50e1-9f09-7b77731dab32/cover/3e76a723-1326-50e1-9f09-7b77731dab32_cover_708c37decb.jpg', 'g_spirit_salon/production/services/3e76a723-1326-50e1-9f09-7b77731dab32/cover/3e76a723-1326-50e1-9f09-7b77731dab32_cover_708c37decb', 120, 'all', null, 22, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('943b20d8-df31-587d-bc14-43614b680e9b', '2ec421dd-6984-5ef2-9a26-056bed352877', 'Standard', 120, 1000, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('ea68f0b3-24c5-5455-b50e-1b6f833a7126', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '943b20d8-df31-587d-bc14-43614b680e9b', 1000, null, 120, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('4da50689-9517-5a80-bb40-b84463ab51d4', 'Tan Clear Tan Cleanup', 'skin_facial', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870607/g_spirit_salon/production/services/3937f260-ac71-5f8c-8463-f7882cc97263/cover/3937f260-ac71-5f8c-8463-f7882cc97263_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/3937f260-ac71-5f8c-8463-f7882cc97263/cover/3937f260-ac71-5f8c-8463-f7882cc97263_cover_e22fca6112', 40, 'all', null, 34, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('cad00814-7ce4-59ba-909b-6cf266bbe823', '4da50689-9517-5a80-bb40-b84463ab51d4', 'Standard', 40, 550, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('21d8b28b-0bd4-5ed3-82ba-13c8e8a8a061', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'cad00814-7ce4-59ba-909b-6cf266bbe823', 550, null, 40, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('0f73b965-ff49-58cb-a594-92794fbb8146', 'Treaming', 'beard_shave', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870608/g_spirit_salon/production/services/69ebfdb0-537d-51ea-bd97-5ed1e4ef1cd6/cover/69ebfdb0-537d-51ea-bd97-5ed1e4ef1cd6_cover_6ce9691731.jpg', 'g_spirit_salon/production/services/69ebfdb0-537d-51ea-bd97-5ed1e4ef1cd6/cover/69ebfdb0-537d-51ea-bd97-5ed1e4ef1cd6_cover_6ce9691731', 15, 'men', null, 11, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('1c785095-4813-54f9-808d-61665c6eeb41', '0f73b965-ff49-58cb-a594-92794fbb8146', 'Standard', 15, 80, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('d188dad8-c354-58f7-a53c-01ebc3737176', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '1c785095-4813-54f9-808d-61665c6eeb41', 80, null, 15, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('86e0e06c-5b0d-5f50-a1b8-0d6cb7f95d2f', 'VLCC Massage', 'skin_facial', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870609/g_spirit_salon/production/services/bc9bfd4c-2093-5264-89cc-6ebc0f714883/cover/bc9bfd4c-2093-5264-89cc-6ebc0f714883_cover_e22fca6112.jpg', 'g_spirit_salon/production/services/bc9bfd4c-2093-5264-89cc-6ebc0f714883/cover/bc9bfd4c-2093-5264-89cc-6ebc0f714883_cover_e22fca6112', 35, 'all', null, 33, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('d0dd9444-ff99-590f-9534-5150e935591f', '86e0e06c-5b0d-5f50-a1b8-0d6cb7f95d2f', 'Standard', 35, 400, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('e6ffc3d1-c63a-574e-bb43-5da2a0d95aef', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'd0dd9444-ff99-590f-9534-5150e935591f', 400, null, 35, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('86d02ace-8391-5918-82e7-6ac78b6b9238', 'With Machine Single', 'head_massage', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870611/g_spirit_salon/production/services/192902a6-6dca-526c-bb6f-4c2542d0bfbb/cover/192902a6-6dca-526c-bb6f-4c2542d0bfbb_cover_f6fe9ffc33.jpg', 'g_spirit_salon/production/services/192902a6-6dca-526c-bb6f-4c2542d0bfbb/cover/192902a6-6dca-526c-bb6f-4c2542d0bfbb_cover_f6fe9ffc33', 30, 'all', null, 14, false, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('a98dd30a-81d6-5624-baef-9b1252b56816', '86d02ace-8391-5918-82e7-6ac78b6b9238', 'Standard', 30, 200, 'fixed', null, null, 0, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('5bfa1da1-57ba-51d0-bc37-b8acf4f27e31', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'a98dd30a-81d6-5624-baef-9b1252b56816', 200, null, 30, true, '2026-10-23T18:10:32.642952+00:00', '2026-10-23T18:13:12.255889+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('27dae12c-ddc3-54f3-87e3-c9aa9659b77a', 'Styleist Haircut', 'hair_cut', null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870612/g_spirit_salon/production/services/1190b67f-d280-52be-9dbb-191d96eabab4/cover/1190b67f-d280-52be-9dbb-191d96eabab4_cover_ed2df0a78e.jpg', 'g_spirit_salon/production/services/1190b67f-d280-52be-9dbb-191d96eabab4/cover/1190b67f-d280-52be-9dbb-191d96eabab4_cover_ed2df0a78e', 45, 'all', null, 3, true, false, '2026-10-23T18:10:32.642952+00:00', '2026-10-29T18:36:34.915+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('f19915c8-c012-51f8-a271-bc067945fcc5', '27dae12c-ddc3-54f3-87e3-c9aa9659b77a', 'Standard', 45, 600, 'fixed', null, null, 0, false, '2026-10-23T18:10:32.642952+00:00', '2026-10-29T18:36:34.915+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('2f2d774a-afe3-53d5-8138-f5e8c5929c7b', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'f19915c8-c012-51f8-a271-bc067945fcc5', 600, null, 45, false, '2026-10-23T18:10:32.642952+00:00', '2026-10-29T18:36:34.915+00:00')
on conflict do nothing;

insert into salon_v2.services (id, name, category_code, description, cover_image_url, cover_image_public_id, default_duration_minutes, gender_applicability_code, badge_text, display_order, is_featured, is_active, created_at, updated_at)
values ('f207c478-40f2-5b8e-a954-11ef79d5c056', 'Hair colour', 'colour', '', null, null, 60, 'men', null, 37, false, true, '2026-10-29T18:39:10.415768+00:00', '2026-10-29T18:39:10.415768+00:00')
on conflict do nothing;

insert into salon_v2.service_variants (id, service_id, name, duration_minutes, default_price_amount, price_type_code, maximum_price_amount, price_notes, display_order, is_active, created_at, updated_at)
values ('4e3aa942-6ef2-5d2e-8a92-deb09b42945e', 'f207c478-40f2-5b8e-a954-11ef79d5c056', 'Standard', 60, 300, 'fixed', 2500, null, 0, true, '2026-10-29T18:39:10.415768+00:00', '2026-10-29T18:39:10.415768+00:00')
on conflict do nothing;

insert into salon_v2.branch_service_prices (id, branch_id, service_variant_id, price_amount, maximum_price_amount, duration_minutes, is_available, created_at, updated_at)
values ('09231e3c-05cc-5328-b64b-0094c3f4149e', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '4e3aa942-6ef2-5d2e-8a92-deb09b42945e', 300, 2500, 60, true, '2026-10-29T18:39:10.415768+00:00', '2026-10-29T18:39:10.415768+00:00')
on conflict do nothing;

insert into salon_v2.expenses (id, branch_id, staff_member_id, expense_number, expense_type_code, title, category_code, amount, expense_date, payment_status_code, notes, deferred_to_month, created_at, updated_at)
values ('b7a7abef-2098-4da4-b214-7900882970d6', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '998d0b67-53c5-4986-9256-aa394a6f2a9a', 'LEGACY-SEXP-B7A7ABEF', 'staff_reimbursement', 'Krushna Kashid - Food / Meals', 'food_meals', 100, '2026-10-28', 'paid', null, null, '2026-10-28T13:30:05.824463+00:00', '2026-10-28T13:30:05.824463+00:00')
on conflict do nothing;

insert into salon_v2.expenses (id, branch_id, staff_member_id, expense_number, expense_type_code, title, category_code, amount, expense_date, payment_status_code, notes, deferred_to_month, created_at, updated_at)
values ('a0007f75-4382-480b-9dda-c1b730874579', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'LEGACY-SEXP-A0007F75', 'staff_reimbursement', 'Firoz - Food / Meals', 'food_meals', 10, '2026-10-28', 'paid', null, '2026-11-01', '2026-10-28T18:24:52.368348+00:00', '2026-10-30T16:04:26.645382+00:00')
on conflict do nothing;

insert into salon_v2.staff_settlements (id, branch_id, staff_member_id, settlement_month, expense_amount, credit_deduction_amount, net_settlement_amount, status_code, settled_at, settled_by_user_profile_id, notes, created_at, updated_at)
values ('1d0ca62b-3c13-45de-9a37-3a2b6b4b8df8', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'd4e52be5-0243-469e-9248-245a58bd42bb', '2026-10-01', 10, 0, -10, 'paid', '2026-10-30T16:04:26.645382+00:00', 'e2d9c196-3590-4ab6-9377-a2e690b514a7', 'Migrated from payment_tally_settlements', '2026-10-30T16:04:26.645382+00:00', '2026-10-30T16:04:26.645382+00:00')
on conflict do nothing;

insert into salon_v2.staff_attendance (id, branch_id, staff_member_id, attendance_date, punch_in_at, status_code, approval_status_code, approved_by_user_profile_id, approved_at, notes, created_at, updated_at)
values ('dde034be-8f4b-4ef2-b35c-15d29b39d973', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '0b1aa394-7f90-404c-abc3-76dce67d9ea7', '2026-10-29', '2026-10-29 02:00 PM +05:30', 'present', 'approved', 'e2d9c196-3590-4ab6-9377-a2e690b514a7', '2026-10-29T08:30:00.821+00:00', 'Manual manager entry', '2026-10-29T08:29:43.962829+00:00', '2026-10-29T08:30:00.821+00:00')
on conflict do nothing;

insert into salon_v2.staff_attendance (id, branch_id, staff_member_id, attendance_date, punch_in_at, status_code, approval_status_code, approved_by_user_profile_id, approved_at, notes, created_at, updated_at)
values ('53a1956a-c379-4287-babf-bd0bc628a1d4', '1c535bf2-bab9-5916-8be5-6ae53137b214', 'dd198cfd-fb8c-410a-8c64-300f790dade2', '2026-10-31', '2026-10-31 03:27 PM +05:30', 'present', 'pending', null, null, null, '2026-10-31T09:57:39.717137+00:00', '2026-10-31T09:57:36.504+00:00')
on conflict do nothing;

insert into salon_v2.hero_banners (id, branch_id, title, headline, subtitle, badge_text, desktop_image_url, desktop_image_public_id, mobile_image_url, mobile_image_public_id, call_to_action_text, call_to_action_url, starts_at, ends_at, display_order, is_active, created_at, updated_at)
values ('948fa0c1-a662-4878-9e09-0a59f7151b74', null, 'G-Spirit Salon VIP', '', '', '', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870544/g_spirit_salon/production/hero_banners/948fa0c1-a662-4878-9e09-0a59f7151b74/desktop/948fa0c1-a662-4878-9e09-0a59f7151b74_desktop_1beb082827.jpg', 'g_spirit_salon/production/hero_banners/948fa0c1-a662-4878-9e09-0a59f7151b74/desktop/948fa0c1-a662-4878-9e09-0a59f7151b74_desktop_1beb082827', null, null, '', '/services', null, null, 0, true, '2026-11-03T07:50:13.63466+00:00', '2026-11-03T07:50:13.63466+00:00')
on conflict do nothing;

insert into salon_v2.hero_banners (id, branch_id, title, headline, subtitle, badge_text, desktop_image_url, desktop_image_public_id, mobile_image_url, mobile_image_public_id, call_to_action_text, call_to_action_url, starts_at, ends_at, display_order, is_active, created_at, updated_at)
values ('f9a139c7-b788-41c4-871b-7a3f50681999', null, 'G-Spirit Salon Fire Haircut', '', '', '', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870546/g_spirit_salon/production/hero_banners/f9a139c7-b788-41c4-871b-7a3f50681999/desktop/f9a139c7-b788-41c4-871b-7a3f50681999_desktop_c7953e175e.jpg', 'g_spirit_salon/production/hero_banners/f9a139c7-b788-41c4-871b-7a3f50681999/desktop/f9a139c7-b788-41c4-871b-7a3f50681999_desktop_c7953e175e', null, null, '', '/services', null, null, 1, true, '2026-11-03T07:50:13.63466+00:00', '2026-11-03T07:50:13.63466+00:00')
on conflict do nothing;

insert into salon_v2.hero_banners (id, branch_id, title, headline, subtitle, badge_text, desktop_image_url, desktop_image_public_id, mobile_image_url, mobile_image_public_id, call_to_action_text, call_to_action_url, starts_at, ends_at, display_order, is_active, created_at, updated_at)
values ('76408f0f-5fe0-42e1-9a46-f2515929b8d0', null, 'G-Spirit Salon Hair Styling', '', '', '', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870547/g_spirit_salon/production/hero_banners/76408f0f-5fe0-42e1-9a46-f2515929b8d0/desktop/76408f0f-5fe0-42e1-9a46-f2515929b8d0_desktop_e1f34419b8.jpg', 'g_spirit_salon/production/hero_banners/76408f0f-5fe0-42e1-9a46-f2515929b8d0/desktop/76408f0f-5fe0-42e1-9a46-f2515929b8d0_desktop_e1f34419b8', null, null, '', '/services', null, null, 2, true, '2026-11-03T07:50:13.63466+00:00', '2026-11-03T07:50:13.63466+00:00')
on conflict do nothing;

insert into salon_v2.promotional_banners (id, title, image_url, image_public_id, cloudinary_asset_id, alt_text, display_order, is_active, created_at, updated_at)
values ('6fe5f9a7-9797-41a9-b75c-91bb29032086', 'G-Spirit Team - Teamwork is the Key to Success', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870549/g_spirit_salon/production/promotional_banners/6fe5f9a7-9797-41a9-b75c-91bb29032086/image/6fe5f9a7-9797-41a9-b75c-91bb29032086_image_c585f2017a.png', 'g_spirit_salon/production/promotional_banners/6fe5f9a7-9797-41a9-b75c-91bb29032086/image/6fe5f9a7-9797-41a9-b75c-91bb29032086_image_c585f2017a', '2f826f507d4d989f56b973ec561de4eb', 'G-Spirit Team - Teamwork is the Key to Success', 0, true, '2026-11-03T07:57:21.790627+00:00', '2026-11-03T07:57:21.790627+00:00')
on conflict do nothing;

insert into salon_v2.promotional_banners (id, title, image_url, image_public_id, cloudinary_asset_id, alt_text, display_order, is_active, created_at, updated_at)
values ('4d589007-0d19-442e-b035-357176ea64bb', 'Since 1930 - Tradition of 5 Generations in Talegaon', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870551/g_spirit_salon/production/promotional_banners/4d589007-0d19-442e-b035-357176ea64bb/image/4d589007-0d19-442e-b035-357176ea64bb_image_c017fda45c.png', 'g_spirit_salon/production/promotional_banners/4d589007-0d19-442e-b035-357176ea64bb/image/4d589007-0d19-442e-b035-357176ea64bb_image_c017fda45c', '221d558f4ae7a320f8bef9cc74460722', 'Since 1930 - Tradition of 5 Generations in Talegaon', 1, true, '2026-11-03T07:57:21.790627+00:00', '2026-11-03T07:57:21.790627+00:00')
on conflict do nothing;

insert into salon_v2.promotional_banners (id, title, image_url, image_public_id, cloudinary_asset_id, alt_text, display_order, is_active, created_at, updated_at)
values ('0f107369-7219-4f8c-b7a6-8be3a9d2e622', 'Your Personal Stylist - Professional Retail & Styling', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870552/g_spirit_salon/production/promotional_banners/0f107369-7219-4f8c-b7a6-8be3a9d2e622/image/0f107369-7219-4f8c-b7a6-8be3a9d2e622_image_79da2779a4.png', 'g_spirit_salon/production/promotional_banners/0f107369-7219-4f8c-b7a6-8be3a9d2e622/image/0f107369-7219-4f8c-b7a6-8be3a9d2e622_image_79da2779a4', 'cb696b1f37304de65024e99e24cd902b', 'Your Personal Stylist - Professional Retail & Styling', 2, true, '2026-11-03T07:57:21.790627+00:00', '2026-11-03T07:57:21.790627+00:00')
on conflict do nothing;

insert into salon_v2.salon_spaces (id, name, description, cover_image_url, cover_image_public_id, cloudinary_asset_id, alt_text, icon_code, display_order, is_active, created_at, updated_at)
values ('808ff885-3e80-450a-b0bf-db29201cbd17', 'Styling Arena', 'Ergonomic hydraulic chairs, ambient vanity mirrors & daylight illumination', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870554/g_spirit_salon/production/salon_spaces/808ff885-3e80-450a-b0bf-db29201cbd17/cover/808ff885-3e80-450a-b0bf-db29201cbd17_cover_316258a44f.jpg', 'g_spirit_salon/production/salon_spaces/808ff885-3e80-450a-b0bf-db29201cbd17/cover/808ff885-3e80-450a-b0bf-db29201cbd17_cover_316258a44f', 'b804811e4a4f7efbff302743beb39092', 'Styling Arena', 'Scissors', 0, true, '2026-11-03T07:50:14.892938+00:00', '2026-11-03T07:50:14.892938+00:00')
on conflict do nothing;

insert into salon_v2.salon_spaces (id, name, description, cover_image_url, cover_image_public_id, cloudinary_asset_id, alt_text, icon_code, display_order, is_active, created_at, updated_at)
values ('29d3218c-4ebd-4a23-839d-4ef9c77405c0', 'Executive Floor', 'Spacious styling stations, professional styling trolleys & air-conditioned lounge', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870555/g_spirit_salon/production/salon_spaces/29d3218c-4ebd-4a23-839d-4ef9c77405c0/cover/29d3218c-4ebd-4a23-839d-4ef9c77405c0_cover_80dc463273.jpg', 'g_spirit_salon/production/salon_spaces/29d3218c-4ebd-4a23-839d-4ef9c77405c0/cover/29d3218c-4ebd-4a23-839d-4ef9c77405c0_cover_80dc463273', '8163f491299898f8a1e07a74bb7577be', 'Executive Floor', 'Droplets', 1, true, '2026-11-03T07:50:14.892938+00:00', '2026-11-03T07:50:14.892938+00:00')
on conflict do nothing;

insert into salon_v2.salon_spaces (id, name, description, cover_image_url, cover_image_public_id, cloudinary_asset_id, alt_text, icon_code, display_order, is_active, created_at, updated_at)
values ('1a661165-a080-4cac-99fc-6d351872c916', 'Storefront & Entrance', 'Signature G-Spirit facade, glass entrance & welcoming reception lounge', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870557/g_spirit_salon/production/salon_spaces/1a661165-a080-4cac-99fc-6d351872c916/cover/1a661165-a080-4cac-99fc-6d351872c916_cover_7a38819fb1.jpg', 'g_spirit_salon/production/salon_spaces/1a661165-a080-4cac-99fc-6d351872c916/cover/1a661165-a080-4cac-99fc-6d351872c916_cover_7a38819fb1', 'b5e940a6146a9b4467d3f0d2612980b5', 'Storefront & Entrance', 'Crown', 2, true, '2026-11-03T07:50:14.892938+00:00', '2026-11-03T07:50:14.892938+00:00')
on conflict do nothing;

insert into salon_v2.salon_spaces (id, name, description, cover_image_url, cover_image_public_id, cloudinary_asset_id, alt_text, icon_code, display_order, is_active, created_at, updated_at)
values ('69650642-495c-4725-8c3e-09384783b69d', 'Honors & Boutique', 'Prestigious industry awards, sacred blessing shrine & professional product showcase', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870558/g_spirit_salon/production/salon_spaces/69650642-495c-4725-8c3e-09384783b69d/cover/69650642-495c-4725-8c3e-09384783b69d_cover_518395eea3.jpg', 'g_spirit_salon/production/salon_spaces/69650642-495c-4725-8c3e-09384783b69d/cover/69650642-495c-4725-8c3e-09384783b69d_cover_518395eea3', '6c3bd98f6375393f5207c2175081437e', 'Honors & Boutique', 'Award', 3, true, '2026-11-03T07:50:14.892938+00:00', '2026-11-03T07:50:14.892938+00:00')
on conflict do nothing;

insert into salon_v2.director_profiles (id, full_name, designation, tag_text, experience_label, biography, profile_image_url, profile_image_public_id, cloudinary_asset_id, whatsapp_url, instagram_url, facebook_url, youtube_url, statistics_json, updated_at)
values ('081827db-2bad-5e5c-9fbd-042ff9a784ca', 'Gaurav C. Shinde', 'Salon Director & Creative Hair Specialist', 'FOUNDER & DIRECTOR', '8+ Years of Artistry', 'Guided by over 8 years of devotion to luxury hair architecture, precision styling, and personalized grooming therapies, Gaurav established G-Spirit Salon to deliver an unmatched standard of artistry and hospitality.', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870548/g_spirit_salon/production/director_profiles/081827db-2bad-5e5c-9fbd-042ff9a784ca/profile/081827db-2bad-5e5c-9fbd-042ff9a784ca_profile_f9a7f0908f.jpg', 'g_spirit_salon/production/director_profiles/081827db-2bad-5e5c-9fbd-042ff9a784ca/profile/081827db-2bad-5e5c-9fbd-042ff9a784ca_profile_f9a7f0908f', 'c0971b1c40c899ee6ea6f03d23c29e05', 'https://wa.me/918408018194', 'https://www.instagram.com/g_spirit_unisex_salon_?vrfl=YjlqYW9vZXc1dnA1', 'https://www.facebook.com/share/1Dvy9FmXJs/', 'https://youtube.com/@gspiritunisexsalon1737?si=35YObzzTzMtbh4-0', '[{"value":"8+","label":"Years of experience"},{"value":"5.0","label":"Client rating"},{"value":"6","label":"Salon locations"},{"value":"100%","label":"Certified"}]'::jsonb, '2026-10-29T10:40:35.629+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('11111111-2222-4333-8444-555555555501', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'c3204a00-493d-57ad-bfaf-ac5408870144', 'Caramel Balayage Transformation', 'hair_transformation', 'Seamless hand-painted warm caramel highlights with dimensional root shadow.', 3499, 'before_after', null, null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870619/g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555501/before/11111111-2222-4333-8444-555555555501_before_809327e305.jpg', 'g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555501/before/11111111-2222-4333-8444-555555555501_before_809327e305', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870621/g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555501/after/11111111-2222-4333-8444-555555555501_after_14d77006c5.jpg', 'g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555501/after/11111111-2222-4333-8444-555555555501_after_14d77006c5', null, 0, true, '2026-10-26T16:23:17.242796+00:00', '2026-10-26T16:23:17.242796+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('11111111-2222-4333-8444-555555555503', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '4e8633ef-cf9f-579b-8dd3-bd435b682ac0', 'Keratin Glass Hair Treatment', 'texture_smoothing', 'Intense anti-frizz smoothing ritual delivering mirror-shine hydration for 4 months.', 4999, 'before_after', null, null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870622/g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555503/before/11111111-2222-4333-8444-555555555503_before_8190aa2c62.jpg', 'g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555503/before/11111111-2222-4333-8444-555555555503_before_8190aa2c62', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870624/g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555503/after/11111111-2222-4333-8444-555555555503_after_b2ec2f5797.jpg', 'g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555503/after/11111111-2222-4333-8444-555555555503_after_b2ec2f5797', null, 0, true, '2026-10-26T16:23:17.242796+00:00', '2026-10-26T16:23:17.242796+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('11111111-2222-4333-8444-555555555504', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '7ce61abd-ccee-580c-a43d-09fc40e08b09', 'Honey Blonde Luminous Waves', 'styling_waves', 'Bouncy, sun-drenched dimensional curls finished with high-gloss Moroccan argan serum.', 1499, 'single_image', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870625/g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555504/before/11111111-2222-4333-8444-555555555504_before_017eaca361.jpg', 'g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555504/before/11111111-2222-4333-8444-555555555504_before_017eaca361', null, null, null, null, null, 0, true, '2026-10-26T16:23:17.242796+00:00', '2026-10-26T16:23:17.242796+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('11111111-2222-4333-8444-555555555505', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '27dae12c-ddc3-54f3-87e3-c9aa9659b77a', 'HydraFacial Dewy Skin Radiance', 'skin_rituals', 'Vortex deep pore extraction, lactic exfoliation, and multi-peptide antioxidant infusion.', 2999, 'before_after', null, null, 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870627/g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555505/before/11111111-2222-4333-8444-555555555505_before_669f047102.jpg', 'g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555505/before/11111111-2222-4333-8444-555555555505_before_669f047102', 'https://images.unsplash.com/photo-1512290900673-70020016a2a2?w=900&auto=format&fit=crop&q=85', 'external/a006aba174333ef3c1dc', null, 0, true, '2026-10-26T16:23:17.242796+00:00', '2026-10-26T16:23:17.242796+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('11111111-2222-4333-8444-555555555506', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'French Bob & Curtain Fringe', 'precision_cuts', 'Effortless Parisian blunt bob sculpted right at the jawline with wispy cheekbone curtain bangs.', 1299, 'single_image', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870659/g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555506/before/11111111-2222-4333-8444-555555555506_before_5fc72f62f2.jpg', 'g_spirit_salon/production/style_showcase_items/11111111-2222-4333-8444-555555555506/before/11111111-2222-4333-8444-555555555506_before_5fc72f62f2', null, null, null, null, null, 0, true, '2026-10-26T16:23:17.242796+00:00', '2026-10-26T16:23:17.242796+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('fcdab701-ac7b-4293-a3c1-3b54fe71f4b9', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'Salon hair cut', 'haircuts', '', 0, 'video', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870665/g_spirit_salon/production/style_showcase_items/fcdab701-ac7b-4293-a3c1-3b54fe71f4b9/before/fcdab701-ac7b-4293-a3c1-3b54fe71f4b9_before_9605200bf3.jpg', 'g_spirit_salon/production/style_showcase_items/fcdab701-ac7b-4293-a3c1-3b54fe71f4b9/before/fcdab701-ac7b-4293-a3c1-3b54fe71f4b9_before_9605200bf3', null, null, null, null, 'https://youtube.com/shorts/mKV0fmy0-JU?si=dBl52kuNaSCNkZ-a', 0, true, '2026-10-27T04:57:23.805006+00:00', '2026-10-27T04:57:23.805006+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('3a60486e-edfd-4fa2-be3d-cb326e93de7d', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'Salon hair cut2', 'haircuts', '', 0, 'video', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870669/g_spirit_salon/production/style_showcase_items/3a60486e-edfd-4fa2-be3d-cb326e93de7d/before/3a60486e-edfd-4fa2-be3d-cb326e93de7d_before_6133943d68.jpg', 'g_spirit_salon/production/style_showcase_items/3a60486e-edfd-4fa2-be3d-cb326e93de7d/before/3a60486e-edfd-4fa2-be3d-cb326e93de7d_before_6133943d68', null, null, null, null, 'https://youtube.com/shorts/_psbQRlNS9Q?si=_JVIvM268LJ65QuM', 0, true, '2026-10-27T04:58:53.363044+00:00', '2026-10-27T04:58:53.363044+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('406f5857-1919-4f23-809d-58071e838815', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'Salon hair cut3', 'haircuts', '', 0, 'video', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870674/g_spirit_salon/production/style_showcase_items/406f5857-1919-4f23-809d-58071e838815/before/406f5857-1919-4f23-809d-58071e838815_before_f3f2283be4.jpg', 'g_spirit_salon/production/style_showcase_items/406f5857-1919-4f23-809d-58071e838815/before/406f5857-1919-4f23-809d-58071e838815_before_f3f2283be4', null, null, null, null, 'https://youtube.com/shorts/5-qAxox53Qo?si=V8ohNGL18GryHu_4', 0, true, '2026-10-27T05:00:37.933159+00:00', '2026-10-27T05:00:37.933159+00:00')
on conflict do nothing;

insert into salon_v2.style_showcase_items (id, branch_id, service_id, title, category_code, description, price_amount, media_type_code, primary_image_url, primary_image_public_id, before_image_url, before_image_public_id, after_image_url, after_image_public_id, video_url, display_order, is_published, created_at, updated_at)
values ('d1bb59e9-6346-4d6c-9108-c10e07967a9e', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'Salon hair cut4', 'haircuts', '', 0, 'video', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870680/g_spirit_salon/production/style_showcase_items/d1bb59e9-6346-4d6c-9108-c10e07967a9e/before/d1bb59e9-6346-4d6c-9108-c10e07967a9e_before_2c037b25a7.jpg', 'g_spirit_salon/production/style_showcase_items/d1bb59e9-6346-4d6c-9108-c10e07967a9e/before/d1bb59e9-6346-4d6c-9108-c10e07967a9e_before_2c037b25a7', null, null, null, null, 'https://youtube.com/shorts/ufkov8Y86fg?si=sv_5Z6TBhJg3Uwmq', 0, true, '2026-10-27T05:02:11.506329+00:00', '2026-10-27T05:02:11.506329+00:00')
on conflict do nothing;

insert into salon_v2.notifications (id, branch_id, notification_type_code, title, message, notification_image_url, notification_image_public_id, call_to_action_text, call_to_action_url, status_code, scheduled_at, expires_at, published_at, created_at, updated_at)
values ('dbe6d674-5f39-4d94-a6fb-272a380a105e', null, 'general', 'diwali', 'diwalin offer', null, null, '', '', 'published', null, null, '2026-10-29T10:38:13.075462+00:00', '2026-10-29T10:38:08.666+00:00', '2026-10-29T10:38:13.075462+00:00')
on conflict do nothing;

insert into salon_v2.notification_audiences (id, notification_id, audience_role_code)
values ('fc6536fb-18dc-5aef-a51b-4da7c3b27b4d', 'dbe6d674-5f39-4d94-a6fb-272a380a105e', 'public')
on conflict do nothing;

insert into salon_v2.inventory_items (id, sku, name, category_code, brand_name, description, unit_code, item_image_url, item_image_public_id, default_unit_cost_amount, reorder_level_quantity, is_sellable, is_active, created_at, updated_at)
values ('790edc36-2c0e-44c3-9de7-af2d40cbfc9e', 'SKU-SHP-1000', 'Professional Shampoo', 'hair_care', 'SalonPro', 'Sulfate-free professional cleansing shampoo for all hair types', 'ml', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870560/g_spirit_salon/production/inventory_items/790edc36-2c0e-44c3-9de7-af2d40cbfc9e/item/790edc36-2c0e-44c3-9de7-af2d40cbfc9e_item_556209916c.jpg', 'g_spirit_salon/production/inventory_items/790edc36-2c0e-44c3-9de7-af2d40cbfc9e/item/790edc36-2c0e-44c3-9de7-af2d40cbfc9e_item_556209916c', 0.45, 0, true, true, '2026-10-28T10:19:26.605976+00:00', '2026-10-29T06:09:23.542+00:00')
on conflict do nothing;

insert into salon_v2.branch_inventory_balances (id, branch_id, inventory_item_id, available_quantity, in_use_quantity, version_number, updated_at)
values ('9eafe1ee-106d-5be3-ad82-50bf8474204f', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '790edc36-2c0e-44c3-9de7-af2d40cbfc9e', 1000, 0, 0, '2026-10-29T06:09:23.542+00:00')
on conflict do nothing;

insert into salon_v2.inventory_items (id, sku, name, category_code, brand_name, description, unit_code, item_image_url, item_image_public_id, default_unit_cost_amount, reorder_level_quantity, is_sellable, is_active, created_at, updated_at)
values ('ddbbe2d6-5083-4065-b85c-8fe00ff3b482', 'SKU-CLN-250', 'Organic Gentle Facial Cleanser', 'skin_care', 'GlowNat', 'Gentle organic face wash suitable for sensitive skin', 'ml', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870561/g_spirit_salon/production/inventory_items/ddbbe2d6-5083-4065-b85c-8fe00ff3b482/item/ddbbe2d6-5083-4065-b85c-8fe00ff3b482_item_778c8d9cfc.jpg', 'g_spirit_salon/production/inventory_items/ddbbe2d6-5083-4065-b85c-8fe00ff3b482/item/ddbbe2d6-5083-4065-b85c-8fe00ff3b482_item_778c8d9cfc', 3.56, 0, true, true, '2026-10-28T10:18:48.738403+00:00', '2026-10-29T06:09:23.542+00:00')
on conflict do nothing;

insert into salon_v2.branch_inventory_balances (id, branch_id, inventory_item_id, available_quantity, in_use_quantity, version_number, updated_at)
values ('61533ca8-44b6-5a76-8264-8a052b047fb6', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'ddbbe2d6-5083-4065-b85c-8fe00ff3b482', 250, 0, 0, '2026-10-29T06:09:23.542+00:00')
on conflict do nothing;

insert into salon_v2.inventory_items (id, sku, name, category_code, brand_name, description, unit_code, item_image_url, item_image_public_id, default_unit_cost_amount, reorder_level_quantity, is_sellable, is_active, created_at, updated_at)
values ('abc939b1-fca2-4be8-99a8-195d1b296aaf', 'SKU-MSK-500', 'Hydrating Hair Mask', 'hair_care', 'SalonPro', 'Deep conditioning keratin mask for dry and damaged hair', 'unit', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870563/g_spirit_salon/production/inventory_items/abc939b1-fca2-4be8-99a8-195d1b296aaf/item/abc939b1-fca2-4be8-99a8-195d1b296aaf_item_3d8639f7f5.jpg', 'g_spirit_salon/production/inventory_items/abc939b1-fca2-4be8-99a8-195d1b296aaf/item/abc939b1-fca2-4be8-99a8-195d1b296aaf_item_3d8639f7f5', 1.3, 0, true, true, '2026-10-28T10:19:39.561793+00:00', '2026-10-29T07:10:44.432+00:00')
on conflict do nothing;

insert into salon_v2.branch_inventory_balances (id, branch_id, inventory_item_id, available_quantity, in_use_quantity, version_number, updated_at)
values ('baece7e0-74bd-58ca-8b9e-8ed5dd7853a9', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', 'abc939b1-fca2-4be8-99a8-195d1b296aaf', 499, 0, 0, '2026-10-29T07:10:44.432+00:00')
on conflict do nothing;

insert into salon_v2.inventory_items (id, sku, name, category_code, brand_name, description, unit_code, item_image_url, item_image_public_id, default_unit_cost_amount, reorder_level_quantity, is_sellable, is_active, created_at, updated_at)
values ('25d08bdd-a9ac-4b15-8848-507e4a2bf5f2', 'SKU-BLC-500', 'Bleach Powder Pro Blond', 'color_chemical', 'Schwarzkopf', 'High performance dust-free salon lightening powder', 'unit', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870564/g_spirit_salon/production/inventory_items/25d08bdd-a9ac-4b15-8848-507e4a2bf5f2/item/25d08bdd-a9ac-4b15-8848-507e4a2bf5f2_item_eee1871287.jpg', 'g_spirit_salon/production/inventory_items/25d08bdd-a9ac-4b15-8848-507e4a2bf5f2/item/25d08bdd-a9ac-4b15-8848-507e4a2bf5f2_item_eee1871287', 1.5, 0, true, true, '2026-10-28T10:19:20.224698+00:00', '2026-10-29T10:55:37.317837+00:00')
on conflict do nothing;

insert into salon_v2.branch_inventory_balances (id, branch_id, inventory_item_id, available_quantity, in_use_quantity, version_number, updated_at)
values ('4f5705d7-d234-52ab-8c9a-d28473a3f412', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '25d08bdd-a9ac-4b15-8848-507e4a2bf5f2', 499, 0, 0, '2026-10-29T10:55:37.317837+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('a319c24a-1655-4249-a587-f6af907197f6', 'LEGACY-APT-A319C24A', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'b3107d9b-9a98-4346-9346-ef39f6614a4b', 'Ananya Gupta', '+91 98765 43210', '2026-10-27T09:00:00+05:30', '2026-10-27T04:40:00.000Z', 'scheduled', 'admin', 310, 310, 0, 'unpaid', 'Salon services: Men (Dry hair Cut), (Wash Hair Cut) (70 mins)', '2026-10-27T08:05:21.576574+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('233361c3-ab96-5532-af52-6d2d837703b7', 'a319c24a-1655-4249-a587-f6af907197f6', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'b3107d9b-9a98-4346-9346-ef39f6614a4b', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T08:05:21.576574+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('de643fa9-3ab2-55cc-9eaa-552dd8298394', 'a319c24a-1655-4249-a587-f6af907197f6', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'b3107d9b-9a98-4346-9346-ef39f6614a4b', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 1, '2026-10-27T08:05:21.576574+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('dc70e351-96b0-4d36-96a9-b969c33b55e2', 'LEGACY-APT-DC70E351', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, '0b1aa394-7f90-404c-abc3-76dce67d9ea7', 'Demo Customer 1', '9000000101', '2026-10-27T10:00:00+05:30', '2026-10-27T05:00:00.000Z', 'scheduled', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-T1] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('b65ef6a9-0b1c-5a21-b7af-18d5fb31f587', 'dc70e351-96b0-4d36-96a9-b969c33b55e2', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', '0b1aa394-7f90-404c-abc3-76dce67d9ea7', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('27b48692-230f-416d-bf27-29910cfa1dc7', 'LEGACY-APT-27B48692', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Demo Customer 2', '9000000102', '2026-10-27T12:00:00+05:30', '2026-10-27T07:00:00.000Z', 'scheduled', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-T2] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('ebebaa5e-f9da-53b3-9158-b130729b0663', '27b48692-230f-416d-bf27-29910cfa1dc7', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('198581f2-2221-42b2-905f-9dca6e5d4c94', 'LEGACY-APT-198581F2', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, '998d0b67-53c5-4986-9256-aa394a6f2a9a', 'Meera Sundaram', '+91 98765 43277', '2026-10-27T13:00:00+05:30', '2026-10-27T08:15:00.000Z', 'scheduled', 'admin', 210, 210, 0, 'unpaid', 'Salon services: Men (Dry hair Cut), Conditioning (45 mins)', '2026-10-27T08:06:53.681719+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('2e0948e5-9bfc-5796-b756-81aa3c9b0f78', '198581f2-2221-42b2-905f-9dca6e5d4c94', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', '998d0b67-53c5-4986-9256-aa394a6f2a9a', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T08:06:53.681719+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('df09fc52-59d8-5034-80e1-b0ab9d0785db', '198581f2-2221-42b2-905f-9dca6e5d4c94', 'a6524a50-03a3-5b20-a2df-42ab58b3de80', '6d52bb9e-a706-5d24-a879-60cc34b8e372', '998d0b67-53c5-4986-9256-aa394a6f2a9a', 'Conditioning', 'Standard', 15, 80, 80, 1, '2026-10-27T08:06:53.681719+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('629d9ca2-7ef3-433b-88d8-724f06dfa5c7', 'LEGACY-APT-629D9CA2', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, '998d0b67-53c5-4986-9256-aa394a6f2a9a', 'Demo Customer 9', '9000000109', '2026-10-30T14:00:00+05:30', '2026-10-30T09:00:00.000Z', 'scheduled', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-U2] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('933663a8-e60c-5ccc-8c26-943675c8033e', '629d9ca2-7ef3-433b-88d8-724f06dfa5c7', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', '998d0b67-53c5-4986-9256-aa394a6f2a9a', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('f0ec1d7f-9ad9-467b-bd27-7745c8449a7d', 'LEGACY-APT-F0EC1D7F', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, '5bf63914-069d-4793-a02d-78153ac3ec33', 'Demo Customer 3', '9000000103', '2026-10-27T15:30:00+05:30', '2026-10-27T10:30:00.000Z', 'scheduled', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-T3] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('a68ede46-a032-5f9d-999e-241c754636f6', 'f0ec1d7f-9ad9-467b-bd27-7745c8449a7d', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', '5bf63914-069d-4793-a02d-78153ac3ec33', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('02ae8904-eac2-451f-b847-a0f83a91b55c', 'LEGACY-APT-02AE8904', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, '5bf63914-069d-4793-a02d-78153ac3ec33', 'Demo Customer 10', '9000000110', '2026-10-31T16:00:00+05:30', '2026-10-31T11:00:00.000Z', 'scheduled', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-U3] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('f49ea389-e0cb-5618-91ad-a09946c618ab', '02ae8904-eac2-451f-b847-a0f83a91b55c', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', '5bf63914-069d-4793-a02d-78153ac3ec33', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('9e01a771-c646-4123-ad08-ddd6e2d13efe', 'LEGACY-APT-9E01A771', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'b3107d9b-9a98-4346-9346-ef39f6614a4b', 'Demo Customer 6', '9000000106', '2026-10-28T13:30:00+05:30', '2026-10-28T08:30:00.000Z', 'completed', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-M2] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-28T09:29:11.57+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('6d6e461b-6d13-5827-8035-0fa34d7d4381', '9e01a771-c646-4123-ad08-ddd6e2d13efe', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'b3107d9b-9a98-4346-9346-ef39f6614a4b', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('32c62dfb-49cf-4e1c-bc61-57a6dc827b7d', 'LEGACY-APT-32C62DFB', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, '0b1aa394-7f90-404c-abc3-76dce67d9ea7', 'Demo Customer 7', '9000000107', '2026-10-28T16:30:00+05:30', '2026-10-28T11:30:00.000Z', 'completed', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-M3] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-28T09:29:28.497+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('31481467-49d2-5b25-985f-2f6e98800790', '32c62dfb-49cf-4e1c-bc61-57a6dc827b7d', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', '0b1aa394-7f90-404c-abc3-76dce67d9ea7', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('42b1de39-ee3b-4963-9d10-22faca479394', 'LEGACY-APT-42B1DE39', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Demo Customer 8', '9000000108', '2026-10-29T11:00:00+05:30', '2026-10-29T06:15:00.000Z', 'completed', 'admin', 180, 180, 0, 'unpaid', '[DEMO-SEED-20261027-U1] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-29T06:32:29.307+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('a7f81a97-03ca-5192-9ea6-e9a49109e7be', '42b1de39-ee3b-4963-9d10-22faca479394', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('a4a28f3c-c1c0-516e-8ffb-45cc734cc546', '42b1de39-ee3b-4963-9d10-22faca479394', 'be4ca75a-eff7-5a2b-b353-407736ceb20b', 'c37ee0e7-0073-510d-a800-ae0d73062c50', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Blow Dry', 'Standard', 15, 50, 50, 1, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('ce23467a-fbf0-4303-9497-e433dc48dd29', 'LEGACY-APT-CE23467A', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, '8ef40348-9cd4-4602-a564-72bd01092524', 'Demo Customer 4', '9000000104', '2026-10-27T17:30:00+05:30', '2026-10-27T12:30:00.000Z', 'scheduled', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-T4] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-27T10:08:48.813097+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('ca21e8cb-caca-5201-a06a-5de49dccdd7b', 'ce23467a-fbf0-4303-9497-e433dc48dd29', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', '8ef40348-9cd4-4602-a564-72bd01092524', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('ef4e921d-176f-4421-8451-fc4c6979c287', 'LEGACY-APT-EF4E921D', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Demo Customer 5', '9000000105', '2026-10-28T10:30:00+05:30', '2026-10-28T05:30:00.000Z', 'completed', 'admin', 130, 130, 0, 'unpaid', '[DEMO-SEED-20261027-M1] | Demo appointment for dashboard presentation', '2026-10-27T09:45:00.11746+00:00', '2026-10-28T09:29:35.775+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('83b719e3-c579-5f66-be4c-ae852c95bca9', 'ef4e921d-176f-4421-8451-fc4c6979c287', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-27T09:45:00.11746+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('ae4935a1-125d-4fa8-bf80-805ba9b35f63', 'LEGACY-APT-AE4935A1', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '0df9931f-a175-4700-acac-16ba711a9aa4', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Anon Test Customer', '+919876511843', '2026-10-28T13:00:00+05:30', '2026-10-28T08:25:00.000Z', 'completed', 'admin', 230, 230, 0, 'unpaid', 'Salon services: (Wash Hair Cut), Men Shampoo (55 mins)', '2026-10-28T09:28:56.678654+00:00', '2026-10-28T10:02:14.286+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('eabfefd6-dfeb-5d65-b49f-bc596e8c1ab2', 'ae4935a1-125d-4fa8-bf80-805ba9b35f63', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'd4e52be5-0243-469e-9248-245a58bd42bb', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 0, '2026-10-28T09:28:56.678654+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('06d8530c-2b67-5725-ae93-e5a4db400176', 'ae4935a1-125d-4fa8-bf80-805ba9b35f63', '5755b78a-cd6e-5d3b-9c19-25021d828f17', 'b34c8cd0-3560-5f79-9af3-45bc261cb159', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Men Shampoo', 'Standard', 15, 50, 50, 1, '2026-10-28T09:28:56.678654+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('1923d2ce-5903-49ad-a81f-361e9cf2b1dc', 'LEGACY-APT-1923D2CE', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '0df9931f-a175-4700-acac-16ba711a9aa4', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Anon Test Customer', '+919876511843', '2026-10-28T13:00:00+05:30', '2026-10-28T08:10:00.000Z', 'scheduled', 'admin', 180, 180, 0, 'unpaid', 'Salon services: (Wash Hair Cut) (40 mins)', '2026-10-28T10:20:57.040478+00:00', '2026-10-28T10:20:57.040478+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('ece2c066-f224-574d-8999-c03a49f1ed8e', '1923d2ce-5903-49ad-a81f-361e9cf2b1dc', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 0, '2026-10-28T10:20:57.040478+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('fca85ddc-1811-4796-9879-eb1f6b1aeca3', 'LEGACY-APT-FCA85DDC', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, null, 'Rohan Mehra', '+91 98765 43233', '2026-10-28T16:00:00+05:30', '2026-10-28T11:40:00.000Z', 'scheduled', 'admin', 530, 530, 0, 'unpaid', 'Salon services: (Wash Hair Cut), D-TAN (70 mins)', '2026-10-28T10:22:09.719158+00:00', '2026-10-28T10:22:09.719158+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('259d1269-fdd9-5cf6-8176-c8be358f9353', 'fca85ddc-1811-4796-9879-eb1f6b1aeca3', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', '0b1aa394-7f90-404c-abc3-76dce67d9ea7', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 0, '2026-10-28T10:22:09.719158+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('cf711a1c-cf09-5209-9c24-3dde018cffe8', 'fca85ddc-1811-4796-9879-eb1f6b1aeca3', '2b9499ba-0d81-5033-b488-df4504c9ed0d', 'fe9be707-c9fd-5fd7-8d15-a58cc70138e1', '0b1aa394-7f90-404c-abc3-76dce67d9ea7', 'D-TAN', 'Standard', 30, 350, 350, 1, '2026-10-28T10:22:09.719158+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('e0c7b679-d131-43ef-820d-8bad83d80cd2', 'LEGACY-APT-E0C7B679', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '6d193fe1-e279-4c0a-9d98-9f91051f6331', null, 'G-spirit Salon', '7499129976', '2026-10-31T12:30:00+05:30', '2026-10-31T08:10:00.000Z', 'scheduled', 'admin', 310, 310, 0, 'unpaid', 'Public Booking', '2026-10-28T07:13:50.811516+00:00', '2026-10-28T12:57:46.919+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('1abac3cb-6760-5644-861d-e62855536fce', 'e0c7b679-d131-43ef-820d-8bad83d80cd2', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', null, 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T07:13:50.811516+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('d9c9870d-d0da-5005-bae9-4d6b88ca53c4', 'e0c7b679-d131-43ef-820d-8bad83d80cd2', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', null, '(Wash Hair Cut)', 'Standard', 40, 180, 180, 1, '2026-10-28T07:13:50.811516+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('79b547c3-bcff-4de5-81dc-13515c2a30ad', 'LEGACY-APT-79B547C3', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Rohan Mehra', '+91 98765 43233', '2026-10-28T14:00:00+05:30', '2026-10-28T09:10:00.000Z', 'completed', 'admin', 170, 170, 0, 'unpaid', 'Salon services: Blow Dry, Beard Shape (40 mins)', '2026-10-28T10:25:17.1151+00:00', '2026-10-28T13:14:14.792+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('928fe2db-c3cf-567d-a46f-1056171453d2', '79b547c3-bcff-4de5-81dc-13515c2a30ad', 'be4ca75a-eff7-5a2b-b353-407736ceb20b', 'c37ee0e7-0073-510d-a800-ae0d73062c50', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Blow Dry', 'Standard', 15, 50, 50, 0, '2026-10-28T10:25:17.1151+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('3e2026c9-5042-5fd0-9558-2f962dfcff0f', '79b547c3-bcff-4de5-81dc-13515c2a30ad', 'ba824720-741c-5641-bd9c-511a2cc3dced', '7937a2d4-08c3-5e2c-8a52-fd2d43dd5109', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Beard Shape', 'Standard', 25, 120, 120, 1, '2026-10-28T10:25:17.1151+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('7ec0b021-0955-4363-bd24-09827f1d7284', 'LEGACY-APT-7EC0B021', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Ananya Gupta', '+91 98765 43210', '2026-10-28T16:00:00+05:30', '2026-10-28T12:25:00.000Z', 'completed', 'admin', 910, 910, 0, 'unpaid', 'Salon services: Men (Dry hair Cut), (Wash Hair Cut), Styleist Haircut (115 mins)', '2026-10-28T13:13:35.440369+00:00', '2026-10-28T13:14:28.63+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('56c077eb-ff0c-5f6f-b9a7-abffa0407130', '7ec0b021-0955-4363-bd24-09827f1d7284', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T13:13:35.440369+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('ea5bb420-d318-559e-9bf5-0f0d312b2f88', '7ec0b021-0955-4363-bd24-09827f1d7284', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'd4e52be5-0243-469e-9248-245a58bd42bb', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 1, '2026-10-28T13:13:35.440369+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('27c92005-f1f4-5205-98b2-a5f77d4db372', '7ec0b021-0955-4363-bd24-09827f1d7284', '27dae12c-ddc3-54f3-87e3-c9aa9659b77a', 'f19915c8-c012-51f8-a271-bc067945fcc5', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Styleist Haircut', 'Standard', 45, 600, 600, 2, '2026-10-28T13:13:35.440369+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('0477ee0b-c340-4425-a8e3-aa0ab5c1b2a8', 'LEGACY-APT-0477EE0B', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Walk-in Customer', null, '2026-11-11T10:00:00+05:30', '2026-11-11T06:25:00.000Z', 'scheduled', 'admin', 910, 910, 0, 'unpaid', 'Next appointment scheduled during payment for Customer', '2026-10-28T13:15:03.551353+00:00', '2026-10-28T13:15:03.551353+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('a39c2cf1-1515-5551-8da9-4df3a94b0293', '0477ee0b-c340-4425-a8e3-aa0ab5c1b2a8', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T13:15:03.551353+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('1bbd9625-6ee0-5607-a54b-18c2d972bd92', '0477ee0b-c340-4425-a8e3-aa0ab5c1b2a8', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'd4e52be5-0243-469e-9248-245a58bd42bb', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 1, '2026-10-28T13:15:03.551353+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('262a92b8-a12c-52a0-ba96-db054c9f8ca9', '0477ee0b-c340-4425-a8e3-aa0ab5c1b2a8', '27dae12c-ddc3-54f3-87e3-c9aa9659b77a', 'f19915c8-c012-51f8-a271-bc067945fcc5', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Styleist Haircut', 'Standard', 45, 600, 600, 2, '2026-10-28T13:15:03.551353+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('5f9dff1f-4f8a-434c-8748-b0931ec57aec', 'LEGACY-APT-5F9DFF1F', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, null, 'sangharsh more', '9112135553', '2026-10-28T21:00:00+05:30', '2026-10-28T16:00:00.000Z', 'scheduled', 'admin', 130, 130, 0, 'unpaid', 'Public Booking', '2026-10-28T15:19:22.004291+00:00', '2026-10-28T15:19:22.004291+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('4f680d61-76c1-510b-bd8d-493c5ccd97b2', '5f9dff1f-4f8a-434c-8748-b0931ec57aec', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', null, 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T15:19:22.004291+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('2691f70f-8bfe-4596-92fd-bb7d0b2cd171', 'LEGACY-APT-2691F70F', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '58cc4029-8137-4a0f-a014-8fb8d8a48af8', null, 'hrushikesh more', '8669505727', '2026-10-31T16:56:00+05:30', '2026-10-31T13:01:00.000Z', 'scheduled', 'admin', 860, 860, 0, 'unpaid', 'Public Booking', '2026-10-28T15:26:59.166299+00:00', '2026-10-28T15:26:59.166299+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('7c956f76-5ae3-51e9-ae9c-187d091b6b69', '2691f70f-8bfe-4596-92fd-bb7d0b2cd171', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', null, 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T15:26:59.166299+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('46d6eab1-0c25-55fd-96a2-0e319782db5d', '2691f70f-8bfe-4596-92fd-bb7d0b2cd171', '7ce61abd-ccee-580c-a43d-09fc40e08b09', '544f7d09-0858-5b6b-9619-3937df1b79ba', null, 'Styleist Haircut', 'Standard', 20, 130, 130, 1, '2026-10-28T15:26:59.166299+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('0d2d16ff-66d2-54da-bf30-87740ce474da', '2691f70f-8bfe-4596-92fd-bb7d0b2cd171', '27dae12c-ddc3-54f3-87e3-c9aa9659b77a', 'f19915c8-c012-51f8-a271-bc067945fcc5', null, 'Child Boys', 'Standard', 45, 600, 600, 2, '2026-10-28T15:26:59.166299+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('462dc08a-7972-45c9-809d-276efcb0bfab', 'LEGACY-APT-462DC08A', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, null, 'Krishna Kashid', '7249506441', '2026-10-29T12:20:00+05:30', '2026-10-29T07:20:00.000Z', 'scheduled', 'admin', 130, 130, 0, 'unpaid', 'Public Booking', '2026-10-28T17:52:50.080245+00:00', '2026-10-28T17:52:50.080245+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('aa4b0911-a54d-5b8c-a2bb-3bc4931737a3', '462dc08a-7972-45c9-809d-276efcb0bfab', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', null, 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T17:52:50.080245+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('a25e7321-cac1-49ba-a3b4-dab2735a0328', 'LEGACY-APT-A25E7321', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '58cc4029-8137-4a0f-a014-8fb8d8a48af8', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'hrushikesh more', '+918669505727', '2026-10-29T16:00:00+05:30', '2026-10-29T11:40:00.000Z', 'completed', 'admin', 310, 310, 0, 'unpaid', 'Salon services: Men (Dry hair Cut), (Wash Hair Cut) (70 mins)', '2026-10-28T18:57:17.90281+00:00', '2026-10-28T18:57:24.47+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('461fa5a3-fd6f-56ab-a6b9-838a1669178c', 'a25e7321-cac1-49ba-a3b4-dab2735a0328', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T18:57:17.90281+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('f9f03743-a6ee-59a4-a3a8-fc94eda322b6', 'a25e7321-cac1-49ba-a3b4-dab2735a0328', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 1, '2026-10-28T18:57:17.90281+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('f6605b89-f8a6-42e6-a4b6-bbe3b683aca5', 'LEGACY-APT-F6605B89', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '58cc4029-8137-4a0f-a014-8fb8d8a48af8', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'hrushikesh more', '+918669505727', '2026-10-31T17:00:00+05:30', '2026-10-31T12:40:00.000Z', 'scheduled', 'admin', 310, 310, 0, 'unpaid', 'Next appointment scheduled during payment for hrushikesh more', '2026-10-28T18:57:40.527814+00:00', '2026-10-28T18:57:40.527814+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('732dd011-3902-531c-9e4e-a266a6b9d0a0', 'f6605b89-f8a6-42e6-a4b6-bbe3b683aca5', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T18:57:40.527814+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('0b5eaaa7-1704-5060-bf9e-cd1b80eaea3c', 'f6605b89-f8a6-42e6-a4b6-bbe3b683aca5', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 1, '2026-10-28T18:57:40.527814+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('ed932b79-a046-4f65-ae3d-7504c5cc8807', 'LEGACY-APT-ED932B79', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '087d6ab3-7325-432b-ac06-8d0b99a99390', '5bf63914-069d-4793-a02d-78153ac3ec33', 'G-spirit Salon', '+917499129916', '2026-10-29T13:00:00+05:30', '2026-10-29T08:40:00.000Z', 'scheduled', 'admin', 310, 310, 0, 'unpaid', 'Salon services: Men (Dry hair Cut), (Wash Hair Cut) (70 mins)', '2026-10-29T05:57:33.91987+00:00', '2026-10-29T05:57:33.91987+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('a0c9bb6b-4cec-581d-950d-547f11609803', 'ed932b79-a046-4f65-ae3d-7504c5cc8807', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', '5bf63914-069d-4793-a02d-78153ac3ec33', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-29T05:57:33.91987+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('ffcb3e03-f687-5efe-b683-24afa30214f9', 'ed932b79-a046-4f65-ae3d-7504c5cc8807', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', '5bf63914-069d-4793-a02d-78153ac3ec33', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 1, '2026-10-29T05:57:33.91987+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, customer_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, customer_notes, created_at, updated_at)
values ('7ffa4d8e-d10b-4303-bede-ddfc404d7486', 'LEGACY-APT-7FFA4D8E', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, null, 'Krishna Kashid', '7249506441', '2026-11-04T15:00:00+05:30', '2026-11-04T11:00:00.000Z', 'scheduled', 'admin', 580, 580, 0, 'unpaid', 'Public Booking', '2026-11-04T08:43:17.904923+00:00', '2026-11-04T08:45:01.763+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('2367d661-9271-54cb-905c-cc879697c645', '7ffa4d8e-d10b-4303-bede-ddfc404d7486', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', null, '(Wash Hair Cut)', 'Standard', 40, 180, 180, 0, '2026-11-04T08:43:17.904923+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('5e0b889c-9ac0-5ee5-8590-1e56f39e60fe', '7ffa4d8e-d10b-4303-bede-ddfc404d7486', 'f237a042-be21-558b-a45c-0a85a2224c72', '2700cfd3-c8d5-5a74-afd3-44cfe3dd081b', null, 'Hair Styling (Ironing)', 'Standard', 30, 300, 300, 1, '2026-11-04T08:43:17.904923+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('545f8e9b-ca81-59bd-896c-d6ee170b0c11', '7ffa4d8e-d10b-4303-bede-ddfc404d7486', '5e68b0ca-f8df-5ed4-a5e6-0437e361e072', 'f49de0c6-6f58-5952-82bd-45c1575af4ff', null, 'Shaving', 'Standard', 20, 100, 100, 2, '2026-11-04T08:43:17.904923+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, created_at, updated_at)
values ('81ced84f-d1d7-47cc-bd94-9a42b44091ef', 'LEGACY-TALLY-81CED84F', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'Anon Test Customer', '+919876511843', '2026-10-28T13:00:00+05:30', '2026-10-28T08:25:00.000Z', 'completed', 'walk_in', 230, 230, 230, 'paid', '2026-10-28T10:02:16.435084+00:00', '2026-10-28T10:02:16.435084+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('3e04569a-5b7f-5c68-a4cd-8688af24c84c', '81ced84f-d1d7-47cc-bd94-9a42b44091ef', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'd4e52be5-0243-469e-9248-245a58bd42bb', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 0, '2026-10-28T10:02:16.435084+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('75c55bd9-e0eb-5a00-8e96-4b7a7cb0f41c', '81ced84f-d1d7-47cc-bd94-9a42b44091ef', '5755b78a-cd6e-5d3b-9c19-25021d828f17', 'b34c8cd0-3560-5f79-9af3-45bc261cb159', 'd4e52be5-0243-469e-9248-245a58bd42bb', 'Men Shampoo', 'Standard', 15, 50, 50, 1, '2026-10-28T10:02:16.435084+00:00')
on conflict do nothing;

insert into salon_v2.appointment_payments (id, appointment_id, transaction_type_code, amount, payment_method_code, payment_status_code, provider_reference, paid_at, notes, created_at)
values ('837f76fd-f046-5db6-a416-7fd00a041cee', '81ced84f-d1d7-47cc-bd94-9a42b44091ef', 'payment', 230, 'upi', 'completed', null, '2026-10-28T10:02:16.435084+00:00', 'Migrated from legacy tally item', '2026-10-28T10:02:16.435084+00:00')
on conflict do nothing;

insert into salon_v2.appointments (id, appointment_number, branch_id, primary_staff_member_id, customer_name_snapshot, customer_phone_snapshot, appointment_start_at, appointment_end_at, status_code, booking_source_code, subtotal_amount, total_amount, paid_amount, payment_status_code, created_at, updated_at)
values ('89087f51-739d-499c-81b3-5d4f15626ab0', 'LEGACY-TALLY-89087F51', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', null, 'hrushikesh more', '+918669505727', '2026-10-29T16:00:00+05:30', '2026-10-29T11:40:00.000Z', 'completed', 'walk_in', 310, 310, 310, 'paid', '2026-10-28T18:57:28.212789+00:00', '2026-10-28T18:57:24.472+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('0087a7ee-391c-5aed-8941-1c138d3aa0f6', '89087f51-739d-499c-81b3-5d4f15626ab0', 'bd56c7dd-ad77-54cd-a772-20654ccd9b86', 'fd7a4d80-cdee-5707-bf36-40205b0d1531', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', 'Men (Dry hair Cut)', 'Standard', 30, 130, 130, 0, '2026-10-28T18:57:28.212789+00:00')
on conflict do nothing;

insert into salon_v2.appointment_services (id, appointment_id, service_id, service_variant_id, assigned_staff_member_id, service_name_snapshot, service_variant_name_snapshot, duration_minutes_snapshot, unit_price_amount, line_total_amount, display_order, created_at)
values ('ba7c14b2-2733-52c2-9ee1-16d09b130f2a', '89087f51-739d-499c-81b3-5d4f15626ab0', 'c3204a00-493d-57ad-bfaf-ac5408870144', '8e86d586-cfaf-51ff-8e7a-3396491f0611', 'efd51db1-fc96-4d8b-8c8d-9815fbac41ba', '(Wash Hair Cut)', 'Standard', 40, 180, 180, 1, '2026-10-28T18:57:28.212789+00:00')
on conflict do nothing;

insert into salon_v2.appointment_payments (id, appointment_id, transaction_type_code, amount, payment_method_code, payment_status_code, provider_reference, paid_at, notes, created_at)
values ('6d6f0004-fc22-50f0-9ee3-beba7c14b78a', '89087f51-739d-499c-81b3-5d4f15626ab0', 'payment', 310, 'upi', 'completed', 'TXN1793213844469', '2026-10-28T18:57:24.472+00:00', 'Migrated from legacy tally item', '2026-10-28T18:57:28.212789+00:00')
on conflict do nothing;

insert into salon_v2.store_products (id, inventory_item_id, name, category_code, brand_name, description, primary_image_url, primary_image_public_id, selling_price_amount, status_code, is_featured, created_at, updated_at)
values ('003993bd-b5c2-44b3-9fec-e4c7dd3276d9', 'ddbbe2d6-5083-4065-b85c-8fe00ff3b482', 'Organic Gentle Facial Cleanser', 'skin_care', 'GlowNat', 'Gentle organic face wash suitable for sensitive skin', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870615/g_spirit_salon/production/store_products/003993bd-b5c2-44b3-9fec-e4c7dd3276d9/primary/003993bd-b5c2-44b3-9fec-e4c7dd3276d9_primary_778c8d9cfc.jpg', 'g_spirit_salon/production/store_products/003993bd-b5c2-44b3-9fec-e4c7dd3276d9/primary/003993bd-b5c2-44b3-9fec-e4c7dd3276d9_primary_778c8d9cfc', 890, 'active', false, '2026-10-28T10:18:48.738403+00:00', '2026-10-29T06:09:29.160021+00:00')
on conflict do nothing;

insert into salon_v2.store_product_images (id, store_product_id, image_url, image_public_id, cloudinary_asset_id, alt_text, display_order, is_primary, created_at)
values ('d523e177-caa7-51f6-b4bf-8ce1119ec388', '003993bd-b5c2-44b3-9fec-e4c7dd3276d9', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870615/g_spirit_salon/production/store_products/003993bd-b5c2-44b3-9fec-e4c7dd3276d9/primary/003993bd-b5c2-44b3-9fec-e4c7dd3276d9_primary_778c8d9cfc.jpg', 'g_spirit_salon/production/store_products/003993bd-b5c2-44b3-9fec-e4c7dd3276d9/primary/003993bd-b5c2-44b3-9fec-e4c7dd3276d9_primary_778c8d9cfc', '5152eb2ee219f134ea394f6005a6b143', 'Organic Gentle Facial Cleanser', 0, true, '2026-10-28T10:18:48.738403+00:00')
on conflict do nothing;

insert into salon_v2.store_products (id, inventory_item_id, name, category_code, brand_name, description, primary_image_url, primary_image_public_id, selling_price_amount, status_code, is_featured, created_at, updated_at)
values ('a262ab4d-7f76-49d1-876a-041370aa7043', 'abc939b1-fca2-4be8-99a8-195d1b296aaf', 'Hydrating Hair Mask', 'hair_care', 'SalonPro', 'Deep conditioning keratin mask for dry and damaged hair', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870616/g_spirit_salon/production/store_products/a262ab4d-7f76-49d1-876a-041370aa7043/primary/a262ab4d-7f76-49d1-876a-041370aa7043_primary_3d8639f7f5.jpg', 'g_spirit_salon/production/store_products/a262ab4d-7f76-49d1-876a-041370aa7043/primary/a262ab4d-7f76-49d1-876a-041370aa7043_primary_3d8639f7f5', 650, 'active', false, '2026-10-28T10:19:39.561793+00:00', '2026-10-29T07:10:47.236827+00:00')
on conflict do nothing;

insert into salon_v2.store_product_images (id, store_product_id, image_url, image_public_id, cloudinary_asset_id, alt_text, display_order, is_primary, created_at)
values ('ac1f7a1c-c3b9-5f21-9682-bfd24694ffe8', 'a262ab4d-7f76-49d1-876a-041370aa7043', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870616/g_spirit_salon/production/store_products/a262ab4d-7f76-49d1-876a-041370aa7043/primary/a262ab4d-7f76-49d1-876a-041370aa7043_primary_3d8639f7f5.jpg', 'g_spirit_salon/production/store_products/a262ab4d-7f76-49d1-876a-041370aa7043/primary/a262ab4d-7f76-49d1-876a-041370aa7043_primary_3d8639f7f5', 'aa10b0b39c316a8a1d226fb775b1ee8e', 'Hydrating Hair Mask', 0, true, '2026-10-28T10:19:39.561793+00:00')
on conflict do nothing;

insert into salon_v2.store_products (id, inventory_item_id, name, category_code, brand_name, description, primary_image_url, primary_image_public_id, selling_price_amount, status_code, is_featured, created_at, updated_at)
values ('71e7a993-f2d2-44e5-a155-6824bc4e2f3a', '25d08bdd-a9ac-4b15-8848-507e4a2bf5f2', 'Bleach Powder Pro Blond', 'color_chemical', 'Schwarzkopf', 'High performance dust-free salon lightening powder', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870617/g_spirit_salon/production/store_products/71e7a993-f2d2-44e5-a155-6824bc4e2f3a/primary/71e7a993-f2d2-44e5-a155-6824bc4e2f3a_primary_eee1871287.jpg', 'g_spirit_salon/production/store_products/71e7a993-f2d2-44e5-a155-6824bc4e2f3a/primary/71e7a993-f2d2-44e5-a155-6824bc4e2f3a_primary_eee1871287', 750, 'active', false, '2026-10-28T10:19:20.224698+00:00', '2026-10-29T10:55:37.317837+00:00')
on conflict do nothing;

insert into salon_v2.store_product_images (id, store_product_id, image_url, image_public_id, cloudinary_asset_id, alt_text, display_order, is_primary, created_at)
values ('fdbf82ae-78e9-5edb-9bdd-1e8ff25fcace', '71e7a993-f2d2-44e5-a155-6824bc4e2f3a', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870617/g_spirit_salon/production/store_products/71e7a993-f2d2-44e5-a155-6824bc4e2f3a/primary/71e7a993-f2d2-44e5-a155-6824bc4e2f3a_primary_eee1871287.jpg', 'g_spirit_salon/production/store_products/71e7a993-f2d2-44e5-a155-6824bc4e2f3a/primary/71e7a993-f2d2-44e5-a155-6824bc4e2f3a_primary_eee1871287', 'a6b1dc395faeac3604285d4b194f64a5', 'Bleach Powder Pro Blond', 0, true, '2026-10-28T10:19:20.224698+00:00')
on conflict do nothing;

insert into salon_v2.store_products (id, inventory_item_id, name, category_code, brand_name, description, primary_image_url, primary_image_public_id, selling_price_amount, status_code, is_featured, created_at, updated_at)
values ('f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0', '790edc36-2c0e-44c3-9de7-af2d40cbfc9e', 'Professional Shampoo', 'hair_care', 'SalonPro', 'Sulfate-free professional cleansing shampoo for all hair types', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870618/g_spirit_salon/production/store_products/f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0/primary/f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0_primary_556209916c.jpg', 'g_spirit_salon/production/store_products/f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0/primary/f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0_primary_556209916c', 450, 'active', false, '2026-10-28T10:19:26.605976+00:00', '2026-10-29T06:09:27.982805+00:00')
on conflict do nothing;

insert into salon_v2.store_product_images (id, store_product_id, image_url, image_public_id, cloudinary_asset_id, alt_text, display_order, is_primary, created_at)
values ('567afc76-448f-5697-8464-36bb3886a6f5', 'f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1793870618/g_spirit_salon/production/store_products/f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0/primary/f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0_primary_556209916c.jpg', 'g_spirit_salon/production/store_products/f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0/primary/f5d5c7ce-7b69-4a65-a3a3-892f1fbfdaa0_primary_556209916c', '4a895fdd02cf0eef4f542393ccdb7ed1', 'Professional Shampoo', 0, true, '2026-10-28T10:19:26.605976+00:00')
on conflict do nothing;

insert into salon_v2.store_orders (id, order_number, branch_id, customer_id, customer_name_snapshot, customer_phone_snapshot, delivery_type_code, delivery_address_json, order_status_code, payment_status_code, payment_method_code, subtotal_amount, tax_amount, fee_amount, total_amount, paid_amount, tax_details_json, fee_details_json, customer_notes, inventory_deducted_at, payment_collected_at, completed_at, created_at, updated_at)
values ('fda368ea-c944-4cbb-9ccb-2424e549f03d', 'GSO-20261028152449-FDA368', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '58cc4029-8137-4a0f-a014-8fb8d8a48af8', 'hrushikesh more', '8669505727', 'pickup', null, 'completed', 'paid', 'card', 650, 0, 0, 650, 650, '[]'::jsonb, '[]'::jsonb, null, '2026-10-28T16:43:14.647038+00:00', '2026-10-28T16:43:14.647038+00:00', '2026-10-28T16:43:14.647038+00:00', '2026-10-28T15:24:49.468262+00:00', '2026-10-28T16:43:14.647038+00:00')
on conflict do nothing;

insert into salon_v2.store_order_payments (id, store_order_id, transaction_type_code, amount, payment_method_code, payment_status_code, paid_at, notes, created_at)
values ('fb33b307-135e-598b-8183-6562c80ba6b6', 'fda368ea-c944-4cbb-9ccb-2424e549f03d', 'payment', 650, 'card', 'completed', '2026-10-28T16:43:14.647038+00:00', 'Migrated from legacy store order payment fields', '2026-10-28T16:43:14.647038+00:00')
on conflict do nothing;

insert into salon_v2.store_orders (id, order_number, branch_id, customer_id, customer_name_snapshot, customer_phone_snapshot, delivery_type_code, delivery_address_json, order_status_code, payment_status_code, payment_method_code, subtotal_amount, tax_amount, fee_amount, total_amount, paid_amount, tax_details_json, fee_details_json, customer_notes, inventory_deducted_at, payment_collected_at, completed_at, created_at, updated_at)
values ('78efc487-a05e-47e4-b151-41b4aaa45531', 'GSO-20261028103828-78EFC4', 'a2f97cac-4e7b-5969-bf4d-3b6d4549bf1e', '58cc4029-8137-4a0f-a014-8fb8d8a48af8', 'hrushikesh more', '8669505727', 'pickup', null, 'completed', 'paid', 'upi', 750, 0, 0, 750, 750, '[]'::jsonb, '[]'::jsonb, null, '2026-10-29T10:55:37.317837+00:00', '2026-10-29T10:55:37.317837+00:00', '2026-10-29T10:55:37.317837+00:00', '2026-10-28T10:38:28.580549+00:00', '2026-10-29T10:55:37.317837+00:00')
on conflict do nothing;

insert into salon_v2.store_order_payments (id, store_order_id, transaction_type_code, amount, payment_method_code, payment_status_code, paid_at, notes, created_at)
values ('ba098384-02dd-58aa-8bd9-6ba3a22bf417', '78efc487-a05e-47e4-b151-41b4aaa45531', 'payment', 750, 'upi', 'completed', '2026-10-29T10:55:37.317837+00:00', 'Migrated from legacy store order payment fields', '2026-10-29T10:55:37.317837+00:00')
on conflict do nothing;

insert into salon_v2.store_order_items (id, store_order_id, store_product_id, product_name_snapshot, product_image_url_snapshot, unit_price_amount, quantity, line_total_amount)
values ('0dc0b4b0-a709-4520-a3c9-0369dcb0a2b0', '78efc487-a05e-47e4-b151-41b4aaa45531', '71e7a993-f2d2-44e5-a155-6824bc4e2f3a', 'Bleach Powder Pro Blond', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754458/saloniq/public/general/gen_1585751119414-e.jpg', 750, 1, 750)
on conflict do nothing;

insert into salon_v2.store_order_items (id, store_order_id, store_product_id, product_name_snapshot, product_image_url_snapshot, unit_price_amount, quantity, line_total_amount)
values ('b0a762dc-9f8c-46b7-b61c-f320880d60c1', 'fda368ea-c944-4cbb-9ccb-2424e549f03d', 'a262ab4d-7f76-49d1-876a-041370aa7043', 'Hydrating Hair Mask', 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754378/saloniq/public/general/gen_1571781926291-c.jpg', 650, 1, 650)
on conflict do nothing;

insert into salon_v2.audit_logs (id, action_code, entity_table_name, new_values_json, created_at)
values ('5aced282-11c5-522e-b03e-a63be617c269', 'migration_row_skipped', 'operational_expenses', '{"source_table":"operational_expenses","source_id":"1e37e770-f744-4fe7-959d-166dc062c731","reason":"target expense amount must be greater than zero"}'::jsonb, now())
on conflict do nothing;

insert into salon_v2.audit_logs (id, action_code, entity_table_name, new_values_json, created_at)
values ('d6180132-219e-5961-9c74-294d144f1d90', 'migration_row_skipped', 'operational_expenses', '{"source_table":"operational_expenses","source_id":"1325fe3b-6a77-4fde-85b9-1266ea9ad610","reason":"target expense amount must be greater than zero"}'::jsonb, now())
on conflict do nothing;

insert into salon_v2.audit_logs (id, action_code, entity_table_name, entity_record_id, new_values_json, created_at)
values ('0f16ff12-5f51-5058-922b-75b16437687a', 'migration_assignment_adjusted', 'appointments', 'fca85ddc-1811-4796-9879-eb1f6b1aeca3', '{"source_table":"appointments","source_id":"fca85ddc-1811-4796-9879-eb1f6b1aeca3","adjustment":"primary_staff_member_id set to null because legacy appointment overlaps a higher-priority appointment for the same staff member","preserved_staff_member_id":"0b1aa394-7f90-404c-abc3-76dce67d9ea7"}'::jsonb, now())
on conflict do nothing;

insert into salon_v2.audit_logs (id, action_code, entity_table_name, entity_record_id, new_values_json, created_at)
values ('556112d9-fb9d-5482-8587-ffd6382de4d8', 'migration_assignment_adjusted', 'tally_items', '81ced84f-d1d7-47cc-bd94-9a42b44091ef', '{"source_table":"tally_items","source_id":"81ced84f-d1d7-47cc-bd94-9a42b44091ef","adjustment":"primary_staff_member_id set to null because legacy tally entry overlaps another appointment for the same staff member","preserved_staff_member_id":"d4e52be5-0243-469e-9248-245a58bd42bb"}'::jsonb, now())
on conflict do nothing;

insert into salon_v2.audit_logs (id, action_code, entity_table_name, entity_record_id, new_values_json, created_at)
values ('a9f2ce75-5006-5896-b6b2-ae7304923795', 'migration_assignment_adjusted', 'tally_items', '89087f51-739d-499c-81b3-5d4f15626ab0', '{"source_table":"tally_items","source_id":"89087f51-739d-499c-81b3-5d4f15626ab0","adjustment":"primary_staff_member_id set to null because legacy tally entry overlaps another appointment for the same staff member","preserved_staff_member_id":"efd51db1-fc96-4d8b-8c8d-9815fbac41ba"}'::jsonb, now())
on conflict do nothing;

commit;
