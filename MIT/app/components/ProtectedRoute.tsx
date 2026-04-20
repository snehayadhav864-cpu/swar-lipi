'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getCurrentUser } from '../lib/auth'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  adminOnly?: boolean
}

export default function ProtectedRoute({ 
  children, 
  requireAuth = true, 
  adminOnly = false 
}: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true)
  const [authorized, setAuthorized] = useState(false)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      const user = await getCurrentUser()
      
      if (requireAuth && !user) {
        router.push('/')
        return
      }
      
      if (adminOnly && user) {
        const { getUserProfile } = await import('../lib/auth')
        const profile = await getUserProfile(user.id)
        if (profile?.role !== 'admin') {
          router.push('/dashboard')
          return
        }
      }
      
      setAuthorized(true)
    } catch (error) {
      console.error('Auth check failed:', error)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-saffron"></div>
      </div>
    )
  }

  if (!authorized) {
    return null
  }

  return <>{children}</>
}