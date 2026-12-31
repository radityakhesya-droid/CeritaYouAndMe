import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, Bookmark, LogOut, Palette, Shield, UserRound } from 'lucide-react'
import { useAppReducedMotion, useMotionPreferences } from './MotionPreferences'
import './settings.css'

const sections = [
  { id: 'profile', label: 'Profil publik', icon: UserRound },
  { id: 'display', label: 'Tampilan', icon: Palette },
  { id: 'session', label: 'Sesi', icon: Shield },
] as const
type Section = typeof sections[number]['id']

export function SettingsPreview({ navigate }: { navigate: (path: string) => void }) {
  const [section, setSection] = useState<Section>('display')
  const { reduceMotion, systemReduced, setReduceMotion } = useMotionPreferences()
  const reduced = useAppReducedMotion()
  return <section className="wrap settings-page">
    <button className="back" onClick={() => navigate('/')}><ArrowLeft size={17} /> Kembali ke beranda</button>
    <div className="kicker"><span className="kicker-dot" /> PREFERENSI</div>
    <h1>Pengaturan Akun</h1>
    <p className="intro">Atur tampilan dan akses cepat ke koleksi ceritamu.</p>
    <div className="settings-layout">
      <nav className="settings-tabs" aria-label="Bagian pengaturan">
        {sections.map(({ id, label, icon: Icon }) => <button key={id} aria-pressed={section === id}
          className={section === id ? 'selected' : ''} onClick={() => setSection(id)}>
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
              <div className="settings-profile"><span><UserRound size={25} /></span><div><strong>Profil belum terhubung</strong><p>Nama tampilan, bio, dan avatar akan tersedia saat profil akun diaktifkan.</p></div></div>
              <p className="settings-note">Bagian ini adalah pratinjau visual.</p>
            </> : <>
              <h2>Sesi Akun</h2>
              <p className="settings-note">Bagian ini adalah pratinjau visual. Tidak ada sesi akun aktif.</p>
              <div className="settings-danger"><h3>Zona sesi</h3><p>Keluar dari sesi dan permintaan penghapusan akun belum tersedia.</p>
                <button className="secondary" disabled><LogOut size={17} /> Keluar</button>
              </div>
            </>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  </section>
}
