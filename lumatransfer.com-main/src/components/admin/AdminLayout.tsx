import { type ReactNode, useState } from 'react'
import { Link, useLocation, Navigate } from 'react-router-dom'
import {
  Car, MapPin, DollarSign, Compass, CalendarCheck,
  LogOut, LayoutDashboard, Menu, Image, FileText, Settings, MessageSquareQuote,
  HelpCircle, ScrollText, Phone,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { path: '/admin',             label: 'Dashboard',      icon: LayoutDashboard },
  { path: '/admin/vehicles',    label: 'Araçlar',         icon: Car },
  { path: '/admin/routes',      label: 'Rotalar',         icon: MapPin },
  { path: '/admin/pricing',     label: 'Rota Fiyatları',  icon: DollarSign },
  { path: '/admin/tours',       label: 'Turlar',          icon: Compass },
  { path: '/admin/bookings',    label: 'Rezervasyonlar',  icon: CalendarCheck },
  { path: '/admin/currencies',  label: 'Döviz Kurları',   icon: DollarSign },
  { path: '/admin/hero',          label: 'Hero Yönetimi',   icon: Image },
  { path: '/admin/testimonials',  label: 'Yorumlar',        icon: MessageSquareQuote },
  { path: '/admin/blog',             label: 'Blog',              icon: FileText },
  { path: '/admin/faq',              label: 'SSS',               icon: HelpCircle },
  { path: '/admin/legal',            label: 'Yasal Sayfalar',    icon: ScrollText },
  { path: '/admin/contact-settings', label: 'İletişim & Hakkımızda', icon: Phone },
  { path: '/admin/settings',         label: 'Site Ayarları',     icon: Settings },
]

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { isAdmin, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!isAdmin) return <Navigate to="/admin/login" replace />

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white
        flex flex-col transition-transform duration-200
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700">
          <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-sm">LT</div>
          <div>
            <div className="font-semibold text-sm">LumaTransfer</div>
            <div className="text-xs text-slate-400">Admin Panel</div>
          </div>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon }) => {
            const active = location.pathname === path
            return (
              <Link key={path} to={path} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active ? 'bg-amber-500 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}>
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t border-slate-700">
          <button onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors">
            <LogOut size={16} />
            Çıkış Yap
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-gray-100">
            <Menu size={20} />
          </button>
          <span className="font-semibold text-sm">LumaTransfer Admin</span>
          <div className="w-9" />
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
