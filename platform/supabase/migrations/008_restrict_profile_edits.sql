-- Profile identity and education edition are set by the trusted signup trigger.
-- Students may edit only their basic profile fields.
revoke insert on public.profiles from authenticated;
revoke update on public.profiles from authenticated;
grant update (display_name, institution, department, study_level, avatar_url, updated_at)
on public.profiles to authenticated;
