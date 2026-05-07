'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useUser } from '@clerk/nextjs'
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion'
import { Plus, Sparkles, MessageCircle, Trash2, Clock, Search } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { Character, ABILITY_LABELS } from '@/types'
import CreateCharacterModal from '@/components/characters/CreateCharacterModal'
import Image from 'next/image'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'
import { cn } from '@/lib/utils'

// 3D Tilt Card Component
function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useTransform(y, [-0.5, 0.5], [8, -8])
  const rotateY = useTransform(x, [-0.5, 0.5], [-8, 8])
  const springX = useSpring(rotateX, { stiffness: 300, damping: 30 })
  const springY = useSpring(rotateY, { stiffness: 300, damping: 30 })

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width - 0.5)
    y.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={() => { x.set(0); y.set(0) }}
      style={{ rotateX: springX, rotateY: springY, transformStyle: 'preserve-3d', perspective: 1000 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// Character Card with 3D effect
function CharacterCard3D({ char, index, onChat, onDelete }: { char: Character; index: number; onChat: () => void; onDelete: () => void }) {
  const ability = ABILITY_LABELS[char.special_ability]
  const [hovered, setHovered] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
    >
      <TiltCard>
        <motion.div
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          className="relative rounded-3xl overflow-hidden cursor-pointer group"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: hovered ? '0 30px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,45,163,0.2), inset 0 1px 0 rgba(255,255,255,0.1)' : '0 10px 40px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
            transition: 'box-shadow 0.3s ease',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Gradient cover with parallax */}
          <div className={cn('h-28 bg-gradient-to-r relative overflow-hidden', char.cover_gradient)}>
            <motion.div animate={{ scale: hovered ? 1.1 : 1 }} transition={{ duration: 0.6 }}
              className="absolute inset-0 opacity-60"
              style={{ background: 'radial-gradient(circle at 30% 50%, rgba(255,255,255,0.3) 0%, transparent 60%)' }} />
            <div className="absolute inset-0 bg-black/10" />
            {/* 3D floating particles on hover */}
            <AnimatePresence>
              {hovered && [...Array(6)].map((_, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, y: 0, x: Math.random() * 100 + '%' }}
                  animate={{ opacity: [0, 0.8, 0], y: -60, x: `${parseFloat((Math.random() * 100).toString()) + (Math.random() - 0.5) * 20}%` }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.2, delay: i * 0.15 }}
                  className="absolute bottom-0 w-1 h-1 rounded-full bg-white/60"
                />
              ))}
            </AnimatePresence>
            {/* Delete button */}
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: hovered ? 1 : 0, scale: hovered ? 1 : 0.8 }}
              onClick={e => { e.stopPropagation(); onDelete() }}
              className="absolute top-3 right-3 p-1.5 rounded-xl bg-black/40 text-white/70 hover:text-red-400 hover:bg-black/60 backdrop-blur-sm border border-white/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </motion.button>
          </div>

          {/* Content */}
          <div className="px-5 pb-5 relative" style={{ transform: 'translateZ(20px)' }}>
            {/* Avatar + ability row */}
            <div className="flex items-end justify-between -mt-8 mb-4">
              <motion.div animate={{ y: hovered ? -4 : 0 }} transition={{ duration: 0.3 }} className="relative">
                <div className="w-14 h-14 rounded-2xl border-2 border-[#0d0d14] overflow-hidden shadow-xl"
                  style={{ boxShadow: hovered ? `0 8px 30px ${ability.color}40` : '0 4px 20px rgba(0,0,0,0.4)' }}>
                  <Image src={char.avatar_url} alt={char.name} width={56} height={56} className="object-cover bg-surface-3 w-full h-full" unoptimized />
                </div>
                <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#0d0d14]" />
              </motion.div>

              <motion.div animate={{ scale: hovered ? 1.05 : 1 }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                style={{ background: `${ability.color}18`, color: ability.color, border: `1px solid ${ability.color}30` }}>
                <span>{ability.emoji}</span>
                <span>{ability.label}</span>
              </motion.div>
            </div>

            {/* Name & info */}
            <div className="mb-3">
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.02em' }}
                className="text-white">{char.name}</h3>
              <p className="text-white/40 text-xs mt-0.5">{char.age}y • {char.is_student ? 'Student' : char.profession}</p>
            </div>

            {/* Description */}
            <p className="text-white/55 text-xs leading-relaxed mb-4 line-clamp-2">{char.description}</p>

            {/* Hobbies */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {char.hobbies.slice(0, 3).map((h, i) => (
                <span key={i} className="px-2.5 py-1 rounded-lg text-white/45 text-xs border border-white/8"
                  style={{ background: 'rgba(255,255,255,0.04)' }}>{h}</span>
              ))}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1 text-white/30 text-xs">
                <Clock className="w-3 h-3" />
                <span>{char.last_chatted_at ? formatDistanceToNow(new Date(char.last_chatted_at), { addSuffix: true }) : 'Never chatted'}</span>
              </div>
              <motion.button
                onClick={onChat}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-white text-xs font-bold transition-all"
                style={{ background: 'linear-gradient(135deg, #ff2da3, #c026d3)', boxShadow: hovered ? '0 4px 20px rgba(255,45,163,0.5)' : '0 2px 10px rgba(255,45,163,0.25)' }}>
                <MessageCircle className="w-3.5 h-3.5" />
                Chat
              </motion.button>
            </div>
          </div>

          {/* Glow on hover */}
          <motion.div
            animate={{ opacity: hovered ? 1 : 0 }}
            className="absolute inset-0 pointer-events-none rounded-3xl"
            style={{ background: `radial-gradient(circle at 50% 0%, ${ability.color}12 0%, transparent 60%)` }}
          />
        </motion.div>
      </TiltCard>
    </motion.div>
  )
}

