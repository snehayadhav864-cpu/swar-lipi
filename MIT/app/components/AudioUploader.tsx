'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Upload, File, X } from 'lucide-react'
import { supabase } from '../lib/supabase-client'
import { useAuth } from '../contexts/AuthContext'
import { useLanguage } from '../contexts/LanguageContext'

interface AudioUploaderProps {
  onUploadComplete: (audioUrl: string, audioBlob: Blob) => void
}

export default function AudioUploader({ onUploadComplete }: AudioUploaderProps) {
  const { t } = useLanguage()
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [statusMessage, setStatusMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (file: File) => {
    if (file.type.startsWith('audio/')) {
      setSelectedFile(file)
    } else {
      alert('Please select an audio file')
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileSelect(file)
  }

  const uploadFile = async () => {
    if (!selectedFile) return

    setUploading(true)
    setUploadStatus('idle')
    
    try {
      // Validate file
      if (selectedFile.size > 50 * 1024 * 1024) {
        throw new Error('File too large. Please select a file under 50MB.')
      }
      
      // Create local URL for processing
      const localUrl = URL.createObjectURL(selectedFile)
      
      setUploadStatus('success')
      setStatusMessage('Upload successful! Starting analysis...')
      
      onUploadComplete(localUrl, selectedFile)
      setSelectedFile(null)
    } catch (error) {
      console.error('Upload error:', error)
      setUploadStatus('error')
      setStatusMessage(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-3 xs:p-4 sm:p-6 shadow-lg border border-saffron/20">
      <h3 className="text-lg xs:text-xl font-bold text-deepRed mb-3 xs:mb-4">{t('uploadAudioFile')}</h3>
      
      <div
        className={`border-2 border-dashed rounded-lg p-4 xs:p-6 sm:p-8 text-center transition-colors ${
          dragOver ? 'border-saffron bg-saffron/10' : 'border-gray-300'
        }`}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
      >
        {!selectedFile ? (
          <div>
            <Upload className="h-8 w-8 xs:h-10 xs:w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-3 xs:mb-4" />
            <p className="text-sm xs:text-base text-gray-600 mb-2 px-2">{t('dragDropAudio')}</p>
            <p className="text-xs xs:text-sm text-gray-500 mb-3 xs:mb-4">or</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-saffron hover:bg-vermillion text-white px-4 xs:px-6 py-2 xs:py-2.5 rounded-lg transition-colors touch-target text-sm xs:text-base"
            >
              {t('chooseFile')}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-3 xs:space-y-4">
            <div className="flex items-center justify-center space-x-2 px-2">
              <File className="h-5 w-5 xs:h-6 xs:w-6 text-saffron flex-shrink-0" />
              <span className="text-sm xs:text-base text-deepRed font-medium truncate">{selectedFile.name}</span>
              <button
                onClick={() => setSelectedFile(null)}
                className="text-red-500 hover:text-red-700 touch-target flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <button
              onClick={uploadFile}
              disabled={uploading}
              className="bg-saffron hover:bg-vermillion text-white px-4 xs:px-6 py-2 xs:py-2.5 rounded-lg transition-colors disabled:opacity-50 touch-target text-sm xs:text-base w-full"
            >
              {uploading ? t('uploading') : t('uploadFile')}
            </button>
          </div>
        )}
      </div>
      
      {/* Upload Status */}
      {uploadStatus !== 'idle' && (
        <div className={`mt-3 xs:mt-4 p-2.5 xs:p-3 rounded-lg ${
          uploadStatus === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          <div className="flex items-center space-x-2">
            {uploadStatus === 'success' ? (
              <span className="text-green-600 flex-shrink-0">✅</span>
            ) : (
              <span className="text-red-600 flex-shrink-0">❌</span>
            )}
            <span className="text-xs xs:text-sm font-medium">{statusMessage}</span>
          </div>
        </div>
      )}
    </div>
  )
}