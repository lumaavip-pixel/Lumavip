-- ============================================================
-- LumaTransfer V2 — Additional Schema
-- Run this AFTER schema.sql (V1)
-- ============================================================

-- ============================================================
-- site_settings — key/value store for all site-wide config
-- ============================================================
create table if not exists site_settings (
  key        text primary key,
  value      text,
  updated_at timestamptz not null default now()
);

insert into site_settings (key, value) values
  ('company_name',        'LumaTransfer'),
  ('top_bar_phone',       '+90 500 123 45 67'),
  ('top_bar_whatsapp',    '+90 500 123 45 67'),
  ('top_bar_email',       'info@lumatransfer.com'),
  ('social_facebook',     ''),
  ('social_instagram',    ''),
  ('social_twitter',      ''),
  ('social_youtube',      ''),
  ('footer_address',      'Antalya, Türkiye'),
  ('footer_copyright',    '© 2025 LumaTransfer. Tüm hakları saklıdır.'),
  ('roundtrip_discount',  '10'),
  ('hero_badge_text',     'Antalya''nın #1 VIP Transfer Hizmeti')
on conflict (key) do nothing;

-- ============================================================
-- hero_slides — homepage hero carousel
-- ============================================================
create table if not exists hero_slides (
  id          uuid primary key default gen_random_uuid(),
  title_tr    text not null,
  title_en    text,
  subtitle_tr text,
  subtitle_en text,
  image_url   text not null,
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

insert into hero_slides (title_tr, title_en, subtitle_tr, subtitle_en, image_url, sort_order) values
  (
    'VIP Transfer & Tur Hizmetleri',
    'VIP Transfer & Tour Services',
    'Antalya havalimanından otel transferleri ve özel tur paketleri',
    'Airport transfers and private tour packages from Antalya',
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=1600&q=80',
    0
  )
on conflict do nothing;

-- ============================================================
-- blog_posts — SEO-focused blog system
-- ============================================================
create table if not exists blog_posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title_tr     text not null,
  title_en     text,
  excerpt_tr   text,
  excerpt_en   text,
  content_tr   text,
  content_en   text,
  cover_image  text,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger blog_updated_at
  before update on blog_posts
  for each row execute procedure update_updated_at();

-- ============================================================
-- Add featured & i18n columns to existing tables
-- ============================================================

-- Tours: featured flag + EN translations
alter table tours
  add column if not exists is_featured boolean not null default false,
  add column if not exists name_en     text,
  add column if not exists description_en text;

-- Routes: featured flag + display name
alter table routes
  add column if not exists is_featured     boolean not null default false,
  add column if not exists display_name_tr text,
  add column if not exists display_name_en text;

-- ============================================================
-- RLS for new tables
-- ============================================================
alter table site_settings enable row level security;
alter table hero_slides    enable row level security;
alter table blog_posts     enable row level security;

create policy "public_read_site_settings" on site_settings for select using (true);
create policy "public_read_hero_slides"   on hero_slides   for select using (is_active = true);
create policy "public_read_blog_posts"    on blog_posts    for select using (is_published = true);

create policy "admin_all_site_settings" on site_settings for all using (true);
create policy "admin_all_hero_slides"   on hero_slides   for all using (true);
create policy "admin_all_blog_posts"    on blog_posts    for all using (true);
