'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Music, MapPin, Calendar } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useAccessibility } from '../contexts/AccessibilityContext'
import { useLanguage } from '../contexts/LanguageContext'
import { supabase } from '../lib/supabase-client'

interface ProgressStats {
  totalRecordings: number
  todayRecordings: number
  regionCounts: { [region: string]: number }
  streak: number
}

export default function ProgressTracker() {
  const { user } = useAuth()
  const { announceProgress } = useAccessibility()
  const { language, t } = useLanguage()
  const [stats, setStats] = useState<ProgressStats>({
    totalRecordings: 0,
    todayRecordings: 0,
    regionCounts: {},
    streak: 0
  })
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    if (user) {
      loadProgress()
      
      // Set up real-time subscription
      const subscription = supabase
        .channel('recordings_changes')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'recordings', filter: `user_id=eq.${user.id}` },
          () => {
            loadProgress()
          }
        )
        .subscribe()
      
      return () => {
        subscription.unsubscribe()
      }
    }
  }, [user])

  const loadProgress = async () => {
    if (!user) return

    try {
      const { data: recordings } = await supabase
        .from('recordings')
        .select('created_at, metadata')
        .eq('user_id', user.id)

      if (recordings) {
        const today = new Date().toDateString()
        const todayCount = recordings.filter(r => 
          new Date(r.created_at).toDateString() === today
        ).length

        const regionCounts: { [region: string]: number } = {}
        recordings.forEach(r => {
          const region = r.metadata?.region || 'Unknown'
          regionCounts[region] = (regionCounts[region] || 0) + 1
        })

        setStats({
          totalRecordings: recordings.length,
          todayRecordings: todayCount,
          regionCounts,
          streak: calculateStreak(recordings)
        })

        // Announce progress for most active region (only on initial load)
        const topRegion = Object.entries(regionCounts)
          .sort(([,a], [,b]) => b - a)[0]?.[0]
        
        if (todayCount > 0 && topRegion && recordings.length === 1) {
          announceProgress(todayCount, topRegion)
        }
      }
    } catch (error) {
      console.error('Error loading progress:', error)
    }
  }

  const calculateStreak = (recordings: any[]): number => {
    if (!recordings.length) return 0

    const dates = recordings
      .map(r => new Date(r.created_at).toDateString())
      .filter((date, index, arr) => arr.indexOf(date) === index)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())

    let streak = 0
    const today = new Date()
    
    for (let i = 0; i < dates.length; i++) {
      const date = new Date(dates[i])
      const expectedDate = new Date(today)
      expectedDate.setDate(today.getDate() - i)
      
      if (date.toDateString() === expectedDate.toDateString()) {
        streak++
      } else {
        break
      }
    }

    return streak
  }

  const getMotivationalMessage = () => {
    const level = stats.totalRecordings < 5 ? 'beginner' :
                 stats.totalRecordings < 20 ? 'growing' :
                 stats.totalRecordings < 50 ? 'dedicated' : 'master'

    return t(`motivational.${level}`)
  }

  if (!user) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-saffron/10 to-vermillion/10 rounded-2xl p-3 sm:p-4 border border-saffron/20"
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base sm:text-lg font-semibold text-deepRed flex items-center">
          <Trophy className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-gold" />
          <span className="hidden sm:inline">Your Progress</span>
          <span className="sm:hidden">Progress</span>
        </h3>
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs sm:text-sm text-saffron hover:text-vermillion"
        >
          {showDetails ? 'Hide' : 'Details'}
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-3">
        <div className="text-center p-2 bg-white/50 rounded-lg">
          <div className="text-lg sm:text-2xl font-bold text-deepRed">{stats.totalRecordings}</div>
          <div className="text-xs text-gray-600">Total</div>
        </div>
        <div className="text-center p-2 bg-white/50 rounded-lg">
          <div className="text-lg sm:text-2xl font-bold text-saffron">{stats.todayRecordings}</div>
          <div className="text-xs text-gray-600">Today</div>
        </div>
        <div className="text-center p-2 bg-white/50 rounded-lg">
          <div className="text-lg sm:text-2xl font-bold text-vermillion">{stats.streak}</div>
          <div className="text-xs text-gray-600">Streak</div>
        </div>
      </div>

      {/* Motivational Message */}
      <div className="text-center text-xs sm:text-sm text-deepRed font-medium mb-3">
        {getMotivationalMessage()}
      </div>

      {/* Detailed Stats */}
      {showDetails && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="space-y-2"
        >
          <h4 className="text-xs sm:text-sm font-medium text-gray-700 flex items-center">
            <MapPin className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
            Regional Contributions
          </h4>
          {Object.entries(stats.regionCounts).map(([region, count]) => (
            <div key={region} className="flex justify-between items-center text-xs sm:text-sm">
              <span className="text-gray-600 truncate flex-1 mr-2">{region}</span>
              <div className="flex items-center">
                <div className="w-12 sm:w-16 bg-gray-200 rounded-full h-2 mr-2">
                  <div 
                    className="bg-saffron h-2 rounded-full transition-all"
                    style={{ width: `${(count / stats.totalRecordings) * 100}%` }}
                  />
                </div>
                <span className="text-deepRed font-medium">{count}</span>
              </div>
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  )
}