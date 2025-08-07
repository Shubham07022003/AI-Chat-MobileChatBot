'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/auth-context'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DebugAuth() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [debugInfo, setDebugInfo] = useState<any>({})
  const [isExpanded, setIsExpanded] = useState(false)

  useEffect(() => {
    const getDebugInfo = async () => {
      try {
        const { data: session, error: sessionError } = await supabase.auth.getSession()
        const currentUrl = typeof window !== 'undefined' ? window.location.href : 'N/A'
        const isCallbackPage = currentUrl.includes('/auth/callback')
        const pathname = typeof window !== 'undefined' ? window.location.pathname : 'N/A'
        
        setDebugInfo({
          currentUrl,
          pathname,
          isCallbackPage,
          hasSession: !!session.session,
          sessionError: sessionError?.message,
          sessionUser: session.session?.user?.email || 'None',
          sessionUserId: session.session?.user?.id || 'None',
          contextUser: user?.email || 'None',
          contextUserId: user?.id || 'None',
          contextProfile: profile?.email || 'None',
          loading,
          authReady: !loading && (!!user === !!session.session),
          userMetadata: (user && !('isGuest' in user)) ? (user as any)?.user_metadata || {} : {},
          identities: (user && !('isGuest' in user)) ? (user as any)?.identities?.map((i: any) => ({ provider: i.provider, email: i.identity_data?.email })) || [] : [],
          timestamp: new Date().toISOString()
        })
      } catch (error: any) {
        setDebugInfo({ error: error.message })
      }
    }

    getDebugInfo()
    const interval = setInterval(getDebugInfo, 2000)
    return () => clearInterval(interval)
  }, [user, profile, loading])

  const testConnection = async () => {
    try {
      const { data, error } = await supabase.from('profiles').select('count').limit(1)
      alert(error ? `Error: ${error.message}` : 'Database connection successful!')
    } catch (error: any) {
      alert(`Connection failed: ${error.message}`)
    }
  }

  const clearSession = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  const forceRedirect = () => {
    console.log('🔄 Force redirect to main app')
    window.location.href = '/'
  }

  const testRouter = () => {
    try {
      router.push('/')
      console.log('✅ Router push successful')
    } catch (error) {
      console.error('❌ Router push failed:', error)
      alert('Router failed, check console')
    }
  }

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Card className={`fixed bottom-4 right-4 ${isExpanded ? 'w-96 max-h-[80vh]' : 'w-80 max-h-96'} overflow-auto z-50 bg-white border-2 border-blue-500 dark:bg-gray-800 dark:border-blue-700`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex justify-between items-center dark:text-white">
          🔍 Auth Debug
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-6 w-6 p-0"
          >
            {isExpanded ? '−' : '+'}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="text-xs space-y-2">
        <div><strong>Page:</strong> {debugInfo.isCallbackPage ? '🔄 Callback' : '🏠 Main'}</div>
        <div><strong>Path:</strong> {debugInfo.pathname}</div>
        <div><strong>Has Session:</strong> {debugInfo.hasSession ? '✅' : '❌'}</div>
        <div><strong>Session User:</strong> {debugInfo.sessionUser}</div>
        <div><strong>Context User:</strong> {debugInfo.contextUser}</div>
        <div><strong>Profile:</strong> {debugInfo.contextProfile}</div>
        <div><strong>Loading:</strong> {debugInfo.loading ? '⏳' : '✅'}</div>
        <div><strong>Auth Ready:</strong> {debugInfo.authReady ? '✅' : '❌'}</div>
        
        {isExpanded && (
          <>
            <div><strong>Session Error:</strong> {debugInfo.sessionError || 'None'}</div>
            <div><strong>Session ID:</strong> {debugInfo.sessionUserId?.slice(0, 8)}...</div>
            <div><strong>Context ID:</strong> {debugInfo.contextUserId?.slice(0, 8)}...</div>
            <div><strong>Metadata:</strong> {JSON.stringify(debugInfo.userMetadata).slice(0, 50)}...</div>
            <div><strong>Identities:</strong> {JSON.stringify(debugInfo.identities)}</div>
            <div><strong>URL:</strong> {debugInfo.currentUrl}</div>
          </>
        )}
        
        <div><strong>Updated:</strong> {debugInfo.timestamp?.split('T')[1]?.split('.')[0]}</div>
        
        <div className="flex gap-1 pt-2 flex-wrap">
          <Button size="sm" variant="outline" onClick={testConnection}>
            DB
          </Button>
          <Button size="sm" variant="outline" onClick={clearSession}>
            Clear
          </Button>
          <Button size="sm" variant="outline" onClick={forceRedirect}>
            Home
          </Button>
          <Button size="sm" variant="outline" onClick={testRouter}>
            Router
          </Button>
        </div>
        
        {debugInfo.error && (
          <div className="text-red-500 text-xs">
            <strong>Error:</strong> {debugInfo.error}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
