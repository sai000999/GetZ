insert into storage.buckets (id, name, public)
values ('profile-pictures', 'profile-pictures', true)
on conflict (id) do nothing;

create policy "Profile pictures are publicly viewable"
on storage.objects
for select
to public
using (bucket_id = 'profile-pictures');

create policy "Authenticated users can upload profile pictures"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'profile-pictures');

create policy "Authenticated users can update profile pictures"
on storage.objects
for update
to authenticated
using (bucket_id = 'profile-pictures')
with check (bucket_id = 'profile-pictures');

create policy "Authenticated users can delete profile pictures"
on storage.objects
for delete
to authenticated
using (bucket_id = 'profile-pictures');
