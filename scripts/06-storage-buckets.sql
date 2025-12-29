-- 06-storage-buckets.sql
-- Storage buckets and policies for video file management

-- Enable the storage extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create storage buckets for video files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES 
  ('videos', 'videos', false, 1073741824, ARRAY['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm']),
  ('processed-videos', 'processed-videos', false, 1073741824, ARRAY['video/mp4', 'video/webm']),
  ('thumbnails', 'thumbnails', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('temp-uploads', 'temp-uploads', false, 1073741824, NULL)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for videos bucket (original uploads - private)
CREATE POLICY "Users can upload their own videos" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own videos" 
ON storage.objects FOR SELECT 
USING (
  bucket_id = 'videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own videos" 
ON storage.objects FOR UPDATE 
USING (
  bucket_id = 'videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own videos" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for processed-videos bucket (AI processed - private)
CREATE POLICY "Users can upload processed videos" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'processed-videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view processed videos" 
ON storage.objects FOR SELECT 
USING (
  bucket_id = 'processed-videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update processed videos" 
ON storage.objects FOR UPDATE 
USING (
  bucket_id = 'processed-videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete processed videos" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'processed-videos' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for thumbnails bucket (public for fast loading)
CREATE POLICY "Users can upload thumbnails" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'thumbnails' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Anyone can view thumbnails" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'thumbnails');

CREATE POLICY "Users can update their thumbnails" 
ON storage.objects FOR UPDATE 
USING (
  bucket_id = 'thumbnails' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their thumbnails" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'thumbnails' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for temp-uploads bucket (24hr cleanup)
CREATE POLICY "Users can upload temp files" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'temp-uploads' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view temp files" 
ON storage.objects FOR SELECT 
USING (
  bucket_id = 'temp-uploads' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete temp files" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'temp-uploads' AND 
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Add storage path columns to videos table
ALTER TABLE public.videos 
ADD COLUMN IF NOT EXISTS source_storage_path TEXT,
ADD COLUMN IF NOT EXISTS processed_storage_path TEXT,
ADD COLUMN IF NOT EXISTS thumbnail_storage_path TEXT;

-- Add indexes for storage lookups
CREATE INDEX IF NOT EXISTS idx_videos_source_storage_path ON public.videos(source_storage_path);
CREATE INDEX IF NOT EXISTS idx_videos_processed_storage_path ON public.videos(processed_storage_path);
CREATE INDEX IF NOT EXISTS idx_videos_thumbnail_storage_path ON public.videos(thumbnail_storage_path);

-- Function to clean up temporary uploads older than 24 hours
CREATE OR REPLACE FUNCTION cleanup_temp_uploads()
RETURNS void AS $$
BEGIN
  DELETE FROM storage.objects 
  WHERE bucket_id = 'temp-uploads' 
  AND created_at < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add comments for documentation
COMMENT ON COLUMN public.videos.source_storage_path IS 'Path to original uploaded video in storage';
COMMENT ON COLUMN public.videos.processed_storage_path IS 'Path to AI-processed video in storage';
COMMENT ON COLUMN public.videos.thumbnail_storage_path IS 'Path to generated thumbnail in storage';
COMMENT ON FUNCTION cleanup_temp_uploads() IS 'Cleanup function for temporary uploads - schedule to run daily';