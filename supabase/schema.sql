-- Banco de dados da Cortez Store: produtos, coleções, capa, filtros e o painel.
--
-- Como usar: no painel do Supabase, abra "SQL Editor", cole este arquivo
-- inteiro e clique em "Run". Pode rodar de novo sem medo: ele só cria o que
-- ainda não existe e atualiza as regras de segurança.
--
-- Já rodou uma versão antiga e o painel mostra "permission denied"? Rode o
-- arquivo inteiro de novo: a parte de "Permissões de acesso" resolve.
--
-- Depois, troque o e-mail no FINAL do arquivo pelo seu (é ele que entra no
-- painel /admin) e crie esse usuário em Authentication > Users > Add user.

-- ============================================================
-- Quem pode usar o painel
-- ============================================================

create table if not exists public.admins (
  email text primary key,  -- sempre em minúsculas
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- Responde "true" quando quem está logado é um administrador.
-- "security definer" deixa a função ler a tabela admins mesmo com o RLS ligado.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where email = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- Cada pessoa só enxerga a própria linha (o painel usa isso para saber se você é admin).
drop policy if exists "Admin vê a si mesmo" on public.admins;
create policy "Admin vê a si mesmo" on public.admins
  for select to authenticated
  using (email = lower(coalesce(auth.jwt() ->> 'email', '')));

-- ============================================================
-- Produtos
-- ============================================================

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,              -- parte da URL: /camisetas/<slug>
  name text not null,
  description text not null default '',
  price_cents integer not null check (price_cents > 0),  -- 9990 = R$ 99,90
  fit text not null check (fit in ('oversized', 'regular')),
  -- Cores. Cada uma pode ter fotos reais (proporção 4:5, ex.: 1600 x 2000):
  -- [{"name": "Preto", "hex": "#16140F",
  --   "photos": {"front": "https://...", "back": "https://...", "model": "https://...", "detail": "https://..."}}]
  -- Sem "photos", o site mostra o render da camiseta naquela cor.
  colors jsonb not null default '[]',
  sizes text[] not null default '{P,M,G,GG}',
  stock jsonb not null default '{}',      -- unidades por tamanho, ex.: {"P": 8, "M": 12, "G": 3, "GG": 0}
  measurements jsonb not null default '{}', -- cm, ex.: {"M": {"width": 59, "length": 72}}
  composition text not null default '',   -- ex.: 100% algodão
  fabric text not null default '',        -- ex.: Malha penteada fio 30.1, 200 g/m²
  care jsonb not null default '[]',       -- ex.: ["Lave do avesso, em água fria", "Não use alvejante"]
  fit_note text not null default '',      -- como a peça veste, aparece em "Medidas e caimento"
  popularity integer not null default 0,  -- usado em "mais vendidas"
  active boolean not null default true,   -- false esconde o produto sem apagar
  created_at timestamptz not null default now()
);

-- Para quem rodou uma versão antiga deste arquivo:
alter table public.products add column if not exists stock jsonb not null default '{}';
alter table public.products add column if not exists measurements jsonb not null default '{}';
alter table public.products add column if not exists composition text not null default '';
alter table public.products add column if not exists fabric text not null default '';
alter table public.products add column if not exists care jsonb not null default '[]';
alter table public.products add column if not exists fit_note text not null default '';

-- Segurança (RLS): visitantes só LEEM produtos ativos.
-- Criar, editar e apagar: só administradores (pelo painel /admin).
alter table public.products enable row level security;

drop policy if exists "Produtos ativos são públicos" on public.products;
create policy "Produtos ativos são públicos" on public.products
  for select using (active = true or public.is_admin());

