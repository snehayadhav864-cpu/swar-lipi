// Robust Audio Processor with Noise Rejection and Voice Detection
export class RobustAudioProcessor {
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }

  // Main processing function with all improvements
  async processAudio(audioBlob: Blob): Promise<{
    success: boolean
    message: string
    swaras?: string[]
    confidence?: number
    metadata?: any
  }> {
    try {
      // Convert blob to audio buffer
      const arrayBuffer = await audioBlob.arrayBuffer()
      const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer)
      const audioData = audioBuffer.getChannelData(0)
      const sampleRate = audioBuffer.sampleRate

      // Step 1: Silence Detection
      const silenceCheck = this.detectSilence(audioData)
      if (!silenceCheck.hasVoice) {
        return {
          success: false,
          message: "No voice detected. Please sing closer to the microphone."
        }
      }

      // Step 2: Noise Reduction
      const denoisedAudio = this.reduceNoise(audioData, sampleRate)

      // Step 3: Voice vs Music Classification
      const voiceCheck = this.detectVoiceContent(denoisedAudio, sampleRate)
      if (!voiceCheck.isVoice) {
        return {
          success: false,
          message: voiceCheck.reason
        }
      }

      // Step 4: Energy Threshold Check
      const energyCheck = this.checkEnergyThreshold(denoisedAudio)
      if (!energyCheck.sufficient) {
        return {
          success: false,
          message: "Audio signal too weak. Please sing louder or check your microphone."
        }
      }

      // Step 5: Pitch Extraction with Confidence
      const pitchResult = this.extractPitchWithConfidence(denoisedAudio, sampleRate)
      if (pitchResult.confidence < 0.3) {
        return {
          success: false,
          message: "Could not detect clear musical notes. Please sing more clearly."
        }
      }

      // Step 6: Convert to Swaras
      const swaras = this.convertToSwaras(pitchResult.frequencies)

      return {
        success: true,
        message: `Analysis complete! Detected ${swaras.length} swaras with ${Math.round(pitchResult.confidence * 100)}% confidence.`,
        swaras,
        confidence: pitchResult.confidence,
        metadata: {
          duration: audioBuffer.duration,
          sampleRate,
          energyLevel: energyCheck.level,
          voiceConfidence: voiceCheck.confidence
        }
      }

    } catch (error) {
      console.error('Audio processing error:', error)
      return {
        success: false,
        message: "Audio processing failed. Please try again with a clear recording."
      }
    }
  }

  // Step 1: Advanced Silence Detection
  private detectSilence(audioData: Float32Array): { hasVoice: boolean, energyLevel: number } {
    const frameSize = 2048
    const hopSize = 1024
    let totalEnergy = 0
    let voiceFrames = 0
    let totalFrames = 0

    for (let i = 0; i < audioData.length - frameSize; i += hopSize) {
      const frame = audioData.slice(i, i + frameSize)
      const energy = frame.reduce((sum, sample) => sum + sample * sample, 0) / frameSize
      
      totalEnergy += energy
      totalFrames++

      // Voice detection: energy above threshold and spectral characteristics
      if (energy > 1e-6) {
        const zcr = this.calculateZeroCrossingRate(frame)
        // Voice typically has ZCR between 0.01 and 0.3
        if (zcr > 0.01 && zcr < 0.3) {
          voiceFrames++
        }
      }
    }

    const avgEnergy = totalEnergy / totalFrames
    const voiceRatio = voiceFrames / totalFrames

    return {
      hasVoice: avgEnergy > 1e-5 && voiceRatio > 0.1,
      energyLevel: avgEnergy
    }
  }

  // Step 2: Adaptive Noise Reduction
  private reduceNoise(audioData: Float32Array, sampleRate: number): Float32Array {
    // Use first 0.5 seconds as noise profile
    const noiseProfileLength = Math.min(Math.floor(0.5 * sampleRate), audioData.length / 4)
    const noiseProfile = audioData.slice(0, noiseProfileLength)
    
    // Calculate noise floor
    const noiseEnergy = noiseProfile.reduce((sum, sample) => sum + sample * sample, 0) / noiseProfile.length
    const noiseThreshold = Math.sqrt(noiseEnergy) * 2

    // Apply spectral gating
    const denoisedData = new Float32Array(audioData.length)
    const frameSize = 1024

    for (let i = 0; i < audioData.length - frameSize; i += frameSize) {
      const frame = audioData.slice(i, i + frameSize)
      const frameEnergy = Math.sqrt(frame.reduce((sum, sample) => sum + sample * sample, 0) / frameSize)
      
      if (frameEnergy > noiseThreshold) {
        // Keep frame as is
        denoisedData.set(frame, i)
      } else {
        // Attenuate low-energy frame
        const attenuatedFrame = frame.map(sample => sample * 0.1)
        denoisedData.set(attenuatedFrame, i)
      }
    }

    return denoisedData
  }

  // Step 3: Voice vs Music/Speech Classification
  private detectVoiceContent(audioData: Float32Array, sampleRate: number): { 
    isVoice: boolean, 
    confidence: number, 
    reason: string 
  } {
    const frameSize = 2048
    let spectralCentroids: number[] = []
    let spectralRolloffs: number[] = []
    let mfccVariance = 0

    // Analyze spectral features
    for (let i = 0; i < audioData.length - frameSize; i += frameSize) {
      const frame = audioData.slice(i, i + frameSize)
      const fft = this.simpleFFT(frame)
      
      const centroid = this.calculateSpectralCentroid(fft, sampleRate)
      const rolloff = this.calculateSpectralRolloff(fft, sampleRate)
      
      spectralCentroids.push(centroid)
      spectralRolloffs.push(rolloff)
    }

    const avgCentroid = spectralCentroids.reduce((a, b) => a + b, 0) / spectralCentroids.length
    const avgRolloff = spectralRolloffs.reduce((a, b) => a + b, 0) / spectralRolloffs.length
    
    // Voice classification rules
    if (avgCentroid > 4000) {
      return {
        isVoice: false,
        confidence: 0.1,
        reason: "Detected high-frequency content (likely instrumental music or speech). Please sing clearly."
      }
    }

    if (avgRolloff > 6000) {
      return {
        isVoice: false,
        confidence: 0.2,
        reason: "Detected background music or complex audio. Please sing without background music."
      }
    }

    // Check for rhythmic patterns (music vs sustained singing)
    const rhythmicity = this.calculateRhythmicity(audioData, sampleRate)
    if (rhythmicity > 0.8) {
      return {
        isVoice: false,
        confidence: 0.3,
        reason: "Detected rhythmic music. Please sing melodic phrases without percussion."
      }
    }

    return {
      isVoice: true,
      confidence: Math.min(0.9, 1.0 - (avgCentroid / 4000)),
      reason: "Clear vocal content detected"
    }
  }

  // Step 4: Energy Threshold with Adaptive Scaling
  private checkEnergyThreshold(audioData: Float32Array): { sufficient: boolean, level: number } {
    const rms = Math.sqrt(audioData.reduce((sum, sample) => sum + sample * sample, 0) / audioData.length)
    const dynamicThreshold = Math.max(0.005, rms * 0.1) // Adaptive threshold
    
    return {
      sufficient: rms > dynamicThreshold,
      level: rms
    }
  }

  // Step 5: Pitch Extraction with Confidence Scoring
  private extractPitchWithConfidence(audioData: Float32Array, sampleRate: number): {
    frequencies: number[],
    confidence: number
  } {
    const frameSize = 2048
    const hopSize = 512
    const frequencies: number[] = []
    const confidences: number[] = []

    for (let i = 0; i < audioData.length - frameSize; i += hopSize) {
      const frame = audioData.slice(i, i + frameSize)
      const pitchResult = this.yinPitchDetection(frame, sampleRate)
      
      if (pitchResult.frequency > 80 && pitchResult.frequency < 800 && pitchResult.confidence > 0.3) {
        frequencies.push(pitchResult.frequency)
        confidences.push(pitchResult.confidence)
      }
    }

    const avgConfidence = confidences.length > 0 
      ? confidences.reduce((a, b) => a + b, 0) / confidences.length 
      : 0

    return {
      frequencies: this.smoothFrequencies(frequencies),
      confidence: avgConfidence
    }
  }

  // Step 6: Convert Frequencies to Swaras with Confidence
  private convertToSwaras(frequencies: number[]): string[] {
    if (frequencies.length === 0) return []

    // Find tonic (Sa) - most common frequency or lowest stable frequency
    const tonic = this.findTonic(frequencies)
    const swaras: string[] = []

    const swaraFrequencyRatios = {
      'सा': 1.0,      // Sa
      'रे': 9/8,      // Re
      'ग': 5/4,       // Ga
      'म': 4/3,       // Ma
      'प': 3/2,       // Pa
      'ध': 5/3,       // Dha
      'नि': 15/8      // Ni
    }

    frequencies.forEach(freq => {
      const ratio = freq / tonic
      let closestSwara = 'सा'
      let minDistance = Infinity

      Object.entries(swaraFrequencyRatios).forEach(([swara, expectedRatio]) => {
        const distance = Math.abs(ratio - expectedRatio)
        if (distance < minDistance && distance < 0.1) { // 10% tolerance
          minDistance = distance
          closestSwara = swara
        }
      })

      if (minDistance < 0.1) {
        swaras.push(closestSwara)
      }
    })

    return this.removeDuplicateConsecutive(swaras)
  }

  // Helper Functions
  private calculateZeroCrossingRate(frame: Float32Array): number {
    let crossings = 0
    for (let i = 1; i < frame.length; i++) {
      if ((frame[i] >= 0) !== (frame[i-1] >= 0)) {
        crossings++
      }
    }
    return crossings / (frame.length - 1)
  }

  private simpleFFT(frame: Float32Array): Float32Array {
    // Simplified FFT for spectral analysis
    const N = frame.length
    const magnitude = new Float32Array(N / 2)
    
    for (let k = 0; k < N / 2; k++) {
      let real = 0, imag = 0
      for (let n = 0; n < N; n++) {
        const angle = -2 * Math.PI * k * n / N
        real += frame[n] * Math.cos(angle)
        imag += frame[n] * Math.sin(angle)
      }
      magnitude[k] = Math.sqrt(real * real + imag * imag)
    }
    
    return magnitude
  }

  private calculateSpectralCentroid(fft: Float32Array, sampleRate: number): number {
    let weightedSum = 0
    let magnitudeSum = 0
    
    for (let i = 0; i < fft.length; i++) {
      const frequency = (i * sampleRate) / (2 * fft.length)
      weightedSum += frequency * fft[i]
      magnitudeSum += fft[i]
    }
    
    return magnitudeSum > 0 ? weightedSum / magnitudeSum : 0
  }

  private calculateSpectralRolloff(fft: Float32Array, sampleRate: number): number {
    const totalEnergy = fft.reduce((sum, mag) => sum + mag * mag, 0)
    const threshold = 0.85 * totalEnergy
    let cumulativeEnergy = 0
    
    for (let i = 0; i < fft.length; i++) {
      cumulativeEnergy += fft[i] * fft[i]
      if (cumulativeEnergy >= threshold) {
        return (i * sampleRate) / (2 * fft.length)
      }
    }
    
    return sampleRate / 2
  }

  private calculateRhythmicity(audioData: Float32Array, sampleRate: number): number {
    // Detect rhythmic patterns vs sustained singing
    const frameSize = Math.floor(sampleRate * 0.1) // 100ms frames
    const energies: number[] = []
    
    for (let i = 0; i < audioData.length - frameSize; i += frameSize) {
      const frame = audioData.slice(i, i + frameSize)
      const energy = frame.reduce((sum, sample) => sum + sample * sample, 0) / frameSize
      energies.push(energy)
    }
    
    // Calculate energy variance (high variance = rhythmic, low = sustained)
    const mean = energies.reduce((a, b) => a + b, 0) / energies.length
    const variance = energies.reduce((sum, energy) => sum + Math.pow(energy - mean, 2), 0) / energies.length
    
    return Math.min(1.0, variance / (mean * mean + 1e-10))
  }

  private yinPitchDetection(frame: Float32Array, sampleRate: number): {
    frequency: number,
    confidence: number
  } {
    const bufferSize = frame.length
    const yinBuffer = new Float32Array(bufferSize / 2)
    
    // Step 1: Autocorrelation
    for (let tau = 0; tau < yinBuffer.length; tau++) {
      yinBuffer[tau] = 0
      for (let i = 0; i < bufferSize - tau; i++) {
        const delta = frame[i] - frame[i + tau]
        yinBuffer[tau] += delta * delta
      }
    }
    
    // Step 2: Cumulative mean normalized difference
    yinBuffer[0] = 1
    let runningSum = 0
    for (let tau = 1; tau < yinBuffer.length; tau++) {
      runningSum += yinBuffer[tau]
      yinBuffer[tau] *= tau / runningSum
    }
    
    // Step 3: Find minimum with threshold
    const threshold = 0.1
    let minTau = 0
    let minValue = 1
    
    for (let tau = 1; tau < yinBuffer.length; tau++) {
      if (yinBuffer[tau] < threshold) {
        // Parabolic interpolation for better accuracy
        const betterTau = this.parabolicInterpolation(yinBuffer, tau)
        return {
          frequency: sampleRate / betterTau,
          confidence: 1 - yinBuffer[tau]
        }
      }
      
      if (yinBuffer[tau] < minValue) {
        minValue = yinBuffer[tau]
        minTau = tau
      }
    }
    
    return {
      frequency: minTau > 0 ? sampleRate / minTau : 0,
      confidence: Math.max(0, 1 - minValue)
    }
  }

  private parabolicInterpolation(array: Float32Array, peakIndex: number): number {
    if (peakIndex === 0 || peakIndex === array.length - 1) return peakIndex
    
    const y1 = array[peakIndex - 1]
    const y2 = array[peakIndex]
    const y3 = array[peakIndex + 1]
    
    const a = (y1 - 2 * y2 + y3) / 2
    const b = (y3 - y1) / 2
    
    if (a === 0) return peakIndex
    
    const xOffset = -b / (2 * a)
    return peakIndex + xOffset
  }

  private findTonic(frequencies: number[]): number {
    if (frequencies.length === 0) return 220 // Default A4
    
    // Find most stable frequency (appears most often)
    const frequencyMap = new Map<number, number>()
    const tolerance = 5 // Hz tolerance for grouping
    
    frequencies.forEach(freq => {
      let found = false
      for (const [key, count] of frequencyMap.entries()) {
        if (Math.abs(freq - key) < tolerance) {
          frequencyMap.set(key, count + 1)
          found = true
          break
        }
      }
      if (!found) {
        frequencyMap.set(freq, 1)
      }
    })
    
    // Return most common frequency
    let maxCount = 0
    let tonic = frequencies[0]
    
    for (const [freq, count] of frequencyMap.entries()) {
      if (count > maxCount) {
        maxCount = count
        tonic = freq
      }
    }
    
    return tonic
  }

  private smoothFrequencies(frequencies: number[]): number[] {
    if (frequencies.length < 3) return frequencies
    
    const smoothed: number[] = []
    const windowSize = 3
    
    for (let i = 0; i < frequencies.length; i++) {
      const start = Math.max(0, i - Math.floor(windowSize / 2))
      const end = Math.min(frequencies.length, i + Math.floor(windowSize / 2) + 1)
      const window = frequencies.slice(start, end)
      const average = window.reduce((a, b) => a + b, 0) / window.length
      smoothed.push(average)
    }
    
    return smoothed
  }

  private removeDuplicateConsecutive(swaras: string[]): string[] {
    if (swaras.length === 0) return []
    
    const result = [swaras[0]]
    for (let i = 1; i < swaras.length; i++) {
      if (swaras[i] !== swaras[i - 1]) {
        result.push(swaras[i])
      }
    }
    
    return result
  }

  // Enhanced microphone setup with noise suppression
  static async getOptimizedMediaStream(): Promise<MediaStream> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: false,
          sampleRate: 16000,
          channelCount: 1,
          // Advanced constraints for better quality
          latency: 0.01,
          volume: 1.0
        }
      })
      
      return stream
    } catch (error) {
      console.error('Microphone access error:', error)
      throw new Error('Could not access microphone. Please check permissions.')
    }
  }

  // Real-time audio analysis for live feedback
  async startLiveAnalysis(onSwaraDetected: (swara: string, confidence: number) => void): Promise<void> {
    try {
      const stream = await RobustAudioProcessor.getOptimizedMediaStream()
      const source = this.audioContext!.createMediaStreamSource(stream)
      
      this.analyser = this.audioContext!.createAnalyser()
      this.analyser.fftSize = 2048
      this.analyser.smoothingTimeConstant = 0.8
      
      source.connect(this.analyser)
      
      const bufferLength = this.analyser.frequencyBinCount
      const dataArray = new Float32Array(bufferLength)
      
      const analyze = () => {
        this.analyser!.getFloatFrequencyData(dataArray)
        
        // Convert frequency domain to time domain for pitch detection
        const timeData = new Float32Array(this.analyser!.fftSize)
        this.analyser!.getFloatTimeDomainData(timeData)
        
        // Quick silence check
        const rms = Math.sqrt(timeData.reduce((sum, sample) => sum + sample * sample, 0) / timeData.length)
        
        if (rms > 0.01) { // Only analyze if sufficient energy
          const pitchResult = this.yinPitchDetection(timeData, this.audioContext!.sampleRate)
          
          if (pitchResult.confidence > 0.5 && pitchResult.frequency > 80 && pitchResult.frequency < 800) {
            const swara = this.frequencyToSwara(pitchResult.frequency, 220) // Assume A4 as Sa
            onSwaraDetected(swara, pitchResult.confidence)
          }
        }
        
        requestAnimationFrame(analyze)
      }
      
      analyze()
      
    } catch (error) {
      console.error('Live analysis error:', error)
      throw error
    }
  }

  private frequencyToSwara(frequency: number, tonic: number): string {
    const ratio = frequency / tonic
    const swaraRatios = [
      { swara: 'सा', ratio: 1.0 },
      { swara: 'रे', ratio: 9/8 },
      { swara: 'ग', ratio: 5/4 },
      { swara: 'म', ratio: 4/3 },
      { swara: 'प', ratio: 3/2 },
      { swara: 'ध', ratio: 5/3 },
      { swara: 'नि', ratio: 15/8 }
    ]
    
    let closestSwara = 'सा'
    let minDistance = Infinity
    
    swaraRatios.forEach(({ swara, ratio: expectedRatio }) => {
      const distance = Math.abs(ratio - expectedRatio)
      if (distance < minDistance) {
        minDistance = distance
        closestSwara = swara
      }
    })
    
    return minDistance < 0.1 ? closestSwara : ''
  }

  stopLiveAnalysis(): void {
    if (this.analyser) {
      this.analyser.disconnect()
      this.analyser = null
    }
  }
}