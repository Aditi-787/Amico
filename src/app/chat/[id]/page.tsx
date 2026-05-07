'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { Send, Info, ArrowLeft, Smile, Music } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { Character, Message } from '@/types'
import { cn } from '@/lib/utils'
import MessageBubble from '@/components/chat/MessageBubble'
import TypingIndicator from '@/components/chat/TypingIndicator'
import CharacterInfoPanel from '@/components/chat/CharacterInfoPanel'
import { useUser } from '@clerk/nextjs'
import toast from 'react-hot-toast'
import dynamic from 'next/dynamic'

const EmojiPicker = dynamic(() => import('emoji-picker-react'), { ssr: false })

const GEN_Z_KEYWORDS = [
  'lol', 'lmao', 'fr fr', 'no cap', 'slay', 'vibe', 'lowkey', 'bussin', 
  'rizz', 'it\'s giving', 'main character', 'rent free', 'based', 'cringe', 
  'mid', 'sheesh', 'ate that', 'caught in 4k', 'say less', 'sus', 'era', 'delulu'
]

const SOOTHING_MUSIC_URL = '/audio/bg-music.mp3'

export default function ChatPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useUser()
  const characterId = params.id as string

  const {
    characters, activeCharacter, setActiveCharacter,
    messages, setMessages, addMessage,
    isSendingMessage, setSendingMessage
  } = useAppStore()

  const [character, setCharacter] = useState<Character | null>(activeCharacter)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [infoPanelOpen, setInfoPanelOpen] = useState(false)
  const [loadingMessages, setLoadingMessages] = useState(true)
  const [showEmoji, setShowEmoji] = useState(false)
  const [showKeywords, setShowKeywords] = useState(false)
  const [keywordSearch, setKeywordSearch] = useState('')
  const [isMusicPlaying, setIsMusicPlaying] = useState(false)
  
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const emojiRef = useRef<HTMLDivElement>(null)
  const chatMessages = messages[characterId] || []

  const focusInput = useCallback(() => {
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [])

  const toggleMusic = () => {
    if (!audioRef.current) {
      const audio = new Audio(SOOTHING_MUSIC_URL)
      audio.loop = true
      audio.volume = 0.25
      audioRef.current = audio
    }
    if (isMusicPlaying) {
      audioRef.current.pause()
      setIsMusicPlaying(false)
    } else {
      audioRef.current.play().then(() => {
        setIsMusicPlaying(true)
      }).catch(() => {
        toast.error("Click anywhere on the screen first to enable music!")
      })
    }
  }

  useEffect(() => {
    return () => audioRef.current?.pause()
  }, [])

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target as Node)) {
        setShowEmoji(false)
        setShowKeywords(false)
      }
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  useEffect(() => {
    const found = characters.find(c => c.id === characterId)
    if (found) { setCharacter(found); setActiveCharacter(found) }
    else {
      fetch('/api/characters').then(async r => {
        const data = await r.json()
        const match = data.find((c: Character) => c.id === characterId)
        if (match) { setCharacter(match); setActiveCharacter(match) }
        else router.push('/home')
      }).catch(() => router.push('/home'))
    }
  }, [characterId, characters, setActiveCharacter, router])

  useEffect(() => {
    if (!characterId) return
    setLoadingMessages(true)
    fetch(`/api/messages?characterId=${characterId}`)
      .then(async r => await r.json())
      .then(data => { if (Array.isArray(data)) setMessages(characterId, data) })
      .finally(() => { setLoadingMessages(false); focusInput() })
  }, [characterId, setMessages, focusInput])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, isTyping])

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isSendingMessage || !character) return
    setSendingMessage(true)
    setIsTyping(true)
    setShowEmoji(false)
    setShowKeywords(false)

    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      character_id: characterId,
      user_id: user?.id || '',
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }
    addMessage(characterId, tempUserMsg)

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId, content }),
      })
      const data = await res.json()
      const currentMsgs = useAppStore.getState().messages[characterId] || []
      const withoutTemp = currentMsgs.filter(m => m.id !== tempUserMsg.id)
      setMessages(characterId, [...withoutTemp, data.userMessage, data.aiMessage])
    } catch (err) {
      toast.error('Failed to send message')
      const cleaned = (useAppStore.getState().messages[characterId] || []).filter(m => m.id !== tempUserMsg.id)
      setMessages(characterId, cleaned)
      setInput(content)
    } finally {
      setSendingMessage(false)
      setIsTyping(false)
      focusInput()
    }
  }, [isSendingMessage, character, characterId, user, addMessage, setMessages, setSendingMessage, focusInput])

  const handleSend = () => {
    if (!input.trim() || isSendingMessage) return
    const content = input.trim()
    setInput('')
    if (inputRef.current) inputRef.current.style.height = 'auto'
    sendMessage(content)
  }

  if (!character) return <div className="h-full flex items-center justify-center bg-surface-1 text-white/40">Loading...</div>

  const filteredKeywords = GEN_Z_KEYWORDS.filter(k => k.toLowerCase().includes(keywordSearch.toLowerCase()))

  return (
    <div className="h-full flex flex-col relative overflow-hidden bg-surface-1">
      
      {/* HEADER - z-index 40 for staying above everything */}
      <header className="sticky top-0 z-40 flex items-center gap-2 px-3 py-3 border-b border-white/8 bg-surface-1/95 backdrop-blur-md">
        <button onClick={() => router.push('/home')} className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/8 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3">
          <Image src={character.avatar_url} alt={character.name} width={40} height={40} className="rounded-xl object-cover" unoptimized />
          <div>
            <div className="font-display font-bold text-white text-sm">{character.name}</div>
            <div className="text-xs text-emerald-400">Online</div>
          </div>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation(); // Prevents click bubbling
            setInfoPanelOpen(!infoPanelOpen);
          }} 
          className={cn("ml-auto p-2 transition-colors", infoPanelOpen ? "text-brand-400" : "text-white/40 hover:text-white")}
        >
          <Info className="w-5 h-5" />
        </button>
      </header>

      {/* CHARACTER INFO PANEL - Fixed Overlay */}
      <div className="fixed top-[65px] right-0 bottom-0 z-50 pointer-events-none">
        <div className="h-full pointer-events-auto">
          <CharacterInfoPanel 
            character={character} 
            open={infoPanelOpen} 
            onClose={() => setInfoPanelOpen(false)} 
          />
        </div>
      </div>

      {/* MESSAGES AREA - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 py-4 relative z-10 scrollbar-hide" onClick={() => { setShowEmoji(false); setShowKeywords(false) }}>
        <div className="space-y-0 max-w-3xl mx-auto">
          {chatMessages.map((msg, i) => (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              character={character} 
              showAvatar={!chatMessages[i-1] || chatMessages[i-1].role !== msg.role} 
            />
          ))}
          <AnimatePresence>{isTyping && <TypingIndicator character={character} />}</AnimatePresence>
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* INPUT AREA */}
      <div className="flex-shrink-0 border-t border-white/8 bg-surface-1 z-30" ref={emojiRef}>
        {/* ... (Emoji & Keywords sections same as before) ... */}
        <AnimatePresence>
          {showEmoji && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="px-4 pt-2">
              <div className="max-w-3xl mx-auto">
                <EmojiPicker onEmojiClick={(e) => { setInput(prev => prev + e.emoji); focusInput() }} width="100%" height={350} theme={'dark' as any} />
              </div>
            </motion.div>
          )}
          {showKeywords && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="px-4 pt-2">
              <div className="max-w-3xl mx-auto bg-surface-2 border border-white/10 rounded-2xl p-3">
                <input type="text" placeholder="Search keywords..." value={keywordSearch} onChange={e => setKeywordSearch(e.target.value)}
                  className="w-full bg-surface-3 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white mb-2 outline-none" />
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                  {filteredKeywords.map((kw, i) => (
                    <button key={i} onClick={() => { setInput(prev => prev + ' ' + kw); focusInput() }}
                      className="px-2.5 py-1 rounded-lg bg-brand-500/15 text-brand-400 text-xs border border-brand-500/20">
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="px-4 py-4">
          <div className="max-w-3xl mx-auto flex items-end gap-2">
            <motion.button onClick={toggleMusic} animate={isMusicPlaying ? { scale: [1, 1.1, 1] } : {}} transition={isMusicPlaying ? { repeat: Infinity, duration: 2 } : {}} className={cn('p-3 rounded-xl transition-all mb-0.5', isMusicPlaying ? 'bg-brand-500/20 text-brand-400' : 'text-white/40')}>
              <Music className="w-5 h-5" />
            </motion.button>
            <button onClick={() => { setShowEmoji(v => !v); setShowKeywords(false) }} className={cn('p-3 rounded-xl transition-all mb-0.5', showEmoji ? 'bg-brand-500/20 text-brand-400' : 'text-white/40')}>
              <Smile className="w-5 h-5" />
            </button>
            <button onClick={() => { setShowKeywords(v => !v); setShowEmoji(false) }} className={cn('p-3 rounded-xl transition-all mb-0.5 text-xs font-bold', showKeywords ? 'bg-brand-500/20 text-brand-400' : 'text-white/40')}>
              Z
            </button>
            <div className="flex-1 bg-surface-2 border border-white/10 rounded-2xl overflow-hidden focus-within:border-brand-500/50">
              <textarea ref={inputRef} value={input} onChange={(e) => {
                setInput(e.target.value)
                e.target.style.height = 'auto'
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
              }} 
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
              placeholder={`Message ${character.name}...`} className="w-full bg-transparent px-4 py-3 text-sm text-white outline-none resize-none" rows={1} />
            </div>
            <button onClick={handleSend} disabled={!input.trim() || isSendingMessage} className={cn('p-3.5 rounded-2xl transition-all mb-0.5', input.trim() && !isSendingMessage ? 'bg-brand-500 text-white' : 'bg-surface-2 text-white/10')}>
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}