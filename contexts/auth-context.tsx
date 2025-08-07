'use client'

import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { SupabaseService } from '@/lib/supabase-service'
import { SupabaseBypass } from '@/lib/supabase-bypass'
import { GuestUser, GuestUserService } from '@/lib/guest-user'

type Profile = {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

interface AuthContextType {
  user: User | GuestUser | null
  profile: Profile | null
  loading: boolean
  isGuest: boolean
  signInWithOAuth: (provider: 'google' | 'github') => Promise<void>
  signInAsGuest: () => void
  signOut: () => Promise<void>
  upgradeFromGuest: (provider: 'google' | 'github') => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | GuestUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isGuest, setIsGuest] = useState(false)
  const profileLoadingRef = useRef(false)

  useEffect(() => {
    console.log('🔄 AuthProvider initializing...')
    
    let mounted = true

    // Get initial session
    const getInitialSession = async () => {
      try {
        console.log('🔍 Checking for existing session...')
        
        // First check for real user session
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (!mounted) return

        if (error) {
          console.error('❌ Error getting session:', error)
        } else if (session) {
          console.log('✅ Found existing session for:', session.user.email)
          setUser(session.user)
          setIsGuest(false)
          await loadUserProfile(session.user)
          setLoading(false)
          return
        }
        
        // If no real session, check for guest user
        const guestUser = GuestUserService.getGuestUser()
        if (guestUser) {
          console.log('✅ Found existing guest user:', guestUser.id)
          setUser(guestUser)
          setIsGuest(true)
          // Create a mock profile for guest
          setProfile({
            id: guestUser.id,
            email: guestUser.email,
            full_name: guestUser.name,
            avatar_url: guestUser.avatar || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          setLoading(false)
          return
        }
        
        console.log('ℹ️ No existing session or guest user found')
        setLoading(false)
      } catch (error) {
        console.error('❌ Error in getInitialSession:', error)
        if (mounted) {
          setLoading(false)
        }
      }
    }

    getInitialSession()

    // Listen for auth changes (only for real users)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 Auth state changed:', event, session?.user?.email || 'no user')
        
        if (!mounted) return

        if (event === 'SIGNED_IN' && session) {
          console.log('✅ User signed in:', session.user.email)
          
          // Clear guest data if upgrading
          if (isGuest) {
            console.log('🔄 Upgrading from guest to authenticated user')
            GuestUserService.clearGuestUser()
          }
          
          setUser(session.user)
          setIsGuest(false)
          
          // Load profile if not already loading
          if (!profileLoadingRef.current) {
            await loadUserProfile(session.user)
          }
          
          setLoading(false)
        } else if (event === 'SIGNED_OUT') {
          console.log('👋 User signed out')
          setUser(null)
          setProfile(null)
          setIsGuest(false)
          setLoading(false)
        } else if (event === 'TOKEN_REFRESHED' && session) {
          console.log('🔄 Token refreshed for:', session.user.email)
          setUser(session.user)
          setIsGuest(false)
          setLoading(false)
        } else {
          console.log('ℹ️ Auth event:', event)
          setLoading(false)
        }
      }
    )

    return () => {
      mounted = false
      console.log('🧹 Cleaning up auth subscription')
      subscription.unsubscribe()
    }
  }, [isGuest])

  const loadUserProfile = async (user: User) => {
    if (profileLoadingRef.current) {
      console.log('⏳ Profile already loading, skipping...')
      return
    }

    profileLoadingRef.current = true
    
    try {
      console.log('👤 Loading profile for user:', user.email)
      let { profile, error } = await SupabaseService.getProfile(user.id)
      
      // If profile doesn't exist, create it
      if (error || !profile) {
        console.log('➕ Creating new profile for user:', user.email)
        
        // Extract user info from metadata
        const fullName = user.user_metadata?.full_name || 
                         user.user_metadata?.name || 
                         user.user_metadata?.user_name || 
                         user.identities?.[0]?.identity_data?.full_name ||
                         user.identities?.[0]?.identity_data?.name ||
                         ''
        
        // Get the most reliable avatar URL from Google OAuth
        let avatarUrl = ''
        
        // Check for Google OAuth identity data first
        const googleIdentity = user.identities?.find(id => id.provider === 'google')
        
        // For Google OAuth, prioritize the identity data picture as it's the most reliable
        if (googleIdentity?.identity_data?.picture) {
          // Use the Google profile picture directly from identity data
          avatarUrl = googleIdentity.identity_data.picture
          
          // Ensure we're using the highest resolution (s512) and HTTPS
          if (avatarUrl.includes('googleusercontent.com')) {
            // Remove any existing size parameters and set to highest resolution
            avatarUrl = avatarUrl.split('=')[0].replace(/=s[0-9]+-c$/, '') + '=s512-c'
          }
          console.log('🖼️ Using Google OAuth profile picture:', avatarUrl)
        } 
        // If not Google (or picture missing), try GitHub avatar
        if (!avatarUrl) {
          const githubIdentity = user.identities?.find(id => id.provider === 'github')
          if (githubIdentity?.identity_data?.avatar_url) {
            avatarUrl = githubIdentity.identity_data.avatar_url
            console.log('🐱 Using GitHub OAuth avatar:', avatarUrl)
          }
        }

        // Fallback to other sources if still not available
        else {
          // Try to get the picture from user metadata or other identity providers
          avatarUrl = user.user_metadata?.picture || 
                     user.user_metadata?.avatar_url ||
                     user.identities?.[0]?.identity_data?.picture ||
                     user.identities?.[0]?.identity_data?.avatar_url ||
                     ''
          
          if (avatarUrl) {
            console.log('📸 Using fallback profile picture:', avatarUrl)
            
            // If it's a Google URL, ensure it's using the highest resolution
            if (avatarUrl.includes('googleusercontent.com')) {
              avatarUrl = avatarUrl.split('=')[0].replace(/=s[0-9]+-c$/, '') + '=s512-c'
              console.log('🖼️ Optimized fallback Google profile picture URL:', avatarUrl)
            }
          }
        }

        const { data: newProfile, error: createError } = await SupabaseService.createProfile(
          user.id,
          user.email || '',
          fullName,
          avatarUrl
        )
        
        if (createError) {
          console.error('❌ Error creating profile:', createError)
        } else {
          console.log('✅ Profile created successfully')
          profile = newProfile
        }
      } else {
        console.log('✅ Profile loaded successfully')
      }
      
      setProfile(profile)
    } catch (error) {
      console.error('❌ Detailed error in loadUserProfile:', error)
      const supabaseError = error as any
      if (supabaseError.details || supabaseError.hint || supabaseError.message) {
        console.error(`Supabase error details: ${supabaseError.details}, hint: ${supabaseError.hint}, message: ${supabaseError.message}`)
      }
    } finally {
      // This now runs regardless of success or failure
      if (!profile) {
        console.warn('⚠️ Profile not found or failed to create – using fallback profile in memory')
        const fallbackProfile: Profile = {
          id: user.id,
          email: user.email || 'no-email@error.com',
          full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Guest',
          avatar_url: user.user_metadata?.avatar_url || null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
        setProfile(fallbackProfile)
      }
      console.log('🏁 Profile loading finished.')
      profileLoadingRef.current = false
    }
  }

  const signInWithOAuth = async (provider: 'google' | 'github') => {
    try {
      console.log(`🔐 Starting ${provider} OAuth flow...`)
      
      // Try multiple methods in order of preference
      let error: any = null
      
      // Method 1: Standard OAuth (will fail if redirect URLs not configured)
      try {
        console.log('🔄 Trying standard OAuth...')
        const result = await SupabaseService.signInWithOAuth(provider)
        if (!result.error) {
          console.log(`✅ Standard ${provider} OAuth initiated successfully`)
          return
        }
        error = result.error
      } catch (e) {
        error = e
        console.log('❌ Standard OAuth failed, trying bypass methods...')
      }

      // Method 2: Site URL only (bypass specific redirect URLs)
      try {
        console.log('🔄 Trying site URL OAuth...')
        const result = await SupabaseBypass.signInWithOAuthSiteUrl(provider)
        if (!result.error) {
          console.log(`✅ Site URL ${provider} OAuth initiated successfully`)
          return
        }
        error = result.error
      } catch (e) {
        error = e
        console.log('❌ Site URL OAuth failed, trying implicit flow...')
      }

      // Method 3: Implicit flow
      try {
        console.log('🔄 Trying implicit OAuth...')
        const result = await SupabaseBypass.signInWithOAuthImplicit(provider)
        if (!result.error) {
          console.log(`✅ Implicit ${provider} OAuth initiated successfully`)
          return
        }
        error = result.error
      } catch (e) {
        error = e
        console.log('❌ All OAuth methods failed')
      }

      // If all methods fail, throw the last error
      throw error
    } catch (error) {
      console.error('❌ OAuth sign in error:', error)
      throw error
    }
  }

  const signInAsGuest = () => {
    console.log('👤 Signing in as guest...')
    const guestUser = GuestUserService.createGuestUser()
    setUser(guestUser)
    setIsGuest(true)
    
    // Create a mock profile for guest
    setProfile({
      id: guestUser.id,
      email: guestUser.email,
      full_name: guestUser.name,
      avatar_url: guestUser.avatar || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })
    
    setLoading(false)
    console.log('✅ Guest sign in successful')
  }

  const upgradeFromGuest = async (provider: 'google' | 'github') => {
    console.log(`🔄 Upgrading guest to ${provider} user...`)
    // The OAuth flow will handle the upgrade
    await signInWithOAuth(provider)
  }

  const signOut = async () => {
    try {
      console.log('👋 Signing out...')
      
      if (isGuest) {
        // For guest users, just clear local data
        GuestUserService.clearGuestUser()
        setUser(null)
        setProfile(null)
        setIsGuest(false)
        console.log('✅ Guest signed out successfully')
        // Redirect to login/home
        if (typeof window !== 'undefined') {
          window.location.href = '/' // root shows login screen when not authenticated
        }
      } else {
        // For real users, sign out from Supabase
        const { error } = await SupabaseService.signOut()
        if (error) throw error
        
        // Clear local state
        setUser(null)
        setProfile(null)
        setIsGuest(false)
        profileLoadingRef.current = false
        console.log('✅ Signed out successfully')
        // Redirect to login/home
        if (typeof window !== 'undefined') {
          window.location.href = '/' // root shows login screen when not authenticated
        }
      }
    } catch (error) {
      console.error('❌ Sign out error:', error)
      throw error
    }
  }

  const value = {
    user,
    profile,
    loading,
    isGuest,
    signInWithOAuth,
    signInAsGuest,
    signOut,
    upgradeFromGuest
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
