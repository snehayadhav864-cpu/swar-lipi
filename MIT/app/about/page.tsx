'use client';

import { motion } from 'framer-motion';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-ivory via-yellow-50 to-orange-50 relative overflow-hidden">
      {/* Floating Musical Notes Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 text-saffron text-4xl sm:text-6xl opacity-20 animate-float">♪</div>
        <div className="absolute top-40 right-20 text-vermillion text-3xl sm:text-4xl opacity-30 animate-bounce">♫</div>
        <div className="absolute bottom-32 left-1/4 text-gold text-4xl sm:text-5xl opacity-25 animate-pulse">♬</div>
        <div className="absolute top-60 left-1/3 text-deepRed text-2xl sm:text-3xl opacity-20 animate-float">𝄞</div>
        <div className="absolute bottom-20 right-1/3 text-saffron text-3xl sm:text-4xl opacity-30 animate-bounce">♩</div>
      </div>

      <div className="relative z-10 py-8 sm:py-12 lg:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-saffron to-vermillion rounded-full mb-4 sm:mb-6 shadow-2xl">
              <span className="text-white text-2xl sm:text-3xl lg:text-4xl">🎵</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-deepRed mb-4 sm:mb-6 swar-glow px-4">
              About <span className="text-saffron">Swar</span> LIPI
            </h1>
            <p className="text-lg sm:text-xl lg:text-2xl text-gray-700 max-w-3xl mx-auto leading-relaxed px-4">
              Preserving Heritage, One <span className="text-saffron font-semibold">Swara</span> at a Time
            </p>
            <div className="flex flex-wrap justify-center mt-6 sm:mt-8 gap-2 sm:gap-4 px-4">
              <span className="px-3 sm:px-4 py-2 bg-saffron text-white rounded-full text-base sm:text-lg font-medium shadow-lg">सा</span>
              <span className="px-3 sm:px-4 py-2 bg-vermillion text-white rounded-full text-base sm:text-lg font-medium shadow-lg">रे</span>
              <span className="px-3 sm:px-4 py-2 bg-gold text-white rounded-full text-base sm:text-lg font-medium shadow-lg">ग</span>
              <span className="px-3 sm:px-4 py-2 bg-deepRed text-white rounded-full text-base sm:text-lg font-medium shadow-lg">म</span>
            </div>
          </div>

          {/* Mission Section */}
          <div className="grid md:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 mb-12 sm:mb-16">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-saffron/20 hover:shadow-3xl transition-all duration-300">
              <div className="flex flex-col sm:flex-row items-center sm:items-start mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-saffron to-gold rounded-full flex items-center justify-center mb-3 sm:mb-0 sm:mr-4 shadow-lg">
                  <span className="text-white text-xl sm:text-2xl">🎯</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-saffron text-center sm:text-left">
                  Our Mission
                </h2>
              </div>
              <p className="text-gray-700 leading-relaxed text-base sm:text-lg">
                Swar LIPI bridges the gap between traditional Indian music and modern technology. We preserve the rich heritage of Indian classical and folk music by converting audio into digital notation, making it accessible to future generations.
              </p>
              <div className="mt-4 sm:mt-6 flex space-x-2">
                <span className="inline-block w-3 h-3 bg-saffron rounded-full animate-pulse"></span>
                <span className="inline-block w-3 h-3 bg-vermillion rounded-full animate-pulse"></span>
                <span className="inline-block w-3 h-3 bg-gold rounded-full animate-pulse"></span>
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-6 sm:p-8 border border-vermillion/20 hover:shadow-3xl transition-all duration-300">
              <div className="flex flex-col sm:flex-row items-center sm:items-start mb-4 sm:mb-6">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-vermillion to-deepRed rounded-full flex items-center justify-center mb-3 sm:mb-0 sm:mr-4 shadow-lg">
                  <span className="text-white text-xl sm:text-2xl">🏛️</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-vermillion text-center sm:text-left">
                  Cultural Significance
                </h2>
              </div>
              <p className="text-gray-700 leading-relaxed text-base sm:text-lg mb-4 sm:mb-6">
                Indian music notation (Sa Re Ga Ma Pa Dha Ni) represents centuries of musical wisdom. Our platform ensures this knowledge remains alive and accessible in the digital age.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="text-center p-2 bg-gradient-to-br from-vermillion/20 to-deepRed/20 rounded-lg">
                  <span className="text-deepRed font-bold text-base sm:text-lg">सा</span>
                </div>
                <div className="text-center p-2 bg-gradient-to-br from-vermillion/20 to-deepRed/20 rounded-lg">
                  <span className="text-deepRed font-bold text-base sm:text-lg">रे</span>
                </div>
                <div className="text-center p-2 bg-gradient-to-br from-vermillion/20 to-deepRed/20 rounded-lg">
                  <span className="text-deepRed font-bold text-base sm:text-lg">ग</span>
                </div>
                <div className="text-center p-2 bg-gradient-to-br from-vermillion/20 to-deepRed/20 rounded-lg">
                  <span className="text-deepRed font-bold text-base sm:text-lg">म</span>
                </div>
              </div>
            </div>
          </div>

          {/* Technology Section */}
          <div className="bg-gradient-to-r from-white/90 to-ivory/90 backdrop-blur-sm rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-12 border border-gold/30">
            <div className="text-center mb-6 sm:mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-gold to-saffron rounded-full mb-4 sm:mb-6 shadow-2xl">
                <span className="text-white text-2xl sm:text-3xl">🔬</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gold mb-3 sm:mb-4">
                Technology for Heritage
              </h2>
            </div>
            <p className="text-gray-700 leading-relaxed text-base sm:text-lg lg:text-xl text-center max-w-4xl mx-auto mb-6 sm:mb-8">
              Using advanced audio processing and AI, we analyze musical frequencies and convert them into traditional Indian notation, preserving the authenticity while embracing innovation.
            </p>
            
            {/* Tech Features */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mt-8 sm:mt-12">
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-saffron rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg">
                  <span className="text-white text-xl sm:text-2xl">🎤</span>
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-saffron mb-2">Audio Processing</h3>
                <p className="text-gray-600 text-sm sm:text-base">Real-time frequency analysis</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-vermillion rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg">
                  <span className="text-white text-xl sm:text-2xl">🧠</span>
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-vermillion mb-2">AI Recognition</h3>
                <p className="text-gray-600 text-sm sm:text-base">Intelligent pattern matching</p>
              </div>
              <div className="text-center sm:col-span-2 lg:col-span-1">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gold rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-lg">
                  <span className="text-white text-xl sm:text-2xl">📝</span>
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-gold mb-2">Digital Notation</h3>
                <p className="text-gray-600 text-sm sm:text-base">Traditional Swar conversion</p>
              </div>
            </div>
          </div>

          {/* Bottom Decorative Elements */}
          <div className="text-center mt-12 sm:mt-16">
            <div className="inline-flex items-center space-x-3 sm:space-x-4 text-3xl sm:text-4xl">
              <span className="text-saffron animate-bounce">🎼</span>
              <span className="text-vermillion animate-pulse">🎵</span>
              <span className="text-gold animate-bounce">🎶</span>
              <span className="text-deepRed animate-pulse">🎹</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}