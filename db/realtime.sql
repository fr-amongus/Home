CREATE OR REPLACE FUNCTION public.home_notify_data_change()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  PERFORM pg_notify(
    'home_data_changes',
    json_build_object('table', TG_TABLE_NAME, 'operation', TG_OP)::text
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$function$;

DO $setup$
DECLARE
  table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'users',
    'communities',
    'installed_apps',
    'shows',
    'discord_servers',
    'site_settings',
    'admin_actions',
    'posts',
    'activities',
    'watch_progress',
    'discord_channels',
    'discord_accounts',
    'follows',
    'comments',
    'mail_messages',
    'discord_user_servers',
    'warnings',
    'discord_messages'
  ]
  LOOP
    IF to_regclass(format('public.%I', table_name)) IS NOT NULL THEN
      EXECUTE format(
        'DROP TRIGGER IF EXISTS home_data_change_notify ON public.%I',
        table_name
      );
      EXECUTE format(
        'CREATE TRIGGER home_data_change_notify
         AFTER INSERT OR UPDATE OR DELETE ON public.%I
         FOR EACH ROW EXECUTE FUNCTION public.home_notify_data_change()',
        table_name
      );
    END IF;
  END LOOP;
END;
$setup$;
