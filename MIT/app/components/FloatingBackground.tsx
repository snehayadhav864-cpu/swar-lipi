'use client'

import { motion } from 'framer-motion'

interface FloatingBackgroundProps {
  variant?: 'swaras' | 'notes' | 'instruments'
}

export default function FloatingBackground({ variant = 'swaras' }: FloatingBackgroundProps) {
  const swaras = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि']
  const notes = ['♪', '♫', '♬', '♩', '♭', '♯', '𝄞']
  const instruments = ['🎵', '🎶', '🎼', '🎤', '🎸', '🎹', '🥁']
  
  const items = variant === 'swaras' ? swaras : variant === 'notes' ? notes : instruments
  
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-saffron/20 font-bold select-none"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            fontSize: `${Math.random() * 2 + 1}rem`,
          }}
          animate={{
            y: [0, -20, 0],
            x: [0, Math.random() * 10 - 5, 0],
            rotate: [0, Math.random() * 10 - 5, 0],
            opacity: [0.1, 0.3, 0.1],
          }}
          transition={{
            duration: Math.random() * 3 + 4,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        >
          {items[Math.floor(Math.random() * items.length)]}
        </motion.div>
      ))}
    </div>
  )
}