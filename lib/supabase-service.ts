import { supabase } from './supabase'
import { Database } from './supabase'

type Profile = Database['public']['Tables']['profiles']['Row']
type Chat = Database['public']['Tables']['chats']['Row']
type Message = Database['public']['Tables']['messages']['Row']
type GeneratedImage = Database['public']['Tables']['generated_images']['Row']

export class SupabaseService {
  // Get the correct redirect URL based on environment
  static getRedirectUrl() {
    if (typeof window === 'undefined') {
      return 'http://localhost:3000/auth/callback'
    }
    
    const { protocol, host } = window.location
    return `${protocol}//${host}/auth/callback`
  }

  // Auth methods
  static async signInWithOAuth(provider: 'google' | 'github') {
    const redirectUrl = this.getRedirectUrl()
    
    console.log(`🔗 OAuth redirect URL: ${redirectUrl}`)
    console.log(`🔗 Current origin: ${window.location.origin}`)
    
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: redirectUrl,
        queryParams: provider === 'google' ? {
          access_type: 'offline',
          prompt: 'consent',
        } : undefined,
        skipBrowserRedirect: false
      }
    })
    
    if (error) {
      console.error(`❌ ${provider} OAuth error:`, error)
    } else {
      console.log(`✅ ${provider} OAuth initiated:`, data)
    }
    
    return { data, error }
  }

  static async signOut() {
    console.log('👋 Signing out from Supabase...')
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  static async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser()
    return { user, error }
  }

  // Profile methods
  static async getProfile(userId: string): Promise<{ profile: Profile | null; error: any }> {
    try {
      console.log('👤 Fetching profile for user:', userId)
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
      
      if (error) {
        console.error('❌ Error fetching profile:', error)
      } else if (profile) {
        console.log('✅ Profile found:', profile.email)
      } else {
        console.log('ℹ️ No profile found for user')
      }
      
      return { profile, error }
    } catch (error) {
      console.error('❌ Unexpected error fetching profile:', error)
      return { profile: null, error }
    }
  }

  static async createProfile(userId: string, email: string, fullName?: string, avatarUrl?: string) {
    try {
      console.log('➕ Creating profile for:', email)
      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          id: userId,
          email,
          full_name: fullName || null,
          avatar_url: avatarUrl || null,
          updated_at: new Date().toISOString()
        })
        .select()
        .single()
      
      if (error) {
        console.error('❌ Error creating profile:', error)
      } else {
        console.log('✅ Profile created successfully:', data.email)
      }
      
      return { data, error }
    } catch (error) {
      console.error('❌ Unexpected error creating profile:', error)
      return { data: null, error }
    }
  }

  static async updateProfile(userId: string, updates: Partial<Profile>) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select()
        .single()
      
      return { data, error }
    } catch (error) {
      console.error('Error updating profile:', error)
      return { data: null, error }
    }
  }

  // Chat methods
  static async createChat(userId: string, title: string) {
    console.log('🔄 [Supabase] Starting chat creation...', { 
      userId: userId?.substring(0, 8) + '...', 
      title,
      timestamp: new Date().toISOString()
    })
    
    if (!userId) {
      const errorMsg = '❌ [Supabase] Cannot create chat: No user ID provided'
      console.error(errorMsg)
      return { data: null, error: new Error(errorMsg) }
    }
    
    try {
      console.log('📝 [Supabase] Inserting chat record...')
      const { data, error } = await supabase
        .from('chats')
        .insert([{
          user_id: userId,
          title: title || 'New Chat',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select('*')
        .single()
      
      if (error) {
        console.error('❌ [Supabase] Database error creating chat:', {
          message: error.message,
          details: error.details || 'No details',
          hint: error.hint || 'No hint',
          code: error.code || 'No error code',
          timestamp: new Date().toISOString()
        })
        return { data: null, error: new Error(`Database error: ${error.message}`) }
      }

      if (!data) {
        const errorMsg = '❌ [Supabase] No data returned after chat creation'
        console.error(errorMsg)
        return { data: null, error: new Error(errorMsg) }
      }

      console.log('✅ [Supabase] Chat created successfully:', {
        chatId: data.id,
        title: data.title,
        userId: data.user_id?.substring(0, 8) + '...',
        timestamp: new Date().toISOString()
      })
      
      return { data, error: null }
    } catch (error) {
      const errorObj = error as Error
      console.error('❌ [Supabase] Unexpected error in createChat:', {
        message: errorObj.message,
        stack: errorObj.stack,
        timestamp: new Date().toISOString()
      })
      return { 
        data: null, 
        error: new Error(`Unexpected error: ${errorObj.message}`) 
      }
    }
  }

  static async getUserChats(userId: string) {
    try {
      const { data, error } = await supabase
        .from('chats')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false })
      
      return { data, error }
    } catch (error) {
      console.error('Error fetching chats:', error)
      return { data: null, error }
    }
  }

  static async updateChatTitle(chatId: string, title: string) {
    try {
      const { data, error } = await supabase
        .from('chats')
        .update({ 
          title,
          updated_at: new Date().toISOString()
        })
        .eq('id', chatId)
        .select()
        .single()
      
      return { data, error }
    } catch (error) {
      console.error('Error updating chat title:', error)
      return { data: null, error }
    }
  }

  static async deleteChat(chatId: string) {
    try {
      const { error } = await supabase
        .from('chats')
        .delete()
        .eq('id', chatId)
      
      return { error }
    } catch (error) {
      console.error('Error deleting chat:', error)
      return { error }
    }
  }

  // Message methods
  static async getChatMessages(chatId: string) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('chat_id', chatId)
        .order('created_at', { ascending: true })
      
      return { data, error }
    } catch (error) {
      console.error('Error fetching messages:', error)
      return { data: null, error }
    }
  }

  static async addMessage(message: Database['public']['Tables']['messages']['Insert']) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .insert(message)
        .select()
        .single()
      
      return { data, error }
    } catch (error) {
      console.error('Error adding message:', error)
      return { data: null, error }
    }
  }

  // Generated images methods
  static async getUserGeneratedImages(userId: string) {
    try {
      const { data, error } = await supabase
        .from('generated_images')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      return { data, error }
    } catch (error) {
      console.error('Error fetching generated images:', error)
      return { data: null, error }
    }
  }

  static async addGeneratedImage(userId: string, url: string, prompt: string) {
    try {
      const { data, error } = await supabase
        .from('generated_images')
        .insert({
          user_id: userId,
          url,
          prompt
        })
        .select()
        .single()
      
      return { data, error }
    } catch (error) {
      console.error('Error adding generated image:', error)
      return { data: null, error }
    }
  }

  // File upload methods
  static async uploadFile(file: File, bucket: string, path: string) {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false
        })
      
      return { data, error }
    } catch (error) {
      console.error('Error uploading file:', error)
      return { data: null, error }
    }
  }

  static getPublicUrl(bucket: string, path: string) {
    try {
      const { data } = supabase.storage
        .from(bucket)
        .getPublicUrl(path)
      
      return data.publicUrl
    } catch (error) {
      console.error('Error getting public URL:', error)
      return ''
    }
  }

  static async deleteFile(bucket: string, path: string) {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path])
      
      return { error }
    } catch (error) {
      console.error('Error deleting file:', error)
      return { error }
    }
  }
}
