'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs'
import { Heart, ArrowLeft, Send, Check, Loader2 } from 'lucide-react'
import { submitFeedback } from './action' // Make sure this path is correct

export default function ContactPage() {
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await submitFeedback(form)
      if (result.success) {
        setSent(true)
      } else {
        alert("Koshish nakam rahi. Dubara try karein!")
      }
    } catch (error) {
      console.error(error)
      alert("Kuch technical issue aa gaya hai.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white selection:bg-brand-500/30 font-body overflow-x-hidden">
      
      {/* Animated Background Blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div animate={{ x: [0, 30, 0], y: [0, -40, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-[120px]" />
        <motion.div animate={{ x: [0, -20, 0], y: [0, 30, 0] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      {/* Header (Navbar) */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrollY > 50 ? 'bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5' : 'py-4'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Amico</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/About" className="text-white/60 hover:text-white text-sm font-medium transition-colors">About</Link>
            <Link href="/blog" className="text-white/60 hover:text-white text-sm font-medium transition-colors">Blog</Link>
            <Link href="/Contact" className="text-white text-sm font-medium">Contact</Link>
          </div>

          <div className="flex items-center gap-3">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition-all hover:scale-105 shadow-lg shadow-brand-500/25">
                  Get Started
                </button>
              </SignInButton>
            </SignedOut>
            <SignedIn>
              <UserButton />
            </SignedIn>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 pt-32 pb-20 px-6">
        <div className="max-w-2xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-white/40 hover:text-white text-sm mb-12 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Link>
          
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display font-bold text-5xl md:text-6xl mb-4 leading-tight">
              Get in <span className="gradient-text italic">Touch</span>
            </h1>
            <p className="text-white/50 text-lg mb-12">Have a question or feedback? We'd love to hear from you.</p>

            {sent ? (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }} 
                animate={{ scale: 1, opacity: 1 }}
                className="glass rounded-[2.5rem] p-12 text-center border border-white/10 shadow-2xl"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                  <Check className="w-10 h-10 text-emerald-400" />
                </div>
                <h2 className="font-display font-bold text-2xl mb-3">Message sent!</h2>
                <p className="text-white/50">Ji hukum, aapka message hum tak pahunch gaya hai.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="glass rounded-[2.5rem] p-8 md:p-10 space-y-6 border border-white/10 shadow-2xl">
                <div>
                  <label className="text-sm text-white/60 mb-2 block ml-1">Your Name</label>
                  <input 
                    required 
                    disabled={loading}
                    value={form.name} 
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 focus:border-brand-500/50 rounded-2xl px-5 py-4 text-white outline-none transition-all disabled:opacity-50 focus:bg-white/10"
                    placeholder="Aditi" 
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-2 block ml-1">Email Address</label>
                  <input 
                    required 
                    type="email" 
                    disabled={loading}
                    value={form.email} 
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 focus:border-brand-500/50 rounded-2xl px-5 py-4 text-white outline-none transition-all disabled:opacity-50 focus:bg-white/10"
                    placeholder="you@example.com" 
                  />
                </div>
                <div>
                  <label className="text-sm text-white/60 mb-2 block ml-1">Your Message</label>
                  <textarea 
                    required 
                    rows={5} 
                    disabled={loading}
                    value={form.message} 
                    onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 focus:border-brand-500/50 rounded-2xl px-5 py-4 text-white outline-none resize-none transition-all disabled:opacity-50 focus:bg-white/10"
                    placeholder="Humein batayein aap kya sochte hain..." 
                  />
                </div>
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-bold flex items-center justify-center gap-2 transition-all disabled:cursor-not-allowed disabled:opacity-70 shadow-lg shadow-brand-500/25"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" /> Send Message
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/8 py-12 px-6 relative z-10 bg-[#0a0a0f]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">Amico</span>
            </Link>
            <div className="flex items-center gap-8 text-white/50 text-sm">
              <Link href="/About" className="hover:text-white transition-colors">About</Link>
              <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
              <Link href="/Contact" className="hover:text-white transition-colors">Contact</Link>
            </div>
            <p className="text-white/30 text-xs tracking-widest uppercase">© 2026 Amico AI Labs</p>
          </div>
        </div>
      </footer>
    </div>
  )
}