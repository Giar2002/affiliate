-- ============================================
-- AffiliateHub Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================
-- Table: products
-- ============================================
create table if not exists products (
    id uuid default uuid_generate_v4() primary key,
    slug text unique not null,
    name text not null,
    description text default '',
    media_urls jsonb default '[]'::jsonb,
    affiliate_url text not null,
    platform text not null check (platform in ('shopee', 'tokopedia', 'tiktok')),
    category text not null default 'fashion' check (category in ('fashion', 'beauty', 'elektronik', 'olahraga', 'rumah-tangga')),
    price integer not null default 0,
    original_price integer,
    rating numeric(2,1) default 4.5,
    sold integer default 0,
    highlights jsonb default '[]'::jsonb,
    theme_config jsonb default '{"primaryColor": "#8b5cf6", "layout": "standard", "fontFamily": "Inter"}'::jsonb,
    total_clicks integer default 0,
    ad_config jsonb default '{}'::jsonb,
    created_at timestamptz default now()
);

-- ============================================
-- Table: click_analytics
-- ============================================
create table if not exists click_analytics (
    id uuid default uuid_generate_v4() primary key,
    product_id uuid not null references products(id) on delete cascade,
    source_platform text default 'direct',
    clicked_at timestamptz default now()
);

-- Index for faster analytics queries
create index if not exists idx_click_analytics_product_id on click_analytics(product_id);
create index if not exists idx_click_analytics_clicked_at on click_analytics(clicked_at);

-- ============================================
-- Row Level Security (RLS)
-- ============================================
alter table products enable row level security;
alter table click_analytics enable row level security;

-- Public read access for products (visitors need to see them)
create policy "Public read products" on products
    for select using (true);

-- Authenticated users can manage products (admin)
create policy "Admin insert products" on products
    for insert to authenticated with check (true);
create policy "Admin update products" on products
    for update to authenticated using (true);
create policy "Admin delete products" on products
    for delete to authenticated using (true);

-- Public can insert click analytics (visitors clicking CTA)
create policy "Public insert clicks" on click_analytics
    for insert with check (true);

-- Authenticated can read click analytics (admin dashboard)
create policy "Admin read clicks" on click_analytics
    for select to authenticated using (true);

-- Public can also read aggregated clicks (for display)
create policy "Public read clicks" on click_analytics
    for select using (true);
