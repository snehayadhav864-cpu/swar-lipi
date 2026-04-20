'use client'

import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useLanguage } from '../contexts/LanguageContext'

interface SwaraPianoProps {
  detectedSwaras: string[]
  isPlaying?: boolean
}

export default function SwaraPiano({ detectedSwaras, isPlaying = false }: SwaraPianoProps) {
  const { t } = useLanguage()
  const [activeSwaras, setActiveSwaras] = useState<Set<string>>(new Set())

  const swaraKeys = [
    { swara: 'Sa', position: 'white', color: '#FF6B35' },
    { swara: 'Re', position: 'white', color: '#F7931E' },
    { swara: 'Ga', position: 'white', color: '#FFD23F' },
    { swara: 'Ma', position: 'white', color: '#06D6A0' },
    { swara: 'Pa', position: 'white', color: '#118AB2' },
    { swara: 'Dha', position: 'white', color: '#073B4C' },
    { swara: 'Ni', position: 'white', color: '#8E44AD' }
  ]

  useEffect(() => {
    if (detectedSwaras.length > 0) {
      const uniqueSwaras = new Set(
        detectedSwaras
          .filter(s => s !== null)
          .map(s => s?.replace(/[~']/g, '').toLowerCase())
          .map(s => s?.charAt(0).toUpperCase() + s?.slice(1))
      )
      setActiveSwaras(uniqueSwaras)
    }
  }, [detectedSwaras])

  return (
    <div className="bg-gradient-to-br from-ivory to-white rounded-2xl p-2 xs:p-3 sm:p-4 lg:p-6 shadow-lg border border-saffron/20">
      <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between mb-2 xs:mb-3 sm:mb-4 gap-2">
        <h3 className="text-base xs:text-lg sm:text-xl font-bold text-deepRed text-center xs:text-left">🎹 {t('detectedSwaras')}</h3>
        {isPlaying && (
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="text-saffron text-center xs:text-right text-sm xs:text-base"
          >
            🎵 Playing
          </motion.div>
        )}
      </div>

      {/* Piano Keys */}
      <div className="flex justify-center gap-1 xs:gap-1.5 sm:gap-2 mb-2 xs:mb-3 sm:mb-4 overflow-x-auto px-1 xs:px-2">
        {swaraKeys.map(({ swara, color }) => {
          const isActive = activeSwaras.has(swara)
          
          return (
            <motion.div
              key={swara}
              className={`
                relative h-12 w-8 xs:h-16 xs:w-10 sm:h-20 sm:w-12 lg:h-24 lg:w-14 rounded-lg border-2 cursor-pointer touch-target
                transition-all duration-300 flex flex-col items-center justify-end pb-1 xs:pb-1.5 sm:pb-2 flex-shrink-0
                ${isActive 
                  ? 'border-saffron shadow-lg transform scale-105' 
                  : 'border-gray-300 hover:border-saffron/50'
                }
              `}
              style={{
                backgroundColor: isActive ? color : '#ffffff',
                color: isActive ? '#ffffff' : '#333333'
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={isActive ? {
                boxShadow: ['0 0 0 0 rgba(255, 107, 53, 0.4)', '0 0 0 10px rgba(255, 107, 53, 0)'],
              } : {}}
              transition={{ duration: 1, repeat: isActive ? Infinity : 0 }}
            >
              <div className={`text-xs xs:text-sm font-bold ${isActive ? 'text-white' : 'text-deepRed'}`}>
                {swara}
              </div>
              
              {/* Glow effect for active keys */}
              {isActive && (
                <motion.div
                  className="absolute inset-0 rounded-lg"
                  style={{
                    background: `linear-gradient(45deg, ${color}40, ${color}20)`,
                    filter: 'blur(4px)'
                  }}
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Swara Legend */}
      <div className="grid grid-cols-7 gap-0.5 xs:gap-1 sm:gap-2 text-center text-xs overflow-x-auto">
        {swaraKeys.map(({ swara }) => (
          <div key={`legend-${swara}`} className="text-gray-600 truncate text-xs">
            {swara === 'Sa' && 'षड्ज'}
            {swara === 'Re' && 'ऋषभ'}
            {swara === 'Ga' && 'गान्धार'}
            {swara === 'Ma' && 'मध्यम'}
            {swara === 'Pa' && 'पञ्चम'}
            {swara === 'Dha' && 'धैवत'}
            {swara === 'Ni' && 'निषाद'}
          </div>
        ))}
      </div>

      {/* Active Swaras Display */}
      {activeSwaras.size > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 xs:mt-3 sm:mt-4 p-2 xs:p-2.5 sm:p-3 bg-saffron/10 rounded-lg border border-saffron/30"
        >
          <div className="text-xs xs:text-sm text-deepRed font-medium mb-1 text-center xs:text-left">{t('activeSwaras')}:</div>
          <div className="flex flex-wrap gap-1 xs:gap-1.5 sm:gap-2 justify-center xs:justify-start">
            {Array.from(activeSwaras).map(swara => (
              <motion.span
                key={swara}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-1.5 xs:px-2 py-0.5 xs:py-1 bg-saffron text-white rounded-full text-xs font-bold"
              >
                {swara}
              </motion.span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}