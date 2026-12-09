SET search_path TO public;
-- Recovered: 01-tables.sql
CREATE TABLE public.blocked_users (id uuid DEFAULT gen_random_uuid() NOT NULL, blocker_id uuid NOT NULL, blocked_id uuid NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL, blocker_email text, blocked_email text);
CREATE TABLE public.check_ins (id uuid DEFAULT gen_random_uuid() NOT NULL, user_id uuid NOT NULL, check_in_date date DEFAULT CURRENT_DATE NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL);
CREATE TABLE public.friend_connections (id uuid DEFAULT gen_random_uuid() NOT NULL, requester_id uuid NOT NULL, recipient_id uuid NOT NULL, status text DEFAULT 'pending'::text NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL, is_active_in_lounge boolean DEFAULT false NOT NULL, requester_email text, recipient_email text, requester_name text, recipient_name text);
CREATE TABLE public.giveaway_entries (id uuid DEFAULT gen_random_uuid() NOT NULL, email text NOT NULL, entered_by_email text, is_winner boolean DEFAULT false NOT NULL, giveaway_month text NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL);
CREATE TABLE public.lounge_chat_events (id uuid DEFAULT gen_random_uuid() NOT NULL, message text NOT NULL, sender_name text NOT NULL, message_type text DEFAULT 'regular'::text NOT NULL, related_friend text, created_by uuid, created_at timestamp with time zone DEFAULT now() NOT NULL);
CREATE TABLE public.lounge_messages (id uuid DEFAULT gen_random_uuid() NOT NULL, sender_id uuid NOT NULL, body text NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL, message_type text DEFAULT 'regular'::text, related_friend text, sender_name text);
CREATE TABLE public.milestone_memories (user_id uuid NOT NULL, milestone_days integer NOT NULL, blurb text DEFAULT ''::text NOT NULL, photo_url text, updated_at timestamp with time zone DEFAULT now() NOT NULL, is_public boolean DEFAULT false NOT NULL);
CREATE TABLE public.photo_approvals (bucket_id text NOT NULL, object_path text NOT NULL, user_id uuid NOT NULL, sha256 text NOT NULL, public_url text, model text NOT NULL, approved_at timestamp with time zone DEFAULT now() NOT NULL);
CREATE TABLE public.photo_screening_attempts (user_id uuid NOT NULL, window_start timestamp with time zone NOT NULL, attempts integer NOT NULL);
CREATE TABLE public.profiles (id uuid NOT NULL, display_name text, sobriety_date date, substances text[] DEFAULT '{}'::text[] NOT NULL, coin_color text DEFAULT '#F5A41A'::text NOT NULL, coin_shape text DEFAULT 'classic'::text NOT NULL, number_style text DEFAULT 'classic'::text NOT NULL, coin_show_border boolean DEFAULT true NOT NULL, coin_border_color text DEFAULT '#0A0A0A'::text NOT NULL, coin_number_color text DEFAULT '#0A0A0A'::text NOT NULL, coin_photo text, coin_image_only boolean DEFAULT false NOT NULL, coin_motto text, avatar_url text, gifted_count integer DEFAULT 0 NOT NULL, is_premium boolean DEFAULT false NOT NULL, coin_balance integer DEFAULT 0 NOT NULL, created_at timestamp with time zone DEFAULT now() NOT NULL, updated_at timestamp with time zone DEFAULT now() NOT NULL, coin_image_url text, birthday date, coin_shape_path text, coin_background text DEFAULT 'solid'::text NOT NULL, coin_background_color text DEFAULT '#F5D680'::text NOT NULL, email text, show_coin boolean DEFAULT true NOT NULL, status_note text DEFAULT ''::text NOT NULL, default_avatar_seed text DEFAULT 'MIA'::text NOT NULL, personal_quote text DEFAULT ''::text NOT NULL, coin_back_icon text DEFAULT 'none'::text NOT NULL, milestone_display_format text DEFAULT 'automatic'::text NOT NULL);

