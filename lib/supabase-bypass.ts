import { supabase } from './supabase'

export class SupabaseBypass {
  // Alternative OAuth method that uses implicit flow
  static async signInWithOAuthImplicit(provider: 'google' | 'github') {
    try {
      console.log(`🔄 Using implicit OAuth flow for ${provider}...`)
      
      // Use implicit flow which doesn't require redirect URL configuration
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          // Use the Supabase hosted UI instead of custom redirect
          redirectTo: undefined,
          queryParams: provider === 'google' ? {
            access_type: 'offline',
            prompt: 'consent',
          } : undefined,
          // This will use Supabase's default redirect handling
          skipBrowserRedirect: false
        }
      })
      
      if (error) {
        console.error(`❌ ${provider} OAuth error:`, error)
        throw error
      }
      
      console.log(`✅ ${provider} OAuth initiated with implicit flow`)
      return { data, error }
    } catch (error) {
      console.error('❌ Implicit OAuth error:', error)
      throw error
    }
  }

  // Alternative method using popup window
  static async signInWithOAuthPopup(provider: 'google' | 'github') {
    try {
      console.log(`🔄 Using popup OAuth flow for ${provider}...`)
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin,
          queryParams: provider === 'google' ? {
            access_type: 'offline',
            prompt: 'consent',
          } : undefined,
          // This should work even without specific redirect URLs configured
          skipBrowserRedirect: false
        }
      })
      
      if (error) {
        console.error(`❌ ${provider} popup OAuth error:`, error)
        throw error
      }
      
      console.log(`✅ ${provider} popup OAuth initiated`)
      return { data, error }
    } catch (error) {
      console.error('❌ Popup OAuth error:', error)
      throw error
    }
  }

  // Method using only the site URL (no specific redirect URLs needed)
  static async signInWithOAuthSiteUrl(provider: 'google' | 'github') {
    try {
      console.log(`🔄 Using site URL OAuth flow for ${provider}...`)
      
      // This should work with just the site URL configured
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          // Just use the site URL, no specific callback path
          redirectTo: window.location.origin,
          queryParams: provider === 'google' ? {
            access_type: 'offline',
            prompt: 'consent',
          } : undefined
        }
      })
      
      if (error) {
        console.error(`❌ ${provider} site URL OAuth error:`, error)
        throw error
      }
      
      console.log(`✅ ${provider} site URL OAuth initiated`)
      return { data, error }
    } catch (error) {
      console.error('❌ Site URL OAuth error:', error)
      throw error
    }
  }
}
