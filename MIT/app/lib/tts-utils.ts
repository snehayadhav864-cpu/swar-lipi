// Simple TTS utility for reading swaras
export const speakSwaras = (swaras: string[]) => {
  if (!('speechSynthesis' in window)) {
    console.log('Speech synthesis not supported')
    return
  }

  // Cancel any ongoing speech
  speechSynthesis.cancel()

  // Clean swaras - remove duration markers and octave markers
  const cleanSwaras = swaras
    .filter(swara => swara && swara.trim())
    .map(swara => {
      // Convert Devanagari to English if needed
      const clean = swara.replace(/[~']/g, '')
      return swaraMap[clean] || clean
    })
    .map(swara => swara.toLowerCase())

  if (cleanSwaras.length === 0) {
    console.log('No swaras to read')
    return
  }

  const text = cleanSwaras.join(', ')
  console.log('Speaking:', text)

  const utterance = new SpeechSynthesisUtterance(text)
  
  // Configure speech settings
  utterance.rate = 0.7
  utterance.pitch = 1.1
  utterance.volume = 1.0
  utterance.lang = 'en-US'

  // Wait for voices to load if needed
  const speak = () => {
    const voices = speechSynthesis.getVoices()
    
    if (voices.length > 0) {
      // Try to find a good English voice
      const preferredVoice = voices.find(voice => 
        voice.lang.startsWith('en') && 
        (voice.name.includes('Google') || voice.name.includes('Microsoft'))
      ) || voices.find(voice => voice.lang.startsWith('en'))
      
      if (preferredVoice) {
        utterance.voice = preferredVoice
        console.log('Using voice:', preferredVoice.name)
      }
    }

    speechSynthesis.speak(utterance)
  }

  // Check if voices are already loaded
  if (speechSynthesis.getVoices().length > 0) {
    speak()
  } else {
    // Wait for voices to load
    speechSynthesis.addEventListener('voiceschanged', speak, { once: true })
    // Fallback timeout
    setTimeout(speak, 100)
  }
}

// Map Devanagari swaras to English
const swaraMap: { [key: string]: string } = {
  'सा': 'Sa', 'रे': 'Re', 'ग': 'Ga', 'म': 'Ma', 
  'प': 'Pa', 'ध': 'Dha', 'नि': 'Ni',
  'सा\'': 'Sa', 'रे\'': 'Re', 'ग\'': 'Ga', 'म\'': 'Ma',
  'प\'': 'Pa', 'ध\'': 'Dha', 'नि\'': 'Ni'
}

export const extractSwarasFromNotation = (notation: string): string[] => {
  if (!notation) return []
  
  return notation
    .split('\n')
    .map(line => {
      // Remove timestamp patterns like [00:00] and duration info
      const cleaned = line
        .replace(/\[[\d:]+\]/g, '') // Remove [00:00] timestamps
        .replace(/\(\d+\.?\d*s?\)/g, '') // Remove (2.5s) durations
        .replace(/[⏱️📊🎼|→]/g, '') // Remove emojis and arrows
        .replace(/Total Duration:.*$/g, '') // Remove summary lines
        .replace(/Sections:.*$/g, '')
      
      // Extract both English and Devanagari swaras
      const englishSwaras = cleaned.match(/\b(Sa|Re|Ga|Ma|Pa|Dha|Ni|sa|re|ga|ma|pa|dha|ni)[~']*\b/g) || []
      const devanagariSwaras = cleaned.match(/(सा|रे|ग|म|प|ध|नि)[~']*\b/g) || []
      
      // Convert Devanagari to English
      const convertedSwaras = devanagariSwaras.map(swara => {
        const clean = swara.replace(/[~']/g, '')
        return swaraMap[clean] || swara
      })
      
      return [...englishSwaras, ...convertedSwaras]
    })
    .flat()
    .filter(swara => swara && swara.trim())
}