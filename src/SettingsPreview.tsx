import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, Bookmark, Check, LogOut, Palette, Shield, UserRound } from 'lucide-react'
import { supabase } from './data'
import { useAuth } from './auth'
import { useAppReducedMotion, useMotionPreferences } from './MotionPreferences'
import './settings.css'

const sections = [
  { id: 'profile', label: 'Profil publik', icon: UserRound },
  { id: 'display', label: 'Tampilan', icon: Palette },
  { id: 'session', label: 'Sesi', icon: Shield },
] as const
type Section = typeof sections[number]['id']

export function SettingsPreview({ navigate }: { navigate: (path: string) => void }) {
  const [section, setSection] = useState<Section>('profile')
  const { user, signOut, updatePassword } = useAuth()
  const { reduceMotion, systemReduced, setReduceMotion } = useMotionPreferences()
  const reduced = useAppReducedMotion()
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmLogout, setConfirmLogout] = useState(false)

  useEffect(() => {
    if (!user || !supabase) return
    supabase.from('profiles').select('display_name, bio').eq('id', user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setDisplayName(data.display_name || '')
        setBio(data.bio || '')
      }
    })
  }, [user])

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !supabase) return
    setBusy(true); setMessage('')
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      display_name: displayName.trim(),
      bio: bio.trim(),
      updated_at: new Date().toISOString(),
    })
    setBusy(false)
    setMessage(error ? 'Gagal menyimpan profil.' : 'Profil berhasil diperbarui.')
  }

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 6) { setMessage('Kata sandi minimal 6 karakter.'); return }
    setBusy(true); setMessage('')
    const { error } = await updatePassword(newPassword)
    setBusy(false)
    if (error) { setMessage(error.message); return }
    setNewPassword('')
    setMessage('Kata sandi berhasil diubah.')
  }

  const handleLogout = async () => {
    setBusy(true)
    await signOut()
    setBusy(false)
    navigate('/koleksi')
  }

  return <section className="wrap settings-page">
    <button className="back" onClick={() => navigate('/')}><ArrowLeft size={17} /> Kembali ke beranda</button>
    <div className="kicker"><span className="kicker-dot" /> PREFERENSI</div>
    <h1>Pengaturan Akun</h1>
    <p className="intro">Atur profil, keamanan, dan tampilan koleksi ceritamu.</p>
    <div className="settings-layout">
      <nav className="settings-tabs" aria-label="Bagian pengaturan">
        {sections.map(({ id, label, icon: Icon }) => <button key={id} aria-pressed={section === id}
          className={section === id ? 'selected' : ''} onClick={() => { setSection(id); setMessage('') }}>
          {section === id && <motion.span className="settings-tab-bg" layoutId="settings-tab" />}
          <Icon size={18} /><span>{label}</span>
        </button>)}
      </nav>
      <div className="settings-content">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={section} className="settings-panel" initial={{ opacity: 0, y: reduced ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}>
            {section === 'display' ? <>
              <h2>Preferensi &amp; Tampilan</h2>
              <div className="settings-row">
                <div><strong>Kurangi animasi</strong><p>Hentikan efek gerak dan smooth scrolling di seluruh situs.</p></div>
                <button className="settings-switch" role="switch" aria-label="Kurangi animasi" aria-checked={reduceMotion || systemReduced}
                  disabled={systemReduced} onClick={() => setReduceMotion(!reduceMotion)}><span /></button>
              </div>
              {systemReduced && <p className="settings-note">Preferensi sistem mengaktifkan pengurangan gerak.</p>}
              <h3>Akses cepat</h3>
              <div className="settings-links">
                <button onClick={() => navigate('/koleksi')}><ArrowUpRight size={16} /> Koleksi cerita</button>
                <button onClick={() => navigate('/koleksi?saved=1')}><Bookmark size={16} /> Bookmark</button>
              </div>
            </> : section === 'profile' ? <>
              <h2>Profil Publik</h2>
              {!user ? (
                <div className="settings-profile"><span><UserRound size={25} /></span><div><strong>Belum masuk</strong><p>Masuk untuk mengatur nama tampilan dan bio penulis.</p>
                  <button className="primary" style={{ marginTop: 12 }} onClick={() => navigate('/login')}>Masuk sekarang</button></div></div>
              ) : (
                <form onSubmit={e => void saveProfile(e)} className="write-form">
                  <p className="settings-note">Email aktif: <strong>{user.email}</strong></p>
                  <label>Nama tampilan<input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Nama pena / panggilan" /></label>
                  <label>Bio singkat<textarea rows={3} value={bio} onChange={e => setBio(e.target.value)} placeholder="Ceritakan sedikit tentang dirimu" /></label>
                  {message && <p className="settings-note" style={{ color: '#065f46' }}><Check size={15} /> {message}</p>}
                  <button className="primary" disabled={busy} type="submit">{busy ? 'Menyimpan...' : 'Simpan Profil'}</button>
                </form>
              )}
            </> : <>
              <h2>Sesi &amp; Keamanan</h2>
              {!user ? (
                <p className="settings-note">Kamu belum masuk ke akun mana pun. <button className="secondary" onClick={() => navigate('/login')}>Masuk</button></p>
              ) : <>
                <form onSubmit={e => void handlePassword(e)} className="write-form" style={{ marginBottom: 24 }}>
                  <label>Ubah kata sandi<input type="password" minLength={6} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Kata sandi baru (min. 6 karakter)" /></label>
                  {message && <p className="settings-note">{message}</p>}
                  <button className="secondary" disabled={busy} type="submit">{busy ? 'Menyimpan...' : 'Perbarui Kata Sandi'}</button>
                </form>
                <div className="settings-danger"><h3>Keluar dari akun</h3><p>Akhiri sesi aktif di perangkat ini.</p>
                  {!confirmLogout ? (
                    <button className="secondary" onClick={() => setConfirmLogout(true)}><LogOut size={17} /> Keluar</button>
                  ) : (
                    <div className="hero-actions">
                      <button className="secondary" onClick={() => setConfirmLogout(false)}>Batal</button>
                      <button className="primary" disabled={busy} onClick={() => void handleLogout()}>Ya, Keluar</button>
                    </div>
                  )}
                </div>
              </>}
            </>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  </section>
}
