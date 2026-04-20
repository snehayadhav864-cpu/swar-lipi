'use client'

import { useState, useEffect } from 'react'
import { motion, useScroll, useTransform, useInView } from 'framer-motion'
import { Play, Upload, Mic, ArrowRight } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'
import MusicVisuals from './MusicVisuals'
import AuthModal from './AuthModal'
import SwaraPianoDemo from './SwaraPianoDemo'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'

const swaras = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि']

interface HeroProps {
  onGetStarted?: () => void
}

export default function Hero({ onGetStarted }: HeroProps) {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const router = useRouter()
  
  const containerRef = useRef(null)
  const pianoRef = useRef(null)
  const timelineRef = useRef(null)
  
  const { scrollYProgress } = useScroll({ target: containerRef })
  const y = useTransform(scrollYProgress, [0, 1], [0, -100])
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [1, 0.8, 0.3])
  
  const pianoInView = useInView(pianoRef, { once: true, margin: "-100px" })
  const timelineInView = useInView(timelineRef, { once: true, margin: "-50px" })

  const handleGetStarted = () => {
    if (user) {
      router.push('/dashboard')
    } else {
      setShowAuthModal(true)
      setAuthMode('signup')
    }
  }

  const handleRecordNow = () => {
    if (user) {
      router.push('/dashboard')
    } else {
      setShowAuthModal(true)
      setAuthMode('signin')
    }
  }

  const handleUploadAudio = () => {
    if (user) {
      router.push('/dashboard')
    } else {
      setShowAuthModal(true)
      setAuthMode('signin')
    }
  }
  return (
    <section ref={containerRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Music Visuals Background */}
      <MusicVisuals />
      
      {/* Floating Swaras */}
      <motion.div 
        className="absolute inset-0 pointer-events-none"
        style={{ y, opacity }}
      >
        {swaras.map((swara, index) => (
          <motion.div
            key={swara}
            className="absolute text-6xl font-bold text-saffron/30 swar-glow"
            initial={{ opacity: 0, y: 100, scale: 0 }}
            animate={{ 
              opacity: [0.3, 0.6, 0.3],
              y: [-20, -40, -20],
              x: [0, 15, 0],
              rotate: [0, 5, -5, 0],
              scale: 1
            }}
            transition={{
              opacity: { duration: 8, delay: index * 0.7, repeat: Infinity, ease: "easeInOut" },
              y: { duration: 8, delay: index * 0.7, repeat: Infinity, ease: "easeInOut" },
              x: { duration: 8, delay: index * 0.7, repeat: Infinity, ease: "easeInOut" },
              rotate: { duration: 8, delay: index * 0.7, repeat: Infinity, ease: "easeInOut" },
              scale: { duration: 0.8, delay: index * 0.1, ease: "backOut" }
            }}
            whileHover={{ scale: 1.2, rotate: 360 }}
            style={{
              left: `${8 + index * 13}%`,
              top: `${15 + (index % 4) * 18}%`
            }}
          >
            {swara}
          </motion.div>
        ))}
      </motion.div>

      <div className="container mx-auto px-4 sm:px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          style={{ y: useTransform(scrollYProgress, [0, 0.5], [0, -50]) }}
        >
          <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-deepRed mb-3 xs:mb-4 sm:mb-6 swar-glow px-2">
            {t('heroTitle')}
          </h1>
          <p className="text-base xs:text-lg sm:text-xl md:text-2xl text-vermillion mb-2 xs:mb-3 sm:mb-4 font-medium px-2">
            {t('heroSubtitle')}
          </p>
          <p className="text-sm xs:text-base sm:text-lg text-gray-700 mb-4 xs:mb-6 sm:mb-8 max-w-2xl mx-auto px-3 xs:px-4">
            {t('heroDescription')}
          </p>
          <div className="flex flex-col xs:flex-row justify-center items-center gap-2 xs:gap-3 sm:gap-4 mb-4 xs:mb-6 sm:mb-8 text-xs xs:text-sm text-vermillion px-2">
            <span className="flex items-center">
              <span className="w-1.5 xs:w-2 h-1.5 xs:h-2 bg-saffron rounded-full mr-1.5 xs:mr-2 animate-pulse"></span>
              <span className="text-center xs:text-left">{t('realTimeAnalysis')}</span>
            </span>
            <span className="flex items-center">
              <span className="w-1.5 xs:w-2 h-1.5 xs:h-2 bg-vermillion rounded-full mr-1.5 xs:mr-2 animate-pulse"></span>
              <span className="text-center xs:text-left">{t('culturalPreservation')}</span>
            </span>
            <span className="flex items-center">
              <span className="w-1.5 xs:w-2 h-1.5 xs:h-2 bg-gold rounded-full mr-1.5 xs:mr-2 animate-pulse"></span>
              <span className="text-center xs:text-left">{t('aiPowered')}</span>
            </span>
          </div>
        </motion.div>

        <motion.div
          key={user ? 'authenticated' : 'unauthenticated'}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="flex flex-col xs:flex-row gap-3 xs:gap-4 sm:gap-6 justify-center items-center px-3 xs:px-4"
        >
          {user === null ? (
            <button 
              onClick={handleGetStarted}
              className="bg-gradient-to-r from-saffron to-vermillion hover:from-vermillion hover:to-deepRed text-white px-6 xs:px-8 sm:px-12 py-3 xs:py-3.5 sm:py-4 rounded-full font-bold text-base xs:text-lg sm:text-xl transition-all duration-300 transform hover:scale-105 shadow-xl flex items-center space-x-1.5 xs:space-x-2 sm:space-x-3 w-full xs:w-auto justify-center min-h-[48px]"
            >
              <span>{t('getStarted')}</span>
              <ArrowRight className="h-4 w-4 xs:h-5 xs:w-5 sm:h-6 sm:w-6" />
            </button>
          ) : (
            <>
              <button 
                onClick={handleRecordNow}
                className="bg-saffron hover:bg-vermillion text-white px-4 xs:px-6 sm:px-8 py-2.5 xs:py-3 sm:py-4 rounded-full font-semibold text-sm xs:text-base sm:text-lg transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center space-x-1.5 xs:space-x-2 w-full xs:w-auto justify-center min-h-[44px]"
              >
                <Mic className="h-3.5 w-3.5 xs:h-4 xs:w-4 sm:h-5 sm:w-5" />
                <span>{t('recordNow')}</span>
              </button>
              
              <button 
                onClick={handleUploadAudio}
                className="bg-white hover:bg-gray-50 text-deepRed px-4 xs:px-6 sm:px-8 py-2.5 xs:py-3 sm:py-4 rounded-full font-semibold text-sm xs:text-base sm:text-lg transition-all duration-300 transform hover:scale-105 shadow-lg border-2 border-saffron flex items-center space-x-1.5 xs:space-x-2 w-full xs:w-auto justify-center min-h-[44px]"
              >
                <Upload className="h-3.5 w-3.5 xs:h-4 xs:w-4 sm:h-5 sm:w-5" />
                <span>{t('uploadAudio')}</span>
              </button>
            </>
          )}
        </motion.div>

        {/* Interactive Piano Demo */}
        <motion.div
          ref={pianoRef}
          initial={{ opacity: 0, y: 100, scale: 0.8 }}
          animate={pianoInView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.8, ease: "backOut" }}
          className="mt-12 sm:mt-16 px-4"
        >
          <motion.div 
            className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 max-w-4xl mx-auto shadow-xl border border-saffron/30"
            whileHover={{ scale: 1.02, boxShadow: "0 25px 50px -12px rgba(255, 153, 51, 0.25)" }}
            transition={{ duration: 0.3 }}
          >
            <SwaraPianoDemo />
          </motion.div>
        </motion.div>

        {/* Music Timeline */}
        <motion.div
          ref={timelineRef}
          initial={{ opacity: 0, y: 100 }}
          animate={timelineInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-8"
        >
          <motion.div 
            className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 max-w-4xl mx-auto shadow-xl border border-saffron/30"
            whileHover={{ scale: 1.02, boxShadow: "0 25px 50px -12px rgba(255, 153, 51, 0.25)" }}
          >
            <motion.h3 
              className="text-deepRed font-semibold text-lg mb-4 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={timelineInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              Indian Classical Scale
            </motion.h3>
            <div className="px-4 sm:px-8 py-4 sm:py-6 overflow-x-auto">
              <div className="flex justify-center items-center relative min-w-max">
                {swaras.map((swara, index) => (
                  <div key={swara} className="flex items-center">
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={timelineInView ? { scale: 1, opacity: 1 } : {}}
                      transition={{ delay: index * 0.1 + 0.6, duration: 0.5, ease: "backOut" }}
                      className="flex flex-col items-center relative z-10"
                    >
                      <motion.div
                        animate={timelineInView ? { 
                          y: [0, -8, 0],
                          scale: [1, 1.1, 1]
                        } : {}}
                        transition={{
                          duration: 2,
                          delay: index * 0.3 + 1,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        whileHover={{ scale: 1.3, rotate: 360, boxShadow: "0 10px 25px rgba(255, 153, 51, 0.4)" }}
                        className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-saffron to-vermillion rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base md:text-lg shadow-lg cursor-pointer"
                      >
                        {swara}
                      </motion.div>
                      <motion.div 
                        className="mt-2 sm:mt-3 text-xs text-gray-600 font-medium"
                        initial={{ opacity: 0 }}
                        animate={timelineInView ? { opacity: 1 } : {}}
                        transition={{ delay: index * 0.1 + 0.8 }}
                      >
                        {['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'][index]}
                      </motion.div>
                    </motion.div>
                    
                    {/* Connecting Line */}
                    {index < swaras.length - 1 && (
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={timelineInView ? { scaleX: 1 } : {}}
                        transition={{ delay: index * 0.1 + 1, duration: 0.5 }}
                        className="w-8 sm:w-10 md:w-12 h-0.5 bg-gradient-to-r from-saffron to-vermillion mx-2 sm:mx-3 md:mx-4 origin-left"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <motion.p 
              className="text-center text-sm text-gray-600 mt-4"
              initial={{ opacity: 0, y: 20 }}
              animate={timelineInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 1.5, duration: 0.6 }}
            >
              Transform your voice into these timeless musical notes
            </motion.p>
          </motion.div>
        </motion.div>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onModeChange={setAuthMode}
      />
    </section>
  )
}