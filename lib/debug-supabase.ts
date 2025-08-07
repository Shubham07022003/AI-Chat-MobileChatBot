import { supabase } from './supabase'

export async function debugSupabaseSetup() {
  console.log('🔍 Debugging Supabase Setup...')
  
  try {
    // Test connection
    const { data, error } = await supabase.from('profiles').select('count').limit(1)
    if (error) {
      console.error('❌ Database connection failed:', error)
      return false
    }
    console.log('✅ Database connection successful')

    // Test auth
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError) {
      console.error('❌ Auth check failed:', authError)
    } else {
      console.log('✅ Auth system working, current user:', user?.email || 'none')
    }

    // Test storage
    const { data: buckets, error: storageError } = await supabase.storage.listBuckets()
    if (storageError) {
      console.error('❌ Storage check failed:', storageError)
    } else {
      console.log('✅ Storage working, buckets:', buckets?.map(b => b.name))
    }

    return true
  } catch (error) {
    console.error('❌ Unexpected error:', error)
    return false
  }
}

// Call this in development to check setup
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  debugSupabaseSetup()
}
