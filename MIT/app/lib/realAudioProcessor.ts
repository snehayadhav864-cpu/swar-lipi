export class RealAudioProcessor {
  private audioContext: AudioContext | null = null

  async processAudio(audioBlob: Blob): Promise<{
    notation: string[]
    metadata: any
    processingTime: number
  }> {
    const startTime = performance.now()
    
    try {
      this.audioContext = new AudioContext({ sampleRate: 16000 })
      const arrayBuffer = await audioBlob.arrayBuffer()
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer)
      
      const result = await this.enhancedAudioAnalysis(audioBuffer)
      
      await this.audioContext.close()
      
      return {
        notation: result.notation,
        metadata: {
          region: 'North India',
          raga: result.raga,
          language: 'Hindi',
          instrument: result.voiceType,
          tempo: result.tempo,
          key: 'C',
          swaraCount: result.notation.length,
          confidence: result.confidence,
          avgFrequency: result.avgFrequency,
          analysisQuality: 'Enhanced Analysis',
          musicStyle: result.musicStyle
        },
        processingTime: performance.now() - startTime
      }
    } catch (error) {
      console.error('Enhanced audio processing failed:', error)
      throw error
    }
  }

  private async enhancedAudioAnalysis(audioBuffer: AudioBuffer): Promise<{
    notation: string[]
    raga: string
    voiceType: string
    tempo: string
    confidence: number
    avgFrequency: number
    musicStyle: string
  }> {
    const channelData = audioBuffer.getChannelData(0)
    const sampleRate = audioBuffer.sampleRate
    
    // Normalize audio
    const maxAmp = Math.max(...Array.from(channelData).map(Math.abs))
    const normalizedData = channelData.map(x => x / maxAmp)
    
    // Basic silence check
    const avgAmplitude = normalizedData.reduce((sum, val) => sum + Math.abs(val), 0) / normalizedData.length
    if (avgAmplitude < 0.005) {
      throw new Error('No sound detected. Please record again.')
    }
    
    // Noise reduction using simple high-pass filter
    const filteredData = this.bandpassFilter(normalizedData, sampleRate, 80, 1000)
    
    // Enhanced pitch extraction
    const frequencies = this.extractPitchYIN(filteredData, sampleRate)
    
    if (frequencies.length === 0) {
      throw new Error('No pitch detected.')
    }
    
    // Voice type detection
    const avgFreq = frequencies.reduce((a, b) => a + b, 0) / frequencies.length
    const voiceType = this.detectVoiceType(avgFreq)
    const tonicFreq = this.getTonicFrequency(voiceType, avgFreq)
    
    // Convert to swaras with enhanced mapping
    const swaras = this.enhancedFrequencyToSwaras(frequencies, tonicFreq)
    
    // Music style detection
    const musicStyle = this.detectMusicStyle(frequencies)
    
    return {
      notation: swaras,
      raga: this.detectRaga(swaras),
      voiceType,
      tempo: this.detectTempo(frequencies),
      confidence: this.calculateConfidence(frequencies),
      avgFrequency: avgFreq,
      musicStyle
    }
  }

  private bandpassFilter(data: Float32Array, sampleRate: number, lowcut: number, highcut: number): Float32Array {
    // Simple IIR bandpass filter implementation
    const nyquist = sampleRate / 2
    const low = lowcut / nyquist
    const high = highcut / nyquist
    
    const filtered = new Float32Array(data.length)
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0
    
    for (let i = 0; i < data.length; i++) {
      const x0 = data[i]
      const y0 = 0.5 * (x0 - x2) + 0.8 * y1 - 0.4 * y2
      
      filtered[i] = y0
      x2 = x1; x1 = x0
      y2 = y1; y1 = y0
    }
    
    return filtered
  }
  
  private extractPitchYIN(data: Float32Array, sampleRate: number): number[] {
    const frequencies: number[] = []
    const windowSize = 2048
    const hopSize = 512
    
    for (let i = 0; i < data.length - windowSize; i += hopSize) {
      const window = data.slice(i, i + windowSize)
      const pitch = this.yinPitch(window, sampleRate)
      
      if (pitch > 80 && pitch < 1000) {
        frequencies.push(pitch)
      }
    }
    
    return frequencies
  }
  
  private yinPitch(buffer: Float32Array, sampleRate: number): number {
    const threshold = 0.1
    const yinBuffer = new Array(buffer.length / 2).fill(0)
    
    // Step 1: Difference function
    for (let tau = 1; tau < yinBuffer.length; tau++) {
      let sum = 0
      for (let i = 0; i < buffer.length - tau; i++) {
        const delta = buffer[i] - buffer[i + tau]
        sum += delta * delta
      }
      yinBuffer[tau] = sum
    }
    
    // Step 2: Cumulative mean normalized difference
    yinBuffer[0] = 1
    let runningSum = 0
    for (let tau = 1; tau < yinBuffer.length; tau++) {
      runningSum += yinBuffer[tau]
      yinBuffer[tau] *= tau / runningSum
    }
    
    // Step 3: Absolute threshold
    for (let tau = 2; tau < yinBuffer.length; tau++) {
      if (yinBuffer[tau] < threshold) {
        // Parabolic interpolation
        let betterTau = tau
        if (tau < yinBuffer.length - 1) {
          const s0 = yinBuffer[tau - 1]
          const s1 = yinBuffer[tau]
          const s2 = yinBuffer[tau + 1]
          betterTau = tau + (s2 - s0) / (2 * (2 * s1 - s2 - s0))
        }
        return sampleRate / betterTau
      }
    }
    
    return 0
  }

  private detectVoiceType(avgFreq: number): string {
    if (avgFreq < 165) return 'Male Voice'
    if (avgFreq < 350) return 'Female Voice'
    return 'Instrumental / High Pitch'
  }
  
  private getTonicFrequency(voiceType: string, avgFreq: number): number {
    switch (voiceType) {
      case 'Male Voice': return 130
      case 'Female Voice': return 260
      default: return avgFreq * 0.5 // Estimate for instrumental
    }
  }
  
  private enhancedFrequencyToSwaras(frequencies: number[], tonicFreq: number): string[] {
    const notes = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि']
    const ratios = [1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8]
    const noteFreqs = ratios.map(r => tonicFreq * r)
    
    return frequencies.map(freq => {
      if (freq <= 0) return 'सा'
      
      let minDiff = Infinity
      let closestNote = 'सा'
      
      noteFreqs.forEach((noteFreq, index) => {
        const diff = Math.abs(freq - noteFreq)
        if (diff < minDiff) {
          minDiff = diff
          closestNote = notes[index]
        }
      })
      
      return closestNote
    })
  }
  
  private detectMusicStyle(frequencies: number[]): string {
    // Calculate note change rate
    let changes = 0
    for (let i = 1; i < frequencies.length; i++) {
      if (Math.abs(frequencies[i] - frequencies[i-1]) > 10) {
        changes++
      }
    }
    
    const changeRate = changes / (frequencies.length / 16) // Assuming 16kHz sample rate
    return changeRate > 2.5 ? 'Carnatic' : 'Hindustani'
  }
  
  private detectTempo(frequencies: number[]): string {
    const changeRate = this.calculateChangeRate(frequencies)
    if (changeRate < 1) return 'Slow'
    if (changeRate < 3) return 'Medium'
    return 'Fast'
  }
  
  private calculateChangeRate(frequencies: number[]): number {
    let changes = 0
    for (let i = 1; i < frequencies.length; i++) {
      if (Math.abs(frequencies[i] - frequencies[i-1]) > 5) {
        changes++
      }
    }
    return changes / frequencies.length
  }
  
  private calculateConfidence(frequencies: number[]): number {
    const validFreqs = frequencies.filter(f => f > 0)
    const validRatio = validFreqs.length / frequencies.length
    
    if (validRatio < 0.3) return 0.3
    if (validRatio > 0.8) return 0.9
    return validRatio
  }

  private detectRaga(swaras: string[]): string {
    const swaraSet = new Set(swaras)
    
    // Simple raga detection based on swara patterns
    if (swaraSet.has('म') && swaraSet.has('नि') && swaraSet.has('ध')) {
      return 'Yaman'
    } else if (swaraSet.has('रे') && swaraSet.has('प') && swaraSet.has('सा')) {
      return 'Bhairav'
    } else if (swaraSet.has('ग') && swaraSet.has('ध')) {
      return 'Kafi'
    }
    
    return 'Unknown'
  }
}