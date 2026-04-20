'use client'

import { motion } from 'framer-motion'

export default function MusicVisuals() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Sitar SVG */}
      <motion.div
        className="absolute top-20 left-10 opacity-10"
        animate={{ 
          rotate: [0, 5, -5, 0],
          scale: [1, 1.1, 1]
        }}
        transition={{ duration: 8, repeat: Infinity }}
      >
        <svg width="120" height="300" viewBox="0 0 120 300" className="text-saffron">
          <path d="M60 20 L60 280 M40 30 Q60 25 80 30 M40 50 Q60 45 80 50 M40 70 Q60 65 80 70" 
                stroke="currentColor" strokeWidth="3" fill="none"/>
          <circle cx="60" cy="30" r="15" stroke="currentColor" strokeWidth="2" fill="none"/>
          <rect x="50" y="250" width="20" height="40" stroke="currentColor" strokeWidth="2" fill="none"/>
        </svg>
      </motion.div>

      {/* Tabla SVG */}
      <motion.div
        className="absolute bottom-32 right-16 opacity-10"
        animate={{ 
          y: [0, -10, 0],
          rotate: [0, 2, -2, 0]
        }}
        transition={{ duration: 6, repeat: Infinity }}
      >
        <svg width="100" height="60" viewBox="0 0 100 60" className="text-vermillion">
          <ellipse cx="25" cy="30" rx="20" ry="25" stroke="currentColor" strokeWidth="3" fill="none"/>
          <ellipse cx="75" cy="30" rx="15" ry="20" stroke="currentColor" strokeWidth="3" fill="none"/>
          <circle cx="25" cy="20" r="8" stroke="currentColor" strokeWidth="2" fill="none"/>
          <circle cx="75" cy="18" r="6" stroke="currentColor" strokeWidth="2" fill="none"/>
        </svg>
      </motion.div>

      {/* Veena SVG */}
      <motion.div
        className="absolute top-1/2 right-20 opacity-10"
        animate={{ 
          x: [0, 10, -10, 0],
          rotate: [0, -3, 3, 0]
        }}
        transition={{ duration: 10, repeat: Infinity }}
      >
        <svg width="200" height="80" viewBox="0 0 200 80" className="text-gold">
          <path d="M20 40 L180 40 M30 30 L30 50 M170 30 L170 50" 
                stroke="currentColor" strokeWidth="3" fill="none"/>
          <circle cx="30" cy="40" r="20" stroke="currentColor" strokeWidth="2" fill="none"/>
          <ellipse cx="150" cy="40" rx="30" ry="15" stroke="currentColor" strokeWidth="2" fill="none"/>
          <path d="M50 35 L130 35 M50 40 L130 40 M50 45 L130 45" 
                stroke="currentColor" strokeWidth="1" fill="none"/>
        </svg>
      </motion.div>

      {/* Musical Notes */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-saffron/20 text-4xl"
          style={{
            left: `${15 + i * 10}%`,
            top: `${30 + (i % 3) * 15}%`
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.2, 0.4, 0.2],
            rotate: [0, 10, -10, 0]
          }}
          transition={{
            duration: 4 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.3
          }}
        >
          ♪
        </motion.div>
      ))}

      {/* Lotus Pattern */}
      <motion.div
        className="absolute bottom-20 left-1/4 opacity-5"
        animate={{ 
          rotate: 360,
          scale: [1, 1.2, 1]
        }}
        transition={{ duration: 20, repeat: Infinity }}
      >
        <svg width="150" height="150" viewBox="0 0 150 150" className="text-lotus">
          <path d="M75 75 m-60 0 a60 60 0 1 1 120 0 a60 60 0 1 1 -120 0" 
                stroke="currentColor" strokeWidth="2" fill="none"/>
          {[...Array(8)].map((_, i) => (
            <path
              key={i}
              d={`M75 75 L${75 + 50 * Math.cos(i * Math.PI / 4)} ${75 + 50 * Math.sin(i * Math.PI / 4)}`}
              stroke="currentColor"
              strokeWidth="1"
            />
          ))}
        </svg>
      </motion.div>
    </div>
  )
}