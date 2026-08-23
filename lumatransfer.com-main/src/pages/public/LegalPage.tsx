import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import type { LegalPage } from '../../types/database'
import TopBar from '../../components/landing/TopBar'
import Navbar from '../../components/landing/Navbar'
import { useLanguage } from '../../context/LanguageContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'

export default function LegalPageView() {
  const { slug } = useParams<{ slug: string }>()
  const { lang } = useLanguage()
  const { settings } = useSiteSettings()
  const [page, setPage] = useState<LegalPage | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    supabase.from('legal_pages').select('*').eq('slug', slug).single()
      .then(({ data }) => { setPage(data); setLoading(false) })
  }, [slug])

  const title   = page ? (lang === 'en' && page.title_en ? page.title_en : page.title_tr) : ''
  const content = page ? (lang === 'en' && page.content_en ? page.content_en : page.content_tr) : null

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <Navbar />

      <div className="bg-slate-900 py-12 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-2">{title || '...'}</h1>
          {page?.updated_at && (
            <p className="text-white/40 text-sm">
              {lang === 'en' ? 'Last updated:' : 'Son güncelleme:'}{' '}
              {new Date(page.updated_at).toLocaleDateString(lang === 'en' ? 'en-GB' : 'tr-TR')}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        {loading ? (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center text-gray-400">
            <div className="animate-spin w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-3" />
            {lang === 'en' ? 'Loading...' : 'Yükleniyor...'}
          </div>
        ) : !page ? (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
            <p className="text-gray-500 mb-4">{lang === 'en' ? 'Page not found.' : 'Sayfa bulunamadı.'}</p>
            <Link to="/" className="text-amber-600 hover:text-amber-700 font-medium text-sm">
              {lang === 'en' ? '← Back to Home' : '← Ana Sayfaya Dön'}
            </Link>
          </div>
        ) : content ? (
          <div
            className="prose prose-gray max-w-none bg-white rounded-2xl shadow-sm border border-gray-100 p-8"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        ) : (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center text-gray-400">
            {lang === 'en' ? 'Content coming soon.' : 'İçerik yakında eklenecek.'}
          </div>
        )}
      </div>

      <footer className="bg-slate-950 text-white/30 text-xs py-6 text-center px-4 mt-4">
        {settings.footer_copyright}
      </footer>
    </div>
  )
}
