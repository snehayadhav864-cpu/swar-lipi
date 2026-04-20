'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import SwaraPiano from './SwaraPiano'

export default function SwaraPianoDemo() {
  const [currentDemo, setCurrentDemo] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)

  const demoSongs = [
    {
      name: 'Raga Yaman',
      swaras: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sa\'']
    },
    {
      name: 'Raga Bhupali', 
      swaras: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', 'Sa\'']
    },
    {
      name: 'Raga Malkauns',
      swaras: ['Sa', 'ga', 'Ma', 'dha', 'ni', 'Sa\'']
    }
  ]

  const playDemo = async () => {
    setIsPlaying(true)
    
    // Simulate playing each swara for 500ms
    for (let i = 0; i < demoSongs[currentDemo].swaras.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    
    setIsPlaying(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 className="text-base sm:text-lg font-semibold text-deepRed text-center sm:text-left">🎹 Interactive Swara Piano</h3>
        <div className="flex flex-wrap justify-center sm:justify-end gap-2">
          {demoSongs.map((song, index) => (
            <button
              key={index}
              onClick={() => setCurrentDemo(index)}
              className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm transition-colors ${
                currentDemo === index
                  ? 'bg-saffron text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-saffron/20'
              }`}
            >
              {song.name.replace('Raga ', '')}
            </button>
          ))}
        </div>
      </div>

      <SwaraPiano 
        detectedSwaras={demoSongs[currentDemo].swaras}
        isPlaying={isPlaying}
      />

      <div className="flex justify-center">
        <button
          onClick={playDemo}
          disabled={isPlaying}
          className="bg-saffron hover:bg-vermillion text-white px-6 py-2 rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
        >
          <span>{isPlaying ? '🎵 Playing...' : '▶️ Play Demo'}</span>
        </button>
      </div>

      <div className="text-center text-xs sm:text-sm text-gray-600 space-y-1">
        <p>🎼 Current Raga: <span className="font-semibold text-deepRed">{demoSongs[currentDemo].name}</span></p>
        <p className="break-all">🎵 Swaras: {demoSongs[currentDemo].swaras.join(' → ')}</p>
      </div>
    </div>
  )
}