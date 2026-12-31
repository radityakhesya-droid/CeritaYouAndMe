import { useEffect, useState } from 'react'
import { Image as ImageIcon } from 'lucide-react'
import { photos } from './data'

function imageUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch { return '' }
}

export function CoverPicker({ initial, onChange, onReady }: {
  initial: string; onChange: (url: string) => void; onReady: (ready: boolean) => void
}) {
  const [custom, setCustom] = useState(!photos.includes(initial))
  const [url, setUrl] = useState(photos.includes(initial) ? '' : initial)
  const [preview, setPreview] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const validUrl = imageUrl(url.trim())
  useEffect(() => {
    if (!custom || !validUrl) return
    const timer = window.setTimeout(() => { setPreview(validUrl); setStatus('loading') }, 400)
    return () => window.clearTimeout(timer)
  }, [custom, validUrl])
  const changeUrl = (value: string) => {
    setCustom(true); setUrl(value); setPreview(''); setStatus('idle')
    onChange(value.trim()); onReady(false)
  }
  const choose = (photo: string) => {
    setCustom(false); setUrl(''); setPreview(''); setStatus('idle')
    onChange(photo); onReady(true)
  }
  return <fieldset className="cover-picker">
    <legend>Foto sampul</legend>
    <p className="cover-help">Pilih foto yang tersedia atau tempel URL gambar langsung.</p>
    <div className="photo-options">{photos.map((photo, i) => <button type="button" key={photo}
      className={!custom && initial === photo ? 'chosen' : ''} aria-pressed={!custom && initial === photo}
      onClick={() => choose(photo)} aria-label={'Pilih foto ' + (i + 1)}>
      <img src={photo} alt="" onError={e => { if (!e.currentTarget.dataset.fallback) { e.currentTarget.dataset.fallback = '1'; e.currentTarget.src = '/images/story-fallback.jpg' } }} />
    </button>)}</div>
    <label>URL foto dari internet<input type="url" value={url} onChange={e => changeUrl(e.target.value)}
      placeholder="https://contoh.com/foto.jpg" /></label>
    <p className="cover-help">Gunakan alamat gambar yang dapat dibuka langsung, misalnya URL berakhiran .jpg, .png, atau .webp.</p>
    {custom && url && !validUrl && <p className="cover-error" role="status">Masukkan URL gambar HTTP atau HTTPS yang lengkap.</p>}
    {custom && validUrl && status === 'loading' && <p className="cover-help" role="status">Memuat pratinjau...</p>}
    {custom && status === 'error' && <p className="cover-error" role="alert">Gambar tidak dapat dimuat. Periksa URL atau gunakan foto lain.</p>}
    {custom && preview && <div className="cover-preview">
      {status === 'loading' && <ImageIcon size={22} />}
      <img key={preview} src={preview} alt="Pratinjau sampul dari URL"
        onLoad={() => { setStatus('ready'); onReady(true) }}
        onError={() => { setStatus('error'); onReady(false) }} />
    </div>}
  </fieldset>
}