-- Recovered: 02-constraints.sql
ALTER TABLE blocked_users ADD CONSTRAINT blocked_users_pkey PRIMARY KEY (id);
ALTER TABLE check_ins ADD CONSTRAINT check_ins_pkey PRIMARY KEY (id);
ALTER TABLE friend_connections ADD CONSTRAINT friend_connections_pkey PRIMARY KEY (id);
ALTER TABLE giveaway_entries ADD CONSTRAINT giveaway_entries_pkey PRIMARY KEY (id);
ALTER TABLE lounge_chat_events ADD CONSTRAINT lounge_chat_events_pkey PRIMARY KEY (id);
ALTER TABLE lounge_messages ADD CONSTRAINT lounge_messages_pkey PRIMARY KEY (id);
ALTER TABLE milestone_memories ADD CONSTRAINT milestone_memories_pkey PRIMARY KEY (user_id, milestone_days);
ALTER TABLE photo_approvals ADD CONSTRAINT photo_approvals_pkey PRIMARY KEY (bucket_id, object_path);
ALTER TABLE photo_screening_attempts ADD CONSTRAINT photo_screening_attempts_pkey PRIMARY KEY (user_id);
ALTER TABLE profiles ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);
ALTER TABLE blocked_users ADD CONSTRAINT blocked_users_blocker_id_blocked_id_key UNIQUE (blocker_id, blocked_id);
ALTER TABLE check_ins ADD CONSTRAINT check_ins_user_id_check_in_date_key UNIQUE (user_id, check_in_date);
ALTER TABLE friend_connections ADD CONSTRAINT friend_connections_requester_id_recipient_id_key UNIQUE (requester_id, recipient_id);
ALTER TABLE giveaway_entries ADD CONSTRAINT giveaway_entries_email_giveaway_month_key UNIQUE (email, giveaway_month);
ALTER TABLE blocked_users ADD CONSTRAINT blocked_users_check CHECK ((blocker_id <> blocked_id));
ALTER TABLE friend_connections ADD CONSTRAINT friend_connections_check CHECK ((requester_id <> recipient_id));
ALTER TABLE friend_connections ADD CONSTRAINT friend_connections_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'accepted'::text, 'declined'::text, 'blocked'::text])));
ALTER TABLE lounge_messages ADD CONSTRAINT lounge_messages_body_check CHECK (((char_length(TRIM(BOTH FROM body)) >= 1) AND (char_length(TRIM(BOTH FROM body)) <= 500)));
ALTER TABLE milestone_memories ADD CONSTRAINT milestone_memories_blurb_check CHECK ((char_length(blurb) <= 50));
ALTER TABLE milestone_memories ADD CONSTRAINT milestone_memories_public_requires_photo CHECK (((NOT is_public) OR (photo_url IS NOT NULL)));
ALTER TABLE photo_approvals ADD CONSTRAINT photo_approvals_bucket_id_check CHECK ((bucket_id = ANY (ARRAY['avatars'::text, 'milestone-photos'::text])));
ALTER TABLE photo_approvals ADD CONSTRAINT photo_approvals_check CHECK ((object_path ~~ ((user_id)::text || '/moderated/%'::text)));
ALTER TABLE photo_approvals ADD CONSTRAINT photo_approvals_sha256_check CHECK ((sha256 ~ '^[a-f0-9]{64}$'::text));
ALTER TABLE profiles ADD CONSTRAINT profiles_coin_back_icon_check CHECK ((coin_back_icon = ANY (ARRAY['none'::text, 'mountain'::text, 'palm'::text, 'smiley'::text, 'clover'::text, 'butterfly'::text, 'wave'::text])));
ALTER TABLE profiles ADD CONSTRAINT profiles_coin_balance_check CHECK ((coin_balance >= 0));
ALTER TABLE profiles ADD CONSTRAINT profiles_gifted_count_check CHECK ((gifted_count >= 0));
ALTER TABLE profiles ADD CONSTRAINT profiles_milestone_display_format_check CHECK ((milestone_display_format = ANY (ARRAY['automatic'::text, 'total_days'::text, 'years_months_days'::text])));
ALTER TABLE profiles ADD CONSTRAINT profiles_personal_quote_max_90 CHECK ((char_length(personal_quote) <= 90));
ALTER TABLE blocked_users ADD CONSTRAINT blocked_users_blocked_id_fkey FOREIGN KEY (blocked_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE blocked_users ADD CONSTRAINT blocked_users_blocker_id_fkey FOREIGN KEY (blocker_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE check_ins ADD CONSTRAINT check_ins_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE friend_connections ADD CONSTRAINT friend_connections_recipient_id_fkey FOREIGN KEY (recipient_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE friend_connections ADD CONSTRAINT friend_connections_requester_id_fkey FOREIGN KEY (requester_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE lounge_chat_events ADD CONSTRAINT lounge_chat_events_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
ALTER TABLE lounge_messages ADD CONSTRAINT lounge_messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE milestone_memories ADD CONSTRAINT milestone_memories_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE photo_approvals ADD CONSTRAINT photo_approvals_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);
ALTER TABLE photo_screening_attempts ADD CONSTRAINT photo_screening_attempts_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);
ALTER TABLE profiles ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- Recovered: 03-functions.sql
CREATE OR REPLACE FUNCTION public.enforce_approved_avatar()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if current_user='service_role' then return new; end if;
  if tg_op='UPDATE' and new.avatar_url is not distinct from old.avatar_url then return new; end if;
  if new.avatar_url is null or new.avatar_url='' then return new; end if;
  if not exists(select 1 from public.photo_approvals a where a.user_id=auth.uid() and a.bucket_id='avatars' and a.public_url=new.avatar_url) then
    raise exception 'Photo has not passed screening' using errcode='23514';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.enforce_approved_milestone_photo()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if current_user='service_role' then return new; end if;
  if new.photo_url is null or new.photo_url='' then return new; end if;
  if tg_op='UPDATE' and new.photo_url is not distinct from old.photo_url and not(new.is_public and not old.is_public) then return new; end if;
  if not exists(select 1 from public.photo_approvals a where a.user_id=auth.uid() and a.bucket_id='milestone-photos' and a.object_path=new.photo_url) then
    raise exception 'Photo has not passed screening' using errcode='23514';
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.enforce_public_milestone_photo_limit()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.is_public AND NEW.photo_url IS NOT NULL THEN
    PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text, 20261114));
    IF (
      SELECT count(*)
      FROM public.milestone_memories
      WHERE user_id = NEW.user_id
        AND is_public
        AND photo_url IS NOT NULL
        AND milestone_days <> NEW.milestone_days
    ) >= 3 THEN
      RAISE EXCEPTION 'Only three public milestone photos are allowed';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;
