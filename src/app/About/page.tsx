'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs'
import { Heart, ArrowLeft, MessageSquare, Shield, Sparkles, Plus, Minus, Star, Mail, Info, FileText, Menu, X } from 'lucide-react'

const REVIEWS = [
  { name: "Ananya R.", role: "Student", text: "Finally an AI that understands my Hinglish! It feels like talking to a real friend who doesn't judge.", stars: 5 },
  { name: "Rahul M.", role: "Software Engineer", text: "The memory feature is insane. I told 'Priya' about my exam and she asked me how it went the next day!", stars: 5 },
  { name: "Sneha K.", role: "Designer", text: "The mood music + chatting vibe is so therapeutic after a long day of work.", stars: 5 }
]

const FAQS = [
  { q: "Is Amico free to use?", a: "Yes! Amico is currently free. You can create multiple AI friends and chat without limits." },
  { q: "Does it understand Hindi?", a: "Absolutely. Amico is designed to understand English, Hindi, and the natural 'Hinglish' mix we use daily." },
  { q: "Are my chats private?", a: "Your privacy is our priority. Chats are encrypted and stored securely; even we don't read your personal conversations." },
  { q: "Can I customize my AI friend?", a: "Yes, every agent has a unique personality, and they adapt their tone based on how you interact with them." }
]

export default function AboutPage() {
  const [scrollY, setScrollY] = useState(0)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white selection:bg-brand-500/30 font-body overflow-x-hidden">
      
      {/* Animated Background Blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div animate={{ x: [0, 30, 0], y: [0, -40, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full bg-brand-500/10 blur-[120px]" />
        <motion.div animate={{ x: [0, -20, 0], y: [0, 30, 0] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      {/* Header */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrollY > 50 ? 'bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5' : 'py-4'}`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Heart className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Amico</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link href="/About" className="text-white text-sm font-medium">About</Link>
            <Link href="/blog" className="text-white/60 hover:text-white text-sm font-medium transition-colors">Blog</Link>
            <Link href="/Contact" className="text-white/60 hover:text-white text-sm font-medium transition-colors">Contact</Link>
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
        <div className="max-w-4xl mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-white/40 hover:text-white text-sm mb-12 transition-colors group">
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Home
          </Link>

          {/* Hero Content */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="font-display font-bold text-5xl md:text-6xl mb-8 leading-tight">
              A friend who <span className="gradient-text italic">really</span> gets you.
            </h1>
            
            <div className="glass rounded-[2.5rem] p-8 md:p-12 space-y-6 text-white/70 text-lg leading-relaxed border border-white/10 shadow-2xl">
              <p>
                Amico (from Italian: <em className="text-brand-400">friend</em>) is a multi-agent conversational AI platform built to make genuine AI companionship accessible to everyone — especially for those who connect best in Indian languages and cultural contexts.
              </p>
              <p>
                Unlike generic AI assistants, every Amico friend has a real name, backstory, and a unique personality. They remember your conversations, adapt to your tone, and feel like real people to talk to.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                <div className="flex gap-4 items-start">
                  <div className="p-3 bg-brand-500/10 rounded-2xl text-brand-400"><MessageSquare /></div>
                  <div>
                    <h4 className="text-white font-bold">Native Hinglish</h4>
                    <p className="text-sm">Talk naturally in Hindi, English or both.</p>
                  </div>
                </div>
                <div className="flex gap-4 items-start">
                  <div className="p-3 bg-purple-500/10 rounded-2xl text-purple-400"><Shield /></div>
                  <div>
                    <h4 className="text-white font-bold">Private & Secure</h4>
                    <p className="text-sm">Your secrets are safe with end-to-end encryption.</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Testimonials */}
          <div className="mt-32">
            <h2 className="font-display font-bold text-3xl mb-12 text-center">What our community says</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {REVIEWS.map((rev, i) => (
                <motion.div key={i} whileHover={{ y: -5 }} className="glass p-6 rounded-3xl border border-white/5">
                  <div className="flex gap-1 mb-4">
                    {[...Array(rev.stars)].map((_, s) => <Star key={s} className="w-4 h-4 fill-brand-400 text-brand-400" />)}
                  </div>
                  <p className="text-white/60 text-sm italic mb-6">"{rev.text}"</p>
                  <div className="font-bold text-sm text-white">{rev.name}</div>
                  <div className="text-xs text-white/30">{rev.role}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className="mt-32 max-w-3xl mx-auto">
            <h2 className="font-display font-bold text-3xl mb-12 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {FAQS.map((faq, i) => (
                <div key={i} className="glass rounded-2xl overflow-hidden border border-white/5 transition-all">
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between p-6 text-left">
                    <span className="font-bold">{faq.q}</span>
                    {openFaq === i ? <Minus className="w-5 h-5 text-brand-400" /> : <Plus className="w-5 h-5" />}
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="p-6 pt-0 text-white/50 text-sm leading-relaxed border-t border-white/5">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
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