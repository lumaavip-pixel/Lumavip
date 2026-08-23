// Supabase Database type — must match supabase-js v2 generic shape
export interface Database {
  public: {
    Tables: {
      currencies: {
        Row: Currency
        Insert: CurrencyInsert
        Update: CurrencyUpdate
        Relationships: []
      }
      vehicles: {
        Row: Vehicle
        Insert: VehicleInsert
        Update: VehicleUpdate
        Relationships: []
      }
      routes: {
        Row: Route
        Insert: RouteInsert
        Update: RouteUpdate
        Relationships: []
      }
      route_prices: {
        Row: RoutePrice
        Insert: RoutePriceInsert
        Update: RoutePriceUpdate
        Relationships: []
      }
      tours: {
        Row: Tour
        Insert: TourInsert
        Update: TourUpdate
        Relationships: []
      }
      bookings: {
        Row: Booking
        Insert: BookingInsert
        Update: BookingUpdate
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export interface Currency {
  id: string
  code: string
  symbol: string
  rate_to_usd: number
  is_base: boolean
  updated_at: string
}
export type CurrencyInsert = Omit<Currency, 'id' | 'updated_at'>
export type CurrencyUpdate = Partial<CurrencyInsert>

export interface Vehicle {
  id: string
  name: string
  category: string
  capacity: number
  image_url: string | null
  features: string[]
  is_active: boolean
  specs: Record<string, string> | null
  gallery_images: string[]
  sort_order: number
  short_desc: string | null
  created_at: string
}
export type VehicleInsert = Omit<Vehicle, 'id' | 'created_at'>
export type VehicleUpdate = Partial<VehicleInsert>

export interface Route {
  id: string
  origin: string
  destination: string
  distance_km: number | null
  duration_min: number | null
  is_active: boolean
  is_featured: boolean
  display_name_tr: string | null
  display_name_en: string | null
  created_at: string
}

export interface HeroSlide {
  id: string
  title_tr: string
  title_en: string | null
  subtitle_tr: string | null
  subtitle_en: string | null
  image_url: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface BlogPost {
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
export type RouteInsert = Omit<Route, 'id' | 'created_at'>
export type RouteUpdate = Partial<RouteInsert>

export interface RoutePrice {
  id: string
  route_id: string
  vehicle_id: string
  price_usd: number
  price_eur: number
  price_try: number
  roundtrip_discount_pct: number
  is_active: boolean
  created_at: string
}
export type RoutePriceInsert = Omit<RoutePrice, 'id' | 'created_at'>
export type RoutePriceUpdate = Partial<RoutePriceInsert>

export interface Tour {
  id: string
  slug: string | null
  name: string
  name_en: string | null
  description: string | null
  description_en: string | null
  duration_hours: number | null
  max_capacity: number
  image_url: string | null
  highlights: string[]
  price_usd: number
  price_eur: number
  price_try: number
  is_active: boolean
  is_featured: boolean
  created_at: string
}
export type TourInsert = Omit<Tour, 'id' | 'created_at'>
export type TourUpdate = Partial<TourInsert>

export interface FAQ {
  id: string
  question_tr: string
  question_en: string | null
  answer_tr: string
  answer_en: string | null
  category: string
  sort_order: number
  is_active: boolean
  created_at: string
}
export type FAQInsert = Omit<FAQ, 'id' | 'created_at'>
export type FAQUpdate = Partial<FAQInsert>

export interface LegalPage {
  id: string
  slug: string
  title_tr: string
  title_en: string | null
  content_tr: string | null
  content_en: string | null
  updated_at: string
}
export type LegalPageUpdate = Omit<LegalPage, 'id' | 'updated_at'>

export interface ContactMessage {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  message: string
  is_read: boolean
  created_at: string
}
export type ContactMessageInsert = Omit<ContactMessage, 'id' | 'is_read' | 'created_at'>

export interface Testimonial {
  id: string
  author_name: string
  author_role: string | null
  content: string
  rating: number
  avatar_url: string | null
  is_active: boolean
  sort_order: number
  created_at: string
}
export type TestimonialInsert = Omit<Testimonial, 'id' | 'created_at'>
export type TestimonialUpdate = Partial<TestimonialInsert>

export interface Booking {
  id: string
  booking_ref: string
  booking_type: 'transfer' | 'tour'
  route_id: string | null
  vehicle_id: string | null
  is_roundtrip: boolean
  return_date: string | null
  return_time: string | null
  tour_id: string | null
  travel_date: string
  travel_time: string
  passengers: number
  currency: string
  price_total: number
  flight_number: string | null
  customer_name: string
  customer_email: string | null
  customer_phone: string
  customer_country_code: string
  payment_method: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  notes: string | null
  passenger_list: { name: string }[] | null
  selected_currency: string | null
  final_price: number | null
  created_at: string
  updated_at: string
}
export type BookingInsert = Omit<Booking, 'id' | 'booking_ref' | 'created_at' | 'updated_at'>
export type BookingUpdate = Partial<BookingInsert>

export type CurrencyCode = 'USD' | 'EUR' | 'TRY'

export interface RoutePriceWithDetails extends RoutePrice {
  vehicle?: Vehicle
  route?: Route
}

export interface SearchResult {
  route: Route
  vehicle: Vehicle
  price: RoutePrice
  displayPrice: number
  currency: CurrencyCode
}
