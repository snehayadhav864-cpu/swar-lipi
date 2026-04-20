'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Mic, Square, Upload, Save } from 'lucide-react'
import { supabase } from '../lib/supabase-client'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'

interface AudioRecorderProps {
  onRecordingComplete: (audioUrl: string, audioBlob: Blob) => void
}

export default function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
  const { user } = useAuth()
  const { t } = useLanguage()
  const [isRecording, setIsRecording] = useState(false)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [audioUrl, setAudioUrl] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' })
        setAudioBlob(blob)
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
    } catch (error) {
      console.error('Error starting recording:', error)
      alert('Could not access microphone')
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  const uploadAudio = async () => {
    if (!audioBlob) return

    setUploading(true)
    try {
      if (!user) throw new Error('Not authenticated')

      const fileName = `${user.id}/${Date.now()}.wav`
      
      const { data, error } = await supabase.storage
        .from('audio-files')
        .upload(fileName, audioBlob)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from('audio-files')
        .getPublicUrl(fileName)

      onRecordingComplete(publicUrl, audioBlob)
      setAudioBlob(null)
      setAudioUrl('')
    } catch (error) {
      console.error('Upload error:', error)
      alert('Failed to upload audio')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-3 xs:p-4 sm:p-6 shadow-lg border border-saffron/20">
      <h3 className="text-lg xs:text-xl font-bold text-deepRed mb-3 xs:mb-4">{t('recordAudio')}</h3>
      
      <div className="flex flex-col items-center space-y-3 xs:space-y-4">
        {!isRecording && !audioBlob && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startRecording}
            className="w-16 h-16 xs:w-20 xs:h-20 bg-saffron hover:bg-vermillion text-white rounded-full flex items-center justify-center shadow-lg transition-colors touch-target"
          >
            <Mic className="h-6 w-6 xs:h-8 xs:w-8" />
          </motion.button>
        )}

        {isRecording && (
          <motion.button
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            onClick={stopRecording}
            className="w-16 h-16 xs:w-20 xs:h-20 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg touch-target"
          >
            <Square className="h-6 w-6 xs:h-8 xs:w-8" />
          </motion.button>
        )}

        {audioUrl && (
          <div className="w-full space-y-3 xs:space-y-4">
            <audio controls className="w-full h-10 xs:h-12">
              <source src={audioUrl} type="audio/wav" />
            </audio>
            <button
              onClick={uploadAudio}
              disabled={uploading}
              className="w-full bg-saffron hover:bg-vermillion text-white py-2.5 xs:py-3 px-4 rounded-lg flex items-center justify-center space-x-2 disabled:opacity-50 touch-target text-sm xs:text-base"
            >
              <Save className="h-4 w-4" />
              <span>{uploading ? t('uploading') : t('saveRecording')}</span>
            </button>
          </div>
        )}

        <p className="text-xs xs:text-sm text-gray-600 text-center px-2">
          {isRecording ? t('recordingClickStop') : t('clickMicrophone')}
        </p>
      </div>
    </div>
  )
}