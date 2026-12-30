-- Apply before deploying Home versions that use hosted application links.
ALTER TABLE installed_apps ADD COLUMN IF NOT EXISTS launch_url text;
