-- ===================================================
-- CellHub Database & Storage Schema for Supabase
-- Project: rmcdmwmiqxvzhdkmfcie
-- Run this in your Supabase Dashboard -> SQL Editor
-- ===================================================

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT UNIQUE NOT NULL,
  bio TEXT,
  location TEXT,
  website TEXT,
  avatar TEXT,
  banner TEXT,
  verified BOOLEAN DEFAULT false,
  following_count INT DEFAULT 0,
  followers_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Cells Table (Faith Fellowship Groups)
CREATE TABLE IF NOT EXISTS public.cells (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  schedule TEXT NOT NULL,
  location TEXT NOT NULL,
  interest TEXT NOT NULL,
  leader TEXT NOT NULL,
  members_count INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Posts & Testimonies Table
CREATE TABLE IF NOT EXISTS public.posts (
  id TEXT PRIMARY KEY,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_handle TEXT NOT NULL,
  author_avatar TEXT,
  verified BOOLEAN DEFAULT false,
  type TEXT NOT NULL DEFAULT 'Scripture', -- Scripture, Testimony, Prayer Request, Worship, Sermon Takeaway
  visibility TEXT NOT NULL DEFAULT 'Public', -- Public, Cell-Only, Private
  cell_id TEXT REFERENCES public.cells(id) ON DELETE SET NULL,
  verse_ref TEXT,
  verse_text TEXT,
  text TEXT NOT NULL,
  image_url TEXT,
  poll JSONB, -- { question, choices: [{ text, votes }], endsIn, userVoted }
  likes_count INT DEFAULT 0,
  reposts_count INT DEFAULT 0,
  prayed_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable Row Level Security (RLS) on Tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cells ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- 5. Public Read Policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public cells are viewable by everyone" ON public.cells;
CREATE POLICY "Public cells are viewable by everyone" ON public.cells FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public posts are viewable by everyone" ON public.posts;
CREATE POLICY "Public posts are viewable by everyone" ON public.posts FOR SELECT USING (visibility = 'Public' OR auth.role() = 'authenticated');

-- 6. Insert Default Initial Cells
INSERT INTO public.cells (id, name, schedule, location, interest, leader, members_count)
VALUES 
  ('cell1', 'Nairobi Marketplace Believers', 'Wednesdays · 7:00 PM EAT', 'Westlands / Zoom', 'Career & Faith', 'Pastor David Kimani', 148),
  ('cell2', 'Upper Room Worship & Word', 'Thursdays · 7:30 PM EAT', 'Kilimani Fellowship Hall', 'Worship & Prayer', 'Grace Wanjiku', 84),
  ('cell3', 'Campus Salt & Light', 'Tuesdays · 5:30 PM EAT', 'UoN Main Campus', 'Youth & Evangelism', 'Brian Otieno', 210)
ON CONFLICT (id) DO NOTHING;

-- ===================================================
-- 7. Storage Configuration: 'cellhub' Bucket
-- ===================================================

-- Ensure 'cellhub' bucket exists and is public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'cellhub',
  'cellhub',
  true,
  52428800, -- 50 MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE SET 
  public = true,
  file_size_limit = 52428800;

-- Storage Policy 1: Anyone can view/download files in 'cellhub'
DROP POLICY IF EXISTS "Public Access cellhub" ON storage.objects;
CREATE POLICY "Public Access cellhub" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'cellhub');

-- Storage Policy 2: Allow uploads to 'cellhub'
DROP POLICY IF EXISTS "Allow Uploads cellhub" ON storage.objects;
CREATE POLICY "Allow Uploads cellhub" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'cellhub');

-- Storage Policy 3: Allow updates to files in 'cellhub'
DROP POLICY IF EXISTS "Allow Updates cellhub" ON storage.objects;
CREATE POLICY "Allow Updates cellhub" 
ON storage.objects FOR UPDATE 
USING (bucket_id = 'cellhub');
