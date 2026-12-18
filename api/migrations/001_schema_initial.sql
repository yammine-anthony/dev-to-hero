-- 001 — Schéma initial de la plateforme devtohero.com
-- Modèle : USER rédige ARTICLE (1:N), ARTICLE est classé dans CATEGORY (N:M).

-- Valeurs métier garanties par la base elle-même.
create type user_role as enum ('ADMIN', 'AUTEUR');
create type article_status as enum ('BROUILLON', 'RELECTURE', 'PUBLIE');

-- Met à jour updated_at à chaque modification de ligne.
create function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table users (
  id            bigint generated always as identity primary key,
  email         text        not null,
  pseudo        text        not null unique,
  password_hash text        not null,
  role          user_role   not null default 'AUTEUR',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint users_pseudo_length check (char_length(pseudo) between 2 and 40),
  constraint users_email_format  check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);
-- Unicité de l'e-mail insensible à la casse.
create unique index users_email_unique on users (lower(email));

create table articles (
  id           bigint generated always as identity primary key,
  -- RESTRICT : impossible de supprimer un compte qui a encore des articles.
  author_id    bigint         not null references users (id) on delete restrict,
  title        text           not null,
  slug         text           not null unique,
  excerpt      text,
  content      text           not null,
  status       article_status not null default 'BROUILLON',
  published_at timestamptz,
  created_at   timestamptz    not null default now(),
  updated_at   timestamptz    not null default now(),
  constraint articles_title_length   check (char_length(title) between 3 and 200),
  constraint articles_excerpt_length check (excerpt is null or char_length(excerpt) <= 300),
  constraint articles_slug_format    check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  -- Un article publié a une date de publication, et lui seul.
  constraint articles_published_at_coherent
    check ((status = 'PUBLIE') = (published_at is not null))
);

create table categories (
  id   bigint generated always as identity primary key,
  name text not null unique,
  slug text not null unique,
  constraint categories_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

-- Table de liaison imposée par la relation N:M.
-- CASCADE : supprimer un article ou une catégorie emporte ses rattachements.
create table articles_categories (
  article_id  bigint not null references articles (id)   on delete cascade,
  category_id bigint not null references categories (id) on delete cascade,
  primary key (article_id, category_id)
);
create index articles_categories_category_idx on articles_categories (category_id);

-- Requête la plus fréquente : les articles publiés, du plus récent au plus ancien.
create index articles_status_published_idx on articles (status, published_at desc);
create index articles_author_idx on articles (author_id);

create trigger users_updated_at    before update on users
  for each row execute function set_updated_at();
create trigger articles_updated_at before update on articles
  for each row execute function set_updated_at();
