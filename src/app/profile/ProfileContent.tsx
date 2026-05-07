'use client'
import { useEffect, useState, useRef } from 'react'
import Image from 'next/image'
import { useUser } from '@clerk/nextjs'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Edit2, Check, X, User, MessageCircle, Users, Calendar, Loader2 } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { UserProfile } from '@/types'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function ProfilePageContent() {
  const { user } = useUser()
  const { characters } = useAppStore()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [showCamera, setShowCamera] = useState(false)
  const [form, setForm] = useState({ name: '', bio: '' })
  
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    fetch('/api/user-profile')
      .then(r => r.json())
      .then(data => {
        setProfile(data)
        setForm({ name: data.name || '', bio: data.bio || '' })
      })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/user-profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      setProfile(data)
      setEditing(false)
      toast.success('Profile updated!')
    } catch {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const startCamera = async () => {
    setShowCamera(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      if (videoRef.current) videoRef.current.srcObject = stream
    } catch (err) {
      toast.error("Camera access denied")
      setShowCamera(false)
    }
  }

  const capturePhoto = async () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d')
      canvasRef.current.width = videoRef.current.videoWidth
      canvasRef.current.height = videoRef.current.videoHeight
      context?.drawImage(videoRef.current, 0, 0)
      canvasRef.current.toBlob(async (blob) => {
        if (blob && user) {
          const file = new File([blob], "profile.jpg", { type: "image/jpeg" })
          stopCamera()
          uploadImage(file)
        }
      }, 'image/jpeg')
    }
  }

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream
    stream?.getTracks().forEach(track => track.stop())
    setShowCamera(false)
  }

  const uploadImage = async (file: File) => {
    setUploading(true)
    try {
      await user?.setProfileImage({ file })
      toast.success('Photo updated!')
    } catch {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="font-display font-bold text-2xl text-white mb-6">
          Your Profile
        </motion.h1>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl overflow-hidden mb-6">
          <div className="h-28 bg-gradient-to-r from-brand-500 via-purple-600 to-indigo-600 relative">
            <div className="absolute inset-0 bg-noise opacity-20" />
          </div>

          <div className="px-6 pb-6">
            <div className="flex items-end justify-between -mt-10 mb-4">
              <div className="relative group">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border-4 border-surface-1 bg-surface-3 shadow-xl">
                  {user?.imageUrl ? (
                    <Image src={user.imageUrl} alt="Avatar" fill className={cn("object-cover", uploading && "opacity-50")} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-brand-500/30 text-white text-2xl font-bold">
                      {profile?.name?.[0] || 'A'}
                    </div>
                  )}
                </div>
                
                {/* Camera and Upload Options */}
                <div className="absolute inset-0 rounded-2xl bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer gap-1">
                   <button onClick={startCamera} title="Take Photo"><Camera className="w-5 h-5 text-white" /></button>
                   <button onClick={() => fileInputRef.current?.click()} title="Upload Photo"><Edit2 className="w-4 h-4 text-white" /></button>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
              </div>

              {!editing ? (
                <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-2 hover:bg-surface-3 border border-white/10 text-white/70 hover:text-white text-sm font-medium transition-all">
                  <Edit2 className="w-3.5 h-3.5" /> Edit Profile
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button onClick={() => { setEditing(false); setForm({ name: profile?.name || '', bio: profile?.bio || '' }) }} className="p-2 rounded-xl bg-surface-2 hover:bg-surface-3 border border-white/10 text-white/50 hover:text-white transition-all"><X className="w-4 h-4" /></button>
                  <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-medium transition-all disabled:opacity-50"><Check className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save'}</button>
                </div>
              )}
            </div>

            {editing ? (
              <div className="space-y-3">
                <div><label className="text-xs text-white/50 mb-1.5 block">Display Name</label><input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full bg-surface-2 border border-white/10 focus:border-brand-500/50 rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-colors" /></div>
                <div><label className="text-xs text-white/50 mb-1.5 block">Bio</label><textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell us a little about yourself..." rows={3} className="w-full bg-surface-2 border border-white/10 focus:border-brand-500/50 rounded-xl px-4 py-2.5 text-sm text-white outline-none resize-none transition-colors placeholder-white/30" /></div>
              </div>
            ) : (
              <div>
                <h2 className="font-display font-bold text-xl text-white">{profile?.name || user?.fullName}</h2>
                {profile?.username && <p className="text-white/40 text-sm">@{profile.username}</p>}
                <p className="text-white/60 text-sm mt-2 leading-relaxed">{profile?.bio || "No bio yet. Add one!"}</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Stats Grid - Total Messages Removed */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 gap-4 mb-6">
          {[
            { icon: Users, label: 'AI Friends', value: characters.length, color: '#ff2da3' },
            { icon: Calendar, label: 'Member Since', value: profile?.created_at ? format(new Date(profile.created_at), 'MMM yyyy') : '—', color: '#06b6d4' },
          ].map((stat, i) => (
            <div key={i} className="glass rounded-2xl p-4 text-center">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-2" style={{ background: `${stat.color}20` }}><stat.icon className="w-5 h-5" style={{ color: stat.color }} /></div>
              <div className="font-display font-bold text-xl text-white">{stat.value}</div>
              <div className="text-white/40 text-xs mt-0.5">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Account info section stays same */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass rounded-2xl p-5">
          <h3 className="font-display font-semibold text-sm text-white/70 mb-4 flex items-center gap-2"><User className="w-4 h-4" /> Account Details</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><span className="text-white/40 text-sm">Email</span><span className="text-white/70 text-sm">{user?.primaryEmailAddress?.emailAddress || '—'}</span></div>
            <div className="flex items-center justify-between"><span className="text-white/40 text-sm">Auth Provider</span><span className="text-white/70 text-sm capitalize">{user?.externalAccounts?.[0]?.provider || 'Email'}</span></div>
            <div className="flex items-center justify-between"><span className="text-white/40 text-sm">User ID</span><span className="text-white/30 text-xs font-mono">{user?.id?.slice(-8)}</span></div>
          </div>
        </motion.div>
      </div>

      {/* Camera Modal */}
      <AnimatePresence>
        {showCamera && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="bg-surface-2 rounded-2xl overflow-hidden max-w-sm w-full relative">
              <video ref={videoRef} autoPlay playsInline className="w-full aspect-square object-cover" />
              <canvas ref={canvasRef} className="hidden" />
              <div className="p-4 flex justify-center gap-4">
                <button onClick={stopCamera} className="p-3 rounded-full bg-white/10 text-white"><X /></button>
                <button onClick={capturePhoto} className="p-3 rounded-full bg-brand-500 text-white"><Camera /></button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}