'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Copy, Check, AlertTriangle, Wifi, RefreshCw, Terminal, Mail } from 'lucide-react'

export default function SupabaseRedirectFixer() {
  const [urls, setUrls] = useState<any>({})
  const [copied, setCopied] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<any>({})

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const projectRef = supabaseUrl?.split('//')[1]?.split('.')[0] || 'your-project-ref'
      
      setUrls({
        currentOrigin: window.location.origin,
        projectRef,
        supabaseUrl,
        redirectUrls: [
          `${window.location.origin}/auth/callback`,
          `${window.location.origin}/**`
        ],
        wildcardUrls: [
          `${window.location.origin}/*`,
          `${window.location.origin}/auth/*`
        ]
      })
    }
  }, [])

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

  const testNetworkConnection = async () => {
    setTestResults({ testing: true })
    
    try {
      // Test basic connectivity
      const response = await fetch('https://api.supabase.com/v1/projects', {
        method: 'HEAD',
        mode: 'no-cors'
      })
      
      // Test project connectivity
      const projectTest = await fetch(`${urls.supabaseUrl}/rest/v1/`, {
        method: 'HEAD',
        headers: {
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
        }
      })

      setTestResults({
        supabaseApi: 'reachable',
        projectApi: projectTest.ok ? 'reachable' : 'unreachable',
        network: 'good'
      })
    } catch (error) {
      setTestResults({
        supabaseApi: 'unreachable',
        projectApi: 'unreachable',
        network: 'poor',
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Card className="fixed top-4 right-4 w-[500px] max-h-[90vh] overflow-auto z-50 bg-purple-50 border-2 border-purple-500 dark:bg-purple-900/30 dark:border-purple-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-purple-800 flex items-center dark:text-purple-200">
          <RefreshCw className="w-4 h-4 mr-2" />
          Redirect URL Fixer
        </CardTitle>
      </CardHeader>
      <CardContent className="text-xs">
        
        <Tabs defaultValue="workarounds" className="w-full">
          <TabsList className="grid w-full grid-cols-3 dark:bg-gray-800">
            <TabsTrigger value="urls" className="dark:text-white dark:data-[state=active]:bg-gray-700">URLs</TabsTrigger>
            <TabsTrigger value="network" className="dark:text-white dark:data-[state=active]:bg-gray-700">Network</TabsTrigger>
            <TabsTrigger value="cli" className="dark:text-white dark:data-[state=active]:bg-gray-700">CLI</TabsTrigger>
          </TabsList>

          <TabsContent value="urls" className="space-y-3">
            <Alert>
              <Wifi className="h-4 w-4" />
              <AlertDescription className="text-xs dark:text-white">
                <strong className="dark:text-white">Dashboard Issue:</strong> Supabase dashboard sometimes fails to save redirect URLs. Try these workarounds:
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-blue-800 dark:text-blue-200">Method 1: Different Browser/Mode</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1 text-xs dark:text-white">
                  <li>Try Chrome Incognito mode</li>
                  <li>Try Firefox Private mode</li>
                  <li>Try Safari Private mode</li>
                  <li>Disable all browser extensions</li>
                </ol>
              </div>

              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-green-800 dark:text-green-200">Method 2: Network Change</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1 text-xs dark:text-white">
                  <li>Try mobile hotspot instead of WiFi</li>
                  <li>Try different WiFi network</li>
                  <li>Use VPN if available</li>
                  <li>Try from different location</li>
                </ol>
              </div>

              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-purple-800 dark:text-purple-200">Method 3: Dashboard Tricks</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1 text-xs dark:text-white">
                  <li>Clear browser cache for supabase.com</li>
                  <li>Log out and back into Supabase</li>
                  <li>Wait 5-10 minutes and try again</li>
                  <li>Try during off-peak hours</li>
                </ol>
              </div>

              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-orange-800 dark:text-orange-200">Method 4: Alternative URLs</strong>
                <p className="text-xs mt-1 dark:text-white">Try these alternative formats:</p>
                <div className="space-y-1 mt-2">
                  {urls.wildcardUrls?.map((url: string, index: number) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-1 rounded dark:bg-gray-700">
                      <code className="text-xs dark:text-white">{url}</code>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-5 w-5 p-0"
                        onClick={() => copyToClipboard(url, `alt-${index}`)}
                      >
                        {copied === `alt-${index}` ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="network" className="space-y-3">
            <Alert>
              <Terminal className="h-4 w-4" />
              <AlertDescription className="text-xs dark:text-white">
                <strong className="dark:text-white">Manual Configuration:</strong> If dashboard fails, you can configure via API or contact support.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-blue-800 dark:text-blue-200">Contact Supabase Support</strong>
                <p className="text-xs mt-1 dark:text-white">Send them this information:</p>
                <div className="bg-gray-50 p-2 rounded mt-2 text-xs font-mono dark:bg-gray-700">
                  <div>Project Ref: {urls.projectRef}</div>
                  <div>Site URL: {urls.currentOrigin}</div>
                  <div>Redirect URLs needed:</div>
                  {urls.redirectUrls?.map((url: string, index: number) => (
                    <div key={index}>- {url}</div>
                  ))}
                </div>
                <Button 
                  size="sm" 
                  className="mt-2"
                  onClick={() => copyToClipboard(`Project: ${urls.projectRef}\nSite URL: ${urls.currentOrigin}\nRedirect URLs:\n${urls.redirectUrls?.map((u: string) => `- ${u}`).join('\n')}`, 'support-info')}
                >
                  {copied === 'support-info' ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                  Copy Support Info
                </Button>
              </div>

              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-green-800 dark:text-green-200">Temporary Workaround</strong>
                <p className="text-xs mt-1 dark:text-white">Use a broader wildcard temporarily:</p>
                <div className="flex items-center justify-between bg-gray-50 p-2 rounded mt-2 dark:bg-gray-700">
                  <code className="text-xs dark:text-white">{urls.currentOrigin}/**</code>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-5 w-5 p-0"
                    onClick={() => copyToClipboard(`${urls.currentOrigin}/**`, 'wildcard')}
                  >
                    {copied === 'wildcard' ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                  </Button>
                </div>
                <p className="text-xs mt-1 text-orange-600 dark:text-orange-200">⚠️ This allows all paths - tighten security later</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="cli" className="space-y-3">
            <Alert>
              <Terminal className="h-4 w-4" />
              <AlertDescription className="text-xs dark:text-white">
                <strong className="dark:text-white">Supabase CLI:</strong> Alternative method using command line tools.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-blue-800 dark:text-blue-200">Install Supabase CLI</strong>
                <div className="bg-gray-900 text-green-400 p-2 rounded mt-2 text-xs font-mono dark:bg-gray-700">
                  npm install -g supabase
                </div>
                <Button 
                  size="sm" 
                  className="mt-2"
                  onClick={() => copyToClipboard('npm install -g supabase', 'cli-install')}
                >
                  {copied === 'cli-install' ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                  Copy Command
                </Button>
              </div>

              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-green-800 dark:text-green-200">Login and Link Project</strong>
                <div className="bg-gray-900 text-green-400 p-2 rounded mt-2 text-xs font-mono space-y-1 dark:bg-gray-700">
                  <div>supabase login</div>
                  <div>supabase link --project-ref {urls.projectRef}</div>
                </div>
                <Button 
                  size="sm" 
                  className="mt-2"
                  onClick={() => copyToClipboard(`supabase login\nsupabase link --project-ref ${urls.projectRef}`, 'cli-login')}
                >
                  {copied === 'cli-login' ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                  Copy Commands
                </Button>
              </div>

              <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
                <strong className="text-purple-800 dark:text-purple-200">Note</strong>
                <p className="text-xs mt-1 dark:text-white">CLI method requires service role key and is more complex. Dashboard method is preferred when working.</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="test" className="space-y-3">
            <Alert>
              <Wifi className="h-4 w-4" />
              <AlertDescription className="text-xs dark:text-white">
                <strong className="dark:text-white">Network Test:</strong> Check if the issue is network-related.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <Button onClick={testNetworkConnection} className="w-full" size="sm">
                <RefreshCw className="w-3 h-3 mr-2" />
                Test Network Connection
              </Button>

              {testResults.testing && (
                <div className="text-center">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs mt-1">Testing connection...</p>
                </div>
              )}

              {testResults.network && (
                <div className="bg-white p-3 rounded border">
                  <strong className="text-blue-800">Test Results:</strong>
                  <div className="mt-2 space-y-1 text-xs">
                    <div>Supabase API: <span className={testResults.supabaseApi === 'reachable' ? 'text-green-600' : 'text-red-600'}>{testResults.supabaseApi}</span></div>
                    <div>Project API: <span className={testResults.projectApi === 'reachable' ? 'text-green-600' : 'text-red-600'}>{testResults.projectApi}</span></div>
                    <div>Network: <span className={testResults.network === 'good' ? 'text-green-600' : 'text-red-600'}>{testResults.network}</span></div>
                    {testResults.error && <div className="text-red-600">Error: {testResults.error}</div>}
                  </div>
                </div>
              )}

              <div className="bg-white p-3 rounded border">
                <strong className="text-orange-800">Quick Test URLs</strong>
                <p className="text-xs mt-1">Try these in browser to test connectivity:</p>
                <div className="space-y-1 mt-2">
                  <div className="flex items-center justify-between bg-gray-50 p-1 rounded">
                    <code className="text-xs">supabase.com</code>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-5 w-5 p-0"
                      onClick={() => window.open('https://supabase.com', '_blank')}
                    >
                      🔗
                    </Button>
                  </div>
                  <div className="flex items-center justify-between bg-gray-50 p-1 rounded">
                    <code className="text-xs">{urls.projectRef}.supabase.co</code>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-5 w-5 p-0"
                      onClick={() => window.open(`https://${urls.projectRef}.supabase.co`, '_blank')}
                    >
                      🔗
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="mt-4 p-3 bg-yellow-50 rounded border border-yellow-200">
          <strong className="text-yellow-800 text-xs">🎯 Recommended Order:</strong>
          <ol className="list-decimal list-inside text-xs mt-1 space-y-1 text-yellow-700">
            <li>Try Chrome Incognito mode first</li>
            <li>If that fails, try mobile hotspot</li>
            <li>If still failing, use the wildcard workaround</li>
            <li>Contact Supabase support with the info above</li>
          </ol>
        </div>

      </CardContent>
    </Card>
  )
}
