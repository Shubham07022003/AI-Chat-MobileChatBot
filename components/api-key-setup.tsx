'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, ExternalLink, Key, CheckCircle, XCircle, Loader2 } from 'lucide-react'

export default function ApiKeySetup() {
  const [showApiKey, setShowApiKey] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [isConfigured, setIsConfigured] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  useEffect(() => {
    // Check if API key is configured
    const configured = !!(process.env.NEXT_PUBLIC_GEMINI_API_KEY && process.env.NEXT_PUBLIC_GEMINI_API_KEY.length > 0)
    setIsConfigured(configured)
    
    if (configured) {
      setApiKey(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '')
    }
  }, [])

  const testApiKey = async () => {
    if (!apiKey.trim()) {
      setTestResult({ success: false, message: 'Please enter an API key' })
      return
    }

    setTesting(true)
    setTestResult(null)

    try {
      // Use the updated test method
      const { GeminiService } = await import('@/lib/gemini-service')
      const result = await GeminiService.testApiKey(apiKey)
      setTestResult(result)
    } catch (error: any) {
      console.error('API key test failed:', error)
      setTestResult({ 
        success: false, 
        message: `Test failed: ${error.message || 'Unknown error'}` 
      })
    } finally {
      setTesting(false)
    }
  }

  if (process.env.NODE_ENV !== 'development') {
    return null
  }

  return (
    <Card className="fixed bottom-4 right-4 w-96 z-50 bg-blue-50 border-2 border-blue-500 dark:bg-blue-900/30 dark:border-blue-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm text-blue-800 flex items-center dark:text-blue-200">
          <Key className="w-4 h-4 mr-2" />
          Gemini API Configuration
          {isConfigured ? (
            <CheckCircle className="w-4 h-4 ml-2 text-green-500" />
          ) : (
            <XCircle className="w-4 h-4 ml-2 text-red-500" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        
        <Alert>
          <Key className="h-4 w-4" />
          <AlertDescription className="text-xs">
            {isConfigured ? (
              <span className="text-green-700 dark:text-green-300">
                <strong>✅ Configured:</strong> Gemini API key is set up and ready to use.
              </span>
            ) : (
              <span className="text-orange-700 dark:text-orange-300">
                <strong>⚠️ Not Configured:</strong> Add your Gemini API key to enable AI responses.
              </span>
            )}
          </AlertDescription>
        </Alert>

        {!isConfigured && (
          <div className="space-y-3">
            <div>
              <Label htmlFor="api-key" className="text-sm font-medium">
                Gemini API Key
              </Label>
              <div className="relative mt-1">
                <Input
                  id="api-key"
                  type={showApiKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIza..."
                  className="pr-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowApiKey(!showApiKey)}
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <Button 
              onClick={testApiKey} 
              disabled={testing || !apiKey.trim()}
              className="w-full"
              size="sm"
            >
              {testing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                'Test API Key'
              )}
            </Button>

            {testResult && (
              <Alert variant={testResult.success ? 'default' : 'destructive'}>
                {testResult.success ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                <AlertDescription className="text-xs">
                  {testResult.message}
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}

        <div className="space-y-2">
          <div className="bg-white p-3 rounded border dark:bg-gray-800 dark:border-gray-700">
            <strong className="text-blue-800 text-sm dark:text-blue-200">How to get API key:</strong>
            <ol className="list-decimal list-inside text-xs mt-2 space-y-1 text-blue-700 dark:text-blue-300">
              <li>Go to Google AI Studio</li>
              <li>Create or select a project</li>
              <li>Generate an API key</li>
              <li>Add to .env.local as NEXT_PUBLIC_GEMINI_API_KEY</li>
            </ol>
            <Button 
              size="sm" 
              variant="outline"
              className="mt-2 w-full"
              onClick={() => window.open('https://aistudio.google.com/app/apikey', '_blank')}
            >
              <ExternalLink className="w-3 h-3 mr-2" />
              Get API Key
            </Button>
          </div>

          <div className="bg-yellow-50 p-3 rounded border border-yellow-200">
            <strong className="text-yellow-800 text-xs">Environment Setup:</strong>
            <div className="bg-gray-900 text-green-400 p-2 rounded mt-2 text-xs font-mono">
              NEXT_PUBLIC_GEMINI_API_KEY=your_api_key_here
            </div>
            <p className="text-xs text-yellow-700 mt-1">
              Add this to your .env.local file and restart the development server.
            </p>
          </div>

          <div className="bg-green-50 p-3 rounded border border-green-200">
            <strong className="text-green-800 text-sm">Model Info:</strong>
            <p className="text-xs text-green-700 mt-1">
              Now using <strong>gemini-1.5-flash</strong> - the latest and most capable Gemini model with vision capabilities.
            </p>
          </div>
        </div>

        {isConfigured && (
          <div className="bg-green-50 p-3 rounded border border-green-200">
            <strong className="text-green-800 text-sm">✅ Ready to use!</strong>
            <p className="text-xs text-green-700 mt-1">
              Your chatbot is now connected to Gemini 1.5 Flash. Try asking questions or uploading images for analysis.
            </p>
          </div>
        )}

      </CardContent>
    </Card>
  )
}
