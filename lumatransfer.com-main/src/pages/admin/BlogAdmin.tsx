import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Eye, EyeOff, FileText } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Modal } from '../../components/ui/Modal'
import { Badge } from '../../components/ui/Badge'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

interface BlogPost {
  id: string
  slug: string
  title_tr: string
  title_en: string | null
  excerpt_tr: string | null
  excerpt_en: string | null
  content_tr: string | null
  content_en: string | null
  cover_image: string | null
  is_published: boolean
  published_at: string | null
  created_at: string
  updated_at: string
}

type PostForm = Omit<BlogPost, 'id' | 'created_at' | 'updated_at'>

const emptyPost: PostForm = {
  slug: '', title_tr: '', title_en: '',
  excerpt_tr: '', excerpt_en: '',
  content_tr: '', content_en: '',
  cover_image: '', is_published: false, published_at: null,
}

function slugify(text: string) {
  return text.toLowerCase().replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function BlogAdmin() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState<BlogPost | null>(null)
  const [form, setForm] = useState<PostForm>(emptyPost)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState<'tr' | 'en'>('tr')

  async function load() {
    const { data } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false })
    setPosts(data ?? [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function openCreate() { setEditing(null); setForm(emptyPost); setTab('tr'); setModal(true) }
  function openEdit(p: BlogPost) {
    setEditing(p)
    setForm({
      slug: p.slug, title_tr: p.title_tr, title_en: p.title_en ?? '',
      excerpt_tr: p.excerpt_tr ?? '', excerpt_en: p.excerpt_en ?? '',
      content_tr: p.content_tr ?? '', content_en: p.content_en ?? '',
      cover_image: p.cover_image ?? '', is_published: p.is_published,
      published_at: p.published_at,
    })
    setTab('tr')
    setModal(true)
  }

  function handleTitleChange(value: string) {
    setForm(f => ({ ...f, title_tr: value, slug: slugify(value) }))
  }

  async function save() {
    if (!form.title_tr.trim() || !form.slug.trim()) { toast.error('Başlık ve slug zorunludur'); return }
    setSaving(true)
    const payload = {
      ...form,
      published_at: form.is_published && !form.published_at ? new Date().toISOString() : form.published_at,
    }
    const { error } = editing
      ? await supabase.from('blog_posts').update(payload).eq('id', editing.id)
      : await supabase.from('blog_posts').insert(payload)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success(editing ? 'Yazı güncellendi' : 'Yazı eklendi')
    setModal(false)
    load()
  }

  async function togglePublish(p: BlogPost) {
    const is_published = !p.is_published
    await supabase.from('blog_posts').update({
      is_published,
      published_at: is_published ? (p.published_at ?? new Date().toISOString()) : p.published_at
    }).eq('id', p.id)
    toast.success(is_published ? 'Yazı yayınlandı' : 'Yazı taslağa alındı')
    load()
  }

  async function remove(id: string) {
    if (!confirm('Bu yazıyı silmek istediğinize emin misiniz?')) return
    await supabase.from('blog_posts').delete().eq('id', id)
    toast.success('Yazı silindi')
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Blog Yazıları</h1>
        <Button onClick={openCreate} size="sm"><Plus size={16} /> Yazı Ekle</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">BAŞLIK</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">SLUG</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">DURUM</th>
              <th className="text-left px-5 py-3 text-xs text-gray-500 font-medium">TARİH</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-gray-400">Yükleniyor...</td></tr>
            ) : posts.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-12 text-center text-gray-400">
                <FileText size={32} className="mx-auto mb-2 opacity-30" />
                Henüz yazı yok
              </td></tr>
            ) : posts.map(p => (
              <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    {p.cover_image && <img src={p.cover_image} alt="" className="w-8 h-8 rounded object-cover" />}
                    <span className="font-medium text-gray-900">{p.title_tr}</span>
                  </div>
                </td>
                <td className="px-5 py-3 font-mono text-xs text-gray-500">{p.slug}</td>
                <td className="px-5 py-3">
                  <Badge variant={p.is_published ? 'green' : 'gray'}>
                    {p.is_published ? 'Yayında' : 'Taslak'}
                  </Badge>
                </td>
                <td className="px-5 py-3 text-gray-400 text-xs">
                  {p.published_at ? format(new Date(p.published_at), 'dd/MM/yyyy') : '–'}
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-1 justify-end">
                    <button onClick={() => togglePublish(p)} title={p.is_published ? 'Taslağa al' : 'Yayınla'}
                      className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                      {p.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => remove(p.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Yazıyı Düzenle' : 'Yeni Yazı'} size="xl">
        <div className="flex flex-col gap-4">
          {/* Language tabs */}
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
            {(['tr', 'en'] as const).map(l => (
              <button key={l} onClick={() => setTab(l)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  tab === l ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          {tab === 'tr' ? (
            <>
              <Input label="Başlık (TR) *" value={form.title_tr}
                onChange={e => handleTitleChange(e.target.value)} placeholder="Blog yazısı başlığı" />
              <Input label="Slug (URL)" value={form.slug}
                onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                hint="URL'de kullanılacak benzersiz kısa isim" />
              <div>
                <label className="text-sm font-medium text-gray-700">Özet (TR)</label>
                <textarea value={form.excerpt_tr ?? ''} onChange={e => setForm(f => ({ ...f, excerpt_tr: e.target.value }))}
                  rows={2} placeholder="Kısa özet (liste sayfasında görünür)..."
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">İçerik (TR)</label>
                <textarea value={form.content_tr ?? ''} onChange={e => setForm(f => ({ ...f, content_tr: e.target.value }))}
                  rows={10} placeholder="Yazı içeriği... (Markdown desteklenir)"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50 font-mono" />
              </div>
            </>
          ) : (
            <>
              <Input label="Başlık (EN)" value={form.title_en ?? ''}
                onChange={e => setForm(f => ({ ...f, title_en: e.target.value }))} placeholder="Blog post title" />
              <div>
                <label className="text-sm font-medium text-gray-700">Excerpt (EN)</label>
                <textarea value={form.excerpt_en ?? ''} onChange={e => setForm(f => ({ ...f, excerpt_en: e.target.value }))}
                  rows={2} placeholder="Short excerpt..."
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Content (EN)</label>
                <textarea value={form.content_en ?? ''} onChange={e => setForm(f => ({ ...f, content_en: e.target.value }))}
                  rows={10} placeholder="Post content... (Markdown supported)"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-50 font-mono" />
              </div>
            </>
          )}

          <Input label="Kapak Görseli URL" value={form.cover_image ?? ''}
            onChange={e => setForm(f => ({ ...f, cover_image: e.target.value }))}
            placeholder="https://images.unsplash.com/..." />
          {form.cover_image && (
            <div className="h-32 rounded-lg overflow-hidden bg-gray-100">
              <img src={form.cover_image} alt="" className="w-full h-full object-cover" />
            </div>
          )}

          <Select label="Durum" value={form.is_published ? 'true' : 'false'}
            onChange={e => setForm(f => ({ ...f, is_published: e.target.value === 'true' }))}>
            <option value="false">Taslak</option>
            <option value="true">Yayınla</option>
          </Select>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>İptal</Button>
            <Button onClick={save} loading={saving}>{editing ? 'Güncelle' : 'Kaydet'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
