import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, Check, Clock3, Feather, Heart, Menu, Pencil, Search, Trash2, X, Copy } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import './style.css'
import { categories, photos, seeds, listStories, saveStory, deleteStory, supabase, type Story, type Category } from './data'

gsap.registerPlugin(ScrollTrigger)
function ScrollProvider() {
  const reduced = useReducedMotion()
  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ duration: 1.05 })
    const update = (time: number) => lenis.raf(time * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(update)
    return () => { gsap.ticker.remove(update); lenis.destroy() }
  }, [reduced])
  return null
}
function SplitTextReveal({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('.word', { y: 22, opacity: 0, duration: .65, stagger: .045, ease: 'power2.out', scrollTrigger: { trigger: ref.current, start: 'top 95%', once: true } })
    }, ref)
    return () => ctx.revert()
  }, [reduced])
  return <span ref={ref}>{children.split(' ').map((word, i) => <React.Fragment key={i}><span className="word">{word}</span>{' '}</React.Fragment>)}</span>
}
function ParallaxImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo('img', { yPercent: -3 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [reduced, src])
  return <div className="parallax" ref={ref}><img src={src} alt={alt} /></div>
}
function Brand() {
  return <span className="brand"><span className="brand-mark"><Feather size={23} strokeWidth={2} /></span><span>Cerita<span className="brand-accent">YouAndMe</span></span></span>
}
function StoryCard({ story, navigate, index }: { story: Story; navigate: (p: string) => void; index: number }) {
  const reduced = useReducedMotion()
  return <motion.article className={'story-card card-' + index % 4} initial={reduced ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ duration: .45 }}>
    <a href={'/story/' + story.slug} onClick={e => { e.preventDefault(); navigate('/story/' + story.slug) }}>
      <div className="card-photo"><img src={story.cover_image} alt="" loading="lazy" /><span className="card-arrow"><ArrowUpRight size={19} /></span></div>
      <div className="card-info"><div className="eyebrow-line"><span className="category">{story.category}</span><span><Clock3 size={13} /> {story.read_time} menit baca</span></div>
      <h3>{story.title}</h3><p>{story.excerpt}</p><div className="byline"><span className="avatar">{story.author_name.slice(0,1).toUpperCase()}</span>{story.author_name}</div></div>
    </a>
  </motion.article>
}
const dateLabel = (date: string) => new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(date))
function App() {
  const [path, setPath] = useState(location.pathname)
  const [stories, setStories] = useState<Story[]>(supabase ? [] : seeds)
  const [filter, setFilter] = useState('Semua')
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [menu, setMenu] = useState(false)
  const [bookmarks, setBookmarks] = useState<string[]>(() => JSON.parse(localStorage.getItem('cerita-bookmarks') || '[]'))
  const [liked, setLiked] = useState<string[]>(() => JSON.parse(localStorage.getItem('cerita-liked') || '[]'))
  const [editing, setEditing] = useState<Story | null>(null)
  const [progress, setProgress] = useState(0)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const notify = (message: string) => setToast(message)
  const refresh = async () => {
    try { setStories(await listStories()); setError('') } catch { setError('Cerita belum dapat dimuat. Periksa koneksi database.') }
  }
  useEffect(() => { void refresh() }, [])
  useEffect(() => {
    const pop = () => { setPath(location.pathname); setMenu(false) }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [])
  useEffect(() => {
    const scroll = () => { const max = document.documentElement.scrollHeight - innerHeight; setProgress(max > 0 ? scrollY / max * 100 : 0) }
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t) }, [toast])
  const navigate = (p: string) => {
    history.pushState({}, '', p); setPath(p); setMenu(false); window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const explore = () => {
    if (path !== '/') { navigate('/'); setTimeout(() => document.getElementById('jelajahi')?.scrollIntoView({ behavior: 'smooth' }), 100) }
    else document.getElementById('jelajahi')?.scrollIntoView({ behavior: 'smooth' })
  }
  const story = path.startsWith('/story/') ? stories.find(s => s.slug === decodeURIComponent(path.slice(7))) : undefined
  const toggleBookmark = (id: string) => {
    const next = bookmarks.includes(id) ? bookmarks.filter(x => x !== id) : [...bookmarks, id]
    setBookmarks(next); localStorage.setItem('cerita-bookmarks', JSON.stringify(next)); notify(next.includes(id) ? 'Cerita disimpan ke koleksi' : 'Dihapus dari koleksi')
  }
  const like = async (s: Story) => {
    const on = !liked.includes(s.id)
    const next = on ? [...liked, s.id] : liked.filter(x => x !== s.id)
    const updated = { ...s, likes_count: Math.max(0, s.likes_count + (on ? 1 : -1)) }
    try {
      await saveStory(updated, true); setLiked(next); localStorage.setItem('cerita-liked', JSON.stringify(next)); await refresh()
    } catch { notify('Like belum dapat disimpan') }
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(location.href); notify('Link cerita berhasil disalin') } catch { notify('Link belum dapat disalin') }
  }
  const startWrite = (s: Story | null = null) => { setEditing(s); navigate('/write') }
  const visible = stories.filter(s => (filter === 'Semua' || s.category === filter) && (s.title + ' ' + s.author_name + ' ' + s.excerpt).toLowerCase().includes(query.toLowerCase().trim()))
  const featured = stories[0]
  return <><ScrollProvider />
    {story && <div className="reading-progress" style={{ width: progress + '%' }} />}
    <header className="site-header"><div className="header-inner">
      <a href="/" onClick={e => { e.preventDefault(); navigate('/') }} aria-label="CeritaYouAndMe beranda"><Brand /></a>
      <nav className={menu ? 'nav open' : 'nav'}>
        <a className={path === '/' ? 'active' : ''} href="/" onClick={e => { e.preventDefault(); navigate('/') }}>Beranda</a>
        <button onClick={explore}>Jelajahi</button>
        <button className={path === '/koleksi' ? 'active' : ''} onClick={() => navigate('/koleksi')}>Koleksi</button>
      </nav>
      <button className="primary header-write" onClick={() => startWrite()}><Pencil size={16} /> Mulai Menulis</button>
      <button className="menu-toggle" aria-label="Buka menu" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
    </div></header>
    {error && <div className="error">{error} <button onClick={() => void refresh()}>Coba lagi</button></div>}
    <AnimatePresence mode="wait"><motion.main key={path} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .16 }}>
    {path === '/' ? <>
      <section className="hero wrap">
        <div className="hero-copy"><div className="kicker"><span className="kicker-dot" /> RUANG BACA &amp; TULIS</div>
          <h1><SplitTextReveal>Setiap cerita punya tempatnya.</SplitTextReveal></h1>
          <p>Ruang untuk membaca, menulis, dan berbagi cerita. Temukan kisah yang dekat dengan keseharianmu.</p>
          <div className="hero-actions"><motion.button whileTap={{ scale: .96 }} className="primary" onClick={() => startWrite()}><Pencil size={17} /> Mulai Menulis</motion.button>
          <button className="secondary" onClick={explore}>Jelajahi Cerita <ArrowDown size={16} /></button></div>
        </div>
        <div className="hero-visual"><ParallaxImage src={photos[0]} alt="Tangan menulis di atas kertas" /><div className="hero-shade" />
          <div className="image-caption"><span className="caption-line" /> JURNAL DIGITAL</div>
        </div>
      </section>
      <section id="jelajahi" className="discover wrap">
        <div className="section-head"><div><div className="kicker"><span className="kicker-dot" /> PILIHAN BACAAN</div><h2><SplitTextReveal>Jelajahi Cerita</SplitTextReveal></h2></div>
          <label className="search"><Search size={18} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Cari cerita atau penulis..." aria-label="Cari cerita atau penulis" /></label>
        </div>
        <div className="tabs">{['Semua', ...categories].map(c => <button key={c} className={filter === c ? 'selected' : ''} onClick={() => setFilter(c)}>{filter === c && <motion.span className="tab-bg" layoutId="tab" /> }<span>{c}</span></button>)}</div>
        {visible.length ? <div className="story-grid">{visible.map((s, i) => <StoryCard key={s.id} story={s} navigate={navigate} index={i} />)}</div> : <div className="empty">Tidak ada cerita yang cocok. Coba kata pencarian atau kategori lain.</div>}
      </section>
    </> : path.startsWith('/story/') ? story ? <article className="reading wrap">
      <button className="back" onClick={() => navigate('/')}><ArrowLeft size={17} /> Kembali ke beranda</button>
      <div className="reading-head"><span className="category">{story.category}</span><h1>{story.title}</h1><p>{story.excerpt}</p>
      <div className="reading-meta"><span className="avatar">{story.author_name[0]}</span>{story.author_name}<span>·</span>{dateLabel(story.created_at)}<span>·</span><Clock3 size={15} /> {story.read_time} menit baca</div></div>
      <div className="reading-image"><ParallaxImage src={story.cover_image} alt={story.title} /></div>
      <div className="reading-body">{story.content.split('\n').filter(Boolean).map((p,i) => <p key={i}>{p}</p>)}
      <div className="reading-actions"><button className="secondary" onClick={() => void like(story)}><Heart size={17} fill={liked.includes(story.id) ? 'currentColor' : 'none'} /> {story.likes_count} Suka</button>
      <button className="secondary" onClick={() => toggleBookmark(story.id)}><Bookmark size={17} fill={bookmarks.includes(story.id) ? 'currentColor' : 'none'} /> Simpan</button><button className="secondary" onClick={() => void copy()}><Copy size={17} /> Salin Link</button></div></div>
    </article> : <div className="wrap empty">Cerita belum tersedia. <button onClick={() => navigate('/')}>Kembali</button></div>
    : path === '/write' ? <WritePage key={editing?.id || 'new'} editing={editing} stories={stories} onCancel={() => navigate('/')} onEdit={startWrite}
      onSaved={async () => { await refresh(); setEditing(null); notify('Cerita berhasil disimpan'); navigate('/write') }}
      onDelete={id => setConfirmDelete(id)} />
    : path === '/koleksi' ? <section className="wrap page-section"><div className="kicker"><span className="kicker-dot" /> RUANG PRIBADI</div><h1>Koleksi Cerita</h1>
      {stories.some(s => bookmarks.includes(s.id)) ? <div className="story-grid">{stories.filter(s => bookmarks.includes(s.id)).map((s,i) => <StoryCard key={s.id} story={s} index={i} navigate={navigate} />)}</div> : <div className="empty"><Bookmark size={24} /><p>Belum ada cerita tersimpan. Simpan cerita dari halaman baca untuk mengisi koleksi.</p><button className="primary" onClick={explore}>Jelajahi Cerita <ArrowRight size={16} /></button></div>}</section>
    : <div className="wrap empty"><button onClick={() => navigate('/')}>Kembali ke beranda</button></div>}
    </motion.main></AnimatePresence>
    <footer className="footer"><div className="wrap"><Brand /><span>Ruang baca dan tulis untuk setiap cerita.</span></div></footer>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}><Check size={17} /> {toast}</motion.div>}</AnimatePresence>
    {confirmDelete && <div className="modal-back"><div className="modal" role="dialog" aria-modal="true" aria-label="Hapus cerita"><h2>Hapus cerita?</h2><p>Aktivitas ini akan menghapus cerita secara permanen.</p><div className="hero-actions"><button className="secondary" onClick={() => setConfirmDelete(null)}>Batal</button><button className="primary" onClick={async () => { try { await deleteStory(confirmDelete); setConfirmDelete(null); await refresh(); notify('Cerita dihapus') } catch { notify('Cerita gagal dihapus'); setConfirmDelete(null) } }}>Hapus</button></div></div></div>}
  </>
}
function WritePage({ editing, stories, onCancel, onEdit, onSaved, onDelete }: {
  editing: Story | null; stories: Story[]; onCancel: () => void; onEdit: (s: Story) => void
  onSaved: () => Promise<void>; onDelete: (id: string) => void
}) {
  const [title, setTitle] = useState(editing?.title || '')
  const [author, setAuthor] = useState(editing?.author_name || '')
  const [category, setCategory] = useState<Category>(editing?.category || 'Artikel')
  const [cover, setCover] = useState(editing?.cover_image || photos[0])
  const [excerpt, setExcerpt] = useState(editing?.excerpt || '')
  const [content, setContent] = useState(editing?.content || '')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !author.trim() || !content.trim()) return
    setBusy(true); setMessage('')
    const base = title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cerita'
    const unique = crypto.randomUUID()
    const story: Story = {
      id: editing?.id || unique, title: title.trim(), author_name: author.trim(), category, cover_image: cover,
      excerpt: excerpt.trim(), content: content.trim(), slug: editing?.slug || base + '-' + unique.slice(0, 8),
      likes_count: editing?.likes_count || 0, read_time: Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200)),
      created_at: editing?.created_at || new Date().toISOString(), updated_at: new Date().toISOString(),
    }
    try { await saveStory(story, !!editing); await onSaved() } catch { setMessage('Gagal menyimpan cerita. Periksa koneksi lalu coba lagi.') }
    finally { setBusy(false) }
  }
  return <section className="wrap page-section write-page">
    <button className="back" onClick={onCancel}><ArrowLeft size={17} /> Kembali ke beranda</button>
    <div className="kicker"><span className="kicker-dot" /> RUANG TULIS</div>
    <h1>{editing ? 'Edit Cerita' : 'Mulai Menulis'}</h1>
    <p className="intro">Tuangkan ceritamu di sini. Setiap tulisan dimulai dari satu kalimat.</p>
    <form onSubmit={submit} className="write-form">
      <label>Judul cerita<input required maxLength={150} value={title} onChange={e => setTitle(e.target.value)} placeholder="Judul tulisanmu" /></label>
      <div className="form-row"><label>Nama penulis<input required value={author} onChange={e => setAuthor(e.target.value)} placeholder="Nama kamu" /></label>
      <label>Kategori<select value={category} onChange={e => setCategory(e.target.value as Category)}>{categories.map(c => <option key={c}>{c}</option>)}</select></label></div>
      <fieldset><legend>Foto sampul</legend><div className="photo-options">{photos.map((p,i) => <button type="button" key={p} className={cover === p ? 'chosen' : ''} onClick={() => setCover(p)} aria-label={'Pilih foto ' + (i+1)}><img src={p} alt="" /></button>)}</div>
      <label>Atau URL foto<input type="url" value={photos.includes(cover) ? '' : cover} onChange={e => setCover(e.target.value)} placeholder="https://..." /></label></fieldset>
      <label>Ringkasan<textarea rows={2} value={excerpt} onChange={e => setExcerpt(e.target.value)} placeholder="Satu atau dua kalimat tentang cerita ini" /></label>
      <label>Isi cerita<textarea required rows={12} value={content} onChange={e => setContent(e.target.value)} placeholder="Mulai tulis ceritamu..." /></label>
      {message && <p className="error">{message}</p>}
      <button className="primary" disabled={busy} type="submit"><Feather size={17} /> {busy ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Terbitkan Cerita'}</button>
    </form>
    <h2>Kelola Cerita</h2><div className="manage-list">{stories.map(s => <div className="manage-row" key={s.id}><img src={s.cover_image} alt="" /><div><strong>{s.title}</strong><small>{s.author_name} · {s.category}</small></div>
      <button className="icon-button" onClick={() => onEdit(s)} aria-label={'Edit ' + s.title}><Pencil size={17} /></button>
      <button className="icon-button" onClick={() => onDelete(s.id)} aria-label={'Hapus ' + s.title}><Trash2 size={17} /></button></div>)}</div>
  </section>
}
createRoot(document.getElementById('root')!).render(<App />)
