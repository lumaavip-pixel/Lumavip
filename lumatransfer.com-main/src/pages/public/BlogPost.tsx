import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, Share2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { BlogPost as BlogPostType } from '../../types/database'
import TopBar from '../../components/landing/TopBar'
import { useLanguage } from '../../context/LanguageContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { format } from 'date-fns'

function renderContent(text: string) {
  // Basic markdown-like rendering (bold, headings, paragraphs)
  return text.split('\n\n').map((block, i) => {
    if (block.startsWith('## ')) {
      return <h2 key={i} className="text-xl font-bold text-gray-900 mt-8 mb-3">{block.slice(3)}</h2>
    }
    if (block.startsWith('# ')) {
      return <h1 key={i} className="text-2xl font-bold text-gray-900 mt-8 mb-3">{block.slice(2)}</h1>
    }
    if (block.startsWith('- ')) {
      const items = block.split('\n').filter(l => l.startsWith('- '))
      return (
        <ul key={i} className="list-disc list-inside space-y-1 my-4 text-gray-700">
          {items.map((item, j) => <li key={j}>{item.slice(2)}</li>)}
        </ul>
      )
    }
    const boldified = block.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    return (
      <p key={i} className="text-gray-700 leading-relaxed my-4"
        dangerouslySetInnerHTML={{ __html: boldified }} />
    )
  })
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { t, lang } = useLanguage()
  const { settings } = useSiteSettings()
  const [post, setPost] = useState<BlogPostType | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    supabase.from('blog_posts').select('*').eq('slug', slug).eq('is_published', true).single()
      .then(({ data }) => { setPost(data ?? null); setLoading(false) })
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopBar />
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full" />
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <TopBar />
        <div className="flex flex-col items-center justify-center h-screen gap-4">
          <p className="text-gray-500">{lang === 'en' ? 'Post not found.' : 'Yazı bulunamadı.'}</p>
          <Link to="/blog" className="text-amber-600 hover:text-amber-700 text-sm font-medium">{t('back_to_blog')}</Link>
        </div>
      </div>
    )
  }

  const title   = lang === 'en' && post.title_en   ? post.title_en   : post.title_tr
  const content = lang === 'en' && post.content_en ? post.content_en : post.content_tr

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />

      <nav className="bg-slate-900 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-xs">LT</div>
            <span className="text-white font-bold">{settings.company_name}</span>
          </Link>
          <Link to="/blog" className="text-sm text-white/70 hover:text-white transition-colors">{t('blog')}</Link>
        </div>
      </nav>

      {/* Cover */}
      {post.cover_image && (
        <div className="w-full h-64 md:h-80 overflow-hidden">
          <img src={post.cover_image} alt={title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 py-10">
        <button onClick={() => navigate('/blog')}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-8 transition-colors">
          <ArrowLeft size={16} /> {t('back_to_blog')}
        </button>

        <article>
          {post.published_at && (
            <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
              <span className="flex items-center gap-1">
                <Clock size={11} />
                {format(new Date(post.published_at), 'dd MMMM yyyy')}
              </span>
              <button
                onClick={() => navigator.clipboard?.writeText(window.location.href).then(() => {})}
                className="flex items-center gap-1 hover:text-gray-600 transition-colors"
                title="Linki kopyala"
              >
                <Share2 size={11} /> {lang === 'en' ? 'Share' : 'Paylaş'}
              </button>
            </div>
          )}

          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-6">{title}</h1>

          <div className="prose-sm text-base">
            {content ? renderContent(content) : (
              <p className="text-gray-400 italic">{lang === 'en' ? 'No content.' : 'İçerik yok.'}</p>
            )}
          </div>
        </article>

        <div className="mt-12 pt-8 border-t border-gray-100 text-center">
          <Link to="/blog"
            className="inline-flex items-center gap-2 text-sm font-medium text-amber-600 hover:text-amber-700 transition-colors">
            <ArrowLeft size={14} /> {t('back_to_blog')}
          </Link>
        </div>
      </div>

      <footer className="bg-slate-900 text-white/40 text-sm py-6 text-center">
        {settings.footer_copyright}
      </footer>
    </div>
  )
}
