'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface ForceRedirectProps {
  to: string
  delay?: number
}

export default function ForceRedirect({ to, delay = 0 }: ForceRedirectProps) {
  const router = useRouter()

  useEffect(() => {
    const timer = setTimeout(() => {
      console.log('🔄 Force redirecting to:', to)
      
      // Try multiple redirect methods
      try {
        router.replace(to)
      } catch (error) {
        console.error('Router redirect failed:', error)
      }
      
      // Fallback to window.location
      setTimeout(() => {
        window.location.href = to
      }, 500)
      
    }, delay)

    return () => clearTimeout(timer)
  }, [to, delay, router])

  return null
}
