'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, Music, Users, Heart } from 'lucide-react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import ContributionForm from '../components/ContributionForm'
import ContributionGallery from '../components/ContributionGallery'

export default function ContributePage() {
  const [activeTab, setActiveTab] = useState<'upload' | 'gallery'>('upload')

  return (
    <div className="min-h-screen bg-gradient-to-br from-ivory via-white to-gold/10">
      <Header />
      
      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="flex justify-center mb-6">
              <div className="bg-gradient-to-r from-saffron to-vermillion p-4 rounded-full">
                <Users className="h-12 w-12 text-white" />
              </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-deepRed mb-4">
              🎵 Folk Music Contribution 🎵
            </h1>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto mb-8">
              Share your traditional folk music with the world. Help preserve our cultural heritage by contributing your recordings and knowledge.
            </p>
            
            {/* Tab Navigation */}
            <div className="flex justify-center mb-8">
              <div className="bg-white/80 backdrop-blur-sm rounded-full p-1 shadow-lg">
                <button
                  onClick={() => setActiveTab('upload')}
                  className={`px-6 py-3 rounded-full transition-all ${
                    activeTab === 'upload'
                      ? 'bg-saffron text-white shadow-md'
                      : 'text-gray-600 hover:text-saffron'
                  }`}
                >
                  <Upload className="h-4 w-4 inline mr-2" />
                  Upload Music
                </button>
                <button
                  onClick={() => setActiveTab('gallery')}
                  className={`px-6 py-3 rounded-full transition-all ${
                    activeTab === 'gallery'
                      ? 'bg-saffron text-white shadow-md'
                      : 'text-gray-600 hover:text-saffron'
                  }`}
                >
                  <Music className="h-4 w-4 inline mr-2" />
                  Community Gallery
                </button>
              </div>
            </div>
          </motion.div>

          {/* Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'upload' ? <ContributionForm /> : <ContributionGallery />}
          </motion.div>

          {/* Impact Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl">
              <div className="text-3xl font-bold text-saffron mb-2">150+</div>
              <div className="text-gray-700">Folk Songs Preserved</div>
            </div>
            <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl">
              <div className="text-3xl font-bold text-vermillion mb-2">25+</div>
              <div className="text-gray-700">Regional Languages</div>
            </div>
            <div className="text-center p-6 bg-white/60 backdrop-blur-sm rounded-2xl">
              <div className="text-3xl font-bold text-deepRed mb-2">80+</div>
              <div className="text-gray-700">Contributing Artists</div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  )
}