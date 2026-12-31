import { useEffect, useRef } from 'react'
import { BookOpen, Compass, Feather, Home, Pencil, Settings, X } from 'lucide-react'

export function NavigationDrawer({ path, onClose, navigate, explore, write }: {
  path: string; onClose: () => void; navigate: (path: string) => void; explore: () => void; write: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement as HTMLElement | null
    element?.showModal()
    closeRef.current?.focus()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { element?.close(); document.body.style.overflow = overflow; previous?.focus() }
  }, [])
  const go = (destination: string) => { onClose(); navigate(destination) }
  const items = [
    { label: 'Beranda', icon: Home, path: '/', action: () => go('/') },
    { label: 'Jelajahi', icon: Compass, path: '', action: () => { onClose(); explore() } },
    { label: 'Koleksi', icon: BookOpen, path: '/koleksi', action: () => go('/koleksi') },
    { label: 'Pengaturan', icon: Settings, path: '/settings', action: () => go('/settings') },
  ]
  return <dialog ref={dialog} className="navigation-drawer" aria-label="Menu navigasi"
    onCancel={e => { e.preventDefault(); onClose() }}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="drawer-inner" data-lenis-prevent>
      <div className="drawer-head"><span className="drawer-brand"><Feather size={20} /> CeritaYouAndMe</span>
        <button ref={closeRef} className="drawer-close" aria-label="Tutup menu" onClick={onClose}><X size={20} /></button></div>
      <p className="drawer-label">NAVIGASI</p>
      <nav className="drawer-nav" aria-label="Navigasi utama">{items.map(({ label, icon: Icon, path: destination, action }) =>
        <button key={label} className={destination && path === destination ? 'selected' : ''}
          aria-current={destination && path === destination ? 'page' : undefined} onClick={action}><Icon size={19} /> {label}</button>)}</nav>
      <button className="primary drawer-write" onClick={() => { onClose(); write() }}><Pencil size={17} /> Mulai Menulis</button>
    </div>
  </dialog>
}
