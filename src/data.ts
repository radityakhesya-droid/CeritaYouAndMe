import { createClient } from '@supabase/supabase-js'

export const categories = ['Artikel', 'Blog', 'Cerita', 'Catatan'] as const
export type Category = typeof categories[number]
export type Story = {
  id: string; title: string; slug: string; excerpt: string; content: string
  author_name: string; category: Category; cover_image: string; likes_count: number
  read_time: number; created_at: string; updated_at?: string
}
export const photos = [
  'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=1600&q=85',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&q=85',
  'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1200&q=85',
  'https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1200&q=85',
  'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200&q=85',
  'https://images.unsplash.com/photo-1517842645767-c639042777db?w=1200&q=85',
]
const entries: [string, Category, string, string, string][] = [
  ['Menulis Pelan-Pelan, Menemukan Diri Sendiri', 'Artikel', 'Nadia Prameswari', 'Tentang halaman kosong, secangkir kopi, dan keberanian untuk memulai.', 'Ada hari ketika kata-kata terasa sulit ditemukan. Saya belajar memulai dengan satu kalimat sederhana, lalu membiarkan pikiran mengalir tanpa perlu buru-buru.\n\nMenulis memberi ruang untuk mendengar diri sendiri. Di antara coretan dan jeda, kita bisa menemukan hal kecil yang selama ini terlewat.'],
  ['Di Antara Rak Buku dan Waktu', 'Cerita', 'Raka Mahendra', 'Sebuah pertemuan tak terduga di toko buku kecil di ujung kota.', 'Toko itu selalu berbau kertas tua. Sore itu, di antara rak yang sempit, seseorang bertanya tentang buku yang sedang kubaca.\n\nPercakapan singkat itu membuat perjalanan pulang terasa lebih panjang dan hangat.'],
  ['Ritual Pagi Sebelum Kota Terbangun', 'Catatan', 'Alya Putri', 'Menikmati pagi yang tenang lewat kebiasaan-kebiasaan kecil.', 'Sebelum suara kendaraan memenuhi jalan, aku membuka jendela dan menyeduh kopi. Pagi ini langit berwarna pucat, dan itu sudah cukup.'],
  ['Kopi, Hujan, dan Percakapan Lama', 'Blog', 'Dimas Arjuna', 'Menemukan kembali cerita lama di meja pojok kedai langganan.', 'Hujan turun tepat ketika kami memesan kopi. Obrolan yang sempat terputus bertahun-tahun lalu akhirnya menemukan kelanjutannya.'],
  ['Jalan Pulang Lewat Bukit', 'Cerita', 'Maya Larasati', 'Perjalanan singkat yang mengubah cara memandang rumah.', 'Kami memilih jalan memutar melewati bukit. Di kejauhan, matahari turun perlahan dan lampu rumah mulai menyala.'],
  ['Menyimpan Hari dalam Jurnal', 'Artikel', 'Intan Safira', 'Cara sederhana membangun kebiasaan mencatat setiap hari.', 'Mulailah dengan lima menit. Tulis satu hal yang kamu ingat, satu hal yang kamu rasakan, dan satu hal yang ingin kamu lakukan besok.'],
]
export const seeds: Story[] = entries.map(([title, category, author_name, excerpt, content], i) => ({
  id: 'sample-' + i, title, category, author_name, excerpt, content, slug: ['menulis-pelan-pelan', 'di-antara-rak-buku', 'ritual-pagi', 'kopi-dan-hujan', 'jalan-pulang', 'menyimpan-hari'][i],
  cover_image: photos[i], likes_count: 0, read_time: 2 + i % 3, created_at: `2026-06-${20-i}T09:00:00Z`,
}))
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
export const supabase = url && key ? createClient(url, key) : null
export async function listStories(): Promise<Story[]> {
  if (supabase) {
    const { data, error } = await supabase.from('stories').select('*').order('created_at', { ascending: false })
    if (error) throw error
    return data as Story[]
  }
  const saved = localStorage.getItem('cerita-stories-v1')
  if (!saved) return seeds
  try {
    const parsed: unknown = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed as Story[] : seeds
  } catch { return seeds }
}
export async function updateStoryLikes(id: string, count: number) {
  if (supabase) {
    const { error } = await supabase.from('stories').update({ likes_count: count }).eq('id', id)
    if (error) throw error
  } else {
    const stories = await listStories()
    localStorage.setItem('cerita-stories-v1', JSON.stringify(stories.map(s => s.id === id ? { ...s, likes_count: count } : s)))
  }
}
export async function saveStory(story: Story, editing: boolean) {
  if (supabase) {
    const { id, ...fields } = story
    const result = editing ? await supabase.from('stories').update(fields).eq('id', id) : await supabase.from('stories').insert(fields)
    if (result.error) throw result.error
    return
  }
  const stories = await listStories()
  localStorage.setItem('cerita-stories-v1', JSON.stringify(editing ? stories.map(s => s.id === story.id ? story : s) : [story, ...stories]))
}
export async function deleteStory(id: string) {
  if (supabase) {
    const { error } = await supabase.from('stories').delete().eq('id', id)
    if (error) throw error
  } else localStorage.setItem('cerita-stories-v1', JSON.stringify((await listStories()).filter(s => s.id !== id)))
}