CREATE OR REPLACE FUNCTION public.find_profile_by_email(target_email text)
 RETURNS TABLE(id uuid, display_name text, avatar_url text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select p.id, p.display_name, p.avatar_url
  from public.profiles p
  join auth.users u on u.id = p.id
  where lower(u.email) = lower(trim(target_email))
  limit 1;
$function$;
CREATE OR REPLACE FUNCTION public.get_accepted_friend_profiles(target_ids uuid[])
 RETURNS TABLE(id uuid, display_name text, sobriety_date date, birthday date, personal_quote text, milestone_display_format text, coin_color text, coin_shape text, coin_motto text, number_style text, avatar_url text, default_avatar_seed text, show_coin boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select p.id, p.display_name, p.sobriety_date, p.birthday, p.personal_quote,
    p.milestone_display_format, p.coin_color, p.coin_shape, p.coin_motto,
    p.number_style, p.avatar_url, p.default_avatar_seed, p.show_coin
  from public.profiles p
  where p.id = any(target_ids)
    and exists (
      select 1 from public.friend_connections f
      where f.status = 'accepted'
        and ((f.requester_id = (select auth.uid()) and f.recipient_id = p.id)
          or (f.recipient_id = (select auth.uid()) and f.requester_id = p.id))
    );
$function$;
CREATE OR REPLACE FUNCTION public.get_friend_widget_progress(target_ids uuid[])
 RETURNS TABLE(friend_id uuid, sobriety_date date)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  SELECT p.id, p.sobriety_date
  FROM public.profiles AS p
  WHERE p.id = ANY (target_ids)
    AND auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.friend_connections AS fc
      WHERE fc.status = 'accepted'
        AND (
          (fc.requester_id = auth.uid() AND fc.recipient_id = p.id)
          OR (fc.recipient_id = auth.uid() AND fc.requester_id = p.id)
        )
    );
$function$;
CREATE OR REPLACE FUNCTION public.get_lounge_messages()
 RETURNS TABLE(id uuid, sender_id uuid, body text, created_at timestamp with time zone, display_name text, avatar_url text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select m.id,m.sender_id,m.body,m.created_at,p.display_name,p.avatar_url
  from public.lounge_messages m
  left join public.profiles p on p.id=m.sender_id
  where m.sender_id=auth.uid()
     or exists (
       select 1 from public.friend_connections f
       where f.status='accepted'
       and ((f.requester_id=auth.uid() and f.recipient_id=m.sender_id)
         or (f.recipient_id=auth.uid() and f.requester_id=m.sender_id))
     )
  order by m.created_at asc
  limit 100;
$function$;
CREATE OR REPLACE FUNCTION public.get_my_friend_connections()
 RETURNS TABLE(id uuid, requester_id uuid, recipient_id uuid, status text, created_at timestamp with time zone, requester_name text, requester_avatar text, recipient_name text, recipient_avatar text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select
    f.id,
    f.requester_id,
    f.recipient_id,
    f.status,
    f.created_at,
    rp.display_name,
    rp.avatar_url,
    tp.display_name,
    tp.avatar_url
  from public.friend_connections f
  left join public.profiles rp on rp.id = f.requester_id
  left join public.profiles tp on tp.id = f.recipient_id
  where f.requester_id = auth.uid() or f.recipient_id = auth.uid()
  order by f.created_at desc;
$function$;
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'display_name');
  return new;
end;
$function$;
CREATE OR REPLACE FUNCTION public.reserve_photo_screening(p_user_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare n integer;
begin
  if current_user<>'service_role' then raise exception 'Forbidden'; end if;
  insert into public.photo_screening_attempts values(p_user_id,date_trunc('minute',clock_timestamp()),1)
  on conflict(user_id) do update set
    attempts=case when public.photo_screening_attempts.window_start=date_trunc('minute',clock_timestamp()) then public.photo_screening_attempts.attempts+1 else 1 end,
    window_start=date_trunc('minute',clock_timestamp()) returning attempts into n;
  return n<=10;
end $function$;

CREATE OR REPLACE FUNCTION public.set_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$;
-- Recovered: 04-indexes.sql
CREATE INDEX blocked_users_blocked_id_idx ON public.blocked_users USING btree (blocked_id);
CREATE INDEX friend_connections_recipient_id_idx ON public.friend_connections USING btree (recipient_id);
CREATE INDEX lounge_chat_events_created_by_idx ON public.lounge_chat_events USING btree (created_by);
CREATE INDEX lounge_messages_created_at_idx ON public.lounge_messages USING btree (created_at DESC);
CREATE INDEX lounge_messages_sender_id_idx ON public.lounge_messages USING btree (sender_id);
CREATE INDEX profiles_email_idx ON public.profiles USING btree (lower(email)) WHERE (email IS NOT NULL);

-- Recovered: 05-triggers.sql
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
CREATE TRIGGER enforce_public_milestone_photo_limit BEFORE INSERT OR UPDATE OF is_public, photo_url ON public.milestone_memories FOR EACH ROW EXECUTE FUNCTION enforce_public_milestone_photo_limit();
CREATE TRIGGER require_approved_milestone BEFORE INSERT OR UPDATE OF photo_url, is_public ON public.milestone_memories FOR EACH ROW EXECUTE FUNCTION enforce_approved_milestone_photo();
CREATE TRIGGER profiles_set_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER require_approved_avatar BEFORE INSERT OR UPDATE OF avatar_url ON public.profiles FOR EACH ROW EXECUTE FUNCTION enforce_approved_avatar();

-- Recovered: 06-policies.sql
CREATE POLICY "Users can create their blocks" ON public.blocked_users AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = blocker_id));
CREATE POLICY "Users can delete their blocks" ON public.blocked_users AS PERMISSIVE FOR DELETE TO authenticated USING ((( SELECT auth.uid() AS uid) = blocker_id));
CREATE POLICY "Users can view their blocks" ON public.blocked_users AS PERMISSIVE FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = blocker_id));
CREATE POLICY "Users can manage their check ins" ON public.check_ins AS PERMISSIVE FOR ALL TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY "Recipients or requesters can update friend requests" ON public.friend_connections AS PERMISSIVE FOR UPDATE TO authenticated USING (((( SELECT auth.uid() AS uid) = requester_id) OR (( SELECT auth.uid() AS uid) = recipient_id))) WITH CHECK (((( SELECT auth.uid() AS uid) = requester_id) OR (( SELECT auth.uid() AS uid) = recipient_id)));
CREATE POLICY "Users can create friend requests" ON public.friend_connections AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = requester_id));
CREATE POLICY "Users can view their friend connections" ON public.friend_connections AS PERMISSIVE FOR SELECT TO authenticated USING (((( SELECT auth.uid() AS uid) = requester_id) OR (( SELECT auth.uid() AS uid) = recipient_id)));
CREATE POLICY "Users can view their own giveaway entries" ON public.giveaway_entries AS PERMISSIVE FOR SELECT TO authenticated USING ((email = ( SELECT (users.email)::text AS email
   FROM auth.users
  WHERE (users.id = ( SELECT auth.uid() AS uid)))));
CREATE POLICY "Authenticated users can create lounge chat events" ON public.lounge_chat_events AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((created_by = ( SELECT auth.uid() AS uid)));
CREATE POLICY "Authenticated users can view lounge chat events" ON public.lounge_chat_events AS PERMISSIVE FOR SELECT TO authenticated USING (true);
CREATE POLICY "Accepted friends can send lounge messages" ON public.lounge_messages AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((sender_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM friend_connections f
  WHERE ((f.status = 'accepted'::text) AND ((f.requester_id = ( SELECT auth.uid() AS uid)) OR (f.recipient_id = ( SELECT auth.uid() AS uid))))))));
CREATE POLICY "Accepted friends can view lounge messages" ON public.lounge_messages AS PERMISSIVE FOR SELECT TO authenticated USING (((sender_id = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
   FROM friend_connections f
  WHERE ((f.status = 'accepted'::text) AND (((f.requester_id = ( SELECT auth.uid() AS uid)) AND (f.recipient_id = lounge_messages.sender_id)) OR ((f.recipient_id = ( SELECT auth.uid() AS uid)) AND (f.requester_id = lounge_messages.sender_id))))))));
CREATE POLICY "milestone memories accepted friends public read" ON public.milestone_memories AS PERMISSIVE FOR SELECT TO authenticated USING ((is_public AND (EXISTS ( SELECT 1
   FROM friend_connections f
  WHERE ((f.status = 'accepted'::text) AND (((f.requester_id = ( SELECT auth.uid() AS uid)) AND (f.recipient_id = milestone_memories.user_id)) OR ((f.recipient_id = ( SELECT auth.uid() AS uid)) AND (f.requester_id = milestone_memories.user_id))))))));