// Add New Friend Card
function AddNewCard({ onClick, index }: { onClick: () => void; index: number }) {
  const [hovered, setHovered] = useState(false)
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.07 }}
    >
      <TiltCard>
        <motion.button
          onClick={onClick}
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          whileTap={{ scale: 0.97 }}
          className="w-full min-h-[280px] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center gap-4 transition-all duration-500 relative overflow-hidden"
          style={{
            borderColor: hovered ? 'rgba(255,45,163,0.5)' : 'rgba(255,255,255,0.1)',
            background: hovered ? 'rgba(255,45,163,0.06)' : 'rgba(255,255,255,0.02)',
          }}
        >
          <AnimatePresence>
            {hovered && (
              <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0 }}
                className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(circle at 50% 50%, rgba(255,45,163,0.08) 0%, transparent 70%)' }} />
            )}
          </AnimatePresence>
          <motion.div
            animate={{ scale: hovered ? 1.1 : 1, rotate: hovered ? 90 : 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: hovered ? 'linear-gradient(135deg, #ff2da3, #7b2ff7)' : 'rgba(255,255,255,0.08)', boxShadow: hovered ? '0 8px 30px rgba(255,45,163,0.4)' : 'none' }}>
            <Plus className="w-6 h-6 text-white" />
          </motion.div>
          <div className="text-center relative z-10">
            <motion.div animate={{ color: hovered ? '#ff2da3' : 'rgba(255,255,255,0.5)' }}
              style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.95rem' }}>
              Add New Friend
            </motion.div>
            <div className="text-white/30 text-xs mt-1">Generate a unique AI personality</div>
          </div>
          <motion.div animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 5 }}
            className="flex items-center gap-1 text-[#ff2da3] text-xs font-bold">
            <Sparkles className="w-3 h-3" /> AI-powered generation
          </motion.div>
        </motion.button>
      </TiltCard>
    </motion.div>
  )
}

