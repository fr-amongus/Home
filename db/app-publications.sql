-- Apply before deploying Home 1.1.8.0.
ALTER TABLE installed_apps ADD COLUMN IF NOT EXISTS launch_url text;
ALTER TABLE installed_apps ADD COLUMN IF NOT EXISTS configuration_notes text NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS app_publications (
  id serial PRIMARY KEY,
  slug varchar(80) NOT NULL,
  version integer NOT NULL,
  status varchar(20) NOT NULL,
  snapshot json NOT NULL,
  scheduled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);
CREATE INDEX IF NOT EXISTS app_publications_due_idx ON app_publications (status, scheduled_at);
CREATE INDEX IF NOT EXISTS app_publications_slug_idx ON app_publications (slug, id);
