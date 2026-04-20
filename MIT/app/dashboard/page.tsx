'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Upload, Mic, Music } from 'lucide-react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import AudioRecorder from '../components/AudioRecorder'
import AudioUploader from '../components/AudioUploader'
import RecordingForm from '../components/RecordingForm'
import ProgressTracker from '../components/ProgressTracker'
import { useAuth } from '../contexts/AuthContext'
import { useAccessibility } from '../contexts/AccessibilityContext'
import { useLanguage } from '../contexts/LanguageContext'
import { supabase } from '../lib/supabase-client'
import { speakSwaras, extractSwarasFromNotation } from '../lib/tts-utils'

export default function Dashboard() {
  const { user, profile, loading } = useAuth()
  const { speak } = useAccessibility()
  const { t } = useLanguage()
  const [recordings, setRecordings] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState<'record' | 'upload' | 'recordings'>('recordings')
  const [currentAudioUrl, setCurrentAudioUrl] = useState<string>('')
  const [currentAudioBlob, setCurrentAudioBlob] = useState<Blob | null>(null)
  const [uploaderKey, setUploaderKey] = useState(0)
  const [viewingNotation, setViewingNotation] = useState<string | null>(null)

  const handleAudioComplete = (url: string, blob: Blob) => {
    setCurrentAudioUrl(url)
    setCurrentAudioBlob(blob)
    speak('Audio ready for processing')
  }

  const resetAudioState = () => {
    setCurrentAudioUrl('')
    setCurrentAudioBlob(null)
    setUploaderKey(prev => prev + 1)
  }

  useEffect(() => {
    if (user) {
      loadUserRecordings(user.id)
    }
  }, [user])

  const loadUserRecordings = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('recordings')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50)
      
      if (error) {
        console.error('Error loading recordings:', error)
        setRecordings([])
        return
      }
      
      setRecordings(data || [])
    } catch (error) {
      console.error('Failed to load recordings:', error)
      setRecordings([])
    }
  }

  const deleteRecording = async (recordingId: string) => {
    if (!confirm('Are you sure you want to delete this recording?')) return
    
    try {
      const { data: existingRecord, error: checkError } = await supabase
        .from('recordings')
        .select('id, user_id')
        .eq('id', recordingId)
        .eq('user_id', user!.id)
        .single()
      
      if (checkError || !existingRecord) {
        console.error('Record not found or access denied:', checkError)
        speak('Recording not found or access denied')
        return
      }
      
      const { error: deleteError, count } = await supabase
        .from('recordings')
        .delete({ count: 'exact' })
        .eq('id', recordingId)
        .eq('user_id', user!.id)
      
      if (deleteError) {
        console.error('Delete failed:', deleteError)
        speak('Failed to delete recording')
        return
      }
      
      if (count && count > 0) {
        setRecordings(prev => prev.filter(r => r.id !== recordingId))
        speak('Recording deleted successfully')
      } else {
        console.error('No records were deleted')
        speak('Failed to delete recording')
      }
    } catch (error) {
      console.error('Delete error:', error)
      speak('Error deleting recording')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-saffron mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-deepRed mb-4">🎵 Welcome to Swar LIPI</h2>
          <p className="text-gray-600 mb-6">Please sign in to access your dashboard and start creating beautiful music notation</p>
          <button 
            onClick={() => window.location.href = '/'}
            className="bg-saffron text-white px-6 py-3 rounded-lg hover:bg-vermillion transition-colors font-semibold"
          >
            Go to Home & Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative">
      <Header />
      
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: "backOut" }}
          className="mb-8"
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-deepRed mb-4 text-center sm:text-left">
            Welcome back, {profile?.full_name || 'Maestro'}!
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 text-center sm:text-left">
            Ready to create beautiful music?
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50, rotateX: -15 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 0.2, duration: 0.8, ease: "backOut" }}
          className="mb-8"
          whileHover={{ scale: 1.02, y: -5 }}
        >
          <ProgressTracker />
        </motion.div>

        <div className="flex justify-center mb-8">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-saffron/20">
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              {[
                { id: 'record', label: 'Record', icon: Mic },
                { id: 'upload', label: 'Upload', icon: Upload },
                { id: 'recordings', label: 'My Recordings', icon: Music }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    resetAudioState()
                    setActiveTab(id as any)
                    speak(`Switched to ${label} tab`)
                  }}
                  className={`flex items-center space-x-2 px-4 sm:px-6 py-3 rounded-xl transition-all ${
                    activeTab === id
                      ? 'bg-saffron text-white shadow-lg'
                      : 'text-deepRed hover:bg-saffron/10'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-sm sm:text-base">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {activeTab === 'record' && (
            <>
              <AudioRecorder onRecordingComplete={handleAudioComplete} />
              {currentAudioUrl && (
                <RecordingForm 
                  audioUrl={currentAudioUrl}
                  audioBlob={currentAudioBlob || undefined}
                  onSave={async () => {
                    resetAudioState()
                    await loadUserRecordings(user.id)
                    setActiveTab('recordings')
                    speak('Recording saved successfully')
                  }}
                  onCancel={resetAudioState}
                />
              )}
            </>
          )}

          {activeTab === 'upload' && (
            <>
              <AudioUploader key={uploaderKey} onUploadComplete={handleAudioComplete} />
              {currentAudioUrl && (
                <RecordingForm 
                  audioUrl={currentAudioUrl}
                  audioBlob={currentAudioBlob || undefined}
                  onSave={async () => {
                    resetAudioState()
                    await loadUserRecordings(user.id)
                    setActiveTab('recordings')
                    speak('Recording saved successfully')
                  }}
                  onCancel={resetAudioState}
                />
              )}
            </>
          )}

          {activeTab === 'recordings' && (
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-lg border border-saffron/20"
              >
                <h2 className="text-2xl font-bold text-deepRed mb-6">My Recordings ({recordings.length})</h2>
                
                {recordings.length > 0 ? (
                  <div className="space-y-4">
                    {recordings.map((recording: any) => (
                      <div key={recording.id} className="p-4 bg-ivory rounded-lg">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-2">
                          <div>
                            <h3 className="font-semibold text-deepRed">{recording.title}</h3>
                            <p className="text-sm text-gray-600">
                              {new Date(recording.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                            <button 
                              onClick={() => {
                                setViewingNotation(recording.notation)
                                speak(`Viewing notation for ${recording.title}`)
                              }}
                              className="px-3 py-1 bg-saffron text-white text-sm rounded hover:bg-vermillion transition-colors"
                              aria-label={`View notation for ${recording.title}`}
                            >
                              {t('viewNotes')}
                            </button>
                            <button 
                              onClick={() => deleteRecording(recording.id)}
                              className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
                              aria-label={`Delete recording ${recording.title}`}
                            >
                              {t('delete')}
                            </button>
                          </div>
                        </div>
                        {recording.metadata && (
                          <div className="text-xs text-gray-500 space-x-4">
                            {recording.metadata.region && <span>📍 {recording.metadata.region}</span>}
                            {recording.metadata.raga && <span>🎵 {recording.metadata.raga}</span>}
                            {recording.metadata.instrument && <span>🎼 {recording.metadata.instrument}</span>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Music className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-4">No recordings yet</p>
                    <button
                      onClick={() => {
                        setActiveTab('record')
                        speak('Switched to record tab')
                      }}
                      className="bg-saffron text-white px-4 py-2 rounded-lg hover:bg-vermillion transition-colors"
                    >
                      Start Recording
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </div>

        {viewingNotation && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-hidden" onClick={() => setViewingNotation(null)}>
            <div className="bg-white rounded-2xl p-4 sm:p-6 max-w-5xl w-full max-h-[95vh] flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg sm:text-xl font-bold text-deepRed">🎵 {t('musicalNotation')}</h3>
                <button
                  onClick={() => {
                    setViewingNotation(null)
                    speak('Closed notation viewer')
                  }}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                  aria-label="Close notation viewer"
                >
                  ✕
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto bg-ivory p-4 rounded-lg border border-saffron/20 min-h-0">
                <div className="whitespace-pre-wrap font-mono text-xs sm:text-sm leading-relaxed break-words">
                  {viewingNotation}
                </div>
              </div>
              
              <div className="mt-4 flex flex-col sm:flex-row flex-wrap gap-2">
                <button
                  onClick={() => {
                    const swaras = extractSwarasFromNotation(viewingNotation)
                    speakSwaras(swaras)
                    speak(`Reading ${swaras.length} swaras`)
                  }}
                  className="bg-saffron text-white px-4 py-2 rounded-lg hover:bg-vermillion transition-colors flex items-center space-x-2"
                  aria-label="Read swaras aloud"
                >
                  <span>🔊</span>
                  <span>{t('readSwaras')}</span>
                </button>
                
                <button
                  onClick={() => {
                    const swaras = extractSwarasFromNotation(viewingNotation)
                    navigator.clipboard.writeText(swaras.join(' '))
                    speak('Swaras copied to clipboard')
                  }}
                  className="bg-gold text-white px-4 py-2 rounded-lg hover:bg-saffron transition-colors flex items-center space-x-2"
                  aria-label="Copy swaras"
                >
                  <span>📋</span>
                  <span>{t('copySwaras')}</span>
                </button>
                
                <div className="text-xs sm:text-sm text-gray-600 flex items-center">
                  <span>📊 Total: {extractSwarasFromNotation(viewingNotation).length} swaras</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  )
}