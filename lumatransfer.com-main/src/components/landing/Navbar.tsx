import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ChevronDown, PhoneCall } from 'lucide-react'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { useLanguage } from '../../context/LanguageContext'
import { useCurrency } from '../../context/CurrencyContext'

interface NavbarProps {
  variant?: 'transparent' | 'solid'
}

const CORPORATE_ITEMS = [
  { to: '/vehicles', label: { tr: 'Araçlarımız', en: 'Our Vehicles' } },
  { to: '/about',    label: { tr: 'Hakkımızda',   en: 'About Us' } },
  { to: '/contact',  label: { tr: 'İletişim',      en: 'Contact' } },
]

export default function Navbar({ variant = 'solid' }: NavbarProps) {
  const { settings } = useSiteSettings()
  const { t, lang } = useLanguage()
  const { activeCurrency } = useCurrency()
  const location = useLocation()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [kurDropOpen, setKurDropOpen] = useState(false)
  const kurRef = useRef<HTMLDivElement>(null)

  // Close dropdown on outside click
  useEffect(() => {
    function h(e: MouseEvent) {
      if (kurRef.current && !kurRef.current.contains(e.target as Node)) setKurDropOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  // Close mobile on route change
  useEffect(() => { setMobileOpen(false); setKurDropOpen(false) }, [location.pathname])

  const textClass = variant === 'transparent' ? 'text-white/80 hover:text-white' : 'text-gray-600 hover:text-gray-900'
  const bgClass   = variant === 'transparent'
    ? 'absolute top-9 left-0 right-0 z-30'
    : 'sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm'

  function isActive(path: string) {
    return location.pathname === path
  }

  return (
    <nav className={`${bgClass} px-4 lg:px-8 py-3`}>
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          {settings.logo_url ? (
            <img src={settings.logo_url} alt={settings.company_name} className="h-9 w-auto" />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-sm shadow">LT</div>
          )}
          <span className={`font-bold text-lg ${variant === 'transparent' ? 'text-white' : 'text-gray-900'}`}>
            {settings.company_name}
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          <NavLink to="/" label={t('home')} active={isActive('/')} textClass={textClass} />

          {/* Kurumsal Dropdown */}
          <div ref={kurRef} className="relative">
            <button
              onClick={() => setKurDropOpen(o => !o)}
              className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${textClass}`}
            >
              {lang === 'en' ? 'Corporate' : 'Kurumsal'}
              <ChevronDown size={14} className={`transition-transform ${kurDropOpen ? 'rotate-180' : ''}`} />
            </button>
            {kurDropOpen && (
              <div className="absolute left-0 top-full mt-1 bg-white border border-gray-100 rounded-xl shadow-xl z-50 overflow-hidden min-w-44 py-1">
                {CORPORATE_ITEMS.map(item => (
                  <Link key={item.to} to={item.to}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-700 transition-colors">
                    {item.label[lang] ?? item.label.tr}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <NavLink to={`/tours?passengers=1&currency=${activeCurrency}`} label={t('tours')} active={location.pathname === '/tours'} textClass={textClass} />
          <NavLink to="/faq" label={lang === 'en' ? 'FAQ' : 'S.S.S'} active={isActive('/faq')} textClass={textClass} />
          <NavLink to="/blog" label={t('blog')} active={isActive('/blog')} textClass={textClass} />
        </div>

        {/* Right: phone + mobile toggle */}
        <div className="flex items-center gap-3">
          {settings.top_bar_phone && (
            <a href={`tel:${settings.top_bar_phone.replace(/\s/g, '')}`}
               className={`hidden lg:flex items-center gap-1.5 text-sm font-medium transition-colors ${textClass}`}>
              <PhoneCall size={15} />
              {settings.top_bar_phone}
            </a>
          )}
          <button
            onClick={() => setMobileOpen(o => !o)}
            className={`lg:hidden p-2 rounded-lg transition-colors ${variant === 'transparent' ? 'text-white hover:bg-white/10' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden mt-2 border-t border-white/10 pt-3 pb-2 space-y-0.5">
          <MobileLink to="/" label={t('home')} />
          {CORPORATE_ITEMS.map(item => (
            <MobileLink key={item.to} to={item.to} label={item.label[lang] ?? item.label.tr} indent />
          ))}
          <MobileLink to={`/tours?passengers=1&currency=${activeCurrency}`} label={t('tours')} />
          <MobileLink to="/faq" label={lang === 'en' ? 'FAQ' : 'S.S.S'} />
          <MobileLink to="/blog" label={t('blog')} />
          {settings.top_bar_phone && (
            <a href={`tel:${settings.top_bar_phone.replace(/\s/g, '')}`}
               className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-amber-400">
              <PhoneCall size={15} /> {settings.top_bar_phone}
            </a>
          )}
        </div>
      )}
    </nav>
  )
}

function NavLink({ to, label, active, textClass }: { to: string; label: string; active: boolean; textClass: string }) {
  return (
    <Link to={to}
      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active ? 'text-amber-500 bg-amber-50/30' : textClass
      }`}>
      {label}
    </Link>
  )
}

function MobileLink({ to, label, indent }: { to: string; label: string; indent?: boolean }) {
  return (
    <Link to={to}
      className={`block px-3 py-2.5 text-sm font-medium text-white/80 hover:text-amber-400 transition-colors rounded-lg ${indent ? 'pl-7 text-white/60' : ''}`}>
      {label}
    </Link>
  )
}
