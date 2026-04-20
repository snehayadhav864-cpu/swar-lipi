'use client'

import { useState } from 'react'
import { WorkerAudioProcessor } from '../lib/workerAudioProcessor'

export default function AudioTest() {
  const [result, setResult] = useState<any>(null)
  const [testing, setTesting] = useState(false)

  const testAudioProcessing = async () => {
    setTesting(true)
    try {
      // Create a simple test tone (440 Hz - A4/ध)
      const audioContext = new AudioContext()
      const duration = 2 // 2 seconds
      const sampleRate = audioContext.sampleRate
      const buffer = audioContext.createBuffer(1, duration * sampleRate, sampleRate)
      const channelData = buffer.getChannelData(0)
      
      // Generate 440 Hz sine wave
      for (let i = 0; i < channelData.length; i++) {
        channelData[i] = Math.sin(2 * Math.PI * 440 * i / sampleRate) * 0.5
      }
      
      // Convert to blob
      const offlineContext = new OfflineAudioContext(1, buffer.length, sampleRate)
      const source = offlineContext.createBufferSource()
      source.buffer = buffer
      source.connect(offlineContext.destination)
      source.start()
      
      const renderedBuffer = await offlineContext.startRendering()
      
      // Convert to WAV blob (simplified)
      const arrayBuffer = new ArrayBuffer(44 + renderedBuffer.length * 2)
      const view = new DataView(arrayBuffer)
      
      // WAV header
      const writeString = (offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
          view.setUint8(offset + i, string.charCodeAt(i))
        }
      }
      
      writeString(0, 'RIFF')
      view.setUint32(4, 36 + renderedBuffer.length * 2, true)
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
      view.setUint32(40, renderedBuffer.length * 2, true)
      
      // Audio data
      const channelDataArray = renderedBuffer.getChannelData(0)
      let offset = 44
      for (let i = 0; i < channelDataArray.length; i++) {
        const sample = Math.max(-1, Math.min(1, channelDataArray[i]))
        view.setInt16(offset, sample * 0x7FFF, true)
        offset += 2
      }
      
      const blob = new Blob([arrayBuffer], { type: 'audio/wav' })
      
      // Test the processor
      const processor = new WorkerAudioProcessor()
      const analysisResult = await processor.processAudio(blob)
      
      setResult(analysisResult)
      await audioContext.close()
      
    } catch (error) {
      console.error('Test failed:', error)
      setResult({ error: error instanceof Error ? error.message : 'Unknown error' })
    } finally {
      setTesting(false)
    }
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-saffron/20 mb-6">
      <h3 className="text-xl font-bold text-deepRed mb-4">Audio Processing Test</h3>
      
      <button
        onClick={testAudioProcessing}
        disabled={testing}
        className="bg-saffron hover:bg-vermillion text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
      >
        {testing ? 'Testing...' : 'Test 440Hz Tone (Should detect ध)'}
      </button>
      
      {result && (
        <div className="mt-4 p-4 bg-ivory rounded-lg">
          <h4 className="font-semibold text-deepRed mb-2">Test Result:</h4>
          {result.error ? (
            <p className="text-red-600">Error: {result.error}</p>
          ) : (
            <div className="space-y-2 text-sm">
              <div><strong>Processing Time:</strong> {Math.round(result.processingTime)}ms</div>
              <div><strong>Detected Swaras:</strong> {result.notation.join(' ')}</div>
              <div><strong>Confidence:</strong> {(result.metadata.confidence * 100).toFixed(1)}%</div>
              <div><strong>Avg Frequency:</strong> {result.metadata.avgFrequency} Hz</div>
              <div><strong>Expected:</strong> ध (440 Hz)</div>
              <div className={`font-semibold ${result.notation.includes('ध') ? 'text-green-600' : 'text-red-600'}`}>
                {result.notation.includes('ध') ? '✓ Test PASSED' : '✗ Test FAILED'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}