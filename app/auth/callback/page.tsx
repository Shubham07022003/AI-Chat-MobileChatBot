'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
  const router = useRouter()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')
  const [redirectAttempts, setRedirectAttempts] = useState(0)
  const [authStateChecked, setAuthStateChecked] = useState(false)

  // Listen for auth state changes
  useEffect(() => {
    console.log('🔄 Setting up auth state listener...')
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 Auth state changed:', event, session?.user?.email || 'no user')
        
        if (event === 'SIGNED_IN' && session) {
          console.log('✅ User signed in successfully:', session.user.email)
          setStatus('success')
          setAuthStateChecked(true)
          
          // Redirect to main app
          setTimeout(() => {
            window.location.href = '/'
          }, 1000)
        } else if (event === 'SIGNED_OUT') {
          console.log('👋 User signed out')
          setStatus('error')
          setErrorMessage('Authentication was cancelled')
          setTimeout(() => router.replace('/'), 3000)
        } else if (event === 'TOKEN_REFRESHED') {
          console.log('🔄 Token refreshed')
          if (session) {
            setStatus('success')
            setTimeout(() => {
              window.location.href = '/'
            }, 1000)
          }
        }
      }
    )

    return () => {
      console.log('🧹 Cleaning up auth state listener')
      subscription.unsubscribe()
    }
  }, [])

  // Handle initial callback processing
  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log('🔄 Processing OAuth callback...')
        console.log('Current URL:', window.location.href)
        
        // Check for error in URL params first
        const urlParams = new URLSearchParams(window.location.search)
        const error = urlParams.get('error')
        const errorDescription = urlParams.get('error_description')
        
        if (error) {
          console.error('❌ OAuth error from URL:', error, errorDescription)
          setStatus('error')
          setErrorMessage(errorDescription || error)
          setTimeout(() => router.replace('/'), 3000)
          return
        }

        // Check if we have an auth code in the URL
        const code = urlParams.get('code')
        if (!code) {
          console.log('⚠️ No auth code found in URL, checking for existing session...')
          const { data: { session } } = await supabase.auth.getSession()
          if (session) {
            console.log('✅ Found existing session:', session.user.email)
            setStatus('success')
            setAuthStateChecked(true)
            setTimeout(() => {
              window.location.href = '/'
            }, 1000)
            return
          } else {
            setStatus('error')
            setErrorMessage('No authentication code received')
            setTimeout(() => router.replace('/'), 3000)
            return
          }
        }

        console.log('🔄 Auth code found, letting Supabase handle PKCE flow...')
        
        // Check for existing session first
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          console.log('✅ Session already exists:', session.user.email)
          setStatus('success')
          setAuthStateChecked(true)
          setTimeout(() => {
            window.location.href = '/'
          }, 1000)
          return
        }
        
        // Wait for auth state listener to handle the session creation
        // If no auth state change happens within 10 seconds, show error
        setTimeout(() => {
          if (!authStateChecked) {
            console.log('⚠️ No auth state change detected, checking session manually...')
            supabase.auth.getSession().then(({ data: { session } }) => {
              if (session) {
                console.log('✅ Session found on manual check:', session.user.email)
                setStatus('success')
                setTimeout(() => {
                  window.location.href = '/'
                }, 1000)
              } else {
                setStatus('error')
                setErrorMessage('Authentication timed out. Please try again.')
                setTimeout(() => router.replace('/'), 3000)
              }
            })
          }
        }, 10000)
        
      } catch (error: any) {
        console.error('❌ Unexpected error during auth callback:', error)
        setStatus('error')
        setErrorMessage(error.message || 'An unexpected error occurred')
        setTimeout(() => router.replace('/'), 3000)
      }
    }

    // Small delay to ensure the page is fully loaded
    const timer = setTimeout(handleAuthCallback, 500)
    return () => clearTimeout(timer)
  }, [router, authStateChecked])

  // Backup redirect mechanism
  useEffect(() => {
    if (status === 'success' && redirectAttempts < 3) {
      const backupTimer = setTimeout(() => {
        console.log('🔄 Backup redirect attempt:', redirectAttempts + 1)
        setRedirectAttempts(prev => prev + 1)
        window.location.href = '/'
      }, 2000 + (redirectAttempts * 1000))

      return () => clearTimeout(backupTimer)
    }
  }, [status, redirectAttempts])

  const manualRedirect = () => {
    console.log('🔄 Manual redirect triggered')
    window.location.href = '/'
  }

  return (
    <div className="h-screen bg-gray-50 flex items-center justify-center max-w-md mx-auto">
      <div className="text-center p-8">
        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
          {status === 'loading' && (
            <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          )}
          {status === 'success' && (
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          )}
          {status === 'error' && (
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
        </div>
        
        {status === 'loading' && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Completing sign in...</h2>
            <p className="text-gray-600">Please wait while we set up your account</p>
          </div>
        )}
        
        {status === 'success' && (
          <div>
            <h2 className="text-lg font-semibold text-green-600 mb-2">Sign in successful!</h2>
            <p className="text-gray-600 mb-4">Redirecting you to the app...</p>
            <button 
              onClick={manualRedirect}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Continue to App
            </button>
            <p className="text-xs text-gray-500 mt-2">
              Click above if redirect doesn't happen automatically
            </p>
          </div>
        )}
        
        {status === 'error' && (
          <div>
            <h2 className="text-lg font-semibold text-red-600 mb-2">Sign in failed</h2>
            <p className="text-gray-600 mb-4 text-sm">{errorMessage}</p>
            <button 
              onClick={manualRedirect}
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Go to App
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
