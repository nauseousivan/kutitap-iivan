-- Lakas ng Lima: team registration for the Mobile Legends tournament.
-- Run once in Supabase > SQL Editor (safe to run again).
-- Captains register the whole team in one go. Visitors can never read registrations;
-- they can only submit through register_team(), which checks everything first.

create table if not exists tournaments (
  slug text primary key,
  name text not null,
  season text default '',
  status text not null default 'upcoming' check (status in ('open', 'closed', 'upcoming')),
  max_teams int not null default 16 check (max_teams between 2 and 256),
  dates_label text default '',
  deadline_label text default '',
  format text default '',
  updated_at timestamptz default now()
);

create table if not exists tournament_teams (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  ref text unique not null,
  tournament text not null references tournaments(slug) on delete cascade,
  team_name text not null,
  captain_name text not null,
  captain_email text not null,
  captain_mobile text not null,
  captain_messenger text default '',
  players jsonb not null,
  team_note text default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'waitlist', 'rejected')),
  admin_note text default ''
);
create unique index if not exists tournament_teams_name on tournament_teams (tournament, lower(team_name)) where status <> 'rejected';

create table if not exists hall_of_fame (
  id uuid primary key default gen_random_uuid(),
  tournament text not null default 'lakas-ng-lima',
  season text not null default '',
  place text not null default 'Champion',
  team_name text not null,
  players text default '',
  sort int default 0,
  visible boolean default true
);

alter table tournaments enable row level security;
alter table tournament_teams enable row level security;
alter table hall_of_fame enable row level security;

grant select on tournaments, hall_of_fame to anon, authenticated;
grant select, insert, update, delete on tournaments, tournament_teams, hall_of_fame to authenticated;
revoke all on tournament_teams from anon;

drop policy if exists "public read tournaments" on tournaments;
create policy "public read tournaments" on tournaments for select using (true);
drop policy if exists "public read hall of fame" on hall_of_fame;
create policy "public read hall of fame" on hall_of_fame for select using (visible);
drop policy if exists "admin all tournaments" on tournaments;
create policy "admin all tournaments" on tournaments for all to authenticated using (true) with check (true);
drop policy if exists "admin all teams" on tournament_teams;
create policy "admin all teams" on tournament_teams for all to authenticated using (true) with check (true);
drop policy if exists "admin all hall of fame" on hall_of_fame;
create policy "admin all hall of fame" on hall_of_fame for all to authenticated using (true) with check (true);

