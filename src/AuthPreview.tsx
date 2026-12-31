import { useLayoutEffect, useRef, useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Eye, EyeOff, Feather, Lock, Mail, User } from 'lucide-react'
import gsap from 'gsap'
import { photos } from './data'
import { useAuth } from './auth'
import { useAppReducedMotion as useReducedMotion } from './MotionPreferences'
import './auth-preview.css'

const slides = [
  { photo: photos[0], title: 'Abadikan Setiap Cerita.', text: 'Tulis, simpan, dan bagikan artikel, blog, serta catatan harianmu dalam satu tempat yang hangat.' },
  { photo: photos[1], title: 'Ruang untuk Kisah Kita.', text: 'Temukan inspirasi dari tulisan dan pengalaman sehari-hari.' },
  { photo: photos[2], title: 'Baca, Tulis, Berbagi.', text: 'Jelajahi koleksi cerita dan temukan bacaan berikutnya.' },
]

export function AuthPreview({ mode, navigate }: { mode: 'login' | 'register'; navigate: (path: string) => void }) {
  const reduced = useReducedMotion()
  const { signIn, signUp, resetPassword } = useAuth()
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (reduced || paused) return
    const timer = window.setInterval(() => setSlide(n => (n + 1) % slides.length), 5000)
    return () => window.clearInterval(timer)
  }, [reduced, paused])

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('.auth-word', { y: 14, opacity: 0, stagger: .045, duration: .45, ease: 'power2.out' })
    }, heading)
    return () => ctx.revert()
  }, [mode, reduced])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setNotice('')
    if (!email.trim() || !password.trim()) { setError('Email dan kata sandi wajib diisi.'); return }
    setBusy(true)
    try {
      if (mode === 'login') {
        const { error: err } = await signIn(email.trim(), password)
        if (err) { setError(err.message); return }
        navigate('/koleksi')
      } else {
        if (!fullName.trim()) { setError('Nama lengkap wajib diisi.'); return }
        const { error: err } = await signUp(email.trim(), password, fullName.trim())
        if (err) { setError(err.message); return }
        setNotice('Akun berhasil dibuat. Silakan cek email verifikasi jika diperlukan, lalu masuk.')
      }
    } catch {
      setError('Terjadi kesalahan saat menghubungi server.')
    } finally {
      setBusy(false)
    }
  }

  const handleReset = async () => {
    setError(''); setNotice('')
    if (!email.trim()) { setError('Masukkan alamat email terlebih dahulu.'); return }
    setBusy(true)
    try {
      const { error: err } = await resetPassword(email.trim())
      if (err) { setError(err.message); return }
      setNotice('Tautan reset kata sandi telah dikirim ke email kamu.')
    } catch {
      setError('Gagal mengirim tautan reset kata sandi.')
    } finally {
      setBusy(false)
    }
  }

  const title = mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun Baru'
  return <div className="auth-preview">
    <button className="auth-back" onClick={() => navigate('/')}><ArrowLeft size={16} /> Kembali ke beranda</button>
    <motion.div className="auth-card" initial={reduced ? false : { opacity: 0, y: 18, scale: .98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduced ? 0 : .45 }}>
      <aside className="auth-visual" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <AnimatePresence mode="sync" initial={false}>
          <motion.img key={slides[slide].photo} src={slides[slide].photo} alt="" className="auth-photo"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .5 }}
            onError={e => { if (!e.currentTarget.dataset.fallback) { e.currentTarget.dataset.fallback = '1'; e.currentTarget.src = '/images/story-fallback.jpg' } }} />
        </AnimatePresence>
        <div className="auth-overlay" />
        <div className="auth-brand"><span><Feather size={20} /></span> CeritaYouAndMe</div>
        <div className="auth-story">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={slide} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .25 }}>
              <h2>{slides[slide].title}</h2><p>{slides[slide].text}</p>
            </motion.div>
          </AnimatePresence>
          <div className="auth-dots" aria-label="Pilihan cerita">
            {slides.map((_, i) => <button key={i} aria-label={'Tampilkan cerita ' + (i + 1)} aria-pressed={slide === i}
              onClick={() => setSlide(i)} />)}
          </div>
        </div>
      </aside>
      <section className="auth-surface">
        <h1 ref={heading}>{title.split(' ').map((word, i) => <span key={i} className="auth-word">{word} </span>)}</h1>
        <p className="auth-subtitle">{mode === 'login' ? 'Masuk untuk melanjutkan ke CeritaYouAndMe.' : 'Mulai ruang ceritamu di CeritaYouAndMe.'}</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.form key={mode} onSubmit={e => void submit(e)} className="auth-fields" initial={{ opacity: 0, y: reduced ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}>
            {mode === 'register' && (
              <label className="auth-field"><span>Nama lengkap</span>
                <div className="auth-input"><User size={18} /><input required value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Nama lengkapmu" style={{ flex: 1, border: 0, outline: 0, background: 'transparent' }} /></div>
              </label>
            )}
            <label className="auth-field"><span>Alamat email</span>
              <div className="auth-input"><Mail size={18} /><input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" style={{ flex: 1, border: 0, outline: 0, background: 'transparent' }} /></div>
            </label>
            <label className="auth-field"><span>Kata sandi</span>
              <div className="auth-input"><Lock size={18} /><input required minLength={6} type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" style={{ flex: 1, border: 0, outline: 0, background: 'transparent' }} />
                <button type="button" onClick={() => setShowPassword(v => !v)} aria-label="Tampilkan kata sandi" style={{ border: 0, background: 'transparent', cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
            {mode === 'login' && (
              <div className="auth-options"><span>Ingat sesi di perangkat ini</span>
                <button type="button" onClick={() => void handleReset()} style={{ border: 0, background: 'transparent', cursor: 'pointer', textDecoration: 'underline' }}>Lupa kata sandi?</button>
              </div>
            )}
            {error && <p className="error" role="alert">{error}</p>}
            {notice && <p className="auth-subtitle" style={{ color: '#065f46', fontWeight: 500 }}>{notice}</p>}
            <button className="auth-cta" disabled={busy} type="submit">{busy ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar'} <ArrowRight size={18} /></button>
          </motion.form>
        </AnimatePresence>
        <p className="auth-switch">{mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
          <button onClick={() => { setError(''); setNotice(''); navigate(mode === 'login' ? '/register' : '/login') }}>
            {mode === 'login' ? 'Daftar sekarang' : 'Masuk sekarang'}
          </button>
        </p>
      </section>
    </motion.div>
  </div>
}
