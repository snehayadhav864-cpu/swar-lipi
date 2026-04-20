// Robust pitch extraction for Indian classical music
export class PitchExtractor {
  private swaraFrequencies = {
    'सा': 261.63, // C4 - Shadja
    'रे': 293.66, // D4 - Rishabha  
    'ग': 329.63,  // E4 - Gandhar
    'म': 349.23,  // F4 - Madhyam
    'प': 392.00,  // G4 - Pancham
    'ध': 440.00,  // A4 - Dhaivat
    'नि': 493.88  // B4 - Nishad
  }

  async extractPitchSequence(audioBlob: Blob): Promise<{
    frequencies: number[]
    swaras: string[]
    confidence: number
    processingTime: number
  }> {
    const startTime = performance.now()
    
    try {
      const audioContext = new AudioContext()
      const arrayBuffer = await audioBlob.arrayBuffer()
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
      
      const frequencies = this.analyzeAudioBuffer(audioBuffer)
      const swaras = this.mapFrequenciesToSwaras(frequencies)
      const confidence = this.calculateConfidence(frequencies)
      
      await audioContext.close()
      
      return {
        frequencies,
        swaras,
        confidence,
        processingTime: performance.now() - startTime
      }
    } catch (error) {
      console.error('Pitch extraction failed:', error)
      throw error
    }
  }

  private analyzeAudioBuffer(audioBuffer: AudioBuffer): number[] {
    const channelData = audioBuffer.getChannelData(0)
    const sampleRate = audioBuffer.sampleRate
    const frequencies: number[] = []
    
    // Use overlapping windows for better accuracy
    const windowSize = 2048
    const hopSize = 512
    const windowFunction = this.createHannWindow(windowSize)
    
    for (let i = 0; i <= channelData.length - windowSize; i += hopSize) {
      const window = new Float32Array(windowSize)
      
      // Apply window function
      for (let j = 0; j < windowSize; j++) {
        window[j] = channelData[i + j] * windowFunction[j]
      }
      
      const pitch = this.detectPitchYIN(window, sampleRate)
      
      if (pitch > 80 && pitch < 1000) { // Valid musical range
        frequencies.push(pitch)
      }
    }
    
    return this.smoothFrequencies(frequencies)
  }

  private createHannWindow(size: number): Float32Array {
    const window = new Float32Array(size)
    for (let i = 0; i < size; i++) {
      window[i] = 0.5 * (1 - Math.cos(2 * Math.PI * i / (size - 1)))
    }
    return window
  }

  private detectPitchYIN(buffer: Float32Array, sampleRate: number): number {
    const threshold = 0.1
    const bufferSize = buffer.length
    const halfBufferSize = Math.floor(bufferSize / 2)
    const yinBuffer = new Float32Array(halfBufferSize)
    
    // Step 1: Calculate difference function
    for (let tau = 0; tau < halfBufferSize; tau++) {
      yinBuffer[tau] = 0
      for (let i = 0; i < halfBufferSize; i++) {
        const delta = buffer[i] - buffer[i + tau]
        yinBuffer[tau] += delta * delta
      }
    }
    
    // Step 2: Calculate cumulative mean normalized difference
    yinBuffer[0] = 1
    let runningSum = 0
    
    for (let tau = 1; tau < halfBufferSize; tau++) {
      runningSum += yinBuffer[tau]
      yinBuffer[tau] *= tau / runningSum
    }
    
    // Step 3: Find absolute threshold
    let tau = 2 // Start from tau = 2 to avoid octave errors
    while (tau < halfBufferSize) {
      if (yinBuffer[tau] < threshold) {
        while (tau + 1 < halfBufferSize && yinBuffer[tau + 1] < yinBuffer[tau]) {
          tau++
        }
        break
      }
      tau++
    }
    
    if (tau === halfBufferSize || yinBuffer[tau] >= threshold) {
      return 0 // No pitch found
    }
    
    // Step 4: Parabolic interpolation
    const betterTau = this.parabolicInterpolation(yinBuffer, tau)
    
    return sampleRate / betterTau
  }

  private parabolicInterpolation(array: Float32Array, x: number): number {
    if (x < 1 || x >= array.length - 1) return x
    
    const xv = array[x - 1] - array[x + 1]
    const yv = array[x - 1] - 2 * array[x] + array[x + 1]
    
    return yv !== 0 ? x + xv / (2 * yv) : x
  }

  private smoothFrequencies(frequencies: number[]): number[] {
    if (frequencies.length < 3) return frequencies
    
    const smoothed: number[] = []
    
    // Apply median filter to remove outliers
    for (let i = 0; i < frequencies.length; i++) {
      const start = Math.max(0, i - 1)
      const end = Math.min(frequencies.length - 1, i + 1)
      const window = frequencies.slice(start, end + 1).sort((a, b) => a - b)
      smoothed.push(window[Math.floor(window.length / 2)])
    }
    
    return smoothed
  }

  private mapFrequenciesToSwaras(frequencies: number[]): string[] {
    const swaras: string[] = []
    const swaraNames = Object.keys(this.swaraFrequencies) as Array<keyof typeof this.swaraFrequencies>
    
    frequencies.forEach(freq => {
      let closestSwara = 'सा'
      let minDistance = Infinity
      
      swaraNames.forEach(swara => {
        const swaraFreq = this.swaraFrequencies[swara]
        
        // Check multiple octaves
        for (let octave = 0.5; octave <= 4; octave *= 2) {
          const octaveFreq = swaraFreq * octave
          const distance = Math.abs(freq - octaveFreq)
          
          if (distance < minDistance) {
            minDistance = distance
            closestSwara = swara
          }
        }
      })
      
      swaras.push(closestSwara)
    })
    
    // Remove consecutive duplicates
    const cleaned: string[] = []
    let lastSwara = ''
    
    swaras.forEach(swara => {
      if (swara !== lastSwara) {
        cleaned.push(swara)
        lastSwara = swara
      }
    })
    
    return cleaned
  }

  private calculateConfidence(frequencies: number[]): number {
    if (frequencies.length === 0) return 0
    
    // Calculate confidence based on frequency stability
    const variance = this.calculateVariance(frequencies)
    const avgFreq = frequencies.reduce((a, b) => a + b, 0) / frequencies.length
    
    // Normalize confidence (lower variance = higher confidence)
    const normalizedVariance = variance / (avgFreq * avgFreq)
    const confidence = Math.max(0, Math.min(1, 1 - normalizedVariance))
    
    return Math.round(confidence * 100) / 100
  }

  private calculateVariance(numbers: number[]): number {
    const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length
    const squaredDiffs = numbers.map(num => Math.pow(num - mean, 2))
    return squaredDiffs.reduce((a, b) => a + b, 0) / numbers.length
  }
}