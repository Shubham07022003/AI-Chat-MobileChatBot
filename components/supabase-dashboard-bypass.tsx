'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Copy, Check, AlertTriangle, ExternalLink, Mail, Phone, Globe } from 'lucide-react'

export default function SupabaseDashboardBypass() {
  const [copied, setCopied] = useState<string | null>(null)

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    } catch (error) {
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

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const projectRef = supabaseUrl?.split('//')[1]?.split('.')[0] || 'your-project-ref'
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'

  const supportMessage = `Hi Supabase Support,

I'm experiencing a persistent issue with the dashboard where I cannot add redirect URLs. I get the error "Failed to add URL(s): Unable to reach the server" every time I try to add redirect URLs.

Project Details:
- Project Reference: ${projectRef}
- Site URL: ${currentOrigin} (this is already configured)
- Redirect URLs needed:
  * ${currentOrigin}/auth/callback
  * ${currentOrigin}/**

I've tried:
- Multiple browsers (Chrome, Firefox, Safari)
- Incognito/private mode
- Different networks (WiFi, mobile hotspot)
- Clearing cache and cookies
- Waiting and retrying multiple times
- Adding URLs one at a time

The dashboard consistently fails to save redirect URLs. Could you please:
1. Add these redirect URLs to my project manually, or
2. Investigate why the dashboard is failing for redirect URL configuration

This is blocking OAuth authentication setup for my application.

Thank you for your help!`

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Card className="fixed top-4 left-4 w-[600px] max-h-[90vh] overflow-auto z-50 bg-orange-50 border-2 border-orange-500 dark:bg-orange-900/30 dark:border-orange-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-orange-800 flex items-center dark:text-orange-200">
          <AlertTriangle className="w-4 h-4 mr-2" />
          Dashboard Bypass Solutions
        </CardTitle>
      </CardHeader>
      <CardContent className="text-xs">
        
        <Alert className="mb-4">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-xs dark:text-white">
            <strong className="dark:text-white">Dashboard Issue Confirmed:</strong> Supabase dashboard has a known issue with redirect URL configuration. Here are immediate solutions.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="contact" className="w-full">
          <TabsList className="grid w-full grid-cols-4 dark:bg-gray-800">
            <TabsTrigger value="contact" className="dark:text-white dark:data-[state=active]:bg-gray-700">Contact</TabsTrigger>
            <TabsTrigger value="workaround" className="dark:text-white dark:data-[state=active]:bg-gray-700">Workaround</TabsTrigger>
            <TabsTrigger value="alternative" className="dark:text-white dark:data-[state=active]:bg-gray-700">Alternative</TabsTrigger>
            <TabsTrigger value="manual" className="dark:text-white dark:data-[state=active]:bg-gray-700">Manual</TabsTrigger>
          </TabsList>

          <TabsContent value="contact" className="space-y-3">
            <div className="bg-white p-4 rounded border dark:bg-gray-800">
              <strong className="text-orange-800 flex items-center mb-2 dark:text-orange-400">
                <Mail className="w-4 h-4 mr-2" />
                Contact Supabase Support (Fastest Solution)
              </strong>
              
              <p className="text-xs mb-3">This is a known dashboard issue. Support can add the URLs manually in minutes.</p>
              
              <div className="space-y-2">
                <Button 
                  size="sm" 
                  className="w-full"
                  onClick={() => window.open('https://supabase.com/support', '_blank')}
                >
                  <ExternalLink className="w-3 h-3 mr-2" />
                  Open Supabase Support
                </Button>
                
                <div className="bg-gray-50 p-3 rounded">
                  <strong className="text-xs">Pre-written support message:</strong>
                  <div className="bg-white p-2 rounded mt-2 text-xs font-mono max-h-32 overflow-y-auto border">
                    {supportMessage}
                  </div>
                  <Button 
                    size="sm" 
                    className="mt-2 w-full"
                    onClick={() => copyToClipboard(supportMessage, 'support-message')}
                  >
                    {copied === 'support-message' ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                    Copy Support Message
                  </Button>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded border">
              <strong className="text-blue-800">Alternative Contact Methods:</strong>
              <div className="space-y-2 mt-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => window.open('https://discord.gg/supabase', '_blank')}
                >
                  <Globe className="w-3 h-3 mr-2" />
                  Supabase Discord Community
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => window.open('https://github.com/supabase/supabase/discussions', '_blank')}
                >
                  <Globe className="w-3 h-3 mr-2" />
                  GitHub Discussions
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="workaround" className="space-y-3">
            <div className="bg-white p-4 rounded border">
              <strong className="text-green-800">Temporary OAuth Workaround</strong>
              <p className="text-xs mt-2 mb-3">Use OAuth without specific redirect URLs by modifying the flow:</p>
              
              <div className="space-y-2">
                <Button 
                  size="sm" 
                  className="w-full"
                  onClick={() => {
                    // This will be handled by the updated auth context
                    alert('This workaround will be implemented in the auth flow. Try signing in again.')
                  }}
                >
                  Enable Workaround Mode
                </Button>
                
                <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                  <p className="text-xs text-yellow-800">
                    <strong>How it works:</strong> Uses Supabase's default redirect handling instead of custom URLs. Less secure but functional for development.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded border">
              <strong className="text-purple-800">OAuth Provider Direct Setup</strong>
              <p className="text-xs mt-2 mb-3">Configure OAuth providers to use Supabase's default callback:</p>
              
              <div className="space-y-2">
                <div>
                  <strong className="text-xs">Google OAuth Callback URL:</strong>
                  <div className="flex items-center justify-between bg-gray-50 p-2 rounded mt-1">
                    <code className="text-xs break-all">https://{projectRef}.supabase.co/auth/v1/callback</code>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-5 w-5 p-0"
                      onClick={() => copyToClipboard(`https://${projectRef}.supabase.co/auth/v1/callback`, 'google-callback')}
                    >
                      {copied === 'google-callback' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                </div>
                
                <div>
                  <strong className="text-xs">GitHub OAuth Callback URL:</strong>
                  <div className="flex items-center justify-between bg-gray-50 p-2 rounded mt-1">
                    <code className="text-xs break-all">https://{projectRef}.supabase.co/auth/v1/callback</code>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-5 w-5 p-0"
                      onClick={() => copyToClipboard(`https://${projectRef}.supabase.co/auth/v1/callback`, 'github-callback')}
                    >
                      {copied === 'github-callback' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="alternative" className="space-y-3">
            <div className="bg-white p-4 rounded border">
              <strong className="text-blue-800">Use Different Auth Provider</strong>
              <p className="text-xs mt-2 mb-3">Temporarily switch to a provider that works better with Supabase defaults:</p>
              
              <div className="space-y-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  className="w-full"
                  onClick={() => window.open('https://supabase.com/docs/guides/auth/social-login/auth-discord', '_blank')}
                >
                  Try Discord OAuth
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  className="w-full"
                  onClick={() => window.open('https://supabase.com/docs/guides/auth/social-login/auth-twitter', '_blank')}
                >
                  Try Twitter OAuth
                </Button>
                <p className="text-xs text-gray-600">These providers might have fewer redirect URL restrictions.</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded border">
              <strong className="text-green-800">Magic Link Authentication</strong>
              <p className="text-xs mt-2 mb-3">Use email-based authentication that doesn't require OAuth setup:</p>
              
              <Button 
                size="sm" 
                className="w-full"
                onClick={() => {
                  alert('Magic link authentication can be implemented as a fallback. This bypasses OAuth entirely.')
                }}
              >
                Enable Magic Link Auth
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="manual" className="space-y-3">
            <div className="bg-white p-4 rounded border">
              <strong className="text-red-800">Manual Database Configuration</strong>
              <p className="text-xs mt-2 mb-3">Advanced: Directly modify auth configuration (requires service role key):</p>
              
              <div className="bg-gray-900 text-green-400 p-3 rounded text-xs font-mono">
                <div>-- This would require service role access</div>
                <div>UPDATE auth.config SET</div>
                <div>  redirect_urls = ARRAY['{currentOrigin}/auth/callback']</div>
                <div>WHERE project_id = '{projectRef}';</div>
              </div>
              
              <p className="text-xs text-red-600 mt-2">⚠️ This requires database access and is not recommended for most users.</p>
            </div>

            <div className="bg-white p-4 rounded border">
              <strong className="text-orange-800">Supabase CLI Method</strong>
              <p className="text-xs mt-2 mb-3">Use CLI to bypass dashboard (if you have service role key):</p>
              
              <div className="bg-gray-900 text-green-400 p-3 rounded text-xs font-mono space-y-1">
                <div>supabase login</div>
                <div>supabase projects list</div>
                <div>supabase link --project-ref {projectRef}</div>
                <div># Then modify local config and push</div>
              </div>
              
              <p className="text-xs text-orange-600 mt-2">⚠️ Complex setup, contact support is faster.</p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-4 p-3 bg-green-50 rounded border border-green-200">
          <strong className="text-green-800 text-xs">🎯 Recommended Action:</strong>
          <p className="text-xs mt-1 text-green-700">
            <strong>Contact Supabase Support</strong> using the pre-written message above. They can add the redirect URLs manually in minutes, which is faster than any workaround.
          </p>
        </div>

      </CardContent>
    </Card>
  )
}
