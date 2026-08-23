import type { TranslationKey } from './tr'

const en: Record<TranslationKey, string> = {
  // Nav
  home: 'Home',
  transfers: 'Transfers',
  tours: 'Tours',
  blog: 'Blog',
  contact: 'Contact',

  // Search widget
  transfer: 'Transfer',
  tour: 'Tour',
  from: 'From',
  to: 'To',
  from_placeholder: 'Departure (e.g. Antalya Airport)',
  to_placeholder: 'Destination (e.g. Kemer)',
  passengers: 'Passengers',
  one_way: 'One Way',
  roundtrip: 'Round Trip',
  search_vehicles: 'Show Vehicles',
  show_tours: 'Show Tours',
  roundtrip_discount: 'discount applied',

  // Search results
  results_found: 'vehicles found',
  no_results: 'No results found',
  no_results_desc: 'No vehicle found for this route or no vehicle available for the selected number of passengers.',
  new_search: 'New Search',
  select_book: 'Select & Book',
  max_capacity: 'max passengers',
  one_way_label: 'one way',
  roundtrip_label: 'round trip',
  discount_saved: 'saved',

  // Booking form
  booking_title: 'Booking',
  selected_service: 'Selected Service',
  passenger_info: 'Passenger Information',
  full_name: 'Full Name',
  email_optional: 'Email (optional)',
  phone: 'Phone',
  travel_details: 'Travel Details',
  departure_date: 'Departure Date',
  departure_time: 'Departure Time',
  return_date: 'Return Date',
  return_time: 'Return Time',
  flight_number: 'Flight Number',
  flight_placeholder: 'TK 1234',
  notes_optional: 'Notes (optional)',
  notes_placeholder: 'Enter any special requests...',
  payment_method_title: 'Payment Method',
  cash_on_board: 'Cash on Board',
  cash_on_board_desc: 'Cash on Board — Pay the driver on arrival',
  complete_booking: 'Complete Booking',
  booking_note: 'Your reference number will be shown on screen after booking.',

  // Success
  booking_success: 'Booking Received!',
  booking_success_desc: 'Your booking has been successfully created. We will contact you shortly.',
  booking_ref_label: 'Your Booking Reference',
  payment_method_label: 'Payment Method',
  total_amount: 'Total Amount',
  save_ref: 'Please keep this reference number. Contact our customer service if you have any questions.',
  back_home: 'Back to Home',

  // Errors
  err_name: 'Full name is required',
  err_phone: 'Phone is required',
  err_date: 'Date is required',
  err_time: 'Time is required',
  err_return_date: 'Return date is required',
  err_return_time: 'Return time is required',

  // Landing
  hero_stats_customers: 'Happy Customers',
  hero_stats_vehicles: 'Vehicles',
  hero_stats_routes: 'Routes',
  hero_stats_years: 'Years Experience',
  featured_tours: 'Featured Tours',
  featured_transfers: 'Popular Routes',
  view_all: 'View All',
  book_now: 'Book Now',
  per_person: 'per person',

  // Features section
  why_us: 'Why LumaTransfer?',
  why_us_desc: 'Our service approach with customer satisfaction at the forefront',
  feat_safe: 'Safe Transfer',
  feat_safe_desc: 'Safe travel with our professional and licensed drivers.',
  feat_247: '24/7 Service',
  feat_247_desc: 'Transfer and support at any hour, day or night.',
  feat_vip: 'VIP Comfort',
  feat_vip_desc: 'Premium travel experience with our luxury vehicle fleet.',
  feat_multilang: 'Multilingual',
  feat_multilang_desc: 'Service in English, German, Russian and Turkish.',

  // CTA
  cta_title: 'Book Now',
  cta_desc: 'We are with you 24/7 for any issues or questions.',
  cta_call: 'Call Now',

  // Blog
  blog_title: 'Blog',
  blog_subtitle: 'Travel tips and Antalya guide',
  read_more: 'Read More',
  back_to_blog: 'Back to Blog',
  min_read: 'min read',

  // Tours page
  tours_title: 'Tour Packages',
  tours_subtitle: 'Unforgettable tour experiences with professional guides',
  duration: 'Duration',
  includes: 'Includes',
  hours: 'hours',

  // Search results extras
  pax: 'pax',
  passengers_label: 'Passengers',
  vehicles_found: 'vehicles found',
  searching: 'Searching vehicles...',
  discount: 'discount',
  saved: 'saved',

  // Common
  back: 'Back',
  loading: 'Loading...',
  admin: 'Admin',
  currency: 'Currency',
  language: 'Language',
}

export default en
