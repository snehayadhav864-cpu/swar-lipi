'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Users, Music, BarChart3, Settings, Edit, Trash2, 
  Eye, EyeOff, Calendar, MapPin, Globe, Mic 
} from 'lucide-react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase-client'

interface Analytics {
  totalUsers: number
  totalRecordings: number
  publicRecordings: number
  todayUploads: number
  regionStats: { [key: string]: number }
  ragaStats: { [key: string]: number }
}

export default function AdminDashboard() {
  const { user, profile, loading } = useAuth()
  const isAdmin = profile?.role === 'admin'
  const [activeTab, setActiveTab] = useState<'analytics' | 'users' | 'recordings'>('analytics')
  const [analytics, setAnalytics] = useState<Analytics>({
    totalUsers: 0,
    totalRecordings: 0,
    publicRecordings: 0,
    todayUploads: 0,
    regionStats: {},
    ragaStats: {}
  })
  const [users, setUsers] = useState<any[]>([])
  const [recordings, setRecordings] = useState<any[]>([])

  useEffect(() => {
    if (!loading && isAdmin) {
      loadAnalytics()
      loadUsers()
      loadRecordings()
    }
  }, [loading, isAdmin])

  const loadAnalytics = async () => {
    try {
      // Get total users
      const { count: totalUsers } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })

      // Get total recordings
      const { count: totalRecordings } = await supabase
        .from('recordings')
        .select('*', { count: 'exact', head: true })

      // Get public recordings
      const { count: publicRecordings } = await supabase
        .from('recordings')
        .select('*', { count: 'exact', head: true })
        .eq('is_public', true)

      // Get today's uploads
      const today = new Date().toISOString().split('T')[0]
      const { count: todayUploads } = await supabase
        .from('recordings')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today)

      // Get region stats
      const { data: regionData } = await supabase
        .from('recordings')
        .select('metadata')
        .not('metadata->region', 'is', null)

      const regionStats: { [key: string]: number } = {}
      regionData?.forEach(record => {
        const region = record.metadata?.region
        if (region) regionStats[region] = (regionStats[region] || 0) + 1
      })

      // Get raga stats
      const { data: ragaData } = await supabase
        .from('recordings')
        .select('metadata')
        .not('metadata->raga', 'is', null)

      const ragaStats: { [key: string]: number } = {}
      ragaData?.forEach(record => {
        const raga = record.metadata?.raga
        if (raga) ragaStats[raga] = (ragaStats[raga] || 0) + 1
      })

      setAnalytics({
        totalUsers: totalUsers || 0,
        totalRecordings: totalRecordings || 0,
        publicRecordings: publicRecordings || 0,
        todayUploads: todayUploads || 0,
        regionStats,
        ragaStats
      })
    } catch (error) {
      console.error('Error loading analytics:', error)
    }
  }

  const loadUsers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
    setUsers(data || [])
  }

  const loadRecordings = async () => {
    const { data } = await supabase
      .from('recordings')
      .select(`
        *,
        profiles:user_id (full_name, email)
      `)
      .order('created_at', { ascending: false })
    setRecordings(data || [])
  }

  const toggleRecordingVisibility = async (id: string, isPublic: boolean) => {
    const { error } = await supabase
      .from('recordings')
      .update({ is_public: !isPublic })
      .eq('id', id)

    if (!error) {
      loadRecordings()
      loadAnalytics()
    }
  }

  const deleteRecording = async (id: string) => {
    if (confirm('Are you sure you want to delete this recording?')) {
      const { error } = await supabase
        .from('recordings')
        .delete()
        .eq('id', id)

      if (!error) {
        loadRecordings()
        loadAnalytics()
      }
    }
  }

  const toggleUserRole = async (id: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', id)

    if (!error) {
      loadUsers()
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-saffron"></div>
      </div>
    )
  }

  if (!isAdmin) {
    window.location.href = '/dashboard'
    return null
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 sm:mb-12 text-center sm:text-left"
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-deepRed mb-3 sm:mb-4">Admin Dashboard</h1>
          <p className="text-lg sm:text-xl text-gray-600">Manage Swar LIPI platform</p>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-6 sm:mb-8 px-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-2 shadow-lg border border-saffron/20 w-full max-w-2xl">
            <div className="flex flex-col sm:flex-row gap-2">
              {[
                { id: 'analytics', label: 'Analytics', icon: BarChart3 },
                { id: 'users', label: 'Users', icon: Users },
                { id: 'recordings', label: 'Recordings', icon: Music }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 rounded-xl transition-all flex-1 ${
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

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[
                { label: 'Total Users', value: analytics.totalUsers, icon: Users, color: 'saffron' },
                { label: 'Total Recordings', value: analytics.totalRecordings, icon: Music, color: 'vermillion' },
                { label: 'Public Recordings', value: analytics.publicRecordings, icon: Globe, color: 'gold' },
                { label: 'Today\'s Uploads', value: analytics.todayUploads, icon: Calendar, color: 'deepRed' }
              ].map(({ label, value, icon: Icon, color }) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-gradient-to-br from-${color} to-${color} text-white p-4 sm:p-6 rounded-2xl shadow-lg`}
                >
                  <Icon className="h-6 w-6 sm:h-8 sm:w-8 mb-3 sm:mb-4 opacity-80" />
                  <h3 className="text-xl sm:text-2xl font-bold">{value}</h3>
                  <p className="text-xs sm:text-sm opacity-90">{label}</p>
                </motion.div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-lg border border-saffron/20">
                <h3 className="text-lg sm:text-xl font-bold text-deepRed mb-3 sm:mb-4">Recordings by Region</h3>
                <div className="space-y-3">
                  {Object.entries(analytics.regionStats).map(([region, count]) => (
                    <div key={region} className="flex items-center justify-between">
                      <span className="text-gray-700">{region}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-saffron h-2 rounded-full" 
                            style={{ width: `${(count / Math.max(...Object.values(analytics.regionStats))) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-deepRed">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-lg border border-saffron/20">
                <h3 className="text-lg sm:text-xl font-bold text-deepRed mb-3 sm:mb-4">Popular Ragas</h3>
                <div className="space-y-3">
                  {Object.entries(analytics.ragaStats).slice(0, 5).map(([raga, count]) => (
                    <div key={raga} className="flex items-center justify-between">
                      <span className="text-gray-700">{raga}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-vermillion h-2 rounded-full" 
                            style={{ width: `${(count / Math.max(...Object.values(analytics.ragaStats))) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-deepRed">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-lg border border-saffron/20">
            <h2 className="text-xl sm:text-2xl font-bold text-deepRed mb-4 sm:mb-6">User Management</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-sm sm:text-base">Name</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-sm sm:text-base">Email</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-sm sm:text-base">Role</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-sm sm:text-base">Joined</th>
                    <th className="text-left py-2 sm:py-3 px-2 sm:px-4 text-sm sm:text-base">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm">{user.full_name || 'N/A'}</td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm">{user.email}</td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          user.role === 'admin' ? 'bg-gold text-white' : 'bg-gray-200 text-gray-700'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm">{new Date(user.created_at).toLocaleDateString()}</td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <button
                          onClick={() => toggleUserRole(user.id, user.role)}
                          className="text-saffron hover:text-vermillion text-xs sm:text-sm"
                        >
                          Toggle Role
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Recordings Tab */}
        {activeTab === 'recordings' && (
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 sm:p-6 shadow-lg border border-saffron/20">
            <h2 className="text-xl sm:text-2xl font-bold text-deepRed mb-4 sm:mb-6">Recording Management</h2>
            <div className="space-y-3 sm:space-y-4">
              {recordings.map((recording) => (
                <div key={recording.id} className="p-3 sm:p-4 border border-gray-200 rounded-lg">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-deepRed text-sm sm:text-base">{recording.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">
                        by {recording.profiles?.full_name || recording.profiles?.email}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-2 text-xs text-gray-500">
                        <span>{new Date(recording.created_at).toLocaleDateString()}</span>
                        {recording.metadata?.region && (
                          <span className="flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {recording.metadata.region}
                          </span>
                        )}
                        {recording.metadata?.instrument && (
                          <span className="flex items-center">
                            <Mic className="h-3 w-3 mr-1" />
                            {recording.metadata.instrument}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => toggleRecordingVisibility(recording.id, recording.is_public)}
                        className={`p-2 rounded ${
                          recording.is_public 
                            ? 'text-green-600 hover:bg-green-50' 
                            : 'text-gray-400 hover:bg-gray-50'
                        }`}
                        title={recording.is_public ? 'Public' : 'Private'}
                      >
                        {recording.is_public ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => deleteRecording(recording.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  )
}