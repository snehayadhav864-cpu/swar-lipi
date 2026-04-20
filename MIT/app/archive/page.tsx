'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Filter, Play, Download, Music, MapPin, Globe, Mic } from 'lucide-react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import FloatingBackground from '../components/FloatingBackground'
import { supabase } from '../lib/supabase-client'
import { useAuth } from '../contexts/AuthContext'

interface Recording {
  id: string
  title: string
  audio_url: string
  notation: string
  metadata: {
    region?: string
    raga?: string
    language?: string
    instrument?: string
  }
  created_at: string
  user_id: string
}

export default function Archive() {
  const { user, profile } = useAuth()
  const [recordings, setRecordings] = useState<Recording[]>([])
  const [filteredRecordings, setFilteredRecordings] = useState<Recording[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRegion, setSelectedRegion] = useState('')
  const [selectedRaga, setSelectedRaga] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecordings()
  }, [])

  const loadRecordings = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('recordings')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setRecordings(data || [])
      setFilteredRecordings(data || [])
    } catch (error) {
      console.error('Error loading recordings:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let filtered = recordings
    
    if (searchTerm) {
      filtered = filtered.filter(recording => 
        recording.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recording.metadata.region?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recording.metadata.raga?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    if (selectedRegion) {
      filtered = filtered.filter(recording => 
        recording.metadata.region === selectedRegion
      )
    }
    
    if (selectedRaga) {
      filtered = filtered.filter(recording => 
        recording.metadata.raga === selectedRaga
      )
    }
    
    setFilteredRecordings(filtered)
  }, [searchTerm, selectedRegion, selectedRaga, recordings])

  const regions = Array.from(new Set(recordings.map(r => r.metadata.region).filter(Boolean)))
  const ragas = Array.from(new Set(recordings.map(r => r.metadata.raga).filter(Boolean)))

  if (!user) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="container mx-auto px-6 py-20 text-center">
          <Music className="h-24 w-24 text-saffron mx-auto mb-8 opacity-50" />
          <h1 className="text-4xl font-bold text-deepRed mb-4">Archive Access Required</h1>
          <p className="text-lg text-gray-600 mb-8">
            Please sign in to explore our folk music archive and contribute to preserving India's musical heritage.
          </p>
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 max-w-md mx-auto shadow-xl border border-saffron/20">
            <p className="text-deepRed font-medium">Join the Community</p>
            <p className="text-sm text-gray-600 mt-2">Access thousands of traditional compositions</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen relative">
      <FloatingBackground variant="instruments" />
      <Header />
      
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-deepRed mb-4 swar-glow px-4">
            Folk Music Archive
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-2xl mx-auto px-4">
            Explore India's rich musical heritage through our curated collection of traditional compositions
          </p>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 shadow-lg border border-saffron/20"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search compositions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-saffron focus:border-transparent text-sm sm:text-base"
              />
            </div>
            
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-saffron focus:border-transparent text-sm sm:text-base"
            >
              <option value="">All Regions</option>
              {regions.map(region => (
                <option key={region} value={region}>{region}</option>
              ))}
            </select>
            
            <select
              value={selectedRaga}
              onChange={(e) => setSelectedRaga(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-saffron focus:border-transparent text-sm sm:text-base"
            >
              <option value="">All Ragas</option>
              {ragas.map(raga => (
                <option key={raga} value={raga}>{raga}</option>
              ))}
            </select>
            
            <div className="flex items-center justify-center text-xs sm:text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <Filter className="h-4 w-4 mr-2" />
              {filteredRecordings.length} compositions
            </div>
          </div>
        </motion.div>

        {/* Recordings Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-saffron mx-auto"></div>
            <p className="text-gray-600 mt-4">Loading archive...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredRecordings.map((recording, index) => (
              <motion.div
                key={recording.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-lg border border-saffron/20 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-4 gap-3">
                  <h3 className="text-base sm:text-lg font-semibold text-deepRed flex-1">{recording.title}</h3>
                  <div className="flex space-x-2 justify-end">
                    <button className="p-2 text-saffron hover:bg-saffron hover:text-white rounded-lg transition-colors">
                      <Play className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-vermillion hover:bg-vermillion hover:text-white rounded-lg transition-colors">
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2 text-xs sm:text-sm text-gray-600">
                  {recording.metadata.region && (
                    <div className="flex items-center">
                      <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-2 text-saffron flex-shrink-0" />
                      <span className="truncate">{recording.metadata.region}</span>
                    </div>
                  )}
                  {recording.metadata.raga && (
                    <div className="flex items-center">
                      <Music className="h-3 w-3 sm:h-4 sm:w-4 mr-2 text-vermillion flex-shrink-0" />
                      <span className="truncate">Raga: {recording.metadata.raga}</span>
                    </div>
                  )}
                  {recording.metadata.language && (
                    <div className="flex items-center">
                      <Globe className="h-3 w-3 sm:h-4 sm:w-4 mr-2 text-gold flex-shrink-0" />
                      <span className="truncate">{recording.metadata.language}</span>
                    </div>
                  )}
                  {recording.metadata.instrument && (
                    <div className="flex items-center">
                      <Mic className="h-3 w-3 sm:h-4 sm:w-4 mr-2 text-deepRed flex-shrink-0" />
                      <span className="truncate">{recording.metadata.instrument}</span>
                    </div>
                  )}
                </div>
                
                {recording.notation && (
                  <div className="mt-4 p-3 bg-ivory rounded-lg">
                    <p className="text-xs text-gray-500 mb-1">Notation Preview:</p>
                    <p className="text-xs sm:text-sm font-mono text-deepRed break-all">
                      {recording.notation.substring(0, 40)}...
                    </p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
        
        {filteredRecordings.length === 0 && !loading && (
          <div className="text-center py-20">
            <Music className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No compositions found matching your criteria.</p>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  )
}