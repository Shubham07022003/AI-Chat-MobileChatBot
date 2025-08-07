import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, LogOut, MessageSquare, History, Image, Crown, User, Sparkles, Moon, Sun } from 'lucide-react'
import { AIModel } from '@/app/page'
import { useAuth } from '@/contexts/auth-context'

interface TopNavProps {
  user: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  currentModel: AIModel
  onModelChange: (model: AIModel) => void
  onNewChat: () => void
  currentScreen: 'chat' | 'history' | 'images'
  onScreenChange: (screen: 'chat' | 'history' | 'images') => void
  isGuest?: boolean
  isDarkMode: boolean
  onToggleDarkMode: () => void
}

export default function TopNav({ 
  user, 
  currentModel, 
  onModelChange, 
  onNewChat,
  currentScreen,
  onScreenChange,
  isGuest = false,
  isDarkMode,
  onToggleDarkMode
}: TopNavProps) {
  const { signOut, upgradeFromGuest } = useAuth()


  const handleLogout = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const handleUpgrade = async (provider: 'google' | 'github') => {
    try {
      await upgradeFromGuest(provider)
    } catch (error) {
      console.error('Error upgrading account:', error)
    }
  }

  return (
    <div className="sticky top-0 z-50 border-b p-4 shadow-sm backdrop-blur-sm bg-white/95 dark:bg-gray-900/95 border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">AI</span>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-300">AI Chat</h1>
            {isGuest && (
              <p className="text-xs text-orange-600 flex items-center">
                <User className="w-3 h-3 mr-1" />
                Guest Mode
              </p>
            )}
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={onToggleDarkMode}>
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          <Avatar className="w-8 h-8">
            <AvatarImage 
              src={user.avatar || "/placeholder.svg"} 
              alt={user.name}
              className="object-cover"
            />
            <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-semibold">
              {isGuest ? <User className="w-4 h-4" /> : user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
      
      {isGuest && (
        <div className="mb-3 p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-semibold text-green-800 mb-1">🎯 Upgrade to Premium</p>
              <p className="text-xs text-green-700">Save chats • Sync devices • Full features</p>
            </div>
            <div className="flex gap-1">
              <Button 
                size="sm" 
                variant="outline"
                className="h-7 text-xs px-2 bg-white border-green-300 text-green-700 hover:bg-green-100 font-medium"
                onClick={() => handleUpgrade('google')}
              >
                <Crown className="w-3 h-3 mr-1" />
                Google
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                className="h-7 text-xs px-2 bg-white border-blue-300 text-blue-700 hover:bg-blue-100 font-medium"
                onClick={() => handleUpgrade('github')}
              >
                <Crown className="w-3 h-3 mr-1" />
                GitHub
              </Button>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Select value={currentModel} onValueChange={(value: AIModel) => onModelChange(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gemini-1.5-flash">🚀 Gemini 1.5 Flash</SelectItem>
              <SelectItem value="gemini-1.5-pro">⚡ Gemini 1.5 Pro</SelectItem>
              <SelectItem value="gemini-pro">🤖 Gemini Pro</SelectItem>
              <SelectItem value="gemini-vision">👁️ Gemini Vision</SelectItem>
              <SelectItem value="claude-3-sonnet">🧠 Claude 3 Sonnet</SelectItem>
              <SelectItem value="gpt-4">💡 GPT-4</SelectItem>
            </SelectContent>
          </Select>
          

        </div>
        
        <Button onClick={onNewChat} size="sm" className="bg-blue-500 hover:bg-blue-600">
          <Plus className="w-4 h-4 mr-1" />
          New Chat
        </Button>
      </div>
      
      <div className="flex items-center justify-center mt-3 space-x-1">
        <Button
          variant={currentScreen === 'chat' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onScreenChange('chat')}
          className="flex-1"
        >
          <MessageSquare className="w-4 h-4 mr-1" />
          Chat
        </Button>
        <Button
          variant={currentScreen === 'history' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onScreenChange('history')}
          className="flex-1"
        >
          <History className="w-4 h-4 mr-1" />
          History
        </Button>
        <Button
          variant={currentScreen === 'images' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onScreenChange('images')}
          className="flex-1"
        >
          <Image className="w-4 h-4 mr-1" />
          Images
        </Button>
      </div>
      
      {/* AI Models Info */}
      <div className="mt-2 text-xs text-center text-gray-500">
        <span>💬 Multiple AI models available</span>
        <span className="ml-2">🔄 Switch models anytime</span>
      </div>
    </div>
  )
}
