import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, FileText } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { BlogPost } from '../../types/database'
import TopBar from '../../components/landing/TopBar'
import { useLanguage } from '../../context/LanguageContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { format } from 'date-fns'

export default function BlogPage() {
  const { t, lang } = useLanguage()
  const { settings } = useSiteSettings()
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('blog_posts').select('*').eq('is_published', true)
      .order('published_at', { ascending: false })
      .then(({ data }) => { setPosts(data ?? []); setLoading(false) })
  }, [])

  const getTitle = (p: BlogPost) => lang === 'en' && p.title_en ? p.title_en : p.title_tr
  const getExcerpt = (p: BlogPost) => lang === 'en' && p.excerpt_en ? p.excerpt_en : p.excerpt_tr

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />

      {/* Navbar */}
      <nav className="bg-slate-900 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-xs">LT</div>
            <span className="text-white font-bold">{settings.company_name}</span>
          </Link>
          <div className="flex gap-5 text-sm text-white/70">
            <Link to="/" className="hover:text-white transition-colors">{t('home')}</Link>
            <Link to="/blog" className="text-amber-400 font-medium">{t('blog')}</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="bg-slate-900 py-14 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{t('blog_title')}</h1>
        <p className="text-white/50 text-sm">{t('blog_subtitle')}</p>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-12">
        {loading ? (
          <div className="text-center py-20 text-gray-400">
            <div className="animate-spin w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-4" />
            {t('loading')}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <FileText size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-400">{lang === 'en' ? 'No blog posts yet.' : 'Henüz blog yazısı yok.'}</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {posts.map(post => (
              <Link key={post.id} to={`/blog/${post.slug}`}
                className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300">
                {post.cover_image ? (
                  <div className="h-48 overflow-hidden">
                    <img src={post.cover_image} alt={getTitle(post)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                ) : (
                  <div className="h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                    <FileText size={40} className="text-slate-300" />
                  </div>
                )}
                <div className="p-5">
                  {post.published_at && (
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-2">
                      <Clock size={11} />
                      {format(new Date(post.published_at), 'dd MMM yyyy')}
                    </div>
                  )}
                  <h2 className="font-bold text-gray-900 text-base leading-snug mb-2 group-hover:text-amber-600 transition-colors line-clamp-2">
                    {getTitle(post)}
                  </h2>
                  {getExcerpt(post) && (
                    <p className="text-sm text-gray-500 line-clamp-3 mb-4">{getExcerpt(post)}</p>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 group-hover:gap-2 transition-all">
                    {t('read_more')} <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <footer className="bg-slate-900 text-white/40 text-sm py-6 text-center">
        {settings.footer_copyright}
      </footer>
    </div>
  )
}
