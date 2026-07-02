-- Distribuição / Parque — schema STARTER (alinhe com o seu schema real antes de usar).
-- Regra invariante: 1 phone = 1 proxy = 1 conta (isolamento; violar = risco de ban em cascata).

create table if not exists cloud_phones (
  id            uuid primary key default gen_random_uuid(),
  provider      text not null,               -- ex.: 'duoplus' | 'geelark'
  external_id   text not null,               -- id no provedor
  status        text not null default 'unknown', -- online | offline | error | unknown
  last_seen_at  timestamptz,
  created_at    timestamptz not null default now(),
  unique (provider, external_id)
);

create table if not exists proxies (
  id            uuid primary key default gen_random_uuid(),
  provider      text not null,               -- ex.: 'proxycheap' | 'iproyal'
  endpoint      text not null,               -- host:port (credenciais NÃO aqui — env/secret store)
  status        text not null default 'unknown', -- alive | dead | leaking | unknown
  phone_id      uuid unique references cloud_phones(id), -- 1:1 com phone
  created_at    timestamptz not null default now()
);

create table if not exists marketing_accounts (
  id            uuid primary key default gen_random_uuid(),
  platform      text not null,               -- ex.: 'tiktok'
  handle        text not null,
  status        text not null default 'active', -- active | flagged | shadowban | banned
  phone_id      uuid unique references cloud_phones(id), -- 1:1 com phone (→ e com proxy)
  created_at    timestamptz not null default now(),
  unique (platform, handle)
);

-- Sanidade do mapeamento 1:1:1 (deve retornar 0 linhas):
--   select p.id from cloud_phones p
--   left join proxies x on x.phone_id = p.id
--   left join marketing_accounts a on a.phone_id = p.id
--   where x.id is null or a.id is null;
