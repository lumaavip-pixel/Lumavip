import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import type { FAQ } from '../../types/database'
import TopBar from '../../components/landing/TopBar'
import Navbar from '../../components/landing/Navbar'
import QuickBookingWidget from '../../components/landing/QuickBookingWidget'
import { useLanguage } from '../../context/LanguageContext'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { Link } from 'react-router-dom'

function AccordionItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className={`border border-gray-100 rounded-xl overflow-hidden transition-shadow ${open ? 'shadow-md' : 'shadow-sm'}`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left bg-white hover:bg-gray-50 transition-colors gap-3"
      >
        <span className="font-semibold text-gray-900 text-sm leading-snug pr-2">{q}</span>
        <ChevronDown
          size={18}
          className={`text-amber-500 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-96' : 'max-h-0'}`}>
        <p className="px-5 pb-4 text-sm text-gray-600 leading-relaxed border-t border-gray-50 pt-3">{a}</p>
      </div>
    </div>
  )
}

export default function FAQPage() {
  const { lang } = useLanguage()
  const { settings } = useSiteSettings()
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  useEffect(() => {
    supabase.from('faqs').select('*').eq('is_active', true).order('sort_order')
      .then(({ data }) => setFaqs(data ?? []))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <TopBar />
      <Navbar />

      {/* Hero */}
      <div className="bg-slate-900 py-14 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
            {lang === 'en' ? 'Frequently Asked Questions' : 'Sıkça Sorulan Sorular'}
          </h1>
          <p className="text-white/50">
            {lang === 'en' ? 'Everything you need to know about our transfer and tour services.' : 'Transfer ve tur hizmetlerimiz hakkında merak ettiğiniz her şey.'}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* FAQ Accordion — left column */}
          <div className="flex-1 space-y-3">
            {faqs.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <div className="animate-spin w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full mx-auto mb-3" />
                {lang === 'en' ? 'Loading...' : 'Yükleniyor...'}
              </div>
            ) : (
              faqs.map((faq, idx) => (
                <AccordionItem
                  key={faq.id}
                  q={lang === 'en' && faq.question_en ? faq.question_en : faq.question_tr}
                  a={lang === 'en' && faq.answer_en ? faq.answer_en : faq.answer_tr}
                  open={openIdx === idx}
                  onToggle={() => setOpenIdx(openIdx === idx ? null : idx)}
                />
              ))
            )}
          </div>

          {/* Quick Booking Widget — right sidebar */}
          <div className="lg:w-80 shrink-0">
            <div className="sticky top-24 space-y-4">
              <QuickBookingWidget />
              {/* Contact CTA */}
              <div className="bg-slate-900 rounded-2xl p-5 text-center">
                <p className="text-white/60 text-sm mb-3">
                  {lang === 'en' ? 'Still have questions?' : 'Sorunuz mu var?'}
                </p>
                <Link to="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors w-full">
                  {lang === 'en' ? 'Contact Us' : 'Bize Ulaşın'}
                </Link>
                {settings.top_bar_whatsapp && (
                  <a href={`https://wa.me/${settings.top_bar_whatsapp.replace(/\D/g, '')}`}
                     target="_blank" rel="noopener noreferrer"
                     className="mt-2 flex items-center justify-center gap-2 border border-white/20 text-white/70 text-sm px-5 py-2.5 rounded-xl hover:bg-white/10 transition-colors w-full">
                    WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className="bg-slate-950 text-white/30 text-xs py-6 text-center px-4 mt-8">
        {settings.footer_copyright}
      </footer>
    </div>
  )
}
