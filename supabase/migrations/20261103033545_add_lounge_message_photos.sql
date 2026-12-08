alter table public.lounge_messages
  alter column body drop not null;

alter table public.lounge_messages
  add column if not exists photo_url text,
  add column if not exists photo_path text;

insert into storage.buckets (id, name, public)
values ('lounge-message-photos', 'lounge-message-photos', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "lounge photo uploads" on storage.objects;
create policy "lounge photo uploads"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'lounge-message-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "lounge photo owners can update" on storage.objects;
create policy "lounge photo owners can update"
on storage.objects for update
to authenticated
using (
  bucket_id = 'lounge-message-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'lounge-message-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "lounge photo owners can delete" on storage.objects;
create policy "lounge photo owners can delete"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'lounge-message-photos'
  and (storage.foldername(name))[1] = auth.uid()::text
);
