import { useLayoutEffect, useRef, useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Eye, Feather, Github, Lock, Mail, User } from 'lucide-react'
import gsap from 'gsap'
import { photos } from './data'
import { useAppReducedMotion as useReducedMotion } from './MotionPreferences'
import './auth-preview.css'

const slides = [
  { photo: photos[0], title: 'Abadikan Setiap Cerita.', text: 'Tulis, simpan, dan bagikan artikel, blog, serta catatan harianmu dalam satu tempat yang hangat.' },
  { photo: photos[1], title: 'Ruang untuk Kisah Kita.', text: 'Temukan inspirasi dari tulisan dan pengalaman sehari-hari.' },
  { photo: photos[2], title: 'Baca, Tulis, Berbagi.', text: 'Jelajahi koleksi cerita dan temukan bacaan berikutnya.' },
]

// Visual preview only. Fields and provider buttons are deliberately non-interactive.
export function AuthPreview({ mode, navigate }: { mode: 'login' | 'register'; navigate: (path: string) => void }) {
  const reduced = useReducedMotion()
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)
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
  const title = mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun Baru'
  const change = (path: string) => navigate(path)
  return <div className="auth-preview">
    <button className="auth-back" onClick={() => change('/')}><ArrowLeft size={16} /> Kembali ke beranda</button>
    <motion.div className="auth-card" initial={reduced ? false : { opacity: 0, y: 18, scale: .98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduced ? 0 : .45 }}>
      <aside className="auth-visual" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false) }}>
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
        <div className="auth-preview-note">Pratinjau visual</div>
        <h1 ref={heading}>{title.split(' ').map((word, i) => <span key={i} className="auth-word">{word} </span>)}</h1>
        <p className="auth-subtitle">{mode === 'login' ? 'Masuk untuk melanjutkan ke CeritaYouAndMe.' : 'Mulai ruang ceritamu di CeritaYouAndMe.'}</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={mode} className="auth-fields" initial={{ opacity: 0, y: reduced ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }}>
            {mode === 'register' && <PreviewField icon={<User size={18} />} label="Nama lengkap" placeholder="Nama lengkapmu" />}
            <PreviewField icon={<Mail size={18} />} label="Alamat email" placeholder="nama@email.com" />
            <PreviewField icon={<Lock size={18} />} label="Kata sandi" placeholder="••••••••" end={<Eye size={18} />} />
            {mode === 'login' && <div className="auth-options"><span>□ Ingat saya</span><span>Lupa kata sandi?</span></div>}
            <button className="auth-cta" disabled>{mode === 'login' ? 'Masuk' : 'Daftar'} <ArrowRight size={18} /></button>
          </motion.div>
        </AnimatePresence>
        <div className="auth-divider"><span>Atau lanjutkan dengan</span></div>
        <div className="auth-social">
          <button disabled><GoogleIcon /> Google</button><button disabled><Github size={18} /> GitHub</button>
        </div>
        <p className="auth-switch">{mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
          <button onClick={() => change(mode === 'login' ? '/register' : '/login')}>
            {mode === 'login' ? 'Daftar sekarang' : 'Masuk sekarang'}
          </button>
        </p>
        <p className="auth-disclaimer">Tampilan contoh. Form dan tombol masuk belum aktif.</p>
      </section>
    </motion.div>
  </div>
}
function PreviewField({ icon, label, placeholder, end }: { icon: React.ReactNode; label: string; placeholder: string; end?: React.ReactNode }) {
  return <div className="auth-field"><span>{label}</span><div className="auth-input" aria-hidden="true">{icon}<span>{placeholder}</span>{end}</div></div>
}
function GoogleIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.7 4.7 0 0 1-2 3v2.6h3.3c1.9-1.8 2.9-4.4 2.9-7.5z" />
    <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.7-2.4L15.4 17a6.1 6.1 0 0 1-9-3.2H3v2.7A10 10 0 0 0 12 22z" />
    <path fill="#FBBC05" d="M6.4 13.8a6 6 0 0 1 0-3.6V7.5H3a10 10 0 0 0 0 9z" />
    <path fill="#EA4335" d="M12 6.2c1.5 0 2.8.5 3.9 1.5l2.9-2.9A9.7 9.7 0 0 0 12 2a10 10 0 0 0-9 5.5l3.4 2.7A6 6 0 0 1 12 6.2z" />
  </svg>
}
