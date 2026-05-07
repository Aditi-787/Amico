'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { SignedIn, SignedOut, SignInButton, useClerk, useUser } from '@clerk/nextjs'
import { Heart, ChevronDown, Menu, X, LogOut, Settings } from 'lucide-react'
import Image from 'next/image'

const ROTATING_WORDS = ['Friend', 'Listener', 'Coach', 'Companion', 'Dost', 'Mentor']

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [wordIdx, setWordIdx] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { scrollY } = useScroll()
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0])
  const heroY = useTransform(scrollY, [0, 400], [0, -80])
  const { signOut, openUserProfile } = useClerk()
  const { user } = useUser()

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    const t = setInterval(() => setWordIdx(i => (i + 1) % ROTATING_WORDS.length), 2500)
    return () => clearInterval(t)
  }, [])

  // Close user menu on outside click
  useEffect(() => {
    const handle = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      if (!target.closest('#user-menu-landing')) setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  return (
    <div className="min-h-screen bg-[#070710] text-white overflow-x-hidden">

      {/* ANIMATED BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 20% 40%, #2d0b4e 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 80% 70%, #0f1a4e 0%, transparent 60%), radial-gradient(ellipse 40% 40% at 50% 20%, #1a0535 0%, transparent 50%), #070710' }} />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.25, 0.45, 0.25], x: [0, 40, 0], y: [0, -30, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] rounded-full"
          style={{ background: 'radial-gradient(circle, #7b2ff7 0%, transparent 70%)', filter: 'blur(80px)' }} />
        <motion.div
          animate={{ scale: [1, 1.15, 1], opacity: [0.18, 0.35, 0.18], x: [0, -30, 0], y: [0, 40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full"
          style={{ background: 'radial-gradient(circle, #ff2da3 0%, transparent 70%)', filter: 'blur(100px)' }} />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.12, 0.25, 0.12] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
          className="absolute top-[40%] left-[30%] w-[40vw] h-[40vw] rounded-full"
          style={{ background: 'radial-gradient(circle, #1e40af 0%, transparent 70%)', filter: 'blur(80px)' }} />
        {/* Moving particles */}
        {mounted && [...Array(20)].map((_, i) => (
          <motion.div key={i}
            className="absolute rounded-full bg-white/30"
            style={{
              width: Math.random() * 3 + 1,
              height: Math.random() * 3 + 1,
              left: `${Math.random() * 100}%`,
              bottom: '-10px',
            }}
            animate={{ y: [0, -900], opacity: [0, 0.5, 0] }}
            transition={{ duration: Math.random() * 20 + 15, delay: Math.random() * 15, repeat: Infinity, ease: 'linear' }}
          />
        ))}
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      </div>

      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5">
            <motion.div whileHover={{ rotate: 10 }}
              className="w-9 h-9 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 20px rgba(255,45,163,0.4)' }}>
              <Heart className="w-4 h-4 text-white fill-white" />
            </motion.div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.2rem', letterSpacing: '-0.02em' }}>Amico</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {([['About', '/About'], ['Blog', '/blog'], ['Contact', '/Contact']] as [string, string][]).map(([label, href]) => (
              <Link key={label} href={href}
                className="px-4 py-2 rounded-xl text-white/50 hover:text-white hover:bg-white/8 text-sm font-medium transition-all">
                {label}
              </Link>
            ))}
          </div>

          {/* Right side buttons */}
          <div className="flex items-center gap-3">

            {/* SIGNED OUT: Sign In + Get Started */}
            <SignedOut>
              <SignInButton mode="modal">
                <button className="hidden md:block text-white/55 hover:text-white text-sm font-medium transition-colors px-3 py-2">
                  Sign In
                </button>
              </SignInButton>
              <SignInButton mode="modal">
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  className="px-5 py-2.5 rounded-xl text-white text-sm font-bold"
                  style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 20px rgba(255,45,163,0.3)' }}>
                  Get Started
                </motion.button>
              </SignInButton>
            </SignedOut>

            {/* SIGNED IN: My Friends button + User avatar with dropdown */}
            <SignedIn>
              <Link href="/home">
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  className="hidden md:flex px-5 py-2.5 rounded-xl text-white text-sm font-bold"
                  style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 20px rgba(255,45,163,0.3)' }}>
                  My Friends →
                </motion.button>
              </Link>

              {/* User avatar icon with dropdown */}
              <div className="relative" id="user-menu-landing">
                <motion.button
                  onClick={() => setUserMenuOpen(v => !v)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative w-9 h-9 rounded-xl overflow-hidden border-2 transition-all"
                  style={{
                    borderColor: userMenuOpen ? '#ff2da3' : 'rgba(255,255,255,0.15)',
                    boxShadow: userMenuOpen ? '0 0 0 3px rgba(255,45,163,0.25)' : 'none',
                  }}>
                  {user?.imageUrl ? (
                    <Image
                      src={user.imageUrl}
                      alt={user.firstName || 'Profile'}
                      width={36}
                      height={36}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)' }}>
                      {user?.firstName?.[0] || 'A'}
                    </div>
                  )}
                  {/* Online dot */}
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#070710]" />
                </motion.button>

                {/* Dropdown menu */}
                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-12 w-56 rounded-2xl border border-white/10 overflow-hidden shadow-2xl"
                      style={{ background: 'rgba(15,10,30,0.98)', backdropFilter: 'blur(30px)' }}
                    >
                      {/* User info header */}
                      <div className="px-4 py-3 border-b border-white/8">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl overflow-hidden flex-shrink-0">
                            {user?.imageUrl ? (
                              <Image src={user.imageUrl} alt="Profile" width={36} height={36} className="object-cover w-full h-full" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-white text-sm font-bold"
                                style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)' }}>
                                {user?.firstName?.[0] || 'A'}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-white text-sm font-semibold truncate">
                              {user?.fullName || user?.firstName || 'User'}
                            </div>
                            <div className="text-white/40 text-xs truncate">
                              {user?.primaryEmailAddress?.emailAddress}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Menu items */}
                      <div className="p-1.5 space-y-0.5">
                        <button
                          onClick={() => { openUserProfile(); setUserMenuOpen(false) }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/8 transition-all text-left"
                        >
                          <Settings className="w-4 h-4 text-white/40" />
                          Manage Account
                        </button>

                        <button
                          onClick={() => { signOut({ redirectUrl: '/' }); setUserMenuOpen(false) }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </SignedIn>

            {/* Mobile menu toggle */}
            <button onClick={() => setMenuOpen(v => !v)} className="md:hidden p-2 text-white/60 hover:text-white">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="md:hidden mx-4 mb-2 rounded-2xl border border-white/10 overflow-hidden"
              style={{ background: 'rgba(10,8,20,0.95)', backdropFilter: 'blur(20px)' }}>
              <div className="p-4 space-y-1">
                {([['About', '/About'], ['Blog', '/blog'], ['Contact', '/Contact']] as [string, string][]).map(([label, href]) => (
                  <Link key={label} href={href} onClick={() => setMenuOpen(false)}
                    className="flex px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-white/8 text-sm font-medium transition-all">
                    {label}
                  </Link>
                ))}
                <div className="border-t border-white/8 pt-3 mt-1">
                  <SignedOut>
                    <SignInButton mode="modal">
                      <button onClick={() => setMenuOpen(false)}
                        className="w-full px-4 py-3 rounded-xl text-white font-bold text-sm"
                        style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)' }}>
                        Create your Amico ✨
                      </button>
                    </SignInButton>
                  </SignedOut>
                  <SignedIn>
                    <Link href="/home" onClick={() => setMenuOpen(false)}>
                      <button className="w-full px-4 py-3 rounded-xl text-white font-bold text-sm mb-2"
                        style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)' }}>
                        Go to My Friends →
                      </button>
                    </Link>
                    <button
                      onClick={() => { openUserProfile(); setMenuOpen(false) }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-white/8 text-sm transition-all">
                      <Settings className="w-4 h-4" /> Manage Account
                    </button>
                    <button
                      onClick={() => signOut({ redirectUrl: '/' })}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 text-sm transition-all">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </SignedIn>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* HERO */}
      <motion.section style={{ opacity: heroOpacity, y: heroY }}
        className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center px-6 pt-20">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>

          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-white/10 text-sm text-white/65 mb-10"
            style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(10px)' }}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute h-full w-full rounded-full bg-[#ff2da3] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#ff2da3]" />
            </span>
            Always here for you — 24/7
          </motion.div>

          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(3.5rem, 12vw, 9rem)', letterSpacing: '-0.04em', lineHeight: 0.9 }}
            className="mb-6">
            Your AI
            <br />
            <AnimatePresence mode="wait">
              <motion.span key={wordIdx}
                initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -40, filter: 'blur(10px)' }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="inline-block"
                style={{ background: 'linear-gradient(135deg, #ff2da3 0%, #a855f7 50%, #6366f1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                {ROTATING_WORDS[wordIdx]}
              </motion.span>
            </AnimatePresence>
          </h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="text-white/50 text-lg md:text-xl max-w-lg mx-auto mb-10 leading-relaxed">
            Create AI personalities with real stories and emotions.
            Chat in English or Casual — they feel like actual friends.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <SignedOut>
              <SignInButton mode="modal">
                <motion.button whileHover={{ scale: 1.04, boxShadow: '0 8px 40px rgba(255,45,163,0.5)' }} whileTap={{ scale: 0.96 }}
                  className="px-10 py-4 rounded-2xl text-white font-bold text-lg"
                  style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 30px rgba(255,45,163,0.35)' }}>
                  Create your Amico ✨
                </motion.button>
              </SignInButton>
              <Link href="/About">
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  className="px-8 py-4 rounded-2xl border border-white/15 text-white/70 hover:text-white hover:border-white/30 font-medium text-lg transition-all"
                  style={{ backdropFilter: 'blur(10px)', background: 'rgba(255,255,255,0.04)' }}>
                  Learn more →
                </motion.button>
              </Link>
            </SignedOut>
            <SignedIn>
              <Link href="/home">
                <motion.button whileHover={{ scale: 1.04, boxShadow: '0 8px 40px rgba(255,45,163,0.5)' }} whileTap={{ scale: 0.96 }}
                  className="px-10 py-4 rounded-2xl text-white font-bold text-lg"
                  style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 30px rgba(255,45,163,0.35)' }}>
                  Go to My Friends →
                </motion.button>
              </Link>
              <Link href="/home?create=true">
                <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  className="px-8 py-4 rounded-2xl border border-white/15 text-white/70 hover:text-white font-medium text-lg transition-all"
                  style={{ backdropFilter: 'blur(10px)', background: 'rgba(255,255,255,0.04)' }}>
                  New Friend ✨
                </motion.button>
              </Link>
            </SignedIn>
          </motion.div>

          {/* Chat preview card */}
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-sm mx-auto">
            <div className="absolute inset-0 rounded-3xl blur-2xl opacity-25 scale-90 translate-y-3"
              style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)' }} />
            <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="relative rounded-3xl p-5 text-left border border-white/10"
              style={{ background: 'rgba(15,10,30,0.85)', backdropFilter: 'blur(30px)' }}>
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-white/8">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-lg">👩</div>
                <div>
                  <div className="font-bold text-sm">Priya Sharma</div>
                  <div className="text-xs flex items-center gap-1 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-pulse" /> Online
                  </div>
                </div>
                <div className="ml-auto text-xs text-white/30 px-2 py-1 rounded-lg border border-white/8">👂 Listener</div>
              </div>
              {[
                { msg: 'hey! kya kar raha hai? 😊', mine: false, delay: 0.9 },
                { msg: 'bas chill, tum batao?', mine: true, delay: 1.1 },
                { msg: 'omg same! aaj kuch acha hua?', mine: false, delay: 1.3 },
                { msg: 'haan! finally project submit 🎉', mine: true, delay: 1.5 },
                { msg: 'yesss!! I knew you could!! 🔥', mine: false, delay: 1.7 },
              ].map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: m.mine ? 10 : -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: m.delay }}
                  className={`flex ${m.mine ? 'justify-end' : 'justify-start'} mb-2`}>
                  <span className={`px-3.5 py-2 rounded-2xl text-sm max-w-[85%] leading-relaxed ${m.mine ? 'rounded-br-sm' : 'rounded-bl-sm border border-white/8'}`}
                    style={m.mine ? { background: 'linear-gradient(135deg, #ff2da3, #c026d3)', color: '#fff' } : { background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.9)' }}>
                    {m.msg}
                  </span>
                </motion.div>
              ))}
              <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}
                className="flex items-center gap-1 mt-1">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-xs">👩</div>
                <div className="flex items-center gap-1 px-3 py-2 rounded-2xl rounded-bl-sm border border-white/8"
                  style={{ background: 'rgba(255,255,255,0.08)' }}>
                  {[0, 0.2, 0.4].map((d, i) => (
                    <motion.div key={i} className="w-1.5 h-1.5 rounded-full bg-white/50"
                      animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: d }} />
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/20">
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.section>

      {/* FEATURES */}
      <section className="relative z-10 py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-20">
            <p className="text-[#ff2da3] text-sm font-bold tracking-[0.2em] uppercase mb-4">Why Amico</p>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(2rem, 5vw, 3.5rem)', letterSpacing: '-0.03em', lineHeight: 1.1 }}
              className="text-white mb-5">More than a chatbot.<br />A real companion.</h2>
            <p className="text-white/40 text-lg max-w-xl mx-auto">Every Amico friend has a soul — built from personality, memory, and emotion.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { emoji: '🎭', title: 'Unique Personalities', desc: 'Real names, jobs, hobbies, backstories. Life coaches, comedians, philosophers — each one distinct.', color: '#ff2da3', delay: 0 },
              { emoji: '🧠', title: 'Persistent Memory', desc: 'Your friends remember what you said last week. Real continuity makes conversations feel alive.', color: '#a855f7', delay: 0.08 },
              { emoji: '🌐', title: 'Casual Language', desc: 'Chat in English, Casual (Hindi+English), or Hindi. Feels like texting your real dost.', color: '#6366f1', delay: 0.16 },
              { emoji: '📖', title: 'Daily Diary', desc: 'Write private entries, track your mood. Your AI friends can read and respond to your thoughts.', color: '#f59e0b', delay: 0.24 },
              { emoji: '🎵', title: 'Mood Music', desc: 'Rain, fireplace, lo-fi, nature sounds — set the perfect vibe while you chat.', color: '#10b981', delay: 0.32 },
              { emoji: '⚡', title: '12 Special Abilities', desc: 'Good Listener, Hype Person, Problem Solver, Romantic, Empath — every friend is unique.', color: '#f97316', delay: 0.4 },
            ].map((f, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: f.delay }}
                whileHover={{ y: -4 }}
                className="rounded-2xl p-6 border border-white/6 transition-all duration-300 cursor-default group"
                style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="text-3xl mb-4">{f.emoji}</div>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700 }} className="text-white text-lg mb-2">{f.title}</h3>
                <p className="text-white/45 text-sm leading-relaxed">{f.desc}</p>
                <div className="mt-4 h-0.5 rounded-full w-8 transition-all duration-300 group-hover:w-16"
                  style={{ background: f.color, opacity: 0.7 }} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="relative z-10 py-20 px-6">
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(123,47,247,0.1) 0%, transparent 70%)' }} />
        <div className="max-w-3xl mx-auto text-center relative">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="text-6xl mb-5 opacity-20" style={{ fontFamily: 'Georgia, serif' }}>"</div>
            <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 600, fontSize: 'clamp(1.3rem, 3vw, 2rem)', lineHeight: 1.4 }}
              className="text-white/75 mb-7">
              Amico feels different. It's not just answering questions —<br className="hidden md:block" />
              it actually <span style={{ color: '#ff2da3' }}>cares</span> about what I say.
            </p>
            <div className="flex items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-sm font-bold">S</div>
              <span className="text-white/35 text-sm">Early user, Delhi</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="relative rounded-3xl p-12 md:p-16 text-center border border-white/10 overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.025)' }}>
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse 80% 80% at 50% 50%, rgba(255,45,163,0.07) 0%, transparent 70%)' }} />
            <div className="relative">
              <div className="text-5xl mb-5">💫</div>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', letterSpacing: '-0.03em' }}
                className="text-white mb-3">Ready to meet your Amico?</h2>
              <p className="text-white/40 text-lg mb-8">Your first AI friend is one click away. Free forever.</p>
              <SignedOut>
                <SignInButton mode="modal">
                  <motion.button whileHover={{ scale: 1.04, boxShadow: '0 10px 50px rgba(255,45,163,0.5)' }} whileTap={{ scale: 0.96 }}
                    className="px-10 py-4 rounded-2xl text-white font-bold text-xl"
                    style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 30px rgba(255,45,163,0.35)' }}>
                    Create your Amico ✨
                  </motion.button>
                </SignInButton>
              </SignedOut>
              <SignedIn>
                <Link href="/home">
                  <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                    className="px-10 py-4 rounded-2xl text-white font-bold text-xl"
                    style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 30px rgba(255,45,163,0.35)' }}>
                    Back to My Friends →
                  </motion.button>
                </Link>
              </SignedIn>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-white/6 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)' }}>
              <Heart className="w-3.5 h-3.5 text-white fill-white" />
            </div>
            <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700 }}>Amico</span>
          </div>
          <div className="flex items-center gap-6">
            {([['About', '/About'], ['Blog', '/blog'], ['Contact', '/Contact']] as [string, string][]).map(([label, href]) => (
              <Link key={label} href={href} className="text-white/40 hover:text-white text-sm transition-colors">{label}</Link>
            ))}
          </div>
          <p className="text-white/22 text-sm">2026 Amico — Made with ❤️</p>
        </div>
      </footer>
    </div>
  )
}