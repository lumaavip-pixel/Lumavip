import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { CurrencyProvider } from './context/CurrencyContext'
import { LanguageProvider } from './context/LanguageContext'
import { SiteSettingsProvider } from './context/SiteSettingsContext'

// Public pages
import LandingPage from './pages/public/LandingPage'
import SearchResults from './pages/public/SearchResults'
import ToursPage from './pages/public/ToursPage'
import TourDetail from './pages/public/TourDetail'
import BookingForm from './pages/public/BookingForm'
import BlogPage from './pages/public/BlogPage'
import BlogPost from './pages/public/BlogPost'
import FAQPage from './pages/public/FAQPage'
import ContactPage from './pages/public/ContactPage'
import AboutPage from './pages/public/AboutPage'
import LegalPageView from './pages/public/LegalPage'
import VehiclesShowcase from './pages/public/VehiclesShowcase'
import StickyWhatsApp from './components/landing/StickyWhatsApp'

// Admin
import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './components/admin/AdminLayout'
import Dashboard from './pages/admin/Dashboard'
import VehiclesPage from './pages/admin/Vehicles'
import RoutesPage from './pages/admin/Routes'
import RoutePricing from './pages/admin/RoutePricing'
import ToursAdminPage from './pages/admin/Tours'
import BookingsPage from './pages/admin/Bookings'
import Currencies from './pages/admin/Currencies'
import SiteSettings from './pages/admin/SiteSettings'
import HeroManager from './pages/admin/HeroManager'
import BlogAdmin from './pages/admin/BlogAdmin'
import TestimonialsPage from './pages/admin/Testimonials'
import FAQAdmin from './pages/admin/FAQAdmin'
import LegalAdmin from './pages/admin/LegalAdmin'
import ContactSettingsAdmin from './pages/admin/ContactSettingsAdmin'

export default function App() {
  return (
    <LanguageProvider>
      <SiteSettingsProvider>
        <AuthProvider>
          <CurrencyProvider>
            <BrowserRouter>
              <Routes>
                {/* Public */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/search" element={<SearchResults />} />
                <Route path="/tours" element={<ToursPage />} />
                <Route path="/tours/:id" element={<TourDetail />} />
                <Route path="/book" element={<BookingForm />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/faq" element={<FAQPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/vehicles" element={<VehiclesShowcase />} />
                <Route path="/legal/:slug" element={<LegalPageView />} />

                {/* Admin auth */}
                <Route path="/admin/login" element={<AdminLogin />} />

                {/* Admin panel */}
                <Route path="/admin"                    element={<AdminLayout><Dashboard /></AdminLayout>} />
                <Route path="/admin/vehicles"           element={<AdminLayout><VehiclesPage /></AdminLayout>} />
                <Route path="/admin/routes"             element={<AdminLayout><RoutesPage /></AdminLayout>} />
                <Route path="/admin/pricing"            element={<AdminLayout><RoutePricing /></AdminLayout>} />
                <Route path="/admin/tours"              element={<AdminLayout><ToursAdminPage /></AdminLayout>} />
                <Route path="/admin/bookings"           element={<AdminLayout><BookingsPage /></AdminLayout>} />
                <Route path="/admin/currencies"         element={<AdminLayout><Currencies /></AdminLayout>} />
                <Route path="/admin/hero"               element={<AdminLayout><HeroManager /></AdminLayout>} />
                <Route path="/admin/testimonials"       element={<AdminLayout><TestimonialsPage /></AdminLayout>} />
                <Route path="/admin/blog"               element={<AdminLayout><BlogAdmin /></AdminLayout>} />
                <Route path="/admin/faq"                element={<AdminLayout><FAQAdmin /></AdminLayout>} />
                <Route path="/admin/legal"              element={<AdminLayout><LegalAdmin /></AdminLayout>} />
                <Route path="/admin/contact-settings"   element={<AdminLayout><ContactSettingsAdmin /></AdminLayout>} />
                <Route path="/admin/settings"           element={<AdminLayout><SiteSettings /></AdminLayout>} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              <StickyWhatsApp />
            </BrowserRouter>
            <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
          </CurrencyProvider>
        </AuthProvider>
      </SiteSettingsProvider>
    </LanguageProvider>
  )
}
