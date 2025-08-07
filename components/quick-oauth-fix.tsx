'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Copy, Check, Zap, AlertTriangle } from 'lucide-react'

export default function QuickOAuthFix() {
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

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Card className="fixed bottom-4 left-4 w-80 z-50 bg-green-50 border-2 border-green-500 dark:bg-green-900/30 dark:border-green-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-green-800 flex items-center dark:text-green-200">
          <Zap className="w-4 h-4 mr-2" />
          Quick Fix - Try This First
        </CardTitle>
      </CardHeader>
      <CardContent className="text-xs space-y-3">
        
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-xs dark:text-white">
            <strong className="dark:text-white">Dashboard failing?</strong> Try this single wildcard URL instead of multiple specific URLs.
          </AlertDescription>
        </Alert>

        <div className="space-y-2">
          <div>
            <strong className="text-green-800 dark:text-green-200">1. Go to Supabase Dashboard</strong>
            <p className="text-xs text-gray-600 dark:text-gray-300">Authentication → URL Configuration → Redirect URLs</p>
          </div>

          <div>
            <strong className="text-green-800 dark:text-green-200">2. Add this ONE URL:</strong>
            <div className="bg-white p-2 rounded border mt-1 dark:bg-gray-800 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <code className="text-xs font-mono break-all">{currentOrigin}/*</code>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  className="ml-2 h-5 w-5 p-0"
                  onClick={() => copyToClipboard(`${currentOrigin}/*`, 'wildcard')}
                >
                  {copied === 'wildcard' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </Button>
              </div>
            </div>
          </div>

          <div>
            <strong className="text-green-800 dark:text-green-200">3. Save and Test</strong>
            <p className="text-xs text-gray-600 dark:text-gray-300">This allows all paths under your domain</p>
          </div>
        </div>

        <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
          <p className="text-xs text-yellow-800">
            <strong>⚠️ Security Note:</strong> This is more permissive than needed. After OAuth works, you can try to add specific URLs again later.
          </p>
        </div>

        <div className="bg-blue-50 p-2 rounded border border-blue-200">
          <p className="text-xs text-blue-800">
            <strong>💡 Why this works:</strong> The `/**` wildcard catches all callback URLs, bypassing the need for specific path matching.
          </p>
        </div>

      </CardContent>
    </Card>
  )
}
