'use client'

import { speakSwaras } from '../lib/tts-utils'

export default function TTSTest() {
  const testSwaras = ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni']

  const testTTS = () => {
    console.log('Testing TTS...')
    speakSwaras(testSwaras)
  }

  const testBrowserTTS = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance('Hello, this is a test')
      speechSynthesis.speak(utterance)
    } else {
      console.log('Speech synthesis not supported')
    }
  }

  return (
    <div className="p-4 bg-white rounded-lg border border-saffron/20">
      <h3 className="text-lg font-bold text-deepRed mb-4">🎵 TTS Test</h3>
      <div className="space-x-2">
        <button
          onClick={testTTS}
          className="bg-saffron text-white px-4 py-2 rounded hover:bg-vermillion"
        >
          Test Swaras TTS
        </button>
        <button
          onClick={testBrowserTTS}
          className="bg-gold text-white px-4 py-2 rounded hover:bg-saffron"
        >
          Test Browser TTS
        </button>
      </div>
      <p className="text-sm text-gray-600 mt-2">
        Check browser console for logs. Make sure sound is enabled.
      </p>
    </div>
  )
}