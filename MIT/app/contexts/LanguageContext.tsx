'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { translations, Language, TranslationKey, getNestedTranslation } from '../lib/translations'

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: TranslationKey | string) => string
  dir: 'ltr' | 'rtl'
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export const useLanguage = () => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en')

  // Load saved language from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLanguage = localStorage.getItem('swar-lipi-language') as Language
      if (savedLanguage && translations[savedLanguage]) {
        setLanguageState(savedLanguage)
      }
    }
  }, [])

  // Save language to localStorage when changed
  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('swar-lipi-language', lang)
      
      // Update document language and direction
      document.documentElement.lang = lang
      document.documentElement.dir = 'ltr' // All supported languages are LTR
    }
  }

  // Translation function
  const t = (key: TranslationKey | string): string => {
    const translation = translations[language]
    
    // Handle nested keys like 'motivational.beginner'
    if (key.includes('.')) {
      return getNestedTranslation(translation, key)
    }
    
    const result = translation[key as TranslationKey]
    if (typeof result === 'string') {
      return result
    }
    const fallback = translations.en[key as TranslationKey]
    return typeof fallback === 'string' ? fallback : key
  }

  const dir = 'ltr' // All supported languages are LTR

  return (
    <LanguageContext.Provider value={{
      language,
      setLanguage,
      t,
      dir
    }}>
      {children}
    </LanguageContext.Provider>
  )
}