export default function HomePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user } = useUser()
  const { characters, setCharacters, addCharacter, deleteCharacter, setActiveCharacter } = useAppStore()
  const [createOpen, setCreateOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (searchParams.get('create') === 'true') setCreateOpen(true)
  }, [searchParams])

  useEffect(() => {
    fetch('/api/characters')
      .then(async r => {
        if (!r.ok) return []
        const text = await r.text()
        if (!text) return []
        try { return JSON.parse(text) } catch { return [] }
      })
      .then(data => { if (Array.isArray(data)) setCharacters(data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [setCharacters])

  const filtered = characters.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.profession.toLowerCase().includes(search.toLowerCase())
  )

  const handleChat = (char: Character) => {
    setActiveCharacter(char)
    router.push(`/chat/${char.id}`)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Remove this friend?')) return
    try {
      await fetch(`/api/characters/${id}`, { method: 'DELETE' })
      deleteCharacter(id)
      toast.success('Friend removed')
    } catch { toast.error('Failed to remove') }
  }

  const handleCreated = (char: Character) => {
    addCharacter(char)
    setActiveCharacter(char)
    router.push(`/chat/${char.id}`)
  }

  const firstName = user?.firstName || 'there'

  return (
    <div className="h-full overflow-y-auto relative"
      style={{ background: 'linear-gradient(180deg, #0d0d14 0%, #0a0a12 100%)' }}>

      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[400px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #7b2ff7 0%, transparent 70%)', filter: 'blur(80px)' }} />
        <div className="absolute top-1/3 right-0 w-[400px] h-[400px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #ff2da3 0%, transparent 70%)', filter: 'blur(100px)' }} />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 relative z-10">

        {/* Header */}
        <div className="flex items-start justify-between mb-8 gap-4">
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
              <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', letterSpacing: '-0.04em', lineHeight: 1.1 }}
                className="text-white">
                Hey {firstName}! 👋
              </h1>
              <p className="text-white/40 mt-1.5 text-sm">
                {characters.length > 0
                  ? <>{characters.length} AI friend{characters.length !== 1 ? 's' : ''} waiting to chat</>
                  : 'Create your first AI friend to get started'}
              </p>
            </motion.div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            {/* Search */}
            {characters.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
                className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search friends..."
                  className="pl-9 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/30 outline-none border border-white/8 focus:border-[#ff2da3]/40 transition-colors w-44"
                  style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)' }}
                />
              </motion.div>
            )}

            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              onClick={() => setCreateOpen(true)}
              whileHover={{ scale: 1.05, boxShadow: '0 8px 30px rgba(255,45,163,0.5)' }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 20px rgba(255,45,163,0.3)' }}>
              <Plus className="w-4 h-4" />
              <span className="hidden sm:block">New Friend</span>
              <span className="sm:hidden">New</span>
            </motion.button>
          </div>
        </div>

        {/* Loading skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-3xl overflow-hidden border border-white/6" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <div className="h-28 shimmer" />
                <div className="p-5 space-y-3">
                  <div className="w-14 h-14 rounded-2xl shimmer -mt-7" />
                  <div className="h-4 shimmer rounded-lg w-2/3" />
                  <div className="h-3 shimmer rounded-lg" />
                  <div className="h-3 shimmer rounded-lg w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : characters.length === 0 ? (
          /* Empty state */
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-32 text-center">
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative mb-8">
              <div className="w-28 h-28 rounded-3xl flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, rgba(255,45,163,0.15), rgba(123,47,247,0.15))', border: '1px solid rgba(255,45,163,0.2)' }}>
                <Sparkles className="w-12 h-12 text-[#ff2da3]" />
              </div>
              <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }}
                className="absolute -top-2 -right-2 w-8 h-8 rounded-2xl flex items-center justify-center text-base border border-white/10"
                style={{ background: 'rgba(255,255,255,0.06)' }}>💬</motion.div>
            </motion.div>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', letterSpacing: '-0.03em' }}
              className="text-white mb-3">No friends yet</h2>
            <p className="text-white/40 max-w-sm mb-8 leading-relaxed">
              Create your first AI friend — give them a personality, hobbies, and a unique vibe!
            </p>
            <motion.button onClick={() => setCreateOpen(true)}
              whileHover={{ scale: 1.05, boxShadow: '0 10px 40px rgba(255,45,163,0.5)' }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-8 py-4 rounded-2xl text-white font-bold text-lg"
              style={{ background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)', boxShadow: '0 4px 30px rgba(255,45,163,0.3)' }}>
              <Sparkles className="w-5 h-5" /> Create My First Friend
            </motion.button>
          </motion.div>
        ) : (
          /* Friends grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((char, i) => (
              <CharacterCard3D
                key={char.id}
                char={char}
                index={i}
                onChat={() => handleChat(char)}
                onDelete={() => handleDelete(char.id)}
              />
            ))}
            <AddNewCard onClick={() => setCreateOpen(true)} index={filtered.length} />
          </div>
        )}

        {/* No search results */}
        {!loading && characters.length > 0 && filtered.length === 0 && search && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 text-white/30">
            No friends named "{search}" found
          </motion.div>
        )}
      </div>

      <CreateCharacterModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={handleCreated} />
    </div>
  )
}