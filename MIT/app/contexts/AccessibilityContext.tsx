'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { AccessibilityManager } from '../lib/accessibility'
import { useLanguage } from './LanguageContext'

interface AccessibilityContextType {
  isVoiceEnabled: boolean
  setVoiceEnabled: (enabled: boolean) => void
  speak: (text: string) => void
  readNotation: (notation: string[]) => void
  announceProgress: (count: number, region?: string) => void
  startVoiceCommands: (onCommand: (command: string) => void) => void
  stopVoiceCommands: () => void
  isListening: boolean
}

const AccessibilityContext = createContext<AccessibilityContextType | null>(null)

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext)
  if (!context) {
    throw new Error('useAccessibility must be used within AccessibilityProvider')
  }
  return context
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [isVoiceEnabled, setVoiceEnabled] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [accessibilityManager] = useState(() => new AccessibilityManager())

  const speak = (text: string) => {
    if (isVoiceEnabled) {
      accessibilityManager.speak(text, 'en-US')
    }
  }

  const readNotation = (notation: string[]) => {
    if (isVoiceEnabled) {
      accessibilityManager.readNotation(notation, 'en')
    }
  }

  const announceProgress = (count: number, region?: string) => {
    if (isVoiceEnabled) {
      accessibilityManager.announceProgress(count, region)
    }
  }

  const startVoiceCommands = (onCommand: (command: string) => void) => {
    setIsListening(true)
    accessibilityManager.startListening(onCommand)
  }

  const stopVoiceCommands = () => {
    setIsListening(false)
    accessibilityManager.stopListening()
  }

  return (
    <AccessibilityContext.Provider value={{
      isVoiceEnabled,
      setVoiceEnabled,
      speak,
      readNotation,
      announceProgress,
      startVoiceCommands,
      stopVoiceCommands,
      isListening
    }}>
      {children}
    </AccessibilityContext.Provider>
  )
}