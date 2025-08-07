export interface GuestUser {
  id: string
  name: string
  email: string
  avatar?: string
  isGuest: true
}

export class GuestUserService {
  private static readonly GUEST_KEY = 'ai-chat-guest-user'
  
  static createGuestUser(): GuestUser {
    const guestId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const guestUser: GuestUser = {
      id: guestId,
      name: 'Guest User',
      email: 'guest@example.com',
      avatar: '/guest-user-avatar.png',
      isGuest: true
    }
    
    // Store in localStorage for persistence
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.GUEST_KEY, JSON.stringify(guestUser))
    }
    
    console.log('✅ Created guest user:', guestUser.id)
    return guestUser
  }
  
  static getGuestUser(): GuestUser | null {
    if (typeof window === 'undefined') return null
    
    try {
      const stored = localStorage.getItem(this.GUEST_KEY)
      if (stored) {
        const guestUser = JSON.parse(stored)
        console.log('✅ Retrieved guest user:', guestUser.id)
        return guestUser
      }
    } catch (error) {
      console.error('❌ Error retrieving guest user:', error)
    }
    
    return null
  }
  
  static clearGuestUser(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.GUEST_KEY)
      console.log('🧹 Cleared guest user')
    }
  }
  
  static isGuestUser(user: any): user is GuestUser {
    return user && user.isGuest === true
  }
}
