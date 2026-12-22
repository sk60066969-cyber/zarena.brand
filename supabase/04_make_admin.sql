-- =====================================================================
--  Promote yourself to administrator.
--
--  1. Register on the site normally with the email you want to use.
--  2. Replace the email below with that address.
--  3. Run this in the Supabase SQL editor.
--
--  There is no way to do this from the browser by design: the schema
--  blocks a customer from setting their own is_admin flag.
-- =====================================================================

update public.profiles
   set is_admin = true
 where id = (select id from auth.users where email = 'you@example.com');

-- Check it worked:
-- select u.email, p.is_admin from public.profiles p join auth.users u on u.id = p.id;
