# Supabase Setup Guide

## 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for the project to be ready

## 2. Get Environment Variables
1. Go to Project Settings > API
2. Copy the Project URL and anon key
3. Add to your `.env.local`:
\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
\`\`\`

## 3. Run SQL Scripts
Execute these scripts in order in the Supabase SQL Editor:

1. `scripts/01-create-tables.sql`
2. `scripts/02-setup-rls.sql` 
3. `scripts/03-create-functions.sql`
4. `scripts/04-setup-storage.sql`
5. `scripts/05-test-setup.sql` (to verify)

## 4. Configure OAuth Providers

### Google OAuth:
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `https://your-project-ref.supabase.co/auth/v1/callback`
   - `http://localhost:3000/auth/callback` (for development)
6. In Supabase Dashboard > Authentication > Providers:
   - Enable Google provider
   - Add your Client ID and Client Secret

### GitHub OAuth:
1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App
3. Set Authorization callback URL to:
   - `https://your-project-ref.supabase.co/auth/v1/callback`
4. In Supabase Dashboard > Authentication > Providers:
   - Enable GitHub provider
   - Add your Client ID and Client Secret

## 5. Configure Site URL
In Supabase Dashboard > Authentication > URL Configuration:
- Site URL: `http://localhost:3000` (development) or your production URL
- Redirect URLs: Add your callback URLs

## 6. Test the Setup
1. Start your Next.js app: `npm run dev`
2. Try signing in with Google or GitHub
3. Check the browser console for any errors
4. Verify user profile is created in the database

## Troubleshooting

### Common Issues:
1. **OAuth redirect mismatch**: Make sure redirect URLs match exactly
2. **RLS policies blocking access**: Check if policies are set up correctly
3. **Profile not created**: Check if the trigger function is working
4. **Storage access denied**: Verify storage policies are in place

### Debug Commands:
Open browser console and run:
\`\`\`javascript
// Check current user
supabase.auth.getUser()

// Check if tables exist
supabase.from('profiles').select('*').limit(1)

// Check storage buckets
supabase.storage.listBuckets()
