'use client'

import { motion } from 'framer-motion'
import { Heart, MessageCircle, Mail, Github } from 'lucide-react'
import { useLanguage } from '../contexts/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()
  
  return (
    <footer className="bg-deepRed text-white py-6 xs:py-8 sm:py-12 safe-area-inset">
      <div className="container mx-auto px-3 xs:px-4 sm:px-6">
        <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-4 xs:gap-6 sm:gap-8">
          <div className="text-center xs:text-left">
            <h3 className="text-base xs:text-lg sm:text-xl font-bold mb-2 xs:mb-3 sm:mb-4 text-gold">स्वर LIPI</h3>
            <p className="text-xs xs:text-sm opacity-90">
              Preserving India's musical heritage through technology
            </p>
          </div>
          
          <div className="text-center xs:text-left">
            <h4 className="font-semibold mb-2 xs:mb-3 sm:mb-4 text-sm xs:text-base">{t('quickLinks')}</h4>
            <ul className="space-y-1.5 xs:space-y-2 text-xs xs:text-sm">
              <li><a href="/about" className="hover:text-gold transition-colors">About</a></li>
              <li><a href="/features" className="hover:text-gold transition-colors">Features</a></li>
              <li><a href="/archive" className="hover:text-gold transition-colors">Archive</a></li>
            </ul>
          </div>
          
          <div className="text-center xs:text-left">
            <h4 className="font-semibold mb-2 xs:mb-3 sm:mb-4 text-sm xs:text-base">{t('legal')}</h4>
            <ul className="space-y-1.5 xs:space-y-2 text-xs xs:text-sm">
              <li><a href="/privacy" className="hover:text-gold transition-colors">{t('privacyPolicy')}</a></li>
              <li><a href="/terms" className="hover:text-gold transition-colors">{t('termsConditions')}</a></li>
            </ul>
          </div>
          
          <div className="text-center xs:text-left">
            <h4 className="font-semibold mb-2 xs:mb-3 sm:mb-4 text-sm xs:text-base">{t('connect')}</h4>
            <div className="flex justify-center xs:justify-start space-x-3 xs:space-x-4">
              <a href="mailto:contact@swarlipi.com" className="hover:text-gold transition-colors touch-target">
                <Mail className="h-4 w-4 xs:h-5 xs:w-5" />
              </a>
              <a href="https://github.com/swarlipi" className="hover:text-gold transition-colors touch-target">
                <Github className="h-4 w-4 xs:h-5 xs:w-5" />
              </a>
              <a href="https://wa.me/1234567890" className="hover:text-gold transition-colors touch-target">
                <MessageCircle className="h-4 w-4 xs:h-5 xs:w-5" />
              </a>
            </div>
          </div>
        </div>
        
        <div className="border-t border-white/20 mt-4 xs:mt-6 sm:mt-8 pt-4 xs:pt-6 sm:pt-8 text-center">
          <p className="text-xs xs:text-sm opacity-75 flex items-center justify-center">
            {t('madeWithLove')} <Heart className="h-3 w-3 xs:h-4 xs:w-4 mx-1 text-gold" /> {t('forIndianMusic')}
          </p>
        </div>
      </div>
    </footer>
  )
}