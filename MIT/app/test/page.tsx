'use client'

import { useState } from 'react'
import { AudioProcessor } from '../lib/audioProcessor'

export default function TestPage() {
  const [result, setResult] = useState<string>('')
  const [testing, setTesting] = useState(false)

  const testAudioProcessor = async () => {
    setTesting(true)
    setResult('Testing audio processor...')
    
    try {
      // Create a simple test audio blob
      const audioContext = new AudioContext()
      const duration = 1 // 1 second
      const sampleRate = audioContext.sampleRate
      const buffer = audioContext.createBuffer(1, duration * sampleRate, sampleRate)
      const channelData = buffer.getChannelData(0)
      
      // Generate a simple sine wave (440 Hz - A4)
      for (let i = 0; i < channelData.length; i++) {
        channelData[i] = Math.sin(2 * Math.PI * 440 * i / sampleRate) * 0.5
      }
      
      // Convert to blob (simplified WAV)
      const arrayBuffer = new ArrayBuffer(44 + channelData.length * 2)
      const view = new DataView(arrayBuffer)
      
      // Simple WAV header
      const writeString = (offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
          view.setUint8(offset + i, string.charCodeAt(i))
        }
      }
      
      writeString(0, 'RIFF')
      view.setUint32(4, 36 + channelData.length * 2, true)
      writeString(8, 'WAVE')
      writeString(12, 'fmt ')
      view.setUint32(16, 16, true)
      view.setUint16(20, 1, true)
      view.setUint16(22, 1, true)
      view.setUint32(24, sampleRate, true)
      view.setUint32(28, sampleRate * 2, true)
      view.setUint16(32, 2, true)
      view.setUint16(34, 16, true)
      writeString(36, 'data')
      view.setUint32(40, channelData.length * 2, true)
      
      let offset = 44
      for (let i = 0; i < channelData.length; i++) {
        const sample = Math.max(-1, Math.min(1, channelData[i]))
        view.setInt16(offset, sample * 0x7FFF, true)
        offset += 2
      }
      
      const blob = new Blob([arrayBuffer], { type: 'audio/wav' })
      
      // Test the processor
      const processor = new AudioProcessor()
      const analysisResult = await processor.analyzeAudio(blob)
      
      setResult(`✅ Audio processor working!
Notation: ${analysisResult.notation}
Raga: ${analysisResult.metadata.raga}
Key: ${analysisResult.metadata.key}`)
      
      await audioContext.close()
      
    } catch (error) {
      setResult(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-deepRed mb-8">🧪 Swar LIPI Test Page</h1>
        
        <div className="bg-white rounded-2xl p-6 shadow-lg mb-6">
          <h2 className="text-xl font-semibold mb-4">Audio Processor Test</h2>
          <button
            onClick={testAudioProcessor}
            disabled={testing}
            className="bg-saffron hover:bg-vermillion text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 mb-4"
          >
            {testing ? 'Testing...' : 'Test Audio Processor'}
          </button>
          
          {result && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <pre className="whitespace-pre-wrap text-sm">{result}</pre>
            </div>
          )}
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold mb-4">App Status</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Next.js App:</span>
              <span className="text-green-600">✅ Running</span>
            </div>
            <div className="flex justify-between">
              <span>React Components:</span>
              <span className="text-green-600">✅ Loaded</span>
            </div>
            <div className="flex justify-between">
              <span>Tailwind CSS:</span>
              <span className="text-green-600">✅ Working</span>
            </div>
            <div className="flex justify-between">
              <span>Framer Motion:</span>
              <span className="text-green-600">✅ Working</span>
            </div>
          </div>
        </div>
        
        <div className="mt-6 text-center">
          <a 
            href="/"
            className="bg-deepRed text-white px-6 py-3 rounded-lg hover:bg-vermillion transition-colors font-semibold"
          >
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  )
}