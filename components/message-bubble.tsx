import { Message } from '@/app/page'
import FilePreview from './file-preview'

interface MessageBubbleProps {
  message: Message
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[80%] ${isUser ? 'order-2' : 'order-1'}`}>
        <div
          className={`rounded-2xl px-4 py-2 ${
            isUser
              ? 'bg-blue-500 text-white rounded-br-sm'
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white rounded-bl-sm'
          }`}
        >
          {message.fileUrl && (
            <div className="mb-2">
              <FilePreview
                fileUrl={message.fileUrl}
                fileName={message.fileName}
                fileType={message.fileType}
                size="sm"
              />
            </div>
          )}
          
          {message.imageUrl && (
            <div className="mb-2">
              <img
                src={message.imageUrl || "/placeholder.svg"}
                alt="Generated image"
                className="rounded-lg max-w-full h-auto"
              />
            </div>
          )}
          
          <p className="text-sm leading-relaxed">{message.content}</p>
        </div>
        
        <div className={`text-xs text-gray-500 dark:text-gray-400 mt-1 ${isUser ? 'text-right' : 'text-left'}`}>
          {message.timestamp instanceof Date 
            ? message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        </div>
      </div>
      
      {!isUser && (
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-2 mt-1 order-0">
          <span className="text-white text-xs font-bold">AI</span>
        </div>
      )}
    </div>
  )
}
