-- StoryAI : schéma, sécurité (RLS) et quotas.
--
-- Principe : le navigateur est considéré comme hostile. Un utilisateur connecté peut,
-- avec son jeton, appeler l'API REST de Supabase directement. Il n'a donc que :
--   * la LECTURE de ses propres lignes ;
--   * la MODIFICATION des seules colonnes de contenu (titres, textes...).
-- Tout ce qui touche aux quotas, crédits, abonnements et rôles passe par des
-- fonctions exécutables uniquement par le service_role (le serveur Next.js).

-- ---------------------------------------------------------------- Tables

create table public.plans (
  id text primary key,
  name text not null,
  tagline text not null default '',
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'eur',
  -- null = illimité (sous réserve de max_stories_month, l'usage raisonnable)
  max_series integer check (max_series >= 0),
  max_episodes_month integer not null check (max_episodes_month >= 0),
  -- créations de séries par IA : borne le coût même si l'on supprime puis recrée
  max_stories_month integer not null check (max_stories_month >= 0),
  -- storyboards + assistant TikTok
  max_assists_month integer not null check (max_assists_month >= 0),
  max_episodes_per_series integer not null check (max_episodes_per_series between 1 and 60),
  features text[] not null default '{}',
  is_active boolean not null default true,
  sort integer not null default 0,
  stripe_product_id text unique,
  stripe_price_id text unique,
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  is_suspended boolean not null default false,
  suspended_reason text,
  bonus_credits integer not null default 0 check (bonus_credits >= 0),
  stripe_customer_id text unique,
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  stripe_subscription_id text not null unique,
  plan_id text not null references public.plans (id),
  status text not null,
  price_cents integer not null default 0,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  synced_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.payments (
  stripe_invoice_id text primary key,
  user_id uuid references public.profiles (id) on delete set null,
  plan_id text references public.plans (id),
  amount_cents integer not null,
  refunded_cents integer not null default 0,
  currency text not null,
  paid_at timestamptz not null
);

create table public.stripe_events (
  id text primary key,
  type text not null,
  processed_at timestamptz not null default now()
);

create table public.app_settings (
  key text primary key,
  value text not null
);

create table public.series (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  genre text not null check (genre in ('horreur','thriller','science-fiction','romance','action','fantastique','drame')),
  idea text not null default '',
  tone text not null default '',
  logline text not null default '',
  synopsis text not null default '',
  arc_beginning text not null default '',
  arc_middle text not null default '',
  arc_end text not null default '',
  visual_style text not null default '',
  alt_titles text[] not null default '{}',
  episode_seconds integer not null check (episode_seconds between 15 and 600),
  project text not null default '' check (char_length(project) <= 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.series (user_id, updated_at desc);

create table public.characters (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.series (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  position integer not null default 0,
  name text not null check (char_length(name) between 1 and 80),
  role text not null default '',
  appearance text not null default '',
  clothing text not null default '',
  personality text not null default '',
  backstory text not null default '',
  voice text not null default '',
  -- description visuelle canonique, recopiée mot pour mot dans chaque prompt
  visual_tag text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.characters (series_id, position);
create index on public.characters (user_id);

create table public.episodes (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references public.series (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  number integer not null check (number >= 1),
  title text not null check (char_length(title) between 1 and 160),
  outline text not null default '',
  hook text not null default '',
  -- [{heading, visual, camera, action, dialogue:[{character, line, delivery}]}]
  beats jsonb not null default '[]' check (jsonb_typeof(beats) = 'array'),
  cliffhanger text not null default '',
  -- mémoire de continuité transmise aux épisodes suivants
  recap text not null default '',
  tiktok jsonb,
  is_written boolean not null default false,
  generated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (series_id, number)
);
create index on public.episodes (user_id);

create table public.scenes (
  id uuid primary key default gen_random_uuid(),
  episode_id uuid not null references public.episodes (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  position integer not null,
  title text not null default '',
  description text not null default '',
  camera text not null default '',
  sound text not null default '',
  dialogue text not null default '',
  seconds integer not null default 5 check (seconds between 1 and 120),
  image_prompt text not null default '',
  video_prompt text not null default '',
  updated_at timestamptz not null default now(),
  unique (episode_id, position)
);
create index on public.scenes (user_id);

-- Journal de consommation : source de vérité des quotas. Jamais supprimé avec une
-- série, sinon effacer un épisode rendrait un crédit.
create table public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('story', 'episode', 'assist')),
  subject text not null,
  source text not null check (source in ('plan', 'bonus')),
  status text not null default 'reserved' check (status in ('reserved', 'committed', 'refunded')),
  model text,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  created_at timestamptz not null default now()
);
create index on public.usage_events (user_id, kind, created_at);
create index on public.usage_events (created_at);

create table public.admin_log (
  id bigint generated always as identity primary key,
  admin_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_user uuid references public.profiles (id) on delete set null,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Prêt pour la génération réelle d'images/vidéos (voir lib/media).
create table public.media_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  scene_id uuid not null references public.scenes (id) on delete cascade,
  kind text not null check (kind in ('image', 'video')),
  provider text not null,
  provider_job_id text,
  status text not null default 'queued' check (status in ('queued', 'running', 'succeeded', 'failed')),
  prompt text not null,
  output_url text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.media_jobs (user_id, created_at desc);

-- ---------------------------------------------------------------- Offres

insert into public.plans
  (id, name, tagline, price_cents, max_series, max_episodes_month, max_stories_month, max_assists_month, max_episodes_per_series, features, sort)
values
  ('free', 'Free', 'Pour écrire tes deux premiers épisodes.', 0, 1, 2, 3, 0, 5, '{}', 0),
  ('creator', 'Creator', 'Pour publier une série chaque semaine.', 1499, 10, 30, 30, 60, 20,
    '{characters,storyboard,export,tiktok}', 1),
  ('pro', 'Pro', 'Pour produire plusieurs univers en parallèle.', 2999, null, 100, 100, 300, 40,
    '{characters,storyboard,export,tiktok,media_prompts,tiktok_advanced,projects}', 2);

-- ---------------------------------------------------------------- Triggers

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

create trigger touch before update on public.series for each row execute function public.touch_updated_at();
create trigger touch before update on public.characters for each row execute function public.touch_updated_at();
create trigger touch before update on public.episodes for each row execute function public.touch_updated_at();
create trigger touch before update on public.scenes for each row execute function public.touch_updated_at();
create trigger touch before update on public.plans for each row execute function public.touch_updated_at();

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, coalesce(new.email, ''),
          left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.handle_user_email() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end $$;
create trigger on_auth_user_email after update of email on auth.users
  for each row execute function public.handle_user_email();

-- ---------------------------------------------------------------- Droits effectifs

-- Seuls « active » et « trialing » ouvrent des droits : un paiement en échec
-- (past_due) ramène aux limites Free jusqu'à régularisation. La marge de 3 jours
-- évite de couper un client si un webhook Stripe arrive en retard.
create function public.effective_plan_id(p_user uuid) returns text
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select s.plan_id from public.subscriptions s
      where s.user_id = p_user and s.status in ('active', 'trialing')
        and (s.current_period_end is null or s.current_period_end > now() - interval '3 days')),
    'free')
$$;

-- Utilisées par les politiques RLS, elles ne parlent que de l'appelant (auth.uid()).
create function public.is_active_user() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and not is_suspended)
$$;

create function public.my_plan_has(p_feature text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.plans
    where id = public.effective_plan_id((select auth.uid())) and p_feature = any (features))
$$;

create function public.month_start() returns timestamptz
language sql stable set search_path = '' as $$
  select date_trunc('month', now() at time zone 'UTC') at time zone 'UTC'
$$;

-- ---------------------------------------------------------------- Quotas

-- Rend les réservations abandonnées (serveur arrêté en pleine génération).
create function public.sweep_reservations(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_bonus integer;
begin
  with stale as (
    update public.usage_events set status = 'refunded'
    where user_id = p_user and status = 'reserved' and created_at < now() - interval '15 minutes'
    returning source)
  select count(*) filter (where source = 'bonus') into v_bonus from stale;
  if v_bonus > 0 then
    update public.profiles set bonus_credits = bonus_credits + v_bonus where id = p_user;
  end if;
end $$;

-- Réserve une unité AVANT l'appel à l'IA. Le verrou sur le profil sérialise les
-- requêtes simultanées d'un même compte : impossible de dépasser en cliquant vite.
create function public.reserve_usage(p_user uuid, p_kind text, p_subject text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_profile public.profiles;
  v_plan public.plans;
  v_limit integer;
  v_used integer;
  v_source text := 'plan';
  v_id uuid;
begin
  select * into v_profile from public.profiles where id = p_user for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if v_profile.is_suspended then raise exception 'SUSPENDED'; end if;

  perform public.sweep_reservations(p_user);
  if exists (select 1 from public.usage_events
             where user_id = p_user and kind = p_kind and subject = p_subject and status = 'reserved') then
    raise exception 'BUSY';
  end if;

  select * into v_plan from public.plans where id = public.effective_plan_id(p_user);
  v_limit := case p_kind when 'episode' then v_plan.max_episodes_month
                         when 'story' then v_plan.max_stories_month
                         when 'assist' then v_plan.max_assists_month end;

  if p_kind = 'story' and v_plan.max_series is not null and
     (select count(*) from public.series where user_id = p_user)
     + (select count(*) from public.usage_events where user_id = p_user and kind = 'story' and status = 'reserved')
     >= v_plan.max_series then
    raise exception 'SERIES_LIMIT';
  end if;

  select count(*) into v_used from public.usage_events
   where user_id = p_user and kind = p_kind and source = 'plan'
     and status <> 'refunded' and created_at >= public.month_start();

  if v_used >= v_limit then
    -- Les crédits offerts par l'administrateur ne valent que pour des épisodes.
    if p_kind = 'episode' and v_profile.bonus_credits > 0 then
      update public.profiles set bonus_credits = bonus_credits - 1 where id = p_user;
      v_source := 'bonus';
    else
      raise exception 'QUOTA_%', upper(p_kind);
    end if;
  end if;

  insert into public.usage_events (user_id, kind, subject, source)
  values (p_user, p_kind, p_subject, v_source) returning id into v_id;
  return v_id;
end $$;

create function public.settle_usage(p_id uuid, p_ok boolean, p_model text default null,
                                    p_input integer default 0, p_output integer default 0) returns void
language plpgsql security definer set search_path = '' as $$
declare v_event public.usage_events;
begin
  update public.usage_events
     set status = case when p_ok then 'committed' else 'refunded' end,
         model = p_model, input_tokens = p_input, output_tokens = p_output
   where id = p_id and status = 'reserved' returning * into v_event;
  if found and not p_ok and v_event.source = 'bonus' then
    update public.profiles set bonus_credits = bonus_credits + 1 where id = v_event.user_id;
  end if;
end $$;

-- Tout ce que l'interface affiche sur les droits d'un compte, calculé au même endroit.
create function public.get_entitlements(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'plan', to_jsonb(p) - 'stripe_product_id' - 'stripe_price_id',
    'bonus_credits', pr.bonus_credits,
    'series_count', (select count(*) from public.series s where s.user_id = pr.id),
    'episodes_used', (select count(*) from public.usage_events u where u.user_id = pr.id and u.kind = 'episode'
        and u.source = 'plan' and u.status <> 'refunded' and u.created_at >= public.month_start()),
    'stories_used', (select count(*) from public.usage_events u where u.user_id = pr.id and u.kind = 'story'
        and u.status <> 'refunded' and u.created_at >= public.month_start()),
    'assists_used', (select count(*) from public.usage_events u where u.user_id = pr.id and u.kind = 'assist'
        and u.status <> 'refunded' and u.created_at >= public.month_start()),
    'episodes_total', (select count(*) from public.usage_events u where u.user_id = pr.id and u.kind = 'episode'
        and u.status = 'committed'),
    'resets_at', public.month_start() + interval '1 month')
  from public.profiles pr
  join public.plans p on p.id = public.effective_plan_id(pr.id)
  where pr.id = p_user
$$;

-- ---------------------------------------------------------------- Séries

-- Insère en une transaction la bible générée (série + personnages + plan d'épisodes).
create function public.create_series(p_user uuid, p_series jsonb, p_characters jsonb, p_episodes jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  insert into public.series (user_id, title, genre, idea, tone, logline, synopsis, arc_beginning, arc_middle,
                             arc_end, visual_style, alt_titles, episode_seconds)
  values (p_user, left(p_series ->> 'title', 160), p_series ->> 'genre', p_series ->> 'idea', p_series ->> 'tone',
          p_series ->> 'logline', p_series ->> 'synopsis', p_series ->> 'arc_beginning', p_series ->> 'arc_middle',
          p_series ->> 'arc_end', p_series ->> 'visual_style',
          array(select jsonb_array_elements_text(p_series -> 'alt_titles')), (p_series ->> 'episode_seconds')::int)
  returning id into v_id;

  insert into public.characters (series_id, user_id, position, name, role, appearance, clothing, personality,
                                 backstory, voice, visual_tag)
  select v_id, p_user, c.ord, left(c.v ->> 'name', 80), c.v ->> 'role', c.v ->> 'appearance', c.v ->> 'clothing',
         c.v ->> 'personality', c.v ->> 'backstory', c.v ->> 'voice', c.v ->> 'visual_tag'
  from jsonb_array_elements(p_characters) with ordinality c(v, ord);

  insert into public.episodes (series_id, user_id, number, title, outline)
  select v_id, p_user, e.ord, left(e.v ->> 'title', 160), e.v ->> 'outline'
  from jsonb_array_elements(p_episodes) with ordinality e(v, ord);
  return v_id;
end $$;

create function public.duplicate_series(p_user uuid, p_series uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_max integer; v_id uuid; v_suspended boolean;
begin
  select is_suspended into v_suspended from public.profiles where id = p_user for update;
  if v_suspended is null then raise exception 'NOT_FOUND'; end if;
  if v_suspended then raise exception 'SUSPENDED'; end if;
  select max_series into v_max from public.plans where id = public.effective_plan_id(p_user);
  if v_max is not null and
     (select count(*) from public.series where user_id = p_user)
     + (select count(*) from public.usage_events where user_id = p_user and kind = 'story' and status = 'reserved'
          and created_at > now() - interval '15 minutes') >= v_max then
    raise exception 'SERIES_LIMIT';
  end if;

  insert into public.series (user_id, title, genre, idea, tone, logline, synopsis, arc_beginning, arc_middle,
                             arc_end, visual_style, alt_titles, episode_seconds)
  select user_id, left(title, 150) || ' (copie)', genre, idea, tone, logline, synopsis, arc_beginning, arc_middle,
         arc_end, visual_style, alt_titles, episode_seconds
  from public.series where id = p_series and user_id = p_user returning id into v_id;
  if v_id is null then raise exception 'NOT_FOUND'; end if;

  insert into public.characters (series_id, user_id, position, name, role, appearance, clothing, personality, backstory, voice, visual_tag)
  select v_id, user_id, position, name, role, appearance, clothing, personality, backstory, voice, visual_tag
  from public.characters where series_id = p_series;

  insert into public.episodes (series_id, user_id, number, title, outline, hook, beats, cliffhanger, recap, tiktok, is_written, generated_at)
  select v_id, user_id, number, title, outline, hook, beats, cliffhanger, recap, tiktok, is_written, generated_at
  from public.episodes where series_id = p_series;

  insert into public.scenes (episode_id, user_id, position, title, description, camera, sound, dialogue, seconds, image_prompt, video_prompt)
  select n.id, s.user_id, s.position, s.title, s.description, s.camera, s.sound, s.dialogue, s.seconds, s.image_prompt, s.video_prompt
  from public.scenes s join public.episodes o on o.id = s.episode_id
  join public.episodes n on n.series_id = v_id and n.number = o.number
  where o.series_id = p_series;
  return v_id;
end $$;

-- Ajoute un épisode vide à la fin de la saison.
create function public.add_episode(p_user uuid, p_series uuid, p_title text, p_outline text) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_number integer; v_max integer;
begin
  perform 1 from public.series where id = p_series and user_id = p_user for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  select max_episodes_per_series into v_max from public.plans where id = public.effective_plan_id(p_user);
  select coalesce(max(number), 0) + 1 into v_number from public.episodes where series_id = p_series;
  if v_number > v_max then raise exception 'EPISODES_LIMIT'; end if;
  insert into public.episodes (series_id, user_id, number, title, outline)
  values (p_series, p_user, v_number, p_title, p_outline);
  return v_number;
end $$;

create function public.replace_scenes(p_user uuid, p_episode uuid, p_scenes jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.episodes where id = p_episode and user_id = p_user for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  delete from public.scenes where episode_id = p_episode;
  insert into public.scenes (episode_id, user_id, position, title, description, camera, sound, dialogue, seconds, image_prompt, video_prompt)
  select p_episode, p_user, s.ord, s.v ->> 'title', s.v ->> 'description', s.v ->> 'camera', s.v ->> 'sound',
         s.v ->> 'dialogue', greatest(1, least(120, (s.v ->> 'seconds')::numeric::int)),
         coalesce(s.v ->> 'image_prompt', ''), coalesce(s.v ->> 'video_prompt', '')
  from jsonb_array_elements(p_scenes) with ordinality s(v, ord);
end $$;

-- ---------------------------------------------------------------- Facturation

-- p_synced_at = heure de LECTURE chez Stripe. Les webhooks arrivent dans le
-- désordre : une lecture plus ancienne n'écrase jamais une plus récente.
create function public.apply_subscription(p_user uuid, p_sub jsonb, p_synced_at timestamptz) returns void
language sql security definer set search_path = '' as $$
  insert into public.subscriptions as s (user_id, stripe_subscription_id, plan_id, status, price_cents,
                                         current_period_end, cancel_at_period_end, synced_at)
  values (p_user, p_sub ->> 'id', p_sub ->> 'plan_id', p_sub ->> 'status', (p_sub ->> 'price_cents')::int,
          (p_sub ->> 'current_period_end')::timestamptz, (p_sub ->> 'cancel_at_period_end')::boolean, p_synced_at)
  on conflict (user_id) do update set
    stripe_subscription_id = excluded.stripe_subscription_id, plan_id = excluded.plan_id, status = excluded.status,
    price_cents = excluded.price_cents, current_period_end = excluded.current_period_end,
    cancel_at_period_end = excluded.cancel_at_period_end, synced_at = excluded.synced_at
  where s.synced_at <= excluded.synced_at
$$;

-- ---------------------------------------------------------------- Administration

create function public.admin_adjust_credits(p_admin uuid, p_user uuid, p_delta integer, p_reason text) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_new integer;
begin
  update public.profiles set bonus_credits = greatest(0, bonus_credits + p_delta)
   where id = p_user returning bonus_credits into v_new;
  if not found then raise exception 'NOT_FOUND'; end if;
  insert into public.admin_log (admin_id, action, target_user, details)
  values (p_admin, 'credits', p_user, jsonb_build_object('delta', p_delta, 'solde', v_new, 'motif', p_reason));
  return v_new;
end $$;

create function public.admin_stats() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'users_30d', (select count(*) from public.profiles where created_at > now() - interval '30 days'),
    'suspended', (select count(*) from public.profiles where is_suspended),
    'subscribers', (select count(*) from public.subscriptions where status in ('active', 'trialing')),
    'past_due', (select count(*) from public.subscriptions where status = 'past_due'),
    'mrr_cents', (select coalesce(sum(price_cents), 0) from public.subscriptions where status = 'active' and not cancel_at_period_end),
    'revenue_month_cents', (select coalesce(sum(amount_cents - refunded_cents), 0) from public.payments where paid_at >= public.month_start()),
    'revenue_total_cents', (select coalesce(sum(amount_cents - refunded_cents), 0) from public.payments),
    'series', (select count(*) from public.series),
    'episodes_month', (select count(*) from public.usage_events where kind = 'episode' and status = 'committed' and created_at >= public.month_start()),
    'tokens_month', (select jsonb_build_object('input', coalesce(sum(input_tokens), 0), 'output', coalesce(sum(output_tokens), 0))
        from public.usage_events where created_at >= public.month_start()),
    'by_plan', (select jsonb_object_agg(p.id, (select count(*) from public.subscriptions s
        where s.plan_id = p.id and s.status in ('active', 'trialing'))) from public.plans p),
    'daily', (select jsonb_agg(jsonb_build_object(
          'day', d::date,
          'signups', (select count(*) from public.profiles where (created_at at time zone 'UTC')::date = d::date),
          'episodes', (select count(*) from public.usage_events where kind = 'episode' and status = 'committed'
                        and (created_at at time zone 'UTC')::date = d::date),
          'revenue_cents', (select coalesce(sum(amount_cents - refunded_cents), 0) from public.payments
                        where (paid_at at time zone 'UTC')::date = d::date)) order by d)
        from generate_series((now() at time zone 'UTC')::date - 29, (now() at time zone 'UTC')::date, interval '1 day') d))
$$;

-- ---------------------------------------------------------------- RLS

alter table public.plans enable row level security;
alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.stripe_events enable row level security;
alter table public.app_settings enable row level security;
alter table public.series enable row level security;
alter table public.characters enable row level security;
alter table public.episodes enable row level security;
alter table public.scenes enable row level security;
alter table public.usage_events enable row level security;
alter table public.admin_log enable row level security;
alter table public.media_jobs enable row level security;

create policy own_read on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy own_update on public.profiles for update to authenticated
  using (id = (select auth.uid()) and (select public.is_active_user())) with check (id = (select auth.uid()));
create policy own_read on public.subscriptions for select to authenticated using (user_id = (select auth.uid()));
create policy own_read on public.payments for select to authenticated using (user_id = (select auth.uid()));
create policy own_read on public.usage_events for select to authenticated using (user_id = (select auth.uid()));
create policy own_read on public.media_jobs for select to authenticated using (user_id = (select auth.uid()));
create policy public_read on public.plans for select to anon, authenticated using (true);

create policy own_read on public.series for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user()));
create policy own_update on public.series for update to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user())) with check (user_id = (select auth.uid()));
create policy own_delete on public.series for delete to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user()));

create policy own_read on public.episodes for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user()));
create policy own_update on public.episodes for update to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user())) with check (user_id = (select auth.uid()));

