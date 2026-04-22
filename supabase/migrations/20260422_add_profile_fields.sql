alter table public.profiles
add column if not exists display_name text default '';

update public.profiles
set display_name = coalesce(nullif(display_name, ''), username)
where coalesce(display_name, '') = '';
