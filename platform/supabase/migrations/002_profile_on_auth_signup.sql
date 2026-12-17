-- Create each student profile automatically when Supabase Auth creates a user.
-- SECURITY DEFINER is scoped to an empty search_path and writes only the matching new user.
create or replace function public.handle_new_campusos_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_name text;
  raw_edition text;
begin
  raw_name := nullif(trim(coalesce(new.raw_user_meta_data ->> 'display_name', '')), '');
  if raw_name is null or char_length(raw_name) < 2 or char_length(raw_name) > 80 then
    raw_name := coalesce(nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'Student');
  end if;
  if char_length(raw_name) < 2 then raw_name := 'Student'; end if;
  raw_name := left(raw_name, 80);

  raw_edition := coalesce(new.raw_user_meta_data ->> 'education_edition', 'university');
  if raw_edition not in ('junior','polytechnic','university','college','graduate') then
    raw_edition := 'university';
  end if;

  insert into public.profiles (id, display_name, education_edition)
  values (new.id, raw_name, raw_edition::public.education_edition)
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_campusos on auth.users;
create trigger on_auth_user_created_campusos
  after insert on auth.users
  for each row execute procedure public.handle_new_campusos_user();
