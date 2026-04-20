'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Languages, ChevronDown } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'
import { Language } from '../lib/translations'

const languageOptions = [
  { code: 'en' as Language, name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'hi' as Language, name: 'Hindi', nativeName: 'हिंदी', flag: '🇮🇳' },
  { code: 'ta' as Language, name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' }
]

export default function LanguageSelector() {
  const { language, setLanguage, t } = useLanguage()
  const [isOpen, setIsOpen] = useState(false)

  const currentLanguage = languageOptions.find(lang => lang.code === language)

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage)
    setIsOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 bg-white/90 backdrop-blur-sm rounded-lg border border-saffron/20 hover:bg-saffron/10 transition-colors"
        aria-label={t('language')}
      >
        <Languages className="h-4 w-4 text-saffron" />
        <span className="text-sm font-medium text-deepRed">
          {currentLanguage?.flag} {currentLanguage?.nativeName}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)}
            />
            
            {/* Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-full mt-2 right-0 bg-white rounded-lg shadow-xl border border-saffron/20 py-2 min-w-[200px] z-50"
            >
              {languageOptions.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className={`w-full px-4 py-3 text-left hover:bg-saffron/10 transition-colors flex items-center space-x-3 ${
                    language === lang.code ? 'bg-saffron/5 text-saffron font-medium' : 'text-gray-700'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <div>
                    <div className="font-medium">{lang.nativeName}</div>
                    <div className="text-xs text-gray-500">{lang.name}</div>
                  </div>
                  {language === lang.code && (
                    <div className="ml-auto w-2 h-2 bg-saffron rounded-full" />
                  )}
                </button>
              ))}
              
              <div className="border-t border-gray-100 mt-2 pt-2 px-4">
                <p className="text-xs text-gray-500 text-center">
                  {t('language')} / भाषा / மொழி
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}