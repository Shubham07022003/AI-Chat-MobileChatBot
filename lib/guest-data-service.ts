import { Chat, Message } from '@/app/page'

export class GuestDataService {
  private static readonly CHATS_KEY = 'ai-chat-guest-chats'
  private static readonly IMAGES_KEY = 'ai-chat-guest-images'
  
  // Chat methods
  static getChats(): Chat[] {
    if (typeof window === 'undefined') return []
    
    try {
      const stored = localStorage.getItem(this.CHATS_KEY)
      const chats = stored ? JSON.parse(stored) : []
      
      // Convert timestamp strings back to Date objects
      return chats.map((chat: any) => ({
        ...chat,
        timestamp: new Date(chat.timestamp),
        messages: chat.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }))
      }))
    } catch (error) {
      console.error('❌ Error retrieving guest chats:', error)
      return []
    }
  }
  
  static saveChats(chats: Chat[]): void {
    if (typeof window === 'undefined') return
    
    try {
      localStorage.setItem(this.CHATS_KEY, JSON.stringify(chats))
      console.log('✅ Saved guest chats:', chats.length)
    } catch (error) {
      console.error('❌ Error saving guest chats:', error)
    }
  }
  
  static createChat(title: string): Chat {
    const newChat: Chat = {
      id: `guest_chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title,
      timestamp: new Date(),
      messages: []
    }
    
    const chats = this.getChats()
    chats.unshift(newChat)
    this.saveChats(chats)
    
    console.log('✅ Created guest chat:', newChat.id)
    return newChat
  }
  
  static updateChat(chatId: string, updates: Partial<Chat>): void {
    const chats = this.getChats()
    const chatIndex = chats.findIndex(chat => chat.id === chatId)
    
    if (chatIndex !== -1) {
      const updatedChat = { 
        ...chats[chatIndex], 
        ...updates,
        timestamp: updates.timestamp || new Date()
      }
      chats[chatIndex] = updatedChat
      this.saveChats(chats)
      console.log('✅ Updated guest chat:', chatId)
    }
  }
  
  static addMessage(chatId: string, message: Omit<Message, 'id' | 'timestamp'>): Message {
    const newMessage: Message = {
      id: `guest_msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...message,
      timestamp: new Date()
    }
    
    const chats = this.getChats()
    const chatIndex = chats.findIndex(chat => chat.id === chatId)
    
    if (chatIndex !== -1) {
      chats[chatIndex].messages.push(newMessage)
      chats[chatIndex].timestamp = new Date()
      this.saveChats(chats)
      console.log('✅ Added message to guest chat:', chatId)
    }
    
    return newMessage
  }
  
  // Generated images methods
  static getGeneratedImages(): Array<{
    id: string
    url: string
    prompt: string
    timestamp: Date
  }> {
    if (typeof window === 'undefined') return []
    
    try {
      const stored = localStorage.getItem(this.IMAGES_KEY)
      const images = stored ? JSON.parse(stored) : []
      // Convert timestamp strings back to Date objects
      return images.map((img: any) => ({
        ...img,
        timestamp: new Date(img.timestamp)
      }))
    } catch (error) {
      console.error('❌ Error retrieving guest images:', error)
      return []
    }
  }
  
  static addGeneratedImage(url: string, prompt: string): void {
    const newImage = {
      id: `guest_img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      url,
      prompt,
      timestamp: new Date()
    }
    
    const images = this.getGeneratedImages()
    images.unshift(newImage)
    
    try {
      localStorage.setItem(this.IMAGES_KEY, JSON.stringify(images))
      console.log('✅ Added guest generated image:', newImage.id)
    } catch (error) {
      console.error('❌ Error saving guest image:', error)
    }
  }
  
  static clearAllData(): void {
    if (typeof window === 'undefined') return
    
    localStorage.removeItem(this.CHATS_KEY)
    localStorage.removeItem(this.IMAGES_KEY)
    console.log('🧹 Cleared all guest data')
  }
}
