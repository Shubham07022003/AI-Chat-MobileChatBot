# Supabase URL Configuration Troubleshooting

## Error: "Failed to add URL(s): Unable to reach the server"

This error can occur for several reasons. Here are solutions in order of likelihood:

### Solution 1: Add URLs One at a Time
**Problem:** Supabase dashboard sometimes fails when adding multiple URLs at once.
**Solution:** 
1. Go to Supabase Dashboard → Authentication → URL Configuration
2. Add ONE redirect URL at a time
3. Click "Save" after each URL
4. Wait for confirmation before adding the next URL

### Solution 2: Check URL Format
**Problem:** Incorrect URL format or extra characters.
**Solution:** Use these EXACT formats:

**Site URL:**
\`\`\`
http://localhost:3000
\`\`\`

**Redirect URLs (add separately):**
\`\`\`
http://localhost:3000/auth/callback
http://localhost:3000/**
\`\`\`

### Solution 3: Browser/Network Issues
**Problem:** Browser cache, ad blockers, or network restrictions.
**Solution:**
1. Try a different browser or incognito/private mode
2. Disable ad blockers temporarily
3. Check if you're behind a corporate firewall
4. Try from a different network (mobile hotspot)

### Solution 4: Dashboard Refresh
**Problem:** Stale dashboard session.
**Solution:**
1. Refresh the Supabase dashboard page
2. Log out and log back into Supabase
3. Clear browser cache for supabase.com

### Solution 5: Use Supabase CLI (Alternative)
If the dashboard continues to fail, you can use the CLI:

\`\`\`bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Update auth config (create a config file)
supabase gen types typescript --local > types.ts
\`\`\`

### Solution 6: Manual API Call (Advanced)
You can also update the configuration via API:

\`\`\`javascript
// This would be done server-side with service role key
const { data, error } = await supabase.auth.admin.updateAuthConfig({
  SITE_URL: 'http://localhost:3000',
  REDIRECT_URLS: [
    'http://localhost:3000/auth/callback',
    'http://localhost:3000/**'
  ]
})
\`\`\`

### Solution 7: Contact Support
If none of the above work:
1. Go to [Supabase Support](https://supabase.com/support)
2. Provide your project reference
3. Mention the specific error and URLs you're trying to add

## Verification Steps
After successfully adding URLs:

1. Check that Site URL shows: \`http://localhost:3000\`
2. Check that Redirect URLs include:
   - \`http://localhost:3000/auth/callback\`
   - \`http://localhost:3000/**\`
3. Test OAuth flow to confirm it works

## Common Mistakes to Avoid
- ❌ Adding multiple URLs in one field
- ❌ Using https:// for localhost
- ❌ Including extra spaces or characters
- ❌ Not saving after each URL addition
- ❌ Using wrong project reference in OAuth providers

## Quick Test
After configuration, test with this URL in browser:
\`\`\`
https://your-project-ref.supabase.co/auth/v1/authorize?provider=google&redirect_to=http://localhost:3000/auth/callback
\`\`\`

Replace \`your-project-ref\` with your actual project reference.
\`\`\`

Let's update the login screen to show this helper:
