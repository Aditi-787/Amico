'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, Plus, Trash2, ChevronLeft, Save, Loader2 } from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import AppShell from '@/components/layout/AppShell'

interface DiaryEntry {
  id: string
  date: string
  title: string
  content: string
  mood: string
  created_at: string
}

const MOODS = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '😔', label: 'Sad' },
  { emoji: '😤', label: 'Frustrated' },
  { emoji: '😌', label: 'Calm' },
  { emoji: '🤩', label: 'Excited' },
  { emoji: '😰', label: 'Anxious' },
  { emoji: '🥱', label: 'Tired' },
  { emoji: '❤️', label: 'Grateful' },
]

export default function DiaryPage() {
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [view, setView] = useState<'list' | 'write' | 'read'>('list')
  const [selected, setSelected] = useState<DiaryEntry | null>(null)
  const [form, setForm] = useState({ title: '', content: '', mood: '😊' })
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/diary')
      .then(async r => { const t = await r.text(); return t ? JSON.parse(t) : [] })
      .then(data => { if (Array.isArray(data)) setEntries(data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) { toast.error('Please fill in title and content'); return }
    setSaving(true)
    try {
      const res = await fetch('/api/diary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const text = await res.text()
      const data = text ? JSON.parse(text) : {}
      setEntries(prev => [data, ...prev])
      setForm({ title: '', content: '', mood: '😊' })
      setView('list')
      toast.success('Diary entry saved! 📖')
    } catch { toast.error('Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this entry?')) return
    await fetch(`/api/diary/${id}`, { method: 'DELETE' })
    setEntries(prev => prev.filter(e => e.id !== id))
    setView('list')
    toast.success('Entry deleted')
  }

  return (
    <AppShell>
      <div className="h-full overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-8">
          {view === 'list' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h1 className="font-display font-bold text-3xl text-white flex items-center gap-2">
                    <BookOpen className="w-7 h-7 text-brand-500" /> My Diary
                  </h1>
                  <p className="text-white/50 mt-1">Your private thoughts & reflections</p>
                </div>
                <button onClick={() => { setForm({ title: '', content: '', mood: '😊' }); setView('write') }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition-all hover:scale-105">
                  <Plus className="w-4 h-4" /> New Entry
                </button>
              </div>

              {loading ? (
                <div className="text-center py-16 text-white/40">Loading...</div>
              ) : entries.length === 0 ? (
                <div className="text-center py-20">
                  <div className="text-6xl mb-4">📖</div>
                  <h2 className="font-display font-bold text-xl text-white mb-2">No entries yet</h2>
                  <p className="text-white/40 mb-6">Start writing your first diary entry</p>
                  <button onClick={() => setView('write')}
                    className="px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold transition-all">
                    Write Today's Entry
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {entries.map((entry, i) => (
                    <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                      onClick={() => { setSelected(entry); setView('read') }}
                      className="glass rounded-2xl p-5 hover:border-white/15 transition-all hover:-translate-y-0.5 cursor-pointer group">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xl">{entry.mood}</span>
                            <span className="text-xs text-white/40">{format(new Date(entry.created_at), 'dd MMM yyyy, h:mm a')}</span>
                          </div>
                          <h3 className="font-display font-bold text-white group-hover:text-brand-400 transition-colors">{entry.title}</h3>
                          <p className="text-white/50 text-sm mt-1 line-clamp-2">{entry.content}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {view === 'write' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <button onClick={() => setView('list')} className="flex items-center gap-2 text-white/50 hover:text-white text-sm mb-6 transition-colors">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <h2 className="font-display font-bold text-2xl text-white mb-6">New Entry — {format(new Date(), 'dd MMM yyyy')}</h2>

              {/* Mood picker */}
              <div className="mb-5">
                <label className="text-sm text-white/60 mb-2 block">How are you feeling?</label>
                <div className="flex flex-wrap gap-2">
                  {MOODS.map(m => (
                    <button key={m.emoji} onClick={() => setForm(f => ({ ...f, mood: m.emoji }))}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm border transition-all ${form.mood === m.emoji ? 'bg-brand-500/20 border-brand-500/50 text-brand-400' : 'bg-surface-2 border-white/8 text-white/60 hover:border-white/20'}`}>
                      <span>{m.emoji}</span> <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="Entry title..."
                  className="w-full bg-surface-2 border border-white/10 focus:border-brand-500/50 rounded-xl px-4 py-3 text-white font-semibold outline-none transition-colors placeholder-white/30" />
              </div>

              <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                placeholder="What's on your mind today? Write freely..."
                rows={12}
                className="w-full bg-surface-2 border border-white/10 focus:border-brand-500/50 rounded-xl px-4 py-3 text-white text-sm outline-none resize-none transition-colors placeholder-white/30 mb-4 leading-relaxed" />

              <button onClick={handleSave} disabled={saving}
                className="w-full py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Entry</>}
              </button>
            </motion.div>
          )}

          {view === 'read' && selected && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center justify-between mb-6">
                <button onClick={() => setView('list')} className="flex items-center gap-2 text-white/50 hover:text-white text-sm transition-colors">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button onClick={() => handleDelete(selected.id)} className="flex items-center gap-1.5 text-red-400 hover:text-red-300 text-sm transition-colors">
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
              <div className="glass rounded-2xl p-8">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{selected.mood}</span>
                  <span className="text-sm text-white/40">{format(new Date(selected.created_at), 'dd MMM yyyy, h:mm a')}</span>
                </div>
                <h2 className="font-display font-bold text-2xl text-white mb-6">{selected.title}</h2>
                <div className="text-white/70 leading-relaxed whitespace-pre-wrap text-sm">{selected.content}</div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </AppShell>
  )
}