-- Fiches personnages et storyboard : réservés aux offres qui les incluent.
create policy own_read on public.characters for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user()) and (select public.my_plan_has('characters')));
create policy own_insert on public.characters for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.is_active_user()) and (select public.my_plan_has('characters'))
    and exists (select 1 from public.series s where s.id = series_id and s.user_id = (select auth.uid())));
create policy own_update on public.characters for update to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user()) and (select public.my_plan_has('characters')))
  with check (user_id = (select auth.uid()));
create policy own_delete on public.characters for delete to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user()) and (select public.my_plan_has('characters')));

create policy own_read on public.scenes for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user()) and (select public.my_plan_has('storyboard')));
create policy own_update on public.scenes for update to authenticated
  using (user_id = (select auth.uid()) and (select public.is_active_user()) and (select public.my_plan_has('storyboard')))
  with check (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- Privilèges

-- Supabase accorde tout par défaut à anon/authenticated : on repart de zéro.
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant select on public.plans to anon, authenticated;
grant select on public.profiles, public.subscriptions, public.payments, public.usage_events, public.media_jobs,
  public.series, public.characters, public.episodes, public.scenes to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant update (title, tone, logline, synopsis, arc_beginning, arc_middle, arc_end, visual_style, project)
  on public.series to authenticated;
grant delete on public.series to authenticated;
grant update (title, outline, hook, beats, cliffhanger, tiktok, recap) on public.episodes to authenticated;
grant insert (series_id, user_id, position, name, role, appearance, clothing, personality, backstory, voice, visual_tag)
  on public.characters to authenticated;
grant update (position, name, role, appearance, clothing, personality, backstory, voice, visual_tag)
  on public.characters to authenticated;
grant delete on public.characters to authenticated;
grant update (title, description, camera, sound, dialogue, seconds, image_prompt, video_prompt) on public.scenes to authenticated;
grant execute on function public.is_active_user(), public.my_plan_has(text) to authenticated;

grant all on all tables in schema public to service_role;
grant usage on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
