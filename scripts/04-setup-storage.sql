-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('chat-files', 'chat-files', true),
  ('generated-images', 'generated-images', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for chat-files bucket
CREATE POLICY "Users can upload their own files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'chat-files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own files" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'chat-files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'chat-files' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Set up storage policies for generated-images bucket
CREATE POLICY "Users can upload their own generated images" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'generated-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own generated images" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'generated-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own generated images" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'generated-images' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );
