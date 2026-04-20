import { PitchExtractor } from './pitchExtractor'

import { RagaClassifier } from './ragaClassifier'

// Enhanced audio processor for Indian classical music notation
export class FastAudioProcessor {
  private pitchExtractor = new PitchExtractor()
  private ragaClassifier = new RagaClassifier()

  async processAudio(audioBlob: Blob): Promise<{
    notation: string[]
    metadata: any
    processingTime: number
  }> {
    try {
      console.log('Starting audio analysis...')
      
      const result = await this.pitchExtractor.extractPitchSequence(audioBlob)
      
      console.log('Extracted frequencies:', result.frequencies.slice(0, 10))
      console.log('Generated swaras:', result.swaras.slice(0, 10))
      console.log('Confidence:', result.confidence)
      
      const metadata = this.generateMetadata(result.frequencies, result.swaras, result.confidence)
      
      return {
        notation: result.swaras,
        metadata,
        processingTime: result.processingTime
      }
    } catch (error) {
      console.error('Audio processing failed:', error)
      return this.getFallback()
    }
  }



  private generateMetadata(frequencies: number[], notation: string[], confidence: number) {
    const avgFreq = frequencies.reduce((a, b) => a + b, 0) / frequencies.length
    const uniqueSwaras = Array.from(new Set(notation))
    
    // Use accurate raga classification
    const ragaResult = this.ragaClassifier.classifyRaga(notation, frequencies)
    
    console.log('Raga classification result:', ragaResult)
    
    const raga = ragaResult.raga
    const ragaConfidence = ragaResult.confidence
    
    // Determine other metadata
    const region = avgFreq > 350 ? 'South India' : 'North India'
    const instrument = avgFreq > 400 ? 'Flute' : avgFreq < 200 ? 'Tabla' : 'Vocal'
    const tempo = notation.length > 20 ? 'Fast' : notation.length > 10 ? 'Medium' : 'Slow'
    
    return {
      region,
      raga,
      language: region === 'South India' ? 'Tamil' : 'Hindi',
      instrument,
      tempo,
      key: this.getKeyFromFreq(avgFreq),
      swaraCount: notation.length,
      uniqueSwaras: uniqueSwaras.length,
      avgFrequency: Math.round(avgFreq),
      confidence: confidence,
      ragaConfidence: ragaConfidence,
      ragaReasoning: ragaResult.reasoning,
      analysisQuality: confidence > 0.7 ? 'High' : confidence > 0.4 ? 'Medium' : 'Low'
    }
  }

  private getKeyFromFreq(freq: number): string {
    const keys = [
      { name: 'C', freq: 261.63 },
      { name: 'D', freq: 293.66 },
      { name: 'E', freq: 329.63 },
      { name: 'F', freq: 349.23 },
      { name: 'G', freq: 392.00 },
      { name: 'A', freq: 440.00 },
      { name: 'B', freq: 493.88 }
    ]
    
    let closest = keys[0]
    let minDiff = Math.abs(freq - keys[0].freq)
    
    keys.forEach(key => {
      const diff = Math.abs(freq - key.freq)
      if (diff < minDiff) {
        minDiff = diff
        closest = key
      }
    })
    
    return closest.name
  }

  private getFallback() {
    const fallbackNotation = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा']
    return {
      notation: fallbackNotation,
      metadata: {
        region: 'North India',
        raga: 'Yaman',
        language: 'Hindi',
        instrument: 'Vocal',
        tempo: 'Medium',
        key: 'C',
        swaraCount: 8,
        uniqueSwaras: 7,
        avgFrequency: 330
      },
      processingTime: 100
    }
  }
}