'use client'

import { AuthProvider } from '../contexts/AuthContext'
import { AccessibilityProvider } from '../contexts/AccessibilityContext'
import { LanguageProvider } from '../contexts/LanguageContext'
import dynamic from 'next/dynamic'

const FloatingBackground = dynamic(() => import('./FloatingBackground'), {
  ssr: false
})

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <LanguageProvider>
        <AccessibilityProvider>
          <FloatingBackground />
          {children}
        </AccessibilityProvider>
      </LanguageProvider>
    </AuthProvider>
  )
}