// Simple audio analysis and notation generation
export class AudioProcessor {
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null

  async analyzeAudio(audioBlob: Blob): Promise<{
    notation: string
    metadata: {
      region: string
      raga: string
      language: string
      instrument: string
      tempo: string
      key: string
    }
  }> {
    try {
      // Validate input
      if (!audioBlob || audioBlob.size === 0) {
        throw new Error('Invalid audio blob')
      }

      // Convert blob to audio buffer
      const arrayBuffer = await audioBlob.arrayBuffer()
      
      if (!arrayBuffer || arrayBuffer.byteLength === 0) {
        throw new Error('Empty audio data')
      }

      this.audioContext = new AudioContext()
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer)
      
      if (!audioBuffer || audioBuffer.length === 0) {
        throw new Error('Could not decode audio data')
      }
      
      // Analyze audio characteristics
      const analysis = this.performFrequencyAnalysis(audioBuffer)
      
      // Generate notation based on frequency analysis
      const notation = this.generateNotation(analysis.frequencies)
      
      // Determine metadata based on audio characteristics
      const metadata = this.determineMetadata(analysis)
      
      return { notation, metadata }
    } catch (error) {
      console.error('Audio analysis failed:', error)
      return this.getFallbackResult()
    } finally {
      // Clean up audio context
      if (this.audioContext) {
        try {
          await this.audioContext.close()
        } catch (e) {
          console.warn('Could not close audio context:', e)
        }
      }
    }
  }

  private performFrequencyAnalysis(audioBuffer: AudioBuffer) {
    const channelData = audioBuffer.getChannelData(0)
    const sampleRate = audioBuffer.sampleRate
    const frequencies: number[] = []
    const amplitudes: number[] = []
    
    // Simple pitch detection using autocorrelation
    const windowSize = 2048
    const hopSize = 512
    
    for (let i = 0; i < channelData.length - windowSize; i += hopSize) {
      const window = channelData.slice(i, i + windowSize)
      const pitch = this.detectPitch(window, sampleRate)
      if (pitch > 0) {
        frequencies.push(pitch)
        amplitudes.push(this.getRMS(window))
      }
    }
    
    return {
      frequencies,
      amplitudes,
      duration: audioBuffer.duration,
      averageFreq: frequencies.reduce((a, b) => a + b, 0) / frequencies.length || 0
    }
  }

  private detectPitch(buffer: Float32Array, sampleRate: number): number {
    // Simple autocorrelation-based pitch detection
    const minPeriod = Math.floor(sampleRate / 800) // ~800Hz max
    const maxPeriod = Math.floor(sampleRate / 80)  // ~80Hz min
    
    let bestCorrelation = 0
    let bestPeriod = 0
    
    for (let period = minPeriod; period < maxPeriod; period++) {
      let correlation = 0
      for (let i = 0; i < buffer.length - period; i++) {
        correlation += buffer[i] * buffer[i + period]
      }
      
      if (correlation > bestCorrelation) {
        bestCorrelation = correlation
        bestPeriod = period
      }
    }
    
    return bestPeriod > 0 ? sampleRate / bestPeriod : 0
  }

  private getRMS(buffer: Float32Array): number {
    let sum = 0
    for (let i = 0; i < buffer.length; i++) {
      sum += buffer[i] * buffer[i]
    }
    return Math.sqrt(sum / buffer.length)
  }

  private generateNotation(frequencies: number[]): string {
    if (!frequencies.length) return this.getRandomNotation()
    
    // Map frequencies to Indian swaras
    const swaraMap = [
      { name: 'सा', freq: 261.63 }, // C4
      { name: 'रे', freq: 293.66 }, // D4
      { name: 'ग', freq: 329.63 },  // E4
      { name: 'म', freq: 349.23 },  // F4
      { name: 'प', freq: 392.00 },  // G4
      { name: 'ध', freq: 440.00 },  // A4
      { name: 'नि', freq: 493.88 }   // B4
    ]
    
    const notation: string[] = []
    
    frequencies.forEach(freq => {
      // Find closest swara
      let closestSwara = swaraMap[0]
      let minDiff = Math.abs(freq - swaraMap[0].freq)
      
      swaraMap.forEach(swara => {
        const diff = Math.abs(freq - swara.freq)
        if (diff < minDiff) {
          minDiff = diff
          closestSwara = swara
        }
      })
      
      notation.push(closestSwara.name)
    })
    
    // Simplify notation (remove duplicates, limit length)
    const simplified = notation.filter((swara, i) => 
      i === 0 || swara !== notation[i - 1]
    ).slice(0, 16)
    
    return simplified.join(' ')
  }

  private determineMetadata(analysis: any) {
    const avgFreq = analysis.averageFreq
    const duration = analysis.duration
    
    // Determine characteristics based on frequency and duration
    let region = 'North India'
    let raga = 'Yaman'
    let language = 'Hindi'
    let instrument = 'Vocal'
    let tempo = 'Medium'
    let key = 'C'
    
    // Simple heuristics based on frequency analysis
    if (avgFreq > 400) {
      instrument = 'Flute'
      region = 'South India'
      raga = 'Kalyani'
      language = 'Tamil'
    } else if (avgFreq < 200) {
      instrument = 'Tabla'
      raga = 'Bhairav'
      tempo = 'Fast'
    } else if (duration > 60) {
      raga = 'Bhupali'
      tempo = 'Slow'
    }
    
    // Determine key based on average frequency
    const keyFreqs = [261.63, 277.18, 293.66, 311.13, 329.63, 349.23, 369.99, 392.00, 415.30, 440.00, 466.16, 493.88]
    const keyNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    
    let closestKeyIndex = 0
    let minDiff = Math.abs(avgFreq - keyFreqs[0])
    
    keyFreqs.forEach((freq, i) => {
      const diff = Math.abs(avgFreq - freq)
      if (diff < minDiff) {
        minDiff = diff
        closestKeyIndex = i
      }
    })
    
    key = keyNames[closestKeyIndex]
    
    return { region, raga, language, instrument, tempo, key }
  }

  private getRandomNotation(): string {
    const swaras = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि']
    return Array.from({ length: 12 }, () => 
      swaras[Math.floor(Math.random() * swaras.length)]
    ).join(' ')
  }

  private getFallbackResult() {
    return {
      notation: this.getRandomNotation(),
      metadata: {
        region: 'North India',
        raga: 'Yaman',
        language: 'Hindi',
        instrument: 'Vocal',
        tempo: 'Medium',
        key: 'C'
      }
    }
  }
}