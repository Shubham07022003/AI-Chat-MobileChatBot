import { useEffect, useRef, useState } from 'react'
import { MessageSquare, Loader2, Sparkles, ImageIcon } from 'lucide-react'
import MessageBubble from './message-bubble'
import ChatInput from './chat-input'
import { Chat, Message, AIModel } from '@/app/page'

interface ChatScreenProps {
  chat: Chat | undefined
  currentModel: AIModel
  onAddMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void
}

export default function ChatScreen({ chat, currentModel, onAddMessage }: ChatScreenProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [chat?.messages])

  const handleSendMessage = async (content: string, file?: File) => {
    if (!chat) return

    console.log('💬 Chat screen - handling message:', {
      content: content.slice(0, 50) + '...',
      hasFile: !!file,
      fileType: file?.type,
      contentLength: content.length
    })

    // Add user message
    onAddMessage({
      role: 'user',
      content,
      fileUrl: file ? URL.createObjectURL(file) : undefined,
      fileName: file?.name,
      fileType: file?.type
    })

    // Handle AI response
    try {
      // TEXT CHAT OR IMAGE ANALYSIS MODE - Use AI
      console.log('💬 Using AI for text/analysis...')
      
      const { AIService } = await import('@/lib/ai-service')
      
      // Determine model based on file type
      const modelToUse = file && file.type.startsWith('image/') ? 'gemini-vision' : currentModel
      
      console.log('Using AI model:', modelToUse, file ? 'for image analysis' : 'for text generation')
      
      const textResult = await AIService.generateResponse(
        content,
        modelToUse,
        chat.messages,
        file
      )
      
      // Add AI response
      onAddMessage({
        role: 'assistant',
        content: textResult.content || 'Sorry, I could not generate a response at this time. Please try again.'
      })
      
      if (textResult.error) {
        console.warn('AI response generated with fallback:', textResult.error)
      } else {
        console.log('✅ AI response generated successfully')
      }
    } catch (error) {
      console.error('❌ Error processing request:', error)
      
      // Add error message
      onAddMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error while processing your request. Please check the browser console for details and try again.'
      })
    }
  }

  if (!chat) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No chat selected</h3>
          <p className="text-gray-500">Start a new conversation to begin chatting with AI</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">

      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {chat.messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-xl">AI</span>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Start a conversation</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">Chat with AI models and analyze images</p>
            
            <div className="grid grid-cols-1 gap-3 max-w-sm mx-auto">
              <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg border border-blue-200 dark:border-blue-800 text-left">
                <div className="flex items-center mb-2">
                  <ImageIcon className="w-4 h-4 text-blue-600 dark:text-blue-400 mr-2" />
                  <h4 className="font-medium text-blue-900 dark:text-blue-200">Image Analysis</h4>
                </div>
                <p className="text-xs text-blue-800 dark:text-blue-300">Upload an image and ask "What do you see?"</p>
              </div>
              

              
              <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 text-left">
                <div className="flex items-center mb-2">
                  <MessageSquare className="w-4 h-4 text-gray-600 dark:text-gray-400 mr-2" />
                  <h4 className="font-medium text-gray-900 dark:text-white">Text Chat</h4>
                </div>
                <p className="text-xs text-gray-800 dark:text-gray-300">Ask questions, get help, or have a conversation</p>
              </div>
            </div>
          </div>
        ) : (
          chat.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <ChatInput onSendMessage={handleSendMessage} currentModel={currentModel} />
    </div>
  )
}
