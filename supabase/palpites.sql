-- Tabela de palpites do bolão da Mega da Virada.
-- Já aplicada no projeto Supabase gxqvsoszpuscyexhkobv (RLS ativado;
-- acesso somente via service role key no servidor).
create table public.palpites (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (char_length(phone) between 8 and 20),
  games jsonb not null check (jsonb_typeof(games) = 'array' and jsonb_array_length(games) >= 1),
  paid boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.palpites enable row level security;
-- O acesso da aplicação ocorre exclusivamente pelo servidor (service role key),
-- que contorna o RLS. Nenhuma chave anon é exposta no navegador.
