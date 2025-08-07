'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { SupabaseService } from '@/lib/supabase-service'

export default function OAuthDebug() {
  const [urls, setUrls] = useState<any>({})

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUrls({
        currentOrigin: window.location.origin,
        currentHost: window.location.host,
        currentProtocol: window.location.protocol,
        redirectUrl: SupabaseService.getRedirectUrl(),
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
        expectedCallback: `${window.location.origin}/auth/callback`,
        supabaseCallback: process.env.NEXT_PUBLIC_SUPABASE_URL?.replace('/rest/v1', '') + '/auth/v1/callback'
      })
    }
  }, [])

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    alert('Copied to clipboard!')
  }

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Card className="fixed top-4 left-4 w-80 max-h-96 overflow-auto z-50 bg-yellow-50 border-2 border-yellow-500 dark:bg-yellow-900/30 dark:border-yellow-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-yellow-800 dark:text-yellow-200">🔧 OAuth URLs Debug</CardTitle>
      </CardHeader>
      <CardContent className="text-xs space-y-2">
        <div className="space-y-1">
          <div><strong className="dark:text-white">Current Origin:</strong></div>
          <div className="bg-white p-1 rounded text-xs font-mono break-all dark:bg-gray-800 dark:text-white">
            {urls.currentOrigin}
          </div>
          
          <div><strong className="dark:text-white">App Callback URL:</strong></div>
          <div className="bg-white p-1 rounded text-xs font-mono break-all dark:bg-gray-800 dark:text-white">
            {urls.expectedCallback}
            <Button 
              size="sm" 
              variant="ghost" 
              className="ml-1 h-4 w-4 p-0"
              onClick={() => copyToClipboard(urls.expectedCallback)}
            >
              📋
            </Button>
          </div>
          
          <div><strong className="dark:text-white">Supabase Callback URL:</strong></div>
          <div className="bg-white p-1 rounded text-xs font-mono break-all dark:bg-gray-800 dark:text-white">
            {urls.supabaseCallback}
            <Button 
              size="sm" 
              variant="ghost" 
              className="ml-1 h-4 w-4 p-0"
              onClick={() => copyToClipboard(urls.supabaseCallback)}
            >
              📋
            </Button>
          </div>
          
          <div><strong>Supabase Project:</strong></div>
          <div className="bg-white p-1 rounded text-xs font-mono break-all">
            {urls.supabaseUrl}
          </div>
        </div>
        
        <div className="pt-2 text-xs text-yellow-700">
          <strong>Setup Instructions:</strong>
          <ol className="list-decimal list-inside space-y-1 mt-1">
            <li>Copy the Supabase Callback URL above</li>
            <li>Add it to your Google/GitHub OAuth app</li>
            <li>Set Site URL in Supabase to Current Origin</li>
            <li>Add App Callback URL to Supabase redirect URLs</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  )
}
