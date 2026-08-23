import { createContext, useContext, useState, type ReactNode } from 'react'
import tr from '../translations/tr'
import en from '../translations/en'
import type { TranslationKey } from '../translations/tr'

export type Lang = 'tr' | 'en'

const translations = { tr, en }

interface LanguageContextType {
  lang: Lang
  setLang: (l: Lang) => void
  t: (key: TranslationKey) => string
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    return (localStorage.getItem('luma_lang') as Lang) ?? 'tr'
  })

  function setLang(l: Lang) {
    localStorage.setItem('luma_lang', l)
    setLangState(l)
  }

  function t(key: TranslationKey): string {
    return translations[lang][key] ?? translations.tr[key] ?? key
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
