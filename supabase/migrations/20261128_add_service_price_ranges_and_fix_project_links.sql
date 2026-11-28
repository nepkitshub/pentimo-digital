-- Pentimo Digital: support service price ranges and normalize project destinations.
-- The same migration has been applied to the connected Supabase project.

ALTER TABLE public.pd_services
  ADD COLUMN IF NOT EXISTS maximum_price numeric(12,2);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'pd_services_price_range_check'
      AND conrelid = 'public.pd_services'::regclass
  ) THEN
    ALTER TABLE public.pd_services
      ADD CONSTRAINT pd_services_price_range_check
      CHECK (
        maximum_price IS NULL
        OR (starting_price IS NOT NULL AND maximum_price >= starting_price)
      );
  END IF;
END
$$;

-- Convert common domain-only values into absolute HTTPS destinations.
UPDATE public.pd_portfolio
SET project_url = 'https://' || btrim(project_url)
WHERE btrim(project_url) ~* '^www\.';

-- Replace outdated partner wording with the company's own capabilities.
UPDATE public.pd_site_settings
SET settings = jsonb_set(
  jsonb_set(
    jsonb_set(
      coalesce(settings, '{}'::jsonb),
      '{partner_kicker}',
      to_jsonb('Extended digital capabilities'::text),
      true
    ),
    '{partner_description}',
    to_jsonb('Pentimo Digital brings together website development, creative production, content planning, and online promotion under one team. We coordinate the digital work your business needs, keeping your brand, content, and campaigns aligned.'::text),
    true
  ),
  '{partner_image_caption}',
  to_jsonb('Digital capabilities by Pentimo Digital'::text),
  true
)
WHERE id = 1;
