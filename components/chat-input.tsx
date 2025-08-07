import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Send, Paperclip, Loader2, X, ImageIcon, Sparkles } from 'lucide-react'
import { AIModel } from '@/app/page'
import FilePreview from './file-preview'

interface ChatInputProps {
  onSendMessage: (content: string, file?: File) => void
  currentModel: AIModel
}

export default function ChatInput({ onSendMessage, currentModel }: ChatInputProps) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() && !selectedFile) return

    console.log('🚀 Chat input submit:', {
      input: input.slice(0, 50) + '...',
      hasFile: !!selectedFile,
      fileType: selectedFile?.type
    })

    setIsLoading(true)
            await onSendMessage(input, selectedFile || undefined)
    setInput('')
    setSelectedFile(null)
    setIsLoading(false)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Check file type and size
      const maxSize = 20 * 1024 * 1024 // 20MB (Gemini limit)
      if (file.size > maxSize) {
        alert('File size must be less than 20MB')
        return
      }
      
      // For now, focus on image support for Gemini vision
      const allowedTypes = ['image/']
      if (!allowedTypes.some(type => file.type.startsWith(type))) {
        alert('Only image files are supported for AI analysis')
        return
      }
      
      setSelectedFile(file)
      
      if (file.type.startsWith('image/')) {
        if (!input.trim()) {
          setInput('What do you see in this image?')
        }
      }
    }
  }

  const removeFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const isImageFile = selectedFile?.type.startsWith('image/')


  // Determine the current mode and model
  const getCurrentMode = () => {
    if (isImageFile) {
      return {
        mode: 'Image Analysis',
        model: 'Gemini Vision',
        color: 'blue',
        icon: ImageIcon
      }
    } else {
      const modelNames: { [key: string]: string } = {
        'gemini-1.5-flash': '🚀 Gemini 1.5 Flash',
        'gemini-1.5-pro': '⚡ Gemini 1.5 Pro',
        'gemini-pro': '🤖 Gemini Pro',
        'gemini-vision': '👁️ Gemini Vision',
        'claude-3-sonnet': '🧠 Claude 3 Sonnet',
        'gpt-4': '💡 GPT-4'
      }
      
      return {
        mode: 'Text Chat',
        model: modelNames[currentModel] || '🤖 AI Model',
        color: 'gray',
        icon: Send
      }
    }
  }

  const currentMode = getCurrentMode()

  return (
    <div className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4">
      {selectedFile && (
        <div className="mb-3 p-3 bg-gray-50 rounded-lg border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <FilePreview
                fileUrl={URL.createObjectURL(selectedFile)}
                fileName={selectedFile.name}
                size="sm"
              />
              <div>
                <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-xs text-gray-500">
                  {(selectedFile.size / 1024 / 1024).toFixed(1)} MB
                  {isImageFile && ' • Ready for AI analysis'}
                </p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={removeFile}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          
          {isImageFile && (
            <div className="bg-blue-50 p-2 rounded border border-blue-200">
              <div className="flex items-center space-x-2">
                <ImageIcon className="w-4 h-4 text-blue-600" />
                <p className="text-xs text-blue-800">
                  <strong>Image Analysis Mode:</strong> Gemini will analyze your image along with your text prompt.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
      
      <div className="flex items-center justify-end mb-3">
        <div className="flex items-center space-x-2">
          <currentMode.icon className={`w-3 h-3 text-${currentMode.color}-600`} />
          <span className={`text-xs px-2 py-1 rounded transition-colors text-${currentMode.color}-700 bg-${currentMode.color}-100`}>
            {currentMode.model}
          </span>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isImageFile 
                ? "Ask me about this image..." 
                : "Type your message..."
            }
            disabled={isLoading}
          />
          {isImageFile && (
            <div className="text-xs text-gray-600">
              <strong>💡 Try asking:</strong> "What do you see?", "Describe this image", "What's happening here?", or ask specific questions about the image content.
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
          >
            <Paperclip className="w-4 h-4" />
          </Button>
          
          <Button
            type="submit"
            disabled={(!input.trim() && !selectedFile) || isLoading}
            className={`flex-1 ${
              isImageFile 
                ? 'bg-blue-500 hover:bg-blue-600'
                : 'bg-gray-500 hover:bg-gray-600'
            }`}
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                {isImageFile ? (
                  <>
                    <ImageIcon className="w-4 h-4 mr-2" />
                    Analyze Image
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send
                  </>
                )}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
