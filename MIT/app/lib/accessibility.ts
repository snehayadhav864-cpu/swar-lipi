// Voice and accessibility utilities
export class AccessibilityManager {
  private synthesis: SpeechSynthesis | null = null
  private recognition: any = null
  private isListening = false

  constructor() {
    if (typeof window !== 'undefined') {
      this.synthesis = window.speechSynthesis
      this.setupSpeechRecognition()
    }
  }

  private setupSpeechRecognition() {
    if (typeof window === 'undefined') return
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition()
      this.recognition.continuous = true
      this.recognition.interimResults = false
      this.recognition.lang = 'en-US'
    }
  }

  // Text-to-Speech with language support
  speak(text: string, lang: string = 'en-US', rate: number = 0.8) {
    if (!this.synthesis) return

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = rate
    utterance.pitch = 1
    utterance.volume = 0.8

    this.synthesis.speak(utterance)
  }

  // Voice commands recognition
  startListening(onCommand: (command: string) => void) {
    if (!this.recognition || this.isListening) return

    this.isListening = true
    this.recognition.onresult = (event: any) => {
      const command = event.results[event.results.length - 1][0].transcript.toLowerCase()
      onCommand(command)
    }

    this.recognition.start()
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop()
      this.isListening = false
    }
  }

  // Read Swar notation aloud
  readNotation(notation: string[], language: string = 'en') {
    const swaraMap: { [key: string]: { [lang: string]: string } } = {
      'सा': { en: 'Sa', hi: 'सा', ta: 'ச' },
      'रे': { en: 'Re', hi: 'रे', ta: 'ரி' },
      'ग': { en: 'Ga', hi: 'ग', ta: 'க' },
      'म': { en: 'Ma', hi: 'म', ta: 'ம' },
      'प': { en: 'Pa', hi: 'प', ta: 'ப' },
      'ध': { en: 'Dha', hi: 'ध', ta: 'த' },
      'नि': { en: 'Ni', hi: 'नि', ta: 'நி' }
    }

    const translatedNotes = notation.map(note => 
      swaraMap[note]?.[language] || note
    ).join(', ')

    const message = language === 'hi' 
      ? `आपकी धुन में स्वर हैं: ${translatedNotes}`
      : `Your melody contains notes: ${translatedNotes}`

    this.speak(message, language === 'hi' ? 'hi-IN' : 'en-US')
  }

  // Announce progress
  announceProgress(count: number, region: string = '') {
    const message = region 
      ? `You've recorded ${count} melodies from ${region} folk today — keep going!`
      : `You've recorded ${count} melodies today — keep going!`
    
    this.speak(message)
  }
}

// Language configurations
export const LANGUAGES = {
  en: { name: 'English', code: 'en-US', rtl: false },
  hi: { name: 'हिंदी', code: 'hi-IN', rtl: false },
  ta: { name: 'தமிழ்', code: 'ta-IN', rtl: false }
}

// Swara translations
export const SWARA_TRANSLATIONS = {
  'सा': { en: 'Sa', hi: 'सा', ta: 'ச' },
  'रे': { en: 'Re', hi: 'रे', ta: 'ரி' },
  'ग': { en: 'Ga', hi: 'ग', ta: 'க' },
  'म': { en: 'Ma', hi: 'म', ta: 'ம' },
  'प': { en: 'Pa', hi: 'प', ta: 'ப' },
  'ध': { en: 'Dha', hi: 'ध', ta: 'த' },
  'नि': { en: 'Ni', hi: 'नि', ta: 'நி' }
}