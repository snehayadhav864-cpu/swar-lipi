import { supabase } from './supabase-client'

export type UserRole = 'user' | 'admin'

export interface Profile {
  id: string
  email: string
  full_name?: string
  role: UserRole
  avatar_url?: string
}

export const signUp = async (email: string, password: string, fullName: string) => {
  try {
    console.log('Attempting signup for:', email)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        }
      }
    })
    
    if (error) {
      console.error('Signup error:', error)
    } else {
      console.log('Signup successful:', data)
    }
    
    return { data, error }
  } catch (err) {
    console.error('Signup exception:', err)
    return { data: null, error: err as any }
  }
}

export const signIn = async (email: string, password: string) => {
  try {
    console.log('Attempting signin for:', email)
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    
    if (error) {
      console.error('Signin error:', error.message)
    } else {
      console.log('Signin successful:', data.user?.email)
    }
    
    return { data, error }
  } catch (err) {
    console.error('Signin exception:', err)
    return { data: null, error: err as any }
  }
}

export const signOut = async () => {
  const { error } = await supabase.auth.signOut()
  return { error }
}

export const getCurrentUser = async () => {
  try {
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Auth timeout')), 5000)
    )
    
    const authPromise = supabase.auth.getUser()
    
    const { data: { user }, error } = await Promise.race([
      authPromise,
      timeoutPromise
    ]) as any
    
    if (error) {
      console.error('Get user error:', error)
      return null
    }
    return user
  } catch (error) {
    console.error('Auth error:', error)
    return null
  }
}

export const getUserProfile = async (userId: string): Promise<Profile | null> => {
  try {
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Profile timeout')), 5000)
    )
    
    const profilePromise = supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    
    const { data, error } = await Promise.race([
      profilePromise,
      timeoutPromise
    ]) as any
    
    if (error) {
      console.error('Profile fetch error:', error)
      // If profiles table doesn't exist or user not found, return null
      return null
    }
    return data
  } catch (error) {
    console.error('Profile error:', error)
    return null
  }
}

export const isAdmin = async (userId: string): Promise<boolean> => {
  const profile = await getUserProfile(userId)
  return profile?.role === 'admin'
}