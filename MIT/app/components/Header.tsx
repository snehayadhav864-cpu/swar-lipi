'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Music, User, Archive, Info, LogIn, LogOut, Menu, X, Users } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'
import AuthModal from './AuthModal'
import LanguageSelector from './LanguageSelector'

export default function Header() {
  const { user, profile, signOut } = useAuth()
  const { t } = useLanguage()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
      // Force a hard refresh to clear any cached state
      window.location.replace('/')
    } catch (error) {
      console.error('Sign out error:', error)
      // Force refresh even if sign out fails
      window.location.replace('/')
    }
  }

  return (
    <>
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="bg-white/90 backdrop-blur-sm shadow-lg border-b-2 border-saffron/20 safe-area-inset"
      >
        <nav className="container mx-auto px-3 xs:px-4 sm:px-6 py-3 xs:py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-1.5 xs:space-x-2 sm:space-x-3">
              <Music className="h-5 w-5 xs:h-6 xs:w-6 sm:h-8 sm:w-8 text-saffron animate-pulse" />
              <span className="text-base xs:text-lg sm:text-2xl font-bold text-deepRed swar-glow">
                स्वर LIPI
              </span>
            </Link>
            
            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-6">
              <Link href="/about" className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors">
                <Info className="h-4 w-4" />
                <span>{t('about')}</span>
              </Link>
              <Link href="/archive" className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors">
                <Archive className="h-4 w-4" />
                <span>{t('archive')}</span>
              </Link>
              <Link href="/contribute" className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors">
                <Users className="h-4 w-4" />
                <span>Contribute</span>
              </Link>
              
              {user ? (
                <>
                  <Link href="/dashboard" className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors">
                    <User className="h-4 w-4" />
                    <span>{t('dashboard')}</span>
                  </Link>
                  {profile?.role === 'admin' && (
                    <Link href="/admin" className="text-gold hover:text-saffron transition-colors font-semibold">
                      {t('admin')}
                    </Link>
                  )}
                  <button
                    onClick={handleSignOut}
                    className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{t('signOut')}</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center space-x-2 bg-saffron hover:bg-vermillion text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{t('signIn')}</span>
                </button>
              )}
              
              <LanguageSelector />
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-deepRed hover:text-saffron transition-colors touch-target"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5 xs:h-6 xs:w-6" /> : <Menu className="h-5 w-5 xs:h-6 xs:w-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden mt-3 xs:mt-4 pb-3 xs:pb-4 border-t border-saffron/20"
              >
                <div className="flex flex-col space-y-3 xs:space-y-4 pt-3 xs:pt-4">
                  <Link 
                    href="/about" 
                    className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Info className="h-4 w-4" />
                    <span>{t('about')}</span>
                  </Link>
                  <Link 
                    href="/archive" 
                    className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Archive className="h-4 w-4" />
                    <span>{t('archive')}</span>
                  </Link>
                  <Link 
                    href="/contribute" 
                    className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Users className="h-4 w-4" />
                    <span>Contribute</span>
                  </Link>
                  
                  {user ? (
                    <>
                      <Link 
                        href="/dashboard" 
                        className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        <User className="h-4 w-4" />
                        <span>{t('dashboard')}</span>
                      </Link>
                      {profile?.role === 'admin' && (
                        <Link 
                          href="/admin" 
                          className="text-gold hover:text-saffron transition-colors font-semibold"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {t('admin')}
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          handleSignOut()
                          setMobileMenuOpen(false)
                        }}
                        className="flex items-center space-x-2 text-deepRed hover:text-saffron transition-colors"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{t('signOut')}</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        setShowAuthModal(true)
                        setMobileMenuOpen(false)
                      }}
                      className="flex items-center space-x-2 bg-saffron hover:bg-vermillion text-white px-4 py-3 rounded-lg transition-colors w-fit touch-target"
                    >
                      <LogIn className="h-4 w-4" />
                      <span>{t('signIn')}</span>
                    </button>
                  )}
                  
                  <div className="pt-2">
                    <LanguageSelector />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </motion.header>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onModeChange={setAuthMode}
      />
    </>
  )
}