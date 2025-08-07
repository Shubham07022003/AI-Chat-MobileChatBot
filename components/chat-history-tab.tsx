import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { MessageSquare, Play, Copy } from 'lucide-react'
import { Chat } from '@/app/page'

interface ChatHistoryTabProps {
  chats: Chat[]
  loading?: boolean
  onResumeChat: (chatId: string) => void
  onUseChatAsPrompt: (chatId: string) => void
}

export default function ChatHistoryTab({ chats, loading, onResumeChat, onUseChatAsPrompt }: ChatHistoryTabProps) {
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400">Loading chat history...</p>
        </div>
      </div>
    )
  }

  if (chats.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No chat history</h3>
          <p className="text-gray-500 dark:text-gray-400">Start a conversation to see your chat history here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Chat History</h2>
      
      <div className="space-y-3">
        {chats.map((chat) => (
          <Card key={chat.id} className="border border-gray-200 dark:border-gray-700">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-2">
                  {chat.title}
                </h3>
                <span className="text-xs text-gray-500 dark:text-gray-400 ml-2 whitespace-nowrap">
                  {chat.timestamp instanceof Date 
                    ? chat.timestamp.toLocaleDateString()
                    : new Date(chat.timestamp).toLocaleDateString()
                  }
                </span>
              </div>
              
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                {chat.messages.length} message{chat.messages.length !== 1 ? 's' : ''}
              </p>
              
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onResumeChat(chat.id)}
                  className="flex-1"
                >
                  <Play className="w-3 h-3 mr-1" />
                  Resume
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onUseChatAsPrompt(chat.id)}
                  className="flex-1"
                >
                  <Copy className="w-3 h-3 mr-1" />
                  Use as Prompt
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
