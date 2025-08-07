# OAuth Setup Guide - Fix "Content is blocked" Error

This error occurs when OAuth redirect URLs don't match between your OAuth providers and Supabase. Here's how to fix it:

## 1. Get Your Supabase Project URLs

First, find your Supabase project reference:
- Go to your Supabase Dashboard
- Your project URL looks like: `https://your-project-ref.supabase.co`
- Note down your project reference (the part before `.supabase.co`)

## 2. Configure Google OAuth

### Step 1: Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project or create a new one
3. Go to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth 2.0 Client IDs"
5. Choose "Web application"

### Step 2: Set Authorized Redirect URIs
Add these EXACT URLs (replace `your-project-ref` with your actual project reference):

**For Development:**
\`\`\`
http://localhost:3000/auth/callback
https://your-project-ref.supabase.co/auth/v1/callback
\`\`\`

**For Production (if deploying):**
\`\`\`
https://yourdomain.com/auth/callback
https://your-project-ref.supabase.co/auth/v1/callback
\`\`\`

### Step 3: Configure in Supabase
1. Go to Supabase Dashboard > Authentication > Providers
2. Enable Google provider
3. Add your Google Client ID and Client Secret
4. Save changes

## 3. Configure GitHub OAuth

### Step 1: GitHub Developer Settings
1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Click "New OAuth App"
3. Fill in the details:
   - Application name: Your app name
   - Homepage URL: `http://localhost:3000` (or your domain)
   - Authorization callback URL: `https://your-project-ref.supabase.co/auth/v1/callback`

### Step 2: Configure in Supabase
1. Go to Supabase Dashboard > Authentication > Providers
2. Enable GitHub provider
3. Add your GitHub Client ID and Client Secret
4. Save changes

## 4. Configure Supabase Auth Settings

### Site URL Configuration
1. Go to Supabase Dashboard > Authentication > URL Configuration
2. Set Site URL to:
   - Development: `http://localhost:3000`
   - Production: `https://yourdomain.com`

### Redirect URLs
Add these redirect URLs:
\`\`\`
http://localhost:3000/auth/callback
http://localhost:3000/**
https://yourdomain.com/auth/callback (if deploying)
https://yourdomain.com/** (if deploying)
\`\`\`

## 5. Common Issues and Solutions

### Issue: "Content is blocked"
**Cause:** Redirect URL mismatch
**Solution:** Ensure ALL redirect URLs match exactly (including http/https, ports, paths)

### Issue: "Invalid redirect URI"
**Cause:** Missing redirect URL in OAuth provider settings
**Solution:** Add the Supabase callback URL to your OAuth provider

### Issue: "Unauthorized domain"
**Cause:** Domain not authorized in OAuth provider
**Solution:** Add your domain to authorized domains in OAuth provider settings

## 6. Testing Checklist

- [ ] Google OAuth app has correct redirect URIs
- [ ] GitHub OAuth app has correct callback URL
- [ ] Supabase has correct Site URL
- [ ] Supabase has correct redirect URLs
- [ ] OAuth providers are enabled in Supabase
- [ ] Client IDs and secrets are correctly entered

## 7. Debug Steps

1. Check browser console for specific error messages
2. Verify the redirect URL in the browser address bar during OAuth flow
3. Ensure the redirect URL matches exactly what's configured
4. Test with both Google and GitHub to isolate the issue
\`\`\`

Let's also create a debug component to show the current URLs:
