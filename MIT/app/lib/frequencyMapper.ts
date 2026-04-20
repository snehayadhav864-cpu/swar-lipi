// Simplified frequency mapping for Indian classical music
export class FrequencyMapper {
  private swaraRatios = {
    'सा': 1.000,
    'रे': 1.125,
    'ग': 1.250,
    'म': 1.333,
    'प': 1.500,
    'ध': 1.667,
    'नि': 1.875,
    'सा\'': 2.000
  }

  async processAudio(audioBlob: Blob): Promise<{
    pitchContour: number[]
    swaraSequence: string[]
    tonicFreq: number
    confidence: number
    processingTime: number
  }> {
    const startTime = performance.now()
    
    try {
      const audioContext = new AudioContext()
      const arrayBuffer = await audioBlob.arrayBuffer()
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
      
      const audioData = audioBuffer.getChannelData(0)
      const sampleRate = audioBuffer.sampleRate
      
      // Simple pitch detection in chunks to avoid blocking
      const pitchContour = await this.extractPitchesAsync(audioData, sampleRate)
      const tonicFreq = this.detectTonic(pitchContour)
      const swaraSequence = this.mapToSwaras(pitchContour, tonicFreq)
      const confidence = this.calculateConfidence(pitchContour)
      
      await audioContext.close()
      
      return {
        pitchContour,
        swaraSequence,
        tonicFreq,
        confidence,
        processingTime: performance.now() - startTime
      }
    } catch (error) {
      throw new Error(`Audio processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  private async extractPitchesAsync(audioData: Float32Array, sampleRate: number): Promise<number[]> {
    const chunkSize = 8192
    const pitches: number[] = []
    
    for (let i = 0; i < audioData.length; i += chunkSize) {
      const chunk = audioData.slice(i, i + chunkSize)
      const pitch = this.simplePitchDetection(chunk, sampleRate)
      pitches.push(pitch)
      
      // Yield control to prevent blocking
      if (i % (chunkSize * 4) === 0) {
        await new Promise(resolve => setTimeout(resolve, 0))
      }
    }
    
    return pitches.filter(p => p > 0)
  }

  private simplePitchDetection(chunk: Float32Array, sampleRate: number): number {
    // Simple autocorrelation-based pitch detection
    const minPeriod = Math.floor(sampleRate / 800) // 800 Hz max
    const maxPeriod = Math.floor(sampleRate / 80)  // 80 Hz min
    
    let bestPeriod = 0
    let bestCorrelation = 0
    
    for (let period = minPeriod; period < Math.min(maxPeriod, chunk.length / 2); period++) {
      let correlation = 0
      let count = 0
      
      for (let i = 0; i < chunk.length - period; i++) {
        correlation += chunk[i] * chunk[i + period]
        count++
      }
      
      correlation /= count
      
      if (correlation > bestCorrelation) {
        bestCorrelation = correlation
        bestPeriod = period
      }
    }
    
    return bestPeriod > 0 ? sampleRate / bestPeriod : 0
  }

  private detectTonic(pitchContour: number[]): number {
    const validPitches = pitchContour.filter(p => p > 80 && p < 800)
    if (validPitches.length === 0) return 261.63
    
    // Simple median as tonic estimate
    const sorted = [...validPitches].sort((a, b) => a - b)
    return sorted[Math.floor(sorted.length / 2)]
  }

  private mapToSwaras(pitchContour: number[], tonicFreq: number): string[] {
    const swaras: string[] = []
    
    pitchContour.forEach(pitch => {
      if (pitch === 0) return
      
      const ratio = pitch / tonicFreq
      let normalizedRatio = ratio
      
      // Normalize to octave
      while (normalizedRatio > 2) normalizedRatio /= 2
      while (normalizedRatio < 1) normalizedRatio *= 2
      
      // Find closest swara
      let closestSwara = 'सा'
      let minDistance = Infinity
      
      Object.entries(this.swaraRatios).forEach(([swara, swaraRatio]) => {
        const distance = Math.abs(normalizedRatio - swaraRatio)
        if (distance < minDistance) {
          minDistance = distance
          closestSwara = swara
        }
      })
      
      swaras.push(closestSwara)
    })
    
    // Remove duplicates
    const unique: string[] = []
    let last = ''
    swaras.forEach(s => {
      if (s !== last) {
        unique.push(s)
        last = s
      }
    })
    
    return unique.slice(0, 16) // Limit output
  }

  private calculateConfidence(pitchContour: number[]): number {
    const validPitches = pitchContour.filter(p => p > 0)
    return validPitches.length > 0 ? Math.min(1, validPitches.length / 10) : 0.5
  }
}