'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mic, MicOff, Volume2, VolumeX, Languages, Accessibility } from 'lucide-react'
import { useAccessibility } from '../contexts/AccessibilityContext'
import { useLanguage } from '../contexts/LanguageContext'

export default function AccessibilityControls() {
  const { 
    isVoiceEnabled, 
    setVoiceEnabled,
    isListening,
    startVoiceCommands,
    stopVoiceCommands,
    speak
  } = useAccessibility()
  const { t } = useLanguage()

  const [showControls, setShowControls] = useState(false)

  const handleVoiceCommand = (command: string) => {
    speak(`Command received: ${command}`)
    
    if (command.includes('start recording')) {
      speak('Starting recording')
      // Trigger recording
    } else if (command.includes('stop recording')) {
      speak('Stopping recording')
      // Stop recording
    } else if (command.includes('save')) {
      speak('Saving your recording')
      // Save recording
    } else if (command.includes('read notation')) {
      speak('Reading your notation')
      // Read current notation
    }
  }

  const toggleVoiceCommands = () => {
    if (isListening) {
      stopVoiceCommands()
      speak('Voice commands disabled')
    } else {
      startVoiceCommands(handleVoiceCommand)
      speak('Voice commands enabled. Say start recording, stop recording, save, or read notation')
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Accessibility Toggle Button */}
      <motion.button
        onClick={() => setShowControls(!showControls)}
        className="bg-saffron hover:bg-vermillion text-white p-3 rounded-full shadow-lg mb-2"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label="Accessibility Controls"
      >
        <Accessibility className="h-6 w-6" />
      </motion.button>

      {/* Controls Panel */}
      {showControls && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-saffron/20 mb-2 min-w-[200px]"
        >
          <h3 className="text-sm font-semibold text-deepRed mb-3">Accessibility</h3>
          
          {/* Voice Toggle */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-700">{t('voiceFeedback')}</span>
            <button
              onClick={() => {
                setVoiceEnabled(!isVoiceEnabled)
                speak(isVoiceEnabled ? 'Voice disabled' : 'Voice enabled')
              }}
              className={`p-2 rounded-lg transition-colors ${
                isVoiceEnabled ? 'bg-saffron text-white' : 'bg-gray-200 text-gray-600'
              }`}
              aria-label={isVoiceEnabled ? 'Disable voice' : 'Enable voice'}
            >
              {isVoiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>

          {/* Voice Commands */}
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-700">{t('voiceCommands')}</span>
            <button
              onClick={toggleVoiceCommands}
              className={`p-2 rounded-lg transition-colors ${
                isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 text-gray-600'
              }`}
              aria-label={isListening ? 'Stop listening' : 'Start listening'}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
          </div>



          {/* Voice Commands Help */}
          {isListening && (
            <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
              <p className="font-medium mb-1">Say:</p>
              <p>"Start recording"</p>
              <p>"Stop recording"</p>
              <p>"Save"</p>
              <p>"Read notation"</p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}