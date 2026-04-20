'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, Heart, MapPin, Globe, Tag, User, Clock, Music } from 'lucide-react'

const mockContributions = [
  {
    id: 1,
    title: "Punjabi Harvest Song",
    artist: "Gurpreet Kaur",
    region: "Punjab",
    language: "Punjabi",
    genre: "Folk",
    raga: "Folk/Traditional",
    tempo: "Medium",
    instrument: "Dhol, Voice",
    description: "Traditional harvest celebration song sung during wheat harvesting season.",
    tags: ["harvest", "celebration", "traditional"],
    duration: "3:45",
    likes: 24,
    audioUrl: "/demo-audio.mp3"
  },
  {
    id: 2,
    title: "Bengali Boat Song",
    artist: "Ravi Shankar Das",
    region: "West Bengal",
    language: "Bengali",
    genre: "Work Song",
    raga: "Kafi",
    tempo: "Slow",
    instrument: "Ektara, Voice",
    description: "A soulful boat song traditionally sung by fishermen on the Ganges.",
    tags: ["river", "work", "melancholic"],
    duration: "4:20",
    likes: 18,
    audioUrl: "/demo-audio.mp3"
  },
  {
    id: 3,
    title: "Rajasthani Wedding Song",
    artist: "Meera Devi",
    region: "Rajasthan",
    language: "Rajasthani",
    genre: "Festival Song",
    raga: "Yaman",
    tempo: "Fast",
    instrument: "Manjeera, Dholak",
    description: "Joyful wedding song performed during marriage ceremonies.",
    tags: ["wedding", "celebration", "joy"],
    duration: "2:55",
    likes: 31,
    audioUrl: "/demo-audio.mp3"
  }
]

export default function ContributionGallery() {
  const [playingId, setPlayingId] = useState<number | null>(null)
  const [likedSongs, setLikedSongs] = useState<Set<number>>(new Set())
  const [filter, setFilter] = useState({
    region: '',
    genre: '',
    language: ''
  })

  const togglePlay = (id: number) => {
    setPlayingId(playingId === id ? null : id)
  }

  const toggleLike = (id: number) => {
    setLikedSongs(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const filteredContributions = mockContributions.filter(song => {
    return (!filter.region || song.region.toLowerCase().includes(filter.region.toLowerCase())) &&
           (!filter.genre || song.genre.toLowerCase().includes(filter.genre.toLowerCase())) &&
           (!filter.language || song.language.toLowerCase().includes(filter.language.toLowerCase()))
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto"
    >
      {/* Filters */}
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 mb-8 shadow-lg">
        <h3 className="text-lg font-semibold text-deepRed mb-4">Filter Contributions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Region</label>
            <input
              type="text"
              value={filter.region}
              onChange={(e) => setFilter(prev => ({ ...prev, region: e.target.value }))}
              placeholder="Filter by region..."
              className="w-full p-2 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
            <input
              type="text"
              value={filter.genre}
              onChange={(e) => setFilter(prev => ({ ...prev, genre: e.target.value }))}
              placeholder="Filter by genre..."
              className="w-full p-2 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
            <input
              type="text"
              value={filter.language}
              onChange={(e) => setFilter(prev => ({ ...prev, language: e.target.value }))}
              placeholder="Filter by language..."
              className="w-full p-2 border border-gray-300 rounded-lg focus:border-saffron focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredContributions.map((song, index) => (
          <motion.div
            key={song.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/95 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-saffron/20 hover:shadow-xl transition-all"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-deepRed mb-1 line-clamp-2">{song.title}</h3>
                <p className="text-sm text-gray-600 flex items-center">
                  <User className="h-3 w-3 mr-1" />
                  {song.artist}
                </p>
              </div>
              <button
                onClick={() => toggleLike(song.id)}
                className={`p-2 rounded-full transition-colors ${
                  likedSongs.has(song.id) ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-red-500'
                }`}
              >
                <Heart className={`h-4 w-4 ${likedSongs.has(song.id) ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Metadata */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center text-xs text-gray-600">
                <MapPin className="h-3 w-3 mr-1" />
                <span className="mr-3">{song.region}</span>
                <Globe className="h-3 w-3 mr-1" />
                <span>{song.language}</span>
              </div>
              <div className="flex items-center text-xs text-gray-600">
                <Tag className="h-3 w-3 mr-1" />
                <span className="mr-3">{song.genre}</span>
                <Music className="h-3 w-3 mr-1" />
                <span>{song.raga}</span>
              </div>
              <div className="flex items-center text-xs text-gray-600">
                <Clock className="h-3 w-3 mr-1" />
                <span className="mr-3">{song.tempo}</span>
                <span>• {song.duration}</span>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-700 mb-4 line-clamp-3">{song.description}</p>

            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-4">
              {song.tags.map((tag, tagIndex) => (
                <span
                  key={tagIndex}
                  className="px-2 py-1 bg-saffron/10 text-saffron text-xs rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => togglePlay(song.id)}
                className="flex items-center space-x-2 bg-gradient-to-r from-saffron to-vermillion text-white px-4 py-2 rounded-lg hover:from-vermillion hover:to-deepRed transition-all"
              >
                {playingId === song.id ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                <span className="text-sm">{playingId === song.id ? 'Pause' : 'Play'}</span>
              </button>
              
              <div className="flex items-center text-sm text-gray-500">
                <Heart className="h-4 w-4 mr-1" />
                {song.likes + (likedSongs.has(song.id) ? 1 : 0)}
              </div>
            </div>

            {/* Instrument Info */}
            <div className="mt-3 pt-3 border-t border-gray-200">
              <p className="text-xs text-gray-500">
                <strong>Instruments:</strong> {song.instrument}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredContributions.length === 0 && (
        <div className="text-center py-12">
          <Music className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No contributions found matching your filters.</p>
          <p className="text-gray-400 text-sm">Try adjusting your search criteria.</p>
        </div>
      )}
    </motion.div>
  )
}