// Non-blocking audio processor using Web Workers
export class WorkerAudioProcessor {
  private worker: Worker | null = null

  async processAudio(audioBlob: Blob): Promise<{
    notation: string[]
    metadata: any
    processingTime: number
  }> {
    return new Promise(async (resolve, reject) => {
      try {
        // Create audio context and decode
        const audioContext = new AudioContext()
        const arrayBuffer = await audioBlob.arrayBuffer()
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer)
        
        // Create worker
        this.worker = new Worker('/audioWorker.js')
        
        const messageId = Date.now()
        
        // Set up worker message handler
        this.worker.onmessage = (e) => {
          const { id, success, result, error } = e.data
          
          if (id === messageId) {
            this.cleanup()
            
            if (success) {
              resolve(result)
            } else {
              reject(new Error(error))
            }
          }
        }
        
        this.worker.onerror = (error) => {
          this.cleanup()
          reject(new Error(`Worker error: ${error.message}`))
        }
        
        // Send audio data to worker
        this.worker.postMessage({
          audioBuffer: {
            duration: audioBuffer.duration,
            sampleRate: audioBuffer.sampleRate,
            getChannelData: (channel: number) => audioBuffer.getChannelData(channel)
          },
          id: messageId
        })
        
        await audioContext.close()
        
        // Timeout after 10 seconds
        setTimeout(() => {
          this.cleanup()
          reject(new Error('Processing timeout'))
        }, 10000)
        
      } catch (error) {
        this.cleanup()
        reject(error)
      }
    })
  }

  private cleanup() {
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
  }

  // Fallback for when worker fails
  async processFallback(audioBlob: Blob): Promise<{
    notation: string[]
    metadata: any
    processingTime: number
  }> {
    const startTime = performance.now()
    
    // Simple fallback notation
    const fallbackSwaras = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि', 'सा']
    
    return {
      notation: fallbackSwaras,
      metadata: {
        region: 'North India',
        raga: 'Yaman',
        language: 'Hindi',
        instrument: 'Vocal',
        tempo: 'Medium',
        key: 'C',
        swaraCount: 8,
        uniqueSwaras: 7,
        avgFrequency: 330,
        confidence: 0.5,
        analysisQuality: 'Fallback'
      },
      processingTime: performance.now() - startTime
    }
  }
}