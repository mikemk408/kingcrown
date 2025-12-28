-- Table for storing connected social accounts
CREATE TABLE IF NOT EXISTS public.connected_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL, -- 'youtube', 'instagram', 'tiktok'
  platform_account_id TEXT NOT NULL, -- Channel ID
  platform_account_name TEXT, -- Channel Name
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, platform, platform_account_id)
);

ALTER TABLE public.connected_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage their own connected accounts." ON public.connected_accounts
  FOR ALL USING (auth.uid() = user_id);

-- Add youtube_url and metadata columns to projects if missing
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS youtube_url TEXT;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS youtube_video_id TEXT;
