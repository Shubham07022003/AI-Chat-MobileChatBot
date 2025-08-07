-- Test script to verify the setup
-- This will show you the tables and their structure

-- Check if tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('profiles', 'chats', 'messages', 'generated_images');

-- Check if RLS is enabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('profiles', 'chats', 'messages', 'generated_images');

-- Check if storage buckets exist
SELECT id, name, public 
FROM storage.buckets 
WHERE id IN ('chat-files', 'generated-images');

-- Check if functions exist
SELECT routine_name, routine_type 
FROM information_schema.routines 
WHERE routine_schema = 'public' 
AND routine_name IN ('handle_new_user', 'update_updated_at_column');