CREATE POLICY "milestone memories own delete" ON public.milestone_memories AS PERMISSIVE FOR DELETE TO authenticated USING ((auth.uid() = user_id));
CREATE POLICY "milestone memories own insert" ON public.milestone_memories AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((auth.uid() = user_id));
CREATE POLICY "milestone memories own read" ON public.milestone_memories AS PERMISSIVE FOR SELECT TO authenticated USING ((auth.uid() = user_id));
CREATE POLICY "milestone memories own update" ON public.milestone_memories AS PERMISSIVE FOR UPDATE TO authenticated USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));
CREATE POLICY photo_approvals_owner ON public.photo_approvals AS PERMISSIVE FOR SELECT TO authenticated USING ((user_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY "Users can insert their own profile" ON public.profiles AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = id));
CREATE POLICY "Users can update their own profile" ON public.profiles AS PERMISSIVE FOR UPDATE TO authenticated USING ((( SELECT auth.uid() AS uid) = id)) WITH CHECK ((( SELECT auth.uid() AS uid) = id));
CREATE POLICY "Users can view their own profile" ON public.profiles AS PERMISSIVE FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = id));
CREATE POLICY "Anyone can view avatars 1k5j0g9_0" ON storage.objects AS PERMISSIVE FOR SELECT TO anon USING ((bucket_id = 'avatars'::text));
CREATE POLICY "Public profile media is readable" ON storage.objects AS PERMISSIVE FOR SELECT TO public USING ((bucket_id = ANY (ARRAY['avatars'::text, 'coin-photos'::text])));
CREATE POLICY "Public read coin photos" ON storage.objects AS PERMISSIVE FOR SELECT TO public USING ((bucket_id = 'coin-photos'::text));
CREATE POLICY "Users can delete avatars 1k5j0g9_0" ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING ((bucket_id = 'avatars'::text));
CREATE POLICY "Users can delete avatars 1k5j0g9_1" ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING ((bucket_id = 'avatars'::text));
CREATE POLICY "Users can update avatars 1k5j0g9_0" ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING ((bucket_id = 'avatars'::text));
CREATE POLICY "Users can update avatars 1k5j0g9_1" ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING ((bucket_id = 'avatars'::text));
CREATE POLICY "Users can upload avatars 1k5j0g9_0" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((bucket_id = 'avatars'::text));
CREATE POLICY "Users delete coin photos" ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = 'coin-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));
CREATE POLICY "Users delete their own profile media" ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = ANY (ARRAY['avatars'::text, 'coin-photos'::text])) AND (owner_id = ( SELECT (auth.uid())::text AS uid))));
CREATE POLICY "Users update coin photos" ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING (((bucket_id = 'coin-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text))) WITH CHECK (((bucket_id = 'coin-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));
CREATE POLICY "Users update their own profile media" ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING (((bucket_id = ANY (ARRAY['avatars'::text, 'coin-photos'::text])) AND (owner_id = ( SELECT (auth.uid())::text AS uid)))) WITH CHECK (((bucket_id = ANY (ARRAY['avatars'::text, 'coin-photos'::text])) AND ((storage.foldername(name))[1] = (( SELECT auth.uid() AS uid))::text)));
CREATE POLICY "Users upload coin photos" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'coin-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));
CREATE POLICY "Users upload their own profile media" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = ANY (ARRAY['avatars'::text, 'coin-photos'::text])) AND ((storage.foldername(name))[1] = (( SELECT auth.uid() AS uid))::text)));
CREATE POLICY "coin images own delete" ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = 'coin-images'::text) AND ((storage.foldername(name))[1] = ( SELECT (auth.uid())::text AS uid))));
CREATE POLICY "coin images own insert" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'coin-images'::text) AND ((storage.foldername(name))[1] = ( SELECT (auth.uid())::text AS uid))));
CREATE POLICY "coin images own update" ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING (((bucket_id = 'coin-images'::text) AND ((storage.foldername(name))[1] = ( SELECT (auth.uid())::text AS uid)))) WITH CHECK (((bucket_id = 'coin-images'::text) AND ((storage.foldername(name))[1] = ( SELECT (auth.uid())::text AS uid))));
CREATE POLICY "coin images public read" ON storage.objects AS PERMISSIVE FOR SELECT TO public USING ((bucket_id = 'coin-images'::text));
CREATE POLICY "milestone photos own delete" ON storage.objects AS PERMISSIVE FOR DELETE TO authenticated USING (((bucket_id = 'milestone-photos'::text) AND (owner_id = (auth.uid())::text)));
CREATE POLICY "milestone photos own insert" ON storage.objects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'milestone-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));
CREATE POLICY "milestone photos own update" ON storage.objects AS PERMISSIVE FOR UPDATE TO authenticated USING (((bucket_id = 'milestone-photos'::text) AND (owner_id = (auth.uid())::text)));
CREATE POLICY "milestone photos owner or accepted friend read" ON storage.objects AS PERMISSIVE FOR SELECT TO authenticated USING (((bucket_id = 'milestone-photos'::text) AND (((storage.foldername(name))[1] = (( SELECT auth.uid() AS uid))::text) OR (EXISTS ( SELECT 1
   FROM (milestone_memories m
     JOIN friend_connections f ON ((f.status = 'accepted'::text)))
  WHERE (m.is_public AND (m.photo_url ~~ ('%'::text || objects.name)) AND (((f.requester_id = ( SELECT auth.uid() AS uid)) AND (f.recipient_id = m.user_id)) OR ((f.recipient_id = ( SELECT auth.uid() AS uid)) AND (f.requester_id = m.user_id)))))))));
