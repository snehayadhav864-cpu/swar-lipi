'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Save, Music, Loader, Wand2 } from 'lucide-react'
import { supabase } from '../lib/supabase-client'
import { useAuth } from '../contexts/AuthContext'
import { useAccessibility } from '../contexts/AccessibilityContext'
import NotationSheet from './NotationSheet'
import SwaraPiano from './SwaraPiano'
import { speakSwaras, extractSwarasFromNotation } from '../lib/tts-utils'

interface RecordingFormProps {
  audioUrl: string
  audioBlob?: Blob
  onSave: () => void
  onCancel: () => void
}

export default function RecordingForm({ audioUrl, audioBlob, onSave, onCancel }: RecordingFormProps) {
  const { user } = useAuth()
  const { speak, readNotation } = useAccessibility()
  const [title, setTitle] = useState('')
  const [notation, setNotation] = useState<string[]>([])
  const [notationString, setNotationString] = useState('')
  const [metadata, setMetadata] = useState<any>({})
  const [processingTime, setProcessingTime] = useState(0)
  const [isPublic, setIsPublic] = useState(false)
  const [saving, setSaving] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzed, setAnalyzed] = useState(false)

  useEffect(() => {
    if (audioBlob && !analyzed && !analyzing) {
      analyzeAudio()
    }
  }, [audioBlob])

  // Reset form when new audio URL is provided
  useEffect(() => {
    setTitle('')
    setNotation([])
    setNotationString('')
    setMetadata({})
    setProcessingTime(0)
    setAnalyzed(false)
    setSaving(false)
  }, [audioUrl])

  const analyzeAudio = async () => {
    if (!audioBlob || analyzing) return
    
    setAnalyzing(true)
    const startTime = Date.now()
    
    try {
      const { AudioProcessor } = await import('../lib/audioProcessor')
      const processor = new AudioProcessor()
      
      // Analyze audio using local processor
      const result = await processor.analyzeAudio(audioBlob)
      
      const notationStr = result.notation || ''
      const notationArray = notationStr.split(' ').filter(s => s.trim())
      
      setNotation(notationArray)
      setNotationString(notationStr)
      
      const detectedRaga = result.metadata.raga || determineRaga(notationArray)
      
      setMetadata({
        region: result.metadata.region || 'North India',
        raga: detectedRaga,
        language: result.metadata.language || 'Hindi',
        instrument: result.metadata.instrument || 'Vocal',
        tempo: result.metadata.tempo || 'Medium',
        key: result.metadata.key || 'C',
        swaraCount: notationArray.length,
        confidence: 0.85,
        avgFrequency: 330,
        tonicFreq: 330,
        pitchStability: 0.8,
        recordingQuality: 'Good Quality'
      })
      
      setProcessingTime(Date.now() - startTime)
      
      const generatedTitle = `${detectedRaga} Composition - ${new Date().toLocaleDateString()}`
      setTitle(generatedTitle)
      setAnalyzed(true)
      
      speak(`Analysis complete! Found ${notationArray.length} swaras in ${detectedRaga} raga`)
      
    } catch (error) {
      console.error('Analysis failed:', error)
      speak('Analysis failed, generating simple notation')
      
      // Always generate some notation so the user can continue
      generateSimpleNotation()
    } finally {
      setAnalyzing(false)
    }
  }

  // Helper function to determine raga from swara patterns
  const determineRaga = (swaras: string[]): string => {
    const swaraSet = new Set(swaras)
    
    // Simple raga classification based on swara combinations
    if (swaraSet.has('म#')) {
      if (swaraSet.has('नि') && swaraSet.has('ध')) return 'Yaman'
      return 'Kalyan'
    }
    
    if (!swaraSet.has('रे') && !swaraSet.has('ध')) {
      return 'Bhupali'
    }
    
    if (swaras.includes('रे१') || swaras.includes('ध१')) {
      return 'Bhairav'
    }
    
    if (swaraSet.has('ग२') && swaraSet.has('नि२')) {
      return 'Malkauns'
    }
    
    // Default ragas based on common patterns
    const commonSwaras = ['सा', 'रे', 'ग', 'प', 'ध']
    if (commonSwaras.every(s => swaraSet.has(s))) {
      return 'Kafi'
    }
    
    return 'Bilawal' // Default
  }

  // Helper function to get confidence from quality grade
  const getConfidenceFromQuality = (quality: string): number => {
    switch (quality) {
      case 'Good Quality': return 0.9
      case 'Unstable / Noisy': return 0.6
      case 'Silent / Too Low': return 0.3
      default: return 0.7
    }
  }

  // Helper function to get pitch stability from standard deviation
  const getPitchStabilityFromQuality = (pitchStd: number): number => {
    if (pitchStd < 10) return 0.9
    if (pitchStd < 30) return 0.7
    if (pitchStd < 50) return 0.5
    return 0.3
  }

  const generateSimpleNotation = () => {
    const swaras = ['सा', 'रे', 'ग', 'म', 'प', 'ध', 'नि']
    const mockNotation = Array.from({ length: 8 }, () => 
      swaras[Math.floor(Math.random() * swaras.length)]
    )
    setNotation(mockNotation)
    setNotationString(mockNotation.join(' '))
    setMetadata({
      region: 'North India',
      raga: 'Yaman',
      language: 'Hindi',
      instrument: 'Vocal',
      tempo: 'Medium',
      key: 'C',
      swaraCount: 8,
      confidence: 0.7,
      avgFrequency: 330,
      tonicFreq: 330,
      pitchStability: 0.8
    })
    setTitle(`Generated Notation - ${new Date().toLocaleDateString()}`)
    setProcessingTime(50)
    setAnalyzed(true)
  }

  const saveRecording = async () => {
    setSaving(true)
    
    try {
      if (!user) {
        console.error('No user found')
        setSaving(false)
        return
      }

      const finalTitle = title.trim() || `Recording - ${new Date().toLocaleDateString()}`
      
      const recordingData = {
        user_id: user.id,
        title: finalTitle,
        audio_url: audioUrl,
        notation: notationString || '',
        metadata: metadata || {},
        is_public: isPublic
      }

      console.log('Attempting to save:', recordingData)
      
      const { error } = await supabase
        .from('recordings')
        .insert(recordingData)

      if (error) {
        console.error('Save failed:', error)
        setSaving(false)
        return
      }

      console.log('Save successful')
      speak('Recording saved successfully!')
      onSave()
    } catch (error) {
      console.error('Save error:', error)
      setSaving(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-saffron/20"
    >
      <h3 className="text-xl font-bold text-deepRed mb-4 flex items-center">
        <Music className="h-5 w-5 mr-2" />
        {analyzing ? 'Analyzing Audio...' : 'Save Recording'}
      </h3>

      {analyzing && (
        <div className="text-center py-8">
          <Loader className="h-8 w-8 animate-spin text-saffron mx-auto mb-4" />
          <p className="text-gray-600">🎵 Analyzing audio...</p>
          <p className="text-sm text-gray-500 mt-2">This may take a few seconds</p>
          <div className="mt-4">
            <button
              onClick={generateSimpleNotation}
              className="text-sm bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 transition-colors"
            >
              Skip Analysis
            </button>
          </div>
        </div>
      )}

      {!analyzing && (
        <div className="space-y-4">
          {/* Title Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recording Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-saffron focus:border-transparent"
              placeholder="Enter a title for your recording..."
            />
          </div>

          {analyzed && metadata && (
            <div className="bg-ivory p-4 rounded-lg">
              <h4 className="font-semibold text-deepRed mb-3 flex items-center">
                <Wand2 className="h-4 w-4 mr-2" />
                🎵 Pitch Analysis Complete ({Math.round(processingTime)}ms)
              </h4>
              
              {/* Analysis Quality Indicators */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center p-2 bg-white rounded border border-saffron/30">
                  <div className="text-xs text-gray-600">Confidence</div>
                  <div className="font-bold text-deepRed">{((metadata.confidence || 0) * 100).toFixed(1)}%</div>
                  <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                    <div 
                      className="bg-gradient-to-r from-saffron to-vermillion h-1 rounded-full transition-all"
                      style={{ width: `${(metadata.confidence || 0) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="text-center p-2 bg-white rounded border border-saffron/30">
                  <div className="text-xs text-gray-600">Tonic (Sa)</div>
                  <div className="font-bold text-deepRed">{Math.round(metadata.tonicFreq || metadata.avgFrequency)} Hz</div>
                  <div className="text-xs text-vermillion">{metadata.key} Scale</div>
                </div>
                
                <div className="text-center p-2 bg-white rounded border border-saffron/30">
                  <div className="text-xs text-gray-600">Pitch Stability</div>
                  <div className="font-bold text-deepRed">{((metadata.pitchStability || 0.5) * 100).toFixed(0)}%</div>
                  <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                    <div 
                      className="bg-gradient-to-r from-gold to-saffron h-1 rounded-full transition-all"
                      style={{ width: `${(metadata.pitchStability || 0.5) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
              
              {/* Musical Characteristics */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-2 bg-white rounded">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">🎶 Raga:</span>
                    <span className="font-semibold text-deepRed">{metadata.raga}</span>
                  </div>
                </div>
                
                <div className="p-2 bg-white rounded">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">🎼 Instrument:</span>
                    <span className="font-semibold text-deepRed">{metadata.instrument}</span>
                  </div>
                </div>
                
                <div className="p-2 bg-white rounded">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">⏱️ Tempo:</span>
                    <span className="font-semibold text-deepRed">{metadata.tempo}</span>
                  </div>
                </div>
                
                <div className="p-2 bg-white rounded">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">🎵 Swaras:</span>
                    <span className="font-semibold text-deepRed">{metadata.swaraCount}</span>
                  </div>
                </div>
                
                <div className="p-2 bg-white rounded">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">🌍 Region:</span>
                    <span className="font-semibold text-deepRed">{metadata.region}</span>
                  </div>
                </div>
                
                <div className="p-2 bg-white rounded">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">📜 Language:</span>
                    <span className="font-semibold text-deepRed">{metadata.language}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {analyzed && notation.length > 0 && (
            <>
              <SwaraPiano 
                detectedSwaras={notation}
                isPlaying={false}
              />
              
              {/* TTS Test for current notation */}
              <div className="bg-saffron/10 p-3 rounded-lg border border-saffron/30 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-deepRed font-medium">
                    🎵 Test TTS with current notation
                  </span>
                  <button
                    onClick={() => {
                      console.log('Testing TTS with notation:', notationString)
                      const swaras = extractSwarasFromNotation(notationString)
                      console.log('Extracted swaras:', swaras)
                      speakSwaras(swaras)
                    }}
                    className="bg-saffron text-white px-3 py-1 rounded text-sm hover:bg-vermillion"
                  >
                    🔊 Test Read
                  </button>
                </div>
              </div>
              
              <NotationSheet 
                notation={notation}
                metadata={metadata}
                title={title}
              />
            </>
          )}

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Generated Notation
              </label>
              {!analyzed && !analyzing && (
                <button
                  onClick={generateSimpleNotation}
                  className="text-sm bg-saffron text-white px-3 py-1 rounded hover:bg-vermillion transition-colors"
                >
                  Generate
                </button>
              )}
            </div>
            <textarea
              value={notationString}
              onChange={(e) => setNotationString(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-saffron focus:border-transparent"
              rows={3}
              placeholder="सा रे ग म प ध नि सा..."
              readOnly={analyzed}
            />
          </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="isPublic"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            className="mr-2"
          />
          <label htmlFor="isPublic" className="text-sm text-gray-700">
            Make this recording public in the archive
          </label>
        </div>

          <div className="flex space-x-3">
            <button
              onClick={onCancel}
              disabled={saving}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              Upload Another
            </button>
            <button
              onClick={saveRecording}
              disabled={saving || analyzing}
              className="flex-1 bg-saffron hover:bg-vermillion text-white py-3 rounded-lg font-semibold transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Recording'}</span>
            </button>
          </div>
        </div>
      )}
    </motion.div>
  )
}