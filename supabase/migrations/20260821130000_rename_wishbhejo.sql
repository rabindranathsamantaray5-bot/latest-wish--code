-- Keep existing deployments aligned with the WishBhejo rebrand.
update public.website_settings
set value = jsonb_set(value, '{site_name}', '"WishBhejo"'::jsonb, true),
    updated_at = now()
where key = 'general';
