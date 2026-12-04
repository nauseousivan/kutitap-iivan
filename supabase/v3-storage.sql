-- Photo uploads from the admin. Run once in Supabase > SQL Editor (safe to run again).
-- Anyone can view the photos (they are on the public site); only signed-in admins can add, change or delete them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "admins list site images" on storage.objects;
create policy "admins list site images" on storage.objects for select to authenticated using (bucket_id = 'site-images');
drop policy if exists "admins upload site images" on storage.objects;
create policy "admins upload site images" on storage.objects for insert to authenticated with check (bucket_id = 'site-images');
drop policy if exists "admins update site images" on storage.objects;
create policy "admins update site images" on storage.objects for update to authenticated using (bucket_id = 'site-images');
drop policy if exists "admins delete site images" on storage.objects;
create policy "admins delete site images" on storage.objects for delete to authenticated using (bucket_id = 'site-images');
