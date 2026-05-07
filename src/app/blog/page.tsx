'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs'
import { Heart, ArrowLeft, Star } from 'lucide-react'

const POSTS = [
  { title: 'Why AI Friends are the Future of Mental Wellness', date: 'April 10, 2026', tag: 'Wellness', excerpt: 'Loneliness is a growing crisis. Here\'s how AI companions are helping millions feel less alone.' },
  { title: 'How Amico Uses LLaMA 3.3 to Create Human-like Conversations', date: 'April 5, 2026', tag: 'Tech', excerpt: 'A deep dive into the AI engine powering Amico\'s personalities and memory system.' },
  { title: 'Casual Language: Why Hindi+English Mix Matters', date: 'March 28, 2026', tag: 'Culture', excerpt: 'Most AI tools are built for English speakers. Here\'s why Amico is different for Indian users.' },
  { title: '12 Types of AI Friends — Which One Do You Need?', date: 'March 20, 2026', tag: 'Guide', excerpt: 'From life coaches to comedians — understanding Amico\'s special ability system.' },
]

const TAG_COLORS: Record<string, string> = {
  Wellness: '#10b981', Tech: '#6366f1', Culture: '#f59e0b', Guide: '#ff2da3'
}

export default function BlogPage() {
  const [scrollY, setScrollY] = useState(0)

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
            <Link href="/blog" className="text-white text-sm font-medium">Blog</Link>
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

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display font-bold text-5xl md:text-6xl mb-4 leading-tight">
              Amico <span className="gradient-text italic">Blog</span>
            </h1>
            <p className="text-white/50 text-lg mb-12">Thoughts on AI, companionship, and the culture of connection.</p>

            <div className="grid gap-6">
              {POSTS.map((post, i) => (
                <motion.div key={i} 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="glass rounded-[2rem] p-8 border border-white/5 hover:border-white/15 transition-all cursor-pointer group shadow-xl"
                >
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <span className="text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full" 
                      style={{ background: `${TAG_COLORS[post.tag]}20`, color: TAG_COLORS[post.tag], border: `1px solid ${TAG_COLORS[post.tag]}30` }}>
                      {post.tag}
                    </span>
                    <span className="text-white/30 text-xs">{post.date}</span>
                  </div>
                  <h2 className="font-display font-bold text-2xl text-white mb-3 group-hover:text-brand-400 transition-colors leading-snug">
                    {post.title}
                  </h2>
                  <p className="text-white/60 text-base leading-relaxed">{post.excerpt}</p>
                </motion.div>
              ))}
            </div>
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