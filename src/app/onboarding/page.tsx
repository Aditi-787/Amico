'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { motion } from 'framer-motion'
import { Heart, Sparkles, ArrowRight, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

export default function OnboardingPage() {
  const router = useRouter()
  const { user } = useUser()
  const [name, setName] = useState(user?.firstName || '')
  const [loading, setLoading] = useState(false)

  const handleContinue = async () => {
    if (!name.trim()) return
    setLoading(true)
    try {
      await fetch('/api/user-profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      router.push('/home?create=true')
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-4 relative overflow-hidden">
      <div className="orb w-[500px] h-[500px] bg-brand-500 top-[-150px] right-[-150px] opacity-10" />
      <div className="orb w-[400px] h-[400px] bg-purple-600 bottom-[-100px] left-[-100px] opacity-10" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md text-center"
      >
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-brand-500/30">
            <Heart className="w-8 h-8 text-white fill-white" />
          </div>
        </div>

        <h1 className="font-display font-bold text-3xl text-white mb-2">
          Welcome to Amico! 🎉
        </h1>
        <p className="text-white/50 mb-8">
          You're about to meet your AI friends. First, what should they call you?
        </p>

        <div className="glass rounded-2xl p-6 text-left mb-6">
          <label className="text-sm text-white/60 block mb-2">Your name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleContinue()}
            placeholder="Enter your name..."
            autoFocus
            className="w-full bg-surface-2 border border-white/10 focus:border-brand-500/50 rounded-xl px-4 py-3 text-white outline-none transition-colors text-lg"
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleContinue}
          disabled={!name.trim() || loading}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-brand-500 to-purple-600 text-white font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-all glow-pink"
        >
          {loading ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> Setting up...</>
          ) : (
            <><Sparkles className="w-5 h-5" /> Meet My Friends <ArrowRight className="w-5 h-5" /></>
          )}
        </motion.button>

        <p className="text-white/20 text-xs mt-4">
          You can always change this later in your profile
        </p>
      </motion.div>
    </div>
  )
}