CREATE POLICY require_screened_photo_insert ON storage.objects AS RESTRICTIVE FOR INSERT TO anon, authenticated WITH CHECK ((bucket_id <> ALL (ARRAY['avatars'::text, 'milestone-photos'::text])));
CREATE POLICY require_screened_photo_update ON storage.objects AS RESTRICTIVE FOR UPDATE TO anon, authenticated USING ((bucket_id <> ALL (ARRAY['avatars'::text, 'milestone-photos'::text]))) WITH CHECK ((bucket_id <> ALL (ARRAY['avatars'::text, 'milestone-photos'::text])));

-- Recovered: 07-rls-grants.sql
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friend_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lounge_chat_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lounge_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestone_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_screening_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.blocked_users FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.check_ins FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.friend_connections FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.giveaway_entries FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.lounge_chat_events FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.lounge_messages FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.milestone_memories FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.photo_approvals FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.photo_screening_attempts FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated, service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.blocked_users TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.blocked_users TO authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.blocked_users TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.check_ins TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.check_ins TO authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.check_ins TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.friend_connections TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.friend_connections TO authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.friend_connections TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.giveaway_entries TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.giveaway_entries TO authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.giveaway_entries TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.lounge_chat_events TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.lounge_chat_events TO authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.lounge_chat_events TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.lounge_messages TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.lounge_messages TO authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.lounge_messages TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.milestone_memories TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.milestone_memories TO authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.milestone_memories TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.photo_approvals TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.photo_screening_attempts TO service_role;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.profiles TO anon;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.profiles TO authenticated;
GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE public.profiles TO service_role;
GRANT SELECT ON TABLE public.photo_approvals TO authenticated;
REVOKE ALL ON FUNCTION public.enforce_approved_avatar() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.enforce_approved_milestone_photo() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.enforce_public_milestone_photo_limit() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.find_profile_by_email(target_email text) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_accepted_friend_profiles(target_ids uuid[]) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_friend_widget_progress(target_ids uuid[]) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_lounge_messages() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.get_my_friend_connections() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.reserve_photo_screening(p_user_id uuid) FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.enforce_approved_avatar() TO service_role;
GRANT EXECUTE ON FUNCTION public.enforce_approved_milestone_photo() TO service_role;
GRANT EXECUTE ON FUNCTION public.enforce_public_milestone_photo_limit() TO PUBLIC;
GRANT EXECUTE ON FUNCTION public.enforce_public_milestone_photo_limit() TO anon;
GRANT EXECUTE ON FUNCTION public.enforce_public_milestone_photo_limit() TO authenticated;
GRANT EXECUTE ON FUNCTION public.enforce_public_milestone_photo_limit() TO service_role;
GRANT EXECUTE ON FUNCTION public.find_profile_by_email(target_email text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.find_profile_by_email(target_email text) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_accepted_friend_profiles(target_ids uuid[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_accepted_friend_profiles(target_ids uuid[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_friend_widget_progress(target_ids uuid[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_friend_widget_progress(target_ids uuid[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_lounge_messages() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_lounge_messages() TO service_role;
GRANT EXECUTE ON FUNCTION public.get_my_friend_connections() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_friend_connections() TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;
GRANT EXECUTE ON FUNCTION public.reserve_photo_screening(p_user_id uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO anon;
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO service_role;

-- Recovered: 08-buckets.sql
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types) VALUES ('avatars','avatars','t',NULL,NULL);
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types) VALUES ('coin-images','coin-images','t',NULL,NULL);
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types) VALUES ('coin-photos','coin-photos','t',NULL,NULL);
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types) VALUES ('milestone-photos','milestone-photos','f',NULL,NULL);
INSERT INTO storage.buckets (id,name,public,file_size_limit,allowed_mime_types) VALUES ('Name: avatars','Name: avatars','t',NULL,NULL);

ALTER PUBLICATION supabase_realtime ADD TABLE public.lounge_messages;
