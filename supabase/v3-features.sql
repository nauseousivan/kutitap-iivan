-- Kutitap website, part 3: editable programme pages, Palooza sign-ups, Lakas ng Lima status check, photo uploads.
-- Run once in Supabase > SQL Editor (safe to run again).

-- 1. Programme pages: the content inside each /programmes/... page, editable from the admin.
create table if not exists programme_pages (
  slug text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table programme_pages enable row level security;
grant select on programme_pages to anon, authenticated;
grant select, insert, update, delete on programme_pages to authenticated;
drop policy if exists "public read programme pages" on programme_pages;
create policy "public read programme pages" on programme_pages for select using (true);
drop policy if exists "admin all programme pages" on programme_pages;
create policy "admin all programme pages" on programme_pages for all to authenticated using (true) with check (true);

-- 2. Sign-ups (Weekend Palooza open stage and volunteers). Public can only submit through submit_signup().
create table if not exists signups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  ref text unique not null,
  programme text not null,
  form text not null check (form in ('open_stage', 'volunteer')),
  name text not null,
  email text not null,
  mobile text not null,
  details jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'accepted', 'declined')),
  admin_note text default ''
);
alter table signups enable row level security;
grant select, insert, update, delete on signups to authenticated;
revoke all on signups from anon;
drop policy if exists "admin all signups" on signups;
create policy "admin all signups" on signups for all to authenticated using (true) with check (true);

create or replace function submit_signup(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  prog text := coalesce(p->>'programme', '');
  f text := coalesce(p->>'form', '');
  nm text := btrim(coalesce(p->>'name', ''));
  em text := lower(btrim(coalesce(p->>'email', '')));
  mob text := regexp_replace(coalesce(p->>'mobile', ''), '[^0-9+]', '', 'g');
  d jsonb := coalesce(p->'details', '{}'::jsonb);
  clean jsonb; nref text; r text; okroles text[] := array['Admin support', 'Social media', 'Entertainment support', 'Tech & Wi-Fi', 'Logistics', 'Something else'];
begin
  if f not in ('open_stage', 'volunteer') then return jsonb_build_object('ok', false, 'error', 'Choose a sign-up form.'); end if;
  if exists (select 1 from programme_pages where slug = prog) and not exists (
    select 1 from programme_pages pp, jsonb_array_elements(pp.data->'blocks') b
    where pp.slug = prog and b->>'type' = 'signup' and b->>'form' = f and coalesce((b->>'open')::boolean, true)) then
    return jsonb_build_object('ok', false, 'error', 'Sign-ups for this are closed right now.'); end if;
  if char_length(nm) not between 2 and 80 then return jsonb_build_object('ok', false, 'error', 'Add your full name.'); end if;
  if em !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' or char_length(em) > 200 then return jsonb_build_object('ok', false, 'error', 'Add a valid email.'); end if;
  if char_length(regexp_replace(mob, '\D', '', 'g')) not between 10 and 13 then return jsonb_build_object('ok', false, 'error', 'Add a valid mobile number, e.g. 0917 123 4567.'); end if;

  if f = 'open_stage' then
    if coalesce(d->>'act', '') not in ('Singing', 'Dance', 'Spoken poetry', 'Drag', 'Stand-up comedy', 'Music (instrument)', 'Something else') then
      return jsonb_build_object('ok', false, 'error', 'Choose what you will perform.'); end if;
    if char_length(btrim(coalesce(d->>'description', ''))) not between 10 and 600 then
      return jsonb_build_object('ok', false, 'error', 'Tell us a little about your act (at least a sentence).'); end if;
    if coalesce((p->>'agree_age')::boolean, false) is not true then
      return jsonb_build_object('ok', false, 'error', 'Please confirm you are 18 or older, or have a parent or guardian''s permission.'); end if;
    clean := jsonb_build_object('stage_name', left(btrim(coalesce(d->>'stage_name', '')), 60), 'act', d->>'act',
      'description', btrim(d->>'description'), 'sample_link', left(btrim(coalesce(d->>'sample_link', '')), 300));
  else
    if jsonb_typeof(d->'roles') <> 'array' or jsonb_array_length(d->'roles') = 0 then
      return jsonb_build_object('ok', false, 'error', 'Pick at least one way you would like to help.'); end if;
    for r in select jsonb_array_elements_text(d->'roles') loop
      if not r = any(okroles) then return jsonb_build_object('ok', false, 'error', 'Pick roles from the list.'); end if;
    end loop;
    if jsonb_typeof(coalesce(d->'days', '[]'::jsonb)) <> 'array' then return jsonb_build_object('ok', false, 'error', 'Pick the days you can help.'); end if;
    for r in select jsonb_array_elements_text(coalesce(d->'days', '[]'::jsonb)) loop
      if r not in ('Saturday', 'Sunday', 'Monday') then return jsonb_build_object('ok', false, 'error', 'Pick days from the list.'); end if;
    end loop;
    clean := jsonb_build_object('roles', d->'roles', 'days', coalesce(d->'days', '[]'::jsonb), 'note', left(btrim(coalesce(d->>'note', '')), 600));
  end if;

  if exists (select 1 from signups where programme = prog and form = f and email = em and status <> 'declined') then
    return jsonb_build_object('ok', false, 'error', 'You have already signed up with this email. We will be in touch.'); end if;
  if (select count(*) from signups where email = em and created_at > now() - interval '10 minutes') >= 3 then
    return jsonb_build_object('ok', false, 'error', 'Please wait a few minutes before signing up again.'); end if;

  loop
    nref := case when f = 'open_stage' then 'STG-' else 'VOL-' end || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));
    exit when not exists (select 1 from signups where ref = nref);
  end loop;
  insert into signups (ref, programme, form, name, email, mobile, details) values (nref, prog, f, nm, em, mob, clean);
  return jsonb_build_object('ok', true, 'ref', nref);
end $$;
revoke all on function submit_signup(jsonb) from public;
grant execute on function submit_signup(jsonb) to anon, authenticated;

-- 3. Lakas ng Lima: a captain checks their team's status with the reference code and the leader's email.
create or replace function team_status(ref_in text, email_in text) returns jsonb
language sql security definer set search_path = public as $$
  select coalesce(
    (select jsonb_build_object('found', true, 'team_name', team_name, 'status', status, 'registered', created_at, 'players', jsonb_array_length(players))
       from tournament_teams where ref = upper(btrim(ref_in)) and captain_email = lower(btrim(email_in)) limit 1),
    jsonb_build_object('found', false));
$$;
revoke all on function team_status(text, text) from public;
grant execute on function team_status(text, text) to anon, authenticated;
