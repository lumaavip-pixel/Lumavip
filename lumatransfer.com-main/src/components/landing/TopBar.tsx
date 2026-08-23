import { useState, useRef, useEffect } from 'react'
import { Phone, Mail, ChevronDown } from 'lucide-react'
import { useSiteSettings } from '../../context/SiteSettingsContext'
import { useLanguage, type Lang } from '../../context/LanguageContext'
import { useCurrency } from '../../context/CurrencyContext'
import type { CurrencyCode } from '../../types/database'

// Inline social media SVG icons (lucide-react doesn't include these)
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
  </svg>
)
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
  </svg>
)
const TwitterXIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.912-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
  </svg>
)
const YoutubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="13" height="13">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
  </svg>
)

const LANG_OPTIONS: { code: Lang; flag: string; label: string }[] = [
  { code: 'tr', flag: '🇹🇷', label: 'Türkçe' },
  { code: 'en', flag: '🇬🇧', label: 'English' },
]

const CURRENCY_OPTIONS: { code: CurrencyCode; symbol: string }[] = [
  { code: 'TRY', symbol: '₺' },
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
]

function Dropdown<T extends string>({
  label, options, onSelect,
}: {
  label: React.ReactNode
  options: { value: T; label: React.ReactNode }[]
  onSelect: (v: T) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function h(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 hover:text-amber-400 transition-colors text-xs"
      >
        {label}
        <ChevronDown size={10} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1.5 bg-slate-800 border border-white/10 rounded-lg shadow-xl z-50 overflow-hidden min-w-32">
          {options.map(opt => (
            <button
              key={opt.value}
              onClick={() => { onSelect(opt.value); setOpen(false) }}
              className="w-full text-left px-4 py-2 text-xs text-white/70 hover:bg-white/10 hover:text-amber-400 transition-colors"
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function TopBar() {
  const { settings } = useSiteSettings()
  const { lang, setLang } = useLanguage()
  const { currencies, activeCurrency, setActiveCurrency } = useCurrency()

  const socials = [
    { url: settings.social_facebook,  Icon: FacebookIcon,  label: 'Facebook' },
    { url: settings.social_instagram, Icon: InstagramIcon, label: 'Instagram' },
    { url: settings.social_twitter,   Icon: TwitterXIcon,  label: 'Twitter/X' },
    { url: settings.social_youtube,   Icon: YoutubeIcon,   label: 'YouTube' },
  ].filter(s => s.url)

  const activeLang = LANG_OPTIONS.find(l => l.code === lang)
  const activeCur = CURRENCY_OPTIONS.find(c => c.code === activeCurrency)

  return (
    <div className="bg-slate-900 text-white/60 text-xs border-b border-white/5 relative z-40">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-9 gap-4">
        {/* Left: contact + socials */}
        <div className="flex items-center gap-4">
          {settings.top_bar_phone && (
            <a href={`tel:${settings.top_bar_phone.replace(/\s/g, '')}`}
               className="hidden sm:flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <Phone size={11} />
              {settings.top_bar_phone}
            </a>
          )}
          {settings.top_bar_email && (
            <a href={`mailto:${settings.top_bar_email}`}
               className="hidden lg:flex items-center gap-1.5 hover:text-amber-400 transition-colors">
              <Mail size={11} />
              {settings.top_bar_email}
            </a>
          )}
          {socials.length > 0 && (
            <div className="hidden md:flex items-center gap-2.5">
              {socials.map(({ url, Icon, label }) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer"
                   title={label}
                   className="hover:text-amber-400 transition-colors">
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Right: language dropdown + currency dropdown */}
        <div className="flex items-center gap-3">
          <Dropdown<Lang>
            label={<span className="flex items-center gap-1">{activeLang?.flag} {activeLang?.code.toUpperCase()}</span>}
            options={LANG_OPTIONS.map(l => ({
              value: l.code,
              label: <span className="flex items-center gap-2">{l.flag} {l.label}</span>,
            }))}
            onSelect={setLang}
          />
          <Dropdown<CurrencyCode>
            label={<span>{activeCur?.code} {activeCur?.symbol}</span>}
            options={(currencies.length > 0 ? currencies : CURRENCY_OPTIONS.map(c => ({ code: c.code, symbol: c.symbol }))).map(c => ({
              value: c.code as CurrencyCode,
              label: <span>{c.code} {CURRENCY_OPTIONS.find(x => x.code === c.code)?.symbol ?? ''}</span>,
            }))}
            onSelect={v => setActiveCurrency(v)}
          />
        </div>
      </div>
    </div>
  )
}