drop policy if exists "Admin gerencia produtos" on public.products;
create policy "Admin gerencia produtos" on public.products
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- Coleções (ex.: "Lançamento", "Linha Espartana", "Verão")
-- ============================================================

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,              -- parte da URL: /colecoes/<slug>
  name text not null,
  description text not null default '',
  cover_url text not null default '',     -- foto de capa da coleção (opcional)
  position integer not null default 0,    -- ordem em que aparece (menor primeiro)
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Quais camisetas estão em cada coleção, e em que ordem.
create table if not exists public.collection_products (
  collection_id uuid not null references public.collections (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  position integer not null default 0,
  primary key (collection_id, product_id)
);

alter table public.collections enable row level security;
alter table public.collection_products enable row level security;

drop policy if exists "Coleções ativas são públicas" on public.collections;
create policy "Coleções ativas são públicas" on public.collections
  for select using (active = true or public.is_admin());

drop policy if exists "Admin gerencia coleções" on public.collections;
create policy "Admin gerencia coleções" on public.collections
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Itens de coleção são públicos" on public.collection_products;
create policy "Itens de coleção são públicos" on public.collection_products
  for select using (true);

drop policy if exists "Admin gerencia itens de coleção" on public.collection_products;
create policy "Admin gerencia itens de coleção" on public.collection_products
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- Configurações da loja: capa e filtros (uma linha só, id = 1)
-- ============================================================

create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  hero_image text not null default '',         -- foto da capa no computador (horizontal)
  hero_image_mobile text not null default '',  -- foto da capa no celular (vertical); vazia = usa a do computador
  hero_eyebrow text not null default 'Cortez · Moda masculina',
  hero_title text not null default 'Escolha a sua armadura.',
  hero_subtitle text not null default 'Estilo, presença e identidade.',
  hero_product_id uuid references public.products (id) on delete set null,  -- camiseta da capa; vazio = a mais vendida
  home_collection_id uuid references public.collections (id) on delete set null,  -- vitrine da página inicial; vazio = mais vendidas
  -- Quais filtros aparecem em /camisetas
  filters jsonb not null default '{"colors": true, "sizes": true, "fit": true, "price": true, "stock": true, "collections": true}',
  hidden_colors text[] not null default '{}',  -- cores que não aparecem no filtro (pelo nome)
  price_split_cents integer not null default 10000,  -- divide "Até R$ 99,99" / "A partir de R$ 100"
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

alter table public.store_settings enable row level security;

drop policy if exists "Configurações são públicas" on public.store_settings;
create policy "Configurações são públicas" on public.store_settings
  for select using (true);

drop policy if exists "Admin altera configurações" on public.store_settings;
create policy "Admin altera configurações" on public.store_settings
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- Fotos: pasta pública "fotos" no Supabase Storage
-- ============================================================

insert into storage.buckets (id, name, public)
values ('fotos', 'fotos', true)
on conflict (id) do update set public = true;

-- Qualquer um VÊ as fotos (o site precisa); só admin envia, troca ou apaga.
drop policy if exists "Admin envia fotos" on storage.objects;
create policy "Admin envia fotos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and public.is_admin());

drop policy if exists "Admin troca fotos" on storage.objects;
create policy "Admin troca fotos" on storage.objects
  for update to authenticated
  using (bucket_id = 'fotos' and public.is_admin());

drop policy if exists "Admin apaga fotos" on storage.objects;
create policy "Admin apaga fotos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'fotos' and public.is_admin());

-- ============================================================
-- Permissões de acesso (GRANT)
-- ============================================================
-- Projetos novos do Supabase não liberam tabelas criadas por SQL para o site:
-- sem estas linhas aparece "permission denied for table products".
-- Elas abrem a porta; quem decide o que cada um pode fazer são as regras
-- (RLS) acima. Por isso visitantes (anon) só ganham leitura, e o usuário
-- logado (authenticated) ganha escrita, que o RLS só aceita de admins.

grant usage on schema public to anon, authenticated;

grant select on public.products, public.collections, public.collection_products, public.store_settings
  to anon, authenticated;
grant insert, update, delete on public.products, public.collections, public.collection_products, public.store_settings
  to authenticated;
grant select on public.admins to authenticated;  -- só a própria linha (veja a regra de admins)

grant execute on function public.is_admin() to anon, authenticated;

-- ============================================================
-- SEU E-MAIL DE ADMINISTRADOR: troque antes de rodar.
-- Para dar acesso a outra pessoa, rode de novo só esta linha com o e-mail dela.
-- ============================================================

insert into public.admins (email) values (lower('seu-email@exemplo.com'))
on conflict (email) do nothing;