-- The only way the public can register a team. Returns { ok, ref, status } or { ok:false, error }.
create or replace function register_team(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  t tournaments%rowtype;
  team text := btrim(coalesce(p->>'team_name', ''));
  cname text := btrim(coalesce(p->>'captain_name', ''));
  cemail text := lower(btrim(coalesce(p->>'captain_email', '')));
  cmobile text := regexp_replace(coalesce(p->>'captain_mobile', ''), '[^0-9+]', '', 'g');
  cmsg text := btrim(coalesce(p->>'captain_messenger', ''));
  pl jsonb := coalesce(p->'players', '[]'::jsonb);
  item jsonb; clean jsonb := '[]'::jsonb; ids text[] := '{}'; mlid text; srv text; i int := 0; taken int; nref text; st text := 'pending';
begin
  select * into t from tournaments where slug = coalesce(p->>'tournament', 'lakas-ng-lima');
  if not found then return jsonb_build_object('ok', false, 'error', 'This tournament does not exist.'); end if;
  if t.status <> 'open' then return jsonb_build_object('ok', false, 'error', 'Registration is closed right now. Follow House of GTK for the next season.'); end if;

  if char_length(team) not between 2 and 40 then return jsonb_build_object('ok', false, 'error', 'Team name should be 2 to 40 characters.'); end if;
  if char_length(cname) not between 2 and 80 then return jsonb_build_object('ok', false, 'error', 'Add the team leader''s full name.'); end if;
  if cemail !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' or char_length(cemail) > 200 then return jsonb_build_object('ok', false, 'error', 'Add a valid email for the team leader.'); end if;
  if char_length(regexp_replace(cmobile, '\D', '', 'g')) not between 10 and 13 then return jsonb_build_object('ok', false, 'error', 'Add a valid mobile number for the team leader, e.g. 0917 123 4567.'); end if;
  if char_length(cmsg) > 200 then return jsonb_build_object('ok', false, 'error', 'The Messenger link is too long.'); end if;
  if coalesce((p->>'agree_rules')::boolean, false) is not true then return jsonb_build_object('ok', false, 'error', 'Please confirm the whole team has read and accepts the mechanics.'); end if;
  if coalesce((p->>'agree_age')::boolean, false) is not true then return jsonb_build_object('ok', false, 'error', 'Please confirm every player is 18+ or has a parent or guardian''s permission.'); end if;

  if jsonb_typeof(pl) <> 'array' or jsonb_array_length(pl) not between 5 and 6 then return jsonb_build_object('ok', false, 'error', 'A team needs 5 players, plus 1 optional substitute.'); end if;
  for item in select * from jsonb_array_elements(pl) loop
    i := i + 1;
    mlid := regexp_replace(coalesce(item->>'ml_id', ''), '\D', '', 'g');
    srv := regexp_replace(coalesce(item->>'server_id', ''), '\D', '', 'g');
    if char_length(btrim(coalesce(item->>'ign', ''))) not between 1 and 30 then return jsonb_build_object('ok', false, 'error', format('Player %s: add their in-game name.', i)); end if;
    if char_length(mlid) not between 5 and 12 then return jsonb_build_object('ok', false, 'error', format('Player %s: the ML User ID should be 5 to 12 digits.', i)); end if;
    if char_length(srv) not between 3 and 6 then return jsonb_build_object('ok', false, 'error', format('Player %s: the Server ID should be 3 to 6 digits (the number in brackets).', i)); end if;
    if char_length(btrim(coalesce(item->>'kumu', ''))) not between 1 and 40 then return jsonb_build_object('ok', false, 'error', format('Player %s: add their Kumu username.', i)); end if;
    if coalesce(item->>'eligibility', '') not in ('mango3', 'invited', 'special') then return jsonb_build_object('ok', false, 'error', format('Player %s: choose their Mango Level 3 status.', i)); end if;
    if mlid = any(ids) then return jsonb_build_object('ok', false, 'error', format('Player %s has the same ML User ID as another player on this team.', i)); end if;
    ids := ids || mlid;
    clean := clean || jsonb_build_object('role', case when i = 6 then 'sub' else 'player' end, 'ign', btrim(item->>'ign'), 'ml_id', mlid, 'server_id', srv,
      'kumu', ltrim(btrim(item->>'kumu'), '@'), 'eligibility', item->>'eligibility');
  end loop;

  if exists (select 1 from tournament_teams where tournament = t.slug and status <> 'rejected' and lower(team_name) = lower(team)) then
    return jsonb_build_object('ok', false, 'error', 'That team name is already registered. Pick another one.'); end if;
  select count(*) into taken from tournament_teams tt, jsonb_array_elements(tt.players) x
    where tt.tournament = t.slug and tt.status <> 'rejected' and x->>'ml_id' = any(ids);
  if taken > 0 then return jsonb_build_object('ok', false, 'error', 'One of these ML User IDs is already on another team. Each player can only join one team.'); end if;
  if (select count(*) from tournament_teams where captain_email = cemail and created_at > now() - interval '10 minutes') >= 2 then
    return jsonb_build_object('ok', false, 'error', 'You have just registered. Please wait a few minutes before trying again.'); end if;

  if (select count(*) from tournament_teams where tournament = t.slug and status in ('pending', 'approved')) >= t.max_teams then st := 'waitlist'; end if;
  loop
    nref := 'LNL-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 5));
    exit when not exists (select 1 from tournament_teams where ref = nref);
  end loop;
  insert into tournament_teams (ref, tournament, team_name, captain_name, captain_email, captain_mobile, captain_messenger, players, team_note, status)
  values (nref, t.slug, team, cname, cemail, cmobile, cmsg, clean, left(btrim(coalesce(p->>'team_note', '')), 500), st);
  return jsonb_build_object('ok', true, 'ref', nref, 'status', st);
end $$;

-- Names of approved teams only, so the public page can show who is in. Nothing else leaves the table.
create or replace function approved_teams(slug_in text) returns table (team_name text)
language sql security definer set search_path = public as $$
  select team_name from tournament_teams where tournament = slug_in and status = 'approved' order by created_at;
$$;

revoke all on function register_team(jsonb) from public;
grant execute on function register_team(jsonb) to anon, authenticated;
grant execute on function approved_teams(text) to anon, authenticated;

insert into tournaments (slug, name, season, status, max_teams, dates_label, deadline_label, format)
values ('lakas-ng-lima', 'Lakas ng Lima', 'Next season', 'open', 16, 'To be announced', 'Until slots are full',
        '')
on conflict (slug) do nothing;
