-- Se você já rodou a versão anterior deste arquivo, rode só estas duas linhas:
-- alter table public.products add column if not exists stock jsonb not null default '{}';
-- alter table public.products add column if not exists measurements jsonb not null default '{}';

-- Tabela de produtos da Cortez Store.
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo e clique em "Run".

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,              -- parte da URL: /camisetas/<slug>
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents > 0),  -- 14990 = R$ 149,90
  fit text not null check (fit in ('oversized', 'regular')),
  colors jsonb not null default '[]',     -- ex.: [{"name": "Preto", "hex": "#141414"}]
  sizes text[] not null default '{P,M,G,GG}',
  stock jsonb not null default '{}',      -- unidades por tamanho, ex.: {"P": 8, "M": 12, "G": 3, "GG": 0}
  measurements jsonb not null default '{}', -- cm, ex.: {"M": {"width": 59, "length": 72}}
  popularity integer not null default 0,  -- usado em "mais populares"
  active boolean not null default true,   -- false esconde o produto sem apagar
  created_at timestamptz not null default now()
);

-- Segurança (RLS): qualquer visitante pode LER produtos ativos,
-- mas ninguém pode criar, editar ou apagar pelo site.
-- Você edita os produtos pelo painel do Supabase.
alter table public.products enable row level security;

drop policy if exists "Produtos ativos são públicos" on public.products;
create policy "Produtos ativos são públicos"
  on public.products for select
  using (active = true);

-- Produto de exemplo (pode apagar depois):
insert into public.products (slug, name, description, price_cents, fit, colors, stock, measurements, popularity)
values (
  'hoplita', 'Hoplita', 'Camiseta oversized com o capacete no peito e o logotipo nas costas.',
  9990, 'oversized',
  '[{"name": "Preto", "hex": "#16140F"}, {"name": "Osso", "hex": "#EFE9DC"}]',
  '{"P": 8, "M": 12, "G": 3, "GG": 0}',
  '{"P": {"width": 56, "length": 70}, "M": {"width": 59, "length": 72}, "G": {"width": 62, "length": 74}, "GG": {"width": 65, "length": 76}}',
  10
)
on conflict (slug) do nothing;
