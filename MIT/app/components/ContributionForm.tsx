'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, Music, User, MapPin, Globe, Tag, Clock, Mic } from 'lucide-react'

export default function ContributionForm() {
  const [formData, setFormData] = useState({
    title: '',
    artistName: '',
    raga: '',
    genre: '',
    region: '',
    language: '',
    description: '',
    audioFile: null as File | null,
    tempo: 'Medium',
    instrument: '',
    tags: ''
  })

  const [dragActive, setDragActive] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleFileUpload = (file: File) => {
    if (file.type.startsWith('audio/')) {
      setFormData(prev => ({ ...prev, audioFile: file }))
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)
    
    // Simulate upload
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    alert('Folk music contribution submitted successfully!')
    setUploading(false)
    
    // Reset form
    setFormData({
      title: '',
      artistName: '',
      raga: '',
      genre: '',
      region: '',
      language: '',
      description: '',
      audioFile: null,
      tempo: 'Medium',
      instrument: '',
      tags: ''
    })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-saffron/20">
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-saffron to-vermillion p-3 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Music className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-deepRed mb-2">Share Your Folk Music</h2>
          <p className="text-gray-600">Help preserve cultural heritage by sharing your traditional music</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Audio Upload */}
          <div
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
              dragActive ? 'border-saffron bg-saffron/5' : 'border-gray-300 hover:border-saffron/50'
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
          >
            <Upload className="h-12 w-12 text-saffron mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-deepRed mb-2">Upload Audio File</h3>
            <p className="text-gray-600 mb-4">Drag and drop your audio file or click to browse</p>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              className="hidden"
              id="audio-upload"
            />
            <label
              htmlFor="audio-upload"
              className="bg-saffron text-white px-6 py-3 rounded-lg cursor-pointer hover:bg-vermillion transition-colors inline-block"
            >
              Choose File
            </label>
            {formData.audioFile && (
              <p className="mt-3 text-green-600 font-medium">✓ {formData.audioFile.name}</p>
            )}
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-deepRed mb-2">
                <Music className="h-4 w-4 inline mr-1" />
                Song Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
                placeholder="Enter song title"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-deepRed mb-2">
                <User className="h-4 w-4 inline mr-1" />
                Artist Name *
              </label>
              <input
                type="text"
                name="artistName"
                value={formData.artistName}
                onChange={handleInputChange}
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
                placeholder="Your name or artist name"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-deepRed mb-2">
                <Tag className="h-4 w-4 inline mr-1" />
                Raga
              </label>
              <select
                name="raga"
                value={formData.raga}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
              >
                <option value="">Select Raga</option>
                <option value="Yaman">Yaman</option>
                <option value="Bhairav">Bhairav</option>
                <option value="Malkauns">Malkauns</option>
                <option value="Darbari">Darbari</option>
                <option value="Kafi">Kafi</option>
                <option value="Bilawal">Bilawal</option>
                <option value="Folk/Traditional">Folk/Traditional</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-deepRed mb-2">
                <Music className="h-4 w-4 inline mr-1" />
                Genre *
              </label>
              <select
                name="genre"
                value={formData.genre}
                onChange={handleInputChange}
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
              >
                <option value="">Select Genre</option>
                <option value="Folk">Folk</option>
                <option value="Classical">Classical</option>
                <option value="Devotional">Devotional</option>
                <option value="Work Song">Work Song</option>
                <option value="Festival Song">Festival Song</option>
                <option value="Lullaby">Lullaby</option>
                <option value="Love Song">Love Song</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-deepRed mb-2">
                <MapPin className="h-4 w-4 inline mr-1" />
                Region *
              </label>
              <input
                type="text"
                name="region"
                value={formData.region}
                onChange={handleInputChange}
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
                placeholder="e.g., Punjab, Bengal, Rajasthan"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-deepRed mb-2">
                <Globe className="h-4 w-4 inline mr-1" />
                Language *
              </label>
              <input
                type="text"
                name="language"
                value={formData.language}
                onChange={handleInputChange}
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
                placeholder="e.g., Hindi, Bengali, Punjabi"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-deepRed mb-2">
                <Clock className="h-4 w-4 inline mr-1" />
                Tempo
              </label>
              <select
                name="tempo"
                value={formData.tempo}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
              >
                <option value="Slow">Slow (Vilambit)</option>
                <option value="Medium">Medium (Madhya)</option>
                <option value="Fast">Fast (Drut)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-deepRed mb-2">
                <Mic className="h-4 w-4 inline mr-1" />
                Primary Instrument
              </label>
              <input
                type="text"
                name="instrument"
                value={formData.instrument}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
                placeholder="e.g., Harmonium, Tabla, Voice"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-deepRed mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
              placeholder="Tell us about this song - its history, meaning, or cultural significance..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-deepRed mb-2">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleInputChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
              placeholder="e.g., traditional, wedding, harvest, devotional"
            />
          </div>

          <button
            type="submit"
            disabled={uploading || !formData.audioFile}
            className="w-full bg-gradient-to-r from-saffron to-vermillion text-white py-4 rounded-lg font-semibold text-lg hover:from-vermillion hover:to-deepRed transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? (
              <span className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Uploading...
              </span>
            ) : (
              'Share Your Folk Music'
            )}
          </button>
        </form>
      </div>
    </motion.div>
  )
}