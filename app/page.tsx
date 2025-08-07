'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { SupabaseService } from '@/lib/supabase-service'
import { GuestDataService } from '@/lib/guest-data-service'
import { GuestUserService } from '@/lib/guest-user'
import LoginScreen from '@/components/login-screen'
import TopNav from '@/components/top-nav'
import ChatScreen from '@/components/chat-screen'
import ChatHistoryTab from '@/components/chat-history-tab'
import ImageLibrary from '@/components/image-library'




export type Message = {
  id: string
  role: 'user' | 'assistant'
  timestamp: Date
  content: string
  fileUrl?: string
  fileName?: string
  fileType?: string
  imageUrl?: string
}

export type Chat = {
  id: string
  title: string
  timestamp: Date
  messages: Message[]
}

export type AIModel = 'gemini-pro' | 'gemini-vision' | 'gemini-1.5-pro' | 'gemini-1.5-flash' | 'claude-3-sonnet' | 'gpt-4'

export default function App() {
  const { user, profile, loading, isGuest } = useAuth()
  const [currentScreen, setCurrentScreen] = useState<'chat' | 'history' | 'images'>('chat')
  const [currentModel, setCurrentModel] = useState<AIModel>('gemini-pro')
  const [chats, setChats] = useState<Chat[]>([])
  const [currentChatId, setCurrentChatId] = useState<string | null>(null)
  const [generatedImages, setGeneratedImages] = useState<Array<{
    id: string
    url: string
    prompt: string
    timestamp: Date
  }>>([])
  const [loadingChats, setLoadingChats] = useState(false)
  const [appReady, setAppReady] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)

  // Load user data when authenticated
  useEffect(() => {
    if (user && profile) {
      console.log(`✅ User authenticated (${isGuest ? 'guest' : 'real'}), loading data for:`, profile.email)
      if (isGuest) {
        loadGuestData()
      } else {
        loadUserChats()
        loadGeneratedImages()
      }
      setAppReady(true)
    } else if (!loading && !user) {
      setAppReady(true)
    }
  }, [user, profile, loading, isGuest])

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode)
  }

  const loadGuestData = () => {
    console.log('📚 Loading guest data...')
    const guestChats = GuestDataService.getChats()
    const guestImages = GuestDataService.getGeneratedImages()
    
    setChats(guestChats)
    setGeneratedImages(guestImages)
    console.log(`✅ Loaded ${guestChats.length} guest chats and ${guestImages.length} images`)
  }

  const loadUserChats = async () => {
    if (!user || isGuest) return
    
    setLoadingChats(true)
    try {
      console.log('📚 Loading chats for user:', user.email)
      const { data: chatsData, error } = await SupabaseService.getUserChats(user.id)
      if (error) throw error

      const chatsWithMessages = await Promise.all(
        (chatsData || []).map(async (chat) => {
          const { data: messagesData } = await SupabaseService.getChatMessages(chat.id)
          return {
            id: chat.id,
            title: chat.title,
            timestamp: new Date(chat.updated_at), // Ensure Date object
            messages: (messagesData || []).map(msg => ({
              id: msg.id,
              content: msg.content,
              role: msg.role as 'user' | 'assistant',
              timestamp: new Date(msg.created_at), // Ensure Date object
              imageUrl: msg.image_url || undefined,
              fileUrl: msg.file_url || undefined,
              fileName: msg.file_name || undefined
            }))
          }
        })
      )

      setChats(chatsWithMessages)
      console.log(`✅ Loaded ${chatsWithMessages.length} chats`)
    } catch (error) {
      console.error('❌ Error loading chats:', error)
    } finally {
      setLoadingChats(false)
    }
  }

  const loadGeneratedImages = async () => {
    if (!user || isGuest) return

    try {
      const { data, error } = await SupabaseService.getUserGeneratedImages(user.id)
      if (error) throw error

      setGeneratedImages((data || []).map(img => ({
        id: img.id,
        url: img.url,
        prompt: img.prompt,
        timestamp: new Date(img.created_at) // Ensure Date object
      })))
    } catch (error) {
      console.error('Error loading generated images:', error)
    }
  }

  const createNewChat = async () => {
    console.log('🆕 [1/4] Starting new chat creation...', { 
      user: user?.email || 'No user', 
      userId: user?.id || 'No user ID',
      isGuest, 
      profile: profile?.email || 'No profile',
      profileId: profile?.id || 'No profile ID',
      hasAuth: !!user
    })
    
    if (isGuest) {
      try {
        console.log('👤 [2/4] Creating guest chat...')
        const newChat = GuestDataService.createChat('New Chat')
        console.log('📝 Guest chat created locally:', newChat.id)
        
        // Update UI state
        setChats(prev => [newChat, ...prev])
        setCurrentChatId(newChat.id)
        setCurrentScreen('chat')
        
        console.log('✅ [4/4] Guest chat creation complete')
        return
      } catch (error) {
        console.error('❌ Guest chat creation failed:', error)
        alert('Failed to create guest chat. Please try again.')
        return
      }
    }

    // For authenticated users
    if (!user || !user.id) {
      const errorMsg = '❌ No authenticated user found. User state:' + JSON.stringify({ user, isGuest })
      console.error(errorMsg)
      alert('Please sign in to create a new chat')
      return
    }

    try {
      console.log('🔐 [2/4] Creating chat in database for user:', user.id)
      const { data, error } = await SupabaseService.createChat(user.id, 'New Chat')
      
      if (error) {
        const errorObj = error as { message?: string; details?: string; hint?: string; code?: string }
        console.error('❌ [3/4] Supabase error response:', {
          message: errorObj.message || 'No error message',
          details: errorObj.details || 'No details',
          hint: errorObj.hint || 'No hint',
          code: errorObj.code || 'No error code'
        })
        throw error
      }

      if (!data) {
        const errorMsg = '❌ [3/4] No data returned from Supabase createChat'
        console.error(errorMsg)
        throw new Error(errorMsg)
      }

      console.log('📝 [3/4] Chat created in database:', data)
      
      const newChat: Chat = {
        id: data.id,
        title: data.title || 'New Chat',
        timestamp: new Date(data.created_at || new Date().toISOString()),
        messages: []
      }

      console.log('✅ Chat created, adding to UI:', newChat.id)
      setChats(prev => [newChat, ...prev])
      setCurrentChatId(newChat.id)
      setCurrentScreen('chat')
      
      // Refresh chats list to ensure consistency
      if (user) {
        const { data: userChats } = await SupabaseService.getUserChats(user.id)
        if (userChats) {
          const formattedChats = userChats.map(chat => ({
            id: chat.id,
            title: chat.title,
            timestamp: new Date(chat.created_at || new Date().toISOString()),
            messages: []
          }))
          setChats(formattedChats)
        }
      }
      
      console.log('✅ Chat creation and UI update complete')
    } catch (error) {
      console.error('❌ Error creating chat:', error)
      alert('Failed to create chat. Please check your connection and try again.')
    }
  }

  const getCurrentChat = () => {
    return chats.find(chat => chat.id === currentChatId)
  }

  const addMessage = async (message: Omit<Message, 'id' | 'timestamp'>) => {
    if (!currentChatId || !user) return

    try {
      if (isGuest) {
        // Handle guest user messages
        const newMessage = GuestDataService.addMessage(currentChatId, message)
        
        // Update local state
        setChats(prev => prev.map(chat => 
          chat.id === currentChatId 
            ? { 
                ...chat, 
                messages: [...chat.messages, newMessage],
                title: chat.messages.length === 0 ? message.content.slice(0, 30) + '...' : chat.title,
                timestamp: new Date()
              }
            : chat
        ))

        // Update chat title if it's the first message
        if (getCurrentChat()?.messages.length === 0) {
          GuestDataService.updateChat(currentChatId, { 
            title: message.content.slice(0, 30) + '...',
            timestamp: new Date()
          })
        }
      } else {
        // Handle authenticated user messages (existing logic)
        let fileUrl = message.fileUrl
        if (message.fileUrl && message.fileUrl.startsWith('blob:')) {
          const response = await fetch(message.fileUrl)
          const file = await response.blob()
          const fileName = message.fileName || 'uploaded-file'
          const filePath = `${user.id}/${currentChatId}/${Date.now()}-${fileName}`
          
          const { data: uploadData, error: uploadError } = await SupabaseService.uploadFile(
            new File([file], fileName),
            'chat-files',
            filePath
          )
          
          if (!uploadError && uploadData) {
            fileUrl = SupabaseService.getPublicUrl('chat-files', uploadData.path)
          }
        }

        const { data, error } = await SupabaseService.addMessage({
          chat_id: currentChatId,
          role: message.role,
          content: message.content,
          file_url: fileUrl || null,
          file_name: message.fileName || null,
          image_url: message.imageUrl || null
        })

        if (error) throw error

        const newMessage: Message = {
          id: data.id,
          content: data.content,
          role: data.role as 'user' | 'assistant',
          timestamp: new Date(data.created_at),
          imageUrl: data.image_url || undefined,
          fileUrl: data.file_url || undefined,
          fileName: data.file_name || undefined
        }

        setChats(prev => prev.map(chat => 
          chat.id === currentChatId 
            ? { 
                ...chat, 
                messages: [...chat.messages, newMessage],
                title: chat.messages.length === 0 ? message.content.slice(0, 30) + '...' : chat.title
              }
            : chat
        ))

        if (getCurrentChat()?.messages.length === 0) {
          await SupabaseService.updateChatTitle(currentChatId, message.content.slice(0, 30) + '...')
        }
      }
    } catch (error) {
      console.error('Error adding message:', error)
    }
  }



  const resumeChat = (chatId: string) => {
    setCurrentChatId(chatId)
    setCurrentScreen('chat')
  }

  const useChatAsPrompt = async (chatId: string) => {
    const chat = chats.find(c => c.id === chatId)
    if (!chat) return

    await createNewChat()
    
    setTimeout(() => {
      const contextMessage = `Previous conversation context: ${chat.messages.map(m => `${m.role}: ${m.content}`).join('\n')}`
      addMessage({
        role: 'assistant',
        content: 'I\'ve loaded the previous conversation as context. How can I help you continue?'
      })
    }, 500)
  }

  // Show loading screen while auth is initializing
  if (!appReady) {
    return (
      <div className="h-screen bg-gray-50 flex items-center justify-center max-w-md mx-auto">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white text-2xl font-bold">AI</span>
          </div>
          <p className="text-gray-600">
            {loading ? 'Loading...' : 'Initializing app...'}
          </p>
        </div>
      </div>
    )
  }

  // Show login screen if not authenticated
  if (!user || !profile) {
    return (
      <LoginScreen />
    )
  }

  // Show main app if authenticated (including guest users)
  return (
    <div className={`h-screen flex flex-col max-w-md mx-auto relative ${isDarkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      <TopNav
        user={{
          id: profile.id,
          name: profile.full_name || profile.email,
          email: profile.email,
          avatar: profile.avatar_url || undefined
        }}
        currentModel={currentModel}
        onModelChange={setCurrentModel}
        onNewChat={createNewChat}
        currentScreen={currentScreen}
        onScreenChange={setCurrentScreen}
        isGuest={isGuest}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
      />
      
      <div className="flex-1 overflow-y-auto bg-white dark:bg-gray-800 no-scrollbar">
        {currentScreen === 'chat' && (
          <ChatScreen
            chat={getCurrentChat()}
            currentModel={currentModel}
            onAddMessage={addMessage}
          />
        )}
        
        {currentScreen === 'history' && (
          <ChatHistoryTab
            chats={chats.filter(c => c.id !== currentChatId)}
            loading={loadingChats}
            onResumeChat={resumeChat}
            onUseChatAsPrompt={useChatAsPrompt}
          />
        )}
        
        {currentScreen === 'images' && (
          <ImageLibrary images={generatedImages} />
        )}
      </div>
    </div>
  )
}
