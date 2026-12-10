-- supabase/migrations/20261025111350_create_profile_trigger.sql

create or replace function meridianbyte.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  v_base_username text;
  v_derived_username text;
begin
  -- Prefer an explicit username from metadata if present, otherwise use the part before '@'
  v_base_username := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'user_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'user_' || left(replace(new.id::text, '-', ''), 8)
  );

  v_derived_username := v_base_username;

  -- If user_name has a UNIQUE constraint, append a short suffix on collision
  if exists (
    select 1
    from meridianbyte.profiles
    where user_name = v_derived_username
  ) then
    v_derived_username := v_base_username || '_' || left(replace(new.id::text, '-', ''), 4);
  end if;

  insert into meridianbyte.profiles (
    id,
    email,
    name,
    user_name,
    avatar,
    created_at,
    updated_at
  )
  values (
    new.id,
    new.email,
    -- Fallback order: 'name' then 'full_name' from metadata
    coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name'),
    v_derived_username,
    -- Fallback order: 'avatar_url' then 'picture' from metadata
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture'),
    now(),
    now()
  );

  return new;
end;
$$;

-- Drop and recreate the trigger to ensure it uses the latest function definition
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure meridianbyte.handle_new_user();
