// Demo authentication for when Supabase is not available
let demoUser: any = null

export const demoSignIn = async (email: string, password: string) => {
  // Simple demo validation
  if (email && password.length >= 6) {
    demoUser = {
      id: 'demo-user-123',
      email: email,
      user_metadata: {
        full_name: 'Demo User'
      }
    }
    localStorage.setItem('demo_user', JSON.stringify(demoUser))
    return { data: { user: demoUser }, error: null }
  }
  return { data: null, error: { message: 'Invalid credentials' } }
}

export const demoSignUp = async (email: string, password: string, fullName: string) => {
  if (email && password.length >= 6) {
    demoUser = {
      id: 'demo-user-123',
      email: email,
      user_metadata: {
        full_name: fullName
      }
    }
    localStorage.setItem('demo_user', JSON.stringify(demoUser))
    return { data: { user: demoUser }, error: null }
  }
  return { data: null, error: { message: 'Invalid input' } }
}

export const getDemoUser = () => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('demo_user')
    return stored ? JSON.parse(stored) : null
  }
  return null
}

export const demoSignOut = () => {
  demoUser = null
  if (typeof window !== 'undefined') {
    localStorage.removeItem('demo_user')
  }
}