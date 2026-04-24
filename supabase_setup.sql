-- Comprehensive Supabase table schema for Alert Connect Project

-- 1. Create Enums based on frontend types
create type alert_severity as enum ('high', 'medium', 'low');
create type alert_status as enum ('verified', 'pending');
create type alert_category as enum ('Cyclone', 'Flood', 'Fire', 'Earthquake', 'Heatwave', 'Chemical', 'Traffic', 'Health');
create type safe_point_type as enum ('Hospital', 'Police', 'Shelter');

-- 2. Create Alerts Table
create table if not exists alerts (
  id text primary key,
  title text not null,
  description text not null,
  location text not null,
  coords jsonb not null,
  timestamp timestamptz not null default now(),
  severity alert_severity not null,
  sources text[] not null default '{}',
  status alert_status not null default 'pending',
  category alert_category not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Create Safe Points Table
create table if not exists safe_points (
  id text primary key,
  name text not null,
  type safe_point_type not null,
  coords jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Set up updated_at triggers
create extension if not exists moddatetime schema extensions;

drop trigger if exists handle_updated_at_alerts on alerts;
create trigger handle_updated_at_alerts
  before update on alerts
  for each row
  execute procedure moddatetime (updated_at);

drop trigger if exists handle_updated_at_safe_points on safe_points;
create trigger handle_updated_at_safe_points
  before update on safe_points
  for each row
  execute procedure moddatetime (updated_at);

-- 5. Row Level Security (RLS) configuration
-- Enable RLS
alter table alerts enable row level security;
alter table safe_points enable row level security;

-- Create policies (Allowing public read/write for development purposes)
-- Note: In a production environment, you should restrict insert/update access to authenticated users.
create policy "Enable read access for all users" on alerts for select using (true);
create policy "Enable insert access for all users" on alerts for insert with check (true);
create policy "Enable update access for all users" on alerts for update using (true);

create policy "Enable read access for all users" on safe_points for select using (true);
create policy "Enable insert access for all users" on safe_points for insert with check (true);
create policy "Enable update access for all users" on safe_points for update using (true);

-- 6. Insert Mock Data (Optional, but helpful for development)
insert into alerts (id, title, description, location, coords, timestamp, severity, sources, status, category)
values 
  ('ALT-2049', 'Cyclone ARNAV — Landfall imminent', 'Severe cyclonic storm expected to make landfall within 6 hours. Wind speeds 130-150 km/h. Coastal residents must evacuate to designated shelters immediately.', 'Mumbai Coastal Belt, MH', '{"x":28,"y":58}'::jsonb, now(), 'high', array['Weather Dept.', 'Disaster Mgmt.', 'Government'], 'verified', 'Cyclone'),
  ('ALT-2048', 'Flash Flood Warning — Yamuna basin', 'Water levels rising 0.4m/hr. Low-lying areas in sectors 12-18 to be cleared. Avoid underpasses and riverbank roads.', 'Delhi NCR', '{"x":48,"y":30}'::jsonb, now(), 'high', array['Government', 'Disaster Mgmt.'], 'verified', 'Flood'),
  ('ALT-2047', 'Industrial fire — Sector 9', 'Chemical warehouse blaze. Plume drifting NE. Residents within 2km radius advised to shelter in place and seal windows.', 'Pune Industrial Area', '{"x":35,"y":65}'::jsonb, now(), 'high', array['Police', 'Disaster Mgmt.'], 'verified', 'Fire')
on conflict (id) do nothing;

insert into safe_points (id, name, type, coords)
values 
  ('h1', 'City General Hospital', 'Hospital', '{"x":32,"y":54}'::jsonb),
  ('h2', 'AIIMS Trauma Center', 'Hospital', '{"x":50,"y":34}'::jsonb),
  ('p1', 'Central Police HQ', 'Police', '{"x":45,"y":40}'::jsonb),
  ('p2', 'Coastal Police Stn.', 'Police', '{"x":27,"y":60}'::jsonb),
  ('s1', 'Govt. Relief Shelter', 'Shelter', '{"x":33,"y":50}'::jsonb),
  ('s2', 'Community Shelter NE', 'Shelter', '{"x":75,"y":40}'::jsonb)
on conflict (id) do nothing;
