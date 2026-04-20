'use client'

import Header from './components/Header'
import Hero from './components/Hero'
import Footer from './components/Footer'
import { useAuth } from './contexts/AuthContext'

export default function Home() {
  const { user } = useAuth()

  return (
    <div className="min-h-screen relative">
      <Header />
      <Hero />
      <Footer />
    </div>
  )
}