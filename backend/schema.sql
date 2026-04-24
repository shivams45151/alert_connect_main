-- Supabase table schema for alert storage

create table if not exists alerts (
  id text primary key,
  title text not null,
  description text not null,
  location text not null,
  coords jsonb not null,
  timestamp timestamptz not null default now(),
  severity text not null,
  sources text[] not null,
  status text not null,
  category text not null
);

-- Example of insert values for development
-- insert into alerts (id, title, description, location, coords, timestamp, severity, sources, status, category)
-- values ('ALT-3001', 'Cyclone ARNAV — Landfall imminent', 'Severe storm approaching...', 'Mumbai Coastal Belt, MH', '{"x":28,"y":58}'::jsonb, now(), 'high', array['Weather Dept.', 'Government'], 'verified', 'Cyclone');
