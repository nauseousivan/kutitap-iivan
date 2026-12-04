-- Kutitap website: run this once in Supabase > SQL Editor > New query > Run.
-- Public visitors can READ visible content and SEND messages. Only signed-in admins can change anything or read messages.

create extension if not exists pgcrypto;

create table if not exists site_content (key text primary key, value text not null default '');

create table if not exists programmes (
  id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null, kind text default '',
  tagline text default '', description text default '', color text default '#5050F0', image_url text default '',
  link_url text, link_label text, sort int default 0, visible boolean default true);

create table if not exists events (
  id uuid primary key default gen_random_uuid(), title text not null, date_label text default '', location text default '',
  description text default '', status text not null default 'upcoming' check (status in ('upcoming','past')),
  image_url text default '', sort int default 0, visible boolean default true);

create table if not exists talent (
  id uuid primary key default gen_random_uuid(), name text not null, handle text default '', platform text default 'Kumu',
  category text default '', bio text default '', image_url text default '', live boolean default false, sort int default 0, visible boolean default true);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(), created_at timestamptz default now(),
  kind text not null check (kind in ('streamer','brand','hello','updates')), name text not null check (char_length(name) <= 200),
  email text not null check (char_length(email) <= 320), details jsonb default '{}'::jsonb,
  message text default '' check (char_length(message) <= 5000), status text default 'new' check (status in ('new','read')));

-- Refuse floods: no more than 3 messages from the same email in 10 minutes
create or replace function messages_throttle() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from messages where email = new.email and created_at > now() - interval '10 minutes') >= 3 then
    raise exception 'Too many messages from this email';
  end if;
  return new;
end $$;
drop trigger if exists messages_throttle on messages;
create trigger messages_throttle before insert on messages for each row execute function messages_throttle();

alter table site_content enable row level security;
alter table programmes enable row level security;
alter table events enable row level security;
alter table talent enable row level security;
alter table messages enable row level security;

-- Let the website's public key reach these tables (row level security below still decides what each person can do)
grant usage on schema public to anon, authenticated;
grant select on site_content, programmes, events, talent to anon, authenticated;
grant insert on messages to anon, authenticated;
grant select, insert, update, delete on site_content, programmes, events, talent, messages to authenticated;

-- Public read of visible content
create policy "public read content" on site_content for select using (true);
create policy "public read programmes" on programmes for select using (visible);
create policy "public read events" on events for select using (visible);
create policy "public read talent" on talent for select using (visible);
-- Public can send messages, but only as new
create policy "public send messages" on messages for insert to anon, authenticated with check (status = 'new');

-- Admins (signed-in users) manage everything
create policy "admin all content" on site_content for all to authenticated using (true) with check (true);
create policy "admin all programmes" on programmes for all to authenticated using (true) with check (true);
create policy "admin all events" on events for all to authenticated using (true) with check (true);
create policy "admin all talent" on talent for all to authenticated using (true) with check (true);
create policy "admin all messages" on messages for all to authenticated using (true) with check (true);

-- Starting content (same as the site's built-in content)
insert into programmes (slug,name,kind,tagline,description,color,image_url,link_url,link_label,sort) values
('mother-tony','Mother Tony''s Store','Online shop','Mother knows best. Est. 2024.','The fun-loving arm of Kutitap Collective Limited: an online shop for household and personal items, from caps and sunglasses to bags and shoes, with a sense of humour in everything it sells. Available on Shopee, with Lazada and Facebook Marketplace coming soon.','#FF7A1A','/img/st/cap.jpg','https://shopee.ph/mothertony','Shop on Shopee',1),
('gtk','Alliance de GTK','Streaming consultancy','Empowering streams, amplifying dreams.','Also known as House of GTK: a boutique non-profit collective that uplifts streamers with program content consulting, smoothly organised streams and personal development. Home of the Lakas ng Lima Mobile Legends tournament.','#36C2CF','/img/livestreaming.jpg','https://kumu.live/gtk.','Watch on Kumu',2),
('izar','Izar Connect Institute','Internships & training','Learn by doing.','Internships and hands-on training run with Izar Connect, where students work on real projects for Kutitap and its partners.','#5B5BFF','/img/st/crowd.jpg','https://izarconnect.com/jointinternship/','About the internship',3),
('palooza','Weekend Palooza','Creator getaway','Gian Paolo and friends. See you on the farm.','An invitation-only weekend for streamers and friends: pool parties, Lounge & Legends with Mobile Legends and an open stage, and the Soirée. Held in 2023 and on 8–10 February 2025 at Don Miguel Bonsai Farm, Bamban, Tarlac.','#FF5CA8','/img/st/party.jpg',null,null,4),
('homing-heroes','Homing Heroes Mission','Community','Support beyond the screen.','Part of the Kutitap family. More about this programme soon.','#2BB673','/img/st/friends.jpg',null,null,5),
('elite-media','Elite Media Mentors Guild','Mentoring','Media-ready creators.','Part of the Kutitap family. More about this programme soon.','#F5B301','/img/st/guitar.jpg',null,null,6)
on conflict (slug) do nothing;

insert into events (title,date_label,location,description,status,image_url,sort)
select * from (values
('Lakas ng Lima','Next season','Online · teams of five','Mobile Legends: Bang Bang tournament hosted with House of GTK. Champion team takes ₱3,000.','upcoming','/img/mlbb.jpg',1),
('The next Weekend Palooza','Coming soon','Philippines','The next getaway for streamers and friends. Dates and venue to be announced.','upcoming','/img/party.jpg',2),
('Weekend Palooza 2025','8–10 Feb 2025','Don Miguel Bonsai Farm, Bamban, Tarlac','Pool parties, Lounge & Legends, the Coachella-themed Soirée and a farewell brunch.','past','/img/hl-group4.jpg',3),
('Weekend Palooza 2023','2023','Philippines','The first Palooza: performances, community and unforgettable moments.','past','/img/hl-22.jpg',4)
) v where not exists (select 1 from events);

insert into talent (name,handle,platform,category,bio,image_url,live,sort)
select * from (values
('Gian Paolo','gianpaolo_','Kumu','Entertainment','Host of Weekend Palooza and a face of the Lakas ng Lima tournament.','/img/streamer-live.jpg',true,1),
('House of GTK','gtk.','Kumu','Community','Streaming tips, community shows and the home of Lakas ng Lima.','/img/gtk-logo.png',false,2),
('Tony','tony_','Kumu','Gaming','Streamer and Lakas ng Lima organiser.','/img/mlbb.jpg',false,3)
) v where not exists (select 1 from talent);

-- Events can link to a page (e.g. Lakas ng Lima)
alter table events add column if not exists link_url text;
alter table events add column if not exists link_label text;
update events set link_url = '/lakas-ng-lima', link_label = 'See details and register' where title = 'Lakas ng Lima' and link_url is null;
