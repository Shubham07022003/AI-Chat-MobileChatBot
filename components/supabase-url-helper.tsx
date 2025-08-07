'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Copy, Check, AlertTriangle } from 'lucide-react'

export default function SupabaseUrlHelper() {
  const [urls, setUrls] = useState<any>({})
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const projectRef = supabaseUrl?.split('//')[1]?.split('.')[0] || 'your-project-ref'
      
      setUrls({
        currentOrigin: window.location.origin,
        projectRef,
        supabaseUrl,
        // Exact URLs for Supabase redirect configuration
        redirectUrls: [
          `${window.location.origin}/auth/callback`,
          `${window.location.origin}/**`,
          'http://localhost:3000/auth/callback',
          'http://localhost:3000/**'
        ],
        // OAuth provider callback URLs
        oauthCallbackUrl: `https://${projectRef}.supabase.co/auth/v1/callback`
      })
    }
  }, [])

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    }
  }

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Card className="fixed top-4 right-4 w-96 max-h-[80vh] overflow-auto z-50 bg-blue-50 border-2 border-blue-500 dark:bg-blue-900/30 dark:border-blue-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-blue-800 dark:text-blue-200">🔧 Supabase URL Configuration</CardTitle>
      </CardHeader>
      <CardContent className="text-xs space-y-4">
        
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-xs">
            If you get "Unable to reach server" error, try these solutions:
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <div>
            <strong className="text-blue-800">1. Site URL (Authentication → URL Configuration)</strong>
            <div className="bg-white p-2 rounded border mt-1">
              <div className="flex items-center justify-between">
                <code className="text-xs break-all">{urls.currentOrigin}</code>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="h-6 w-6 p-0 ml-2"
                  onClick={() => copyToClipboard(urls.currentOrigin, 'site-url')}
                >
                  {copied === 'site-url' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                </Button>
              </div>
            </div>
          </div>

          <div>
            <strong className="text-blue-800">2. Redirect URLs (Add ONE AT A TIME)</strong>
            <div className="space-y-2 mt-1">
              {urls.redirectUrls?.map((url: string, index: number) => (
                <div key={index} className="bg-white p-2 rounded border">
                  <div className="flex items-center justify-between">
                    <code className="text-xs break-all">{url}</code>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 ml-2"
                      onClick={() => copyToClipboard(url, `redirect-${index}`)}
                    >
                      {copied === `redirect-${index}` ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <strong className="text-blue-800">3. OAuth Provider Callback URL</strong>
            <div className="bg-white p-2 rounded border mt-1">
              <div className="flex items-center justify-between">
                <code className="text-xs break-all">{urls.oauthCallbackUrl}</code>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="h-6 w-6 p-0 ml-2"
                  onClick={() => copyToClipboard(urls.oauthCallbackUrl, 'oauth-callback')}
                >
                  {copied === 'oauth-callback' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
          <strong className="text-yellow-800 text-xs">Troubleshooting "Unable to reach server":</strong>
          <ol className="list-decimal list-inside text-xs mt-2 space-y-1 text-yellow-700">
            <li>Add URLs ONE AT A TIME (don't paste multiple at once)</li>
            <li>Make sure there are no extra spaces or characters</li>
            <li>Use http:// for localhost, https:// for domains</li>
            <li>Try refreshing the Supabase dashboard</li>
            <li>Check if you have ad blockers or network restrictions</li>
            <li>Try using a different browser or incognito mode</li>
          </ol>
        </div>

        <div className="bg-green-50 p-3 rounded border border-green-200">
          <strong className="text-green-800 text-xs">Step-by-Step Process:</strong>
          <ol className="list-decimal list-inside text-xs mt-2 space-y-1 text-green-700">
            <li>Go to Supabase Dashboard → Authentication → URL Configuration</li>
            <li>Set Site URL to the first URL above</li>
            <li>In Redirect URLs section, click "Add URL"</li>
            <li>Paste ONE redirect URL at a time</li>
            <li>Click "Save" after each URL</li>
            <li>Repeat for all redirect URLs</li>
          </ol>
        </div>

        <div className="bg-red-50 p-3 rounded border border-red-200">
          <strong className="text-red-800 text-xs">Alternative Method (if dashboard fails):</strong>
          <p className="text-xs mt-1 text-red-700">
            You can also configure these URLs using the Supabase CLI or by contacting Supabase support if the dashboard continues to fail.
          </p>
        </div>

      </CardContent>
    </Card>
  )
}
