const tr = {
  // Nav
  home: 'Ana Sayfa',
  transfers: 'Transferler',
  tours: 'Turlar',
  blog: 'Blog',
  contact: 'İletişim',

  // Search widget
  transfer: 'Transfer',
  tour: 'Tur',
  from: 'Nereden',
  to: 'Nereye',
  from_placeholder: 'Kalkış (ör: Antalya Havalimanı)',
  to_placeholder: 'Varış (ör: Kemer)',
  passengers: 'Kişi Sayısı',
  one_way: 'Tek Yön',
  roundtrip: 'Gidiş-Dönüş',
  search_vehicles: 'Araçları Göster',
  show_tours: 'Turları Göster',
  roundtrip_discount: 'indirim uygulanır',

  // Search results
  results_found: 'araç bulundu',
  no_results: 'Sonuç bulunamadı',
  no_results_desc: 'Bu rota için araç bulunamadı veya seçilen kişi sayısı için uygun araç yok.',
  new_search: 'Yeni Arama',
  select_book: 'Seç & Rezerve Et',
  max_capacity: 'max kişi',
  one_way_label: 'tek yön',
  roundtrip_label: 'gidiş-dönüş',
  discount_saved: 'tasarruf',

  // Booking form
  booking_title: 'Rezervasyon',
  selected_service: 'Seçilen Hizmet',
  passenger_info: 'Yolcu Bilgileri',
  full_name: 'Ad Soyad',
  email_optional: 'E-posta (opsiyonel)',
  phone: 'Telefon',
  travel_details: 'Seyahat Detayları',
  departure_date: 'Gidiş Tarihi',
  departure_time: 'Gidiş Saati',
  return_date: 'Dönüş Tarihi',
  return_time: 'Dönüş Saati',
  flight_number: 'Uçuş Numarası',
  flight_placeholder: 'TK 1234',
  notes_optional: 'Notlar (opsiyonel)',
  notes_placeholder: 'Özel isteklerinizi belirtebilirsiniz...',
  payment_method_title: 'Ödeme Yöntemi',
  cash_on_board: 'Araçta Nakit Ödeme',
  cash_on_board_desc: 'Cash on Board — Sürücüye teslimde ödeme',
  complete_booking: 'Rezervasyonu Tamamla',
  booking_note: 'Rezervasyon tamamlandığında referans numaranız ekranda gösterilecektir.',

  // Success
  booking_success: 'Rezervasyon Alındı!',
  booking_success_desc: 'Rezervasyonunuz başarıyla oluşturuldu. En kısa sürede sizinle iletişime geçeceğiz.',
  booking_ref_label: 'Rezervasyon Referans Numaranız',
  payment_method_label: 'Ödeme Yöntemi',
  total_amount: 'Toplam Tutar',
  save_ref: 'Lütfen bu referans numarasını saklayın. Herhangi bir sorunuz için müşteri hizmetlerimizi arayabilirsiniz.',
  back_home: 'Ana Sayfaya Dön',

  // Errors
  err_name: 'Ad soyad zorunludur',
  err_phone: 'Telefon zorunludur',
  err_date: 'Tarih zorunludur',
  err_time: 'Saat zorunludur',
  err_return_date: 'Dönüş tarihi zorunludur',
  err_return_time: 'Dönüş saati zorunludur',

  // Landing
  hero_stats_customers: 'Mutlu Müşteri',
  hero_stats_vehicles: 'Araç',
  hero_stats_routes: 'Rota',
  hero_stats_years: 'Yıl Deneyim',
  featured_tours: 'Öne Çıkan Turlar',
  featured_transfers: 'Popüler Rotalar',
  view_all: 'Tümünü Gör',
  book_now: 'Rezerve Et',
  per_person: 'kişi başı',

  // Features section
  why_us: 'Neden LumaTransfer?',
  why_us_desc: 'Müşteri memnuniyetini ön planda tutan hizmet anlayışımız',
  feat_safe: 'Güvenli Transfer',
  feat_safe_desc: 'Profesyonel ve lisanslı sürücülerimizle güvenli yolculuk.',
  feat_247: '7/24 Hizmet',
  feat_247_desc: 'Gece gündüz, her saatte transfer ve destek.',
  feat_vip: 'VIP Konfor',
  feat_vip_desc: 'Lüks araç filomuzla premium seyahat deneyimi.',
  feat_multilang: 'Çok Dilli',
  feat_multilang_desc: 'İngilizce, Almanca, Rusça ve Türkçe hizmet.',

  // CTA
  cta_title: 'Hemen Rezervasyon Yapın',
  cta_desc: '7/24 müşteri desteği ile her sorununuzda yanınızdayız.',
  cta_call: 'Hemen Ara',

  // Blog
  blog_title: 'Blog',
  blog_subtitle: 'Seyahat ipuçları ve Antalya rehberi',
  read_more: 'Devamını Oku',
  back_to_blog: 'Bloga Dön',
  min_read: 'dk okuma',

  // Tours page
  tours_title: 'Tur Paketleri',
  tours_subtitle: 'Profesyonel rehberler eşliğinde unutulmaz tur deneyimleri',
  duration: 'Süre',
  includes: 'Dahil Olanlar',
  hours: 'saat',

  // Search results extras
  pax: 'kişi',
  passengers_label: 'Yolcu',
  vehicles_found: 'araç bulundu',
  searching: 'Araçlar aranıyor...',
  discount: 'indirim',
  saved: 'tasarruf',

  // Common
  back: 'Geri',
  loading: 'Yükleniyor...',
  admin: 'Admin',
  currency: 'Para Birimi',
  language: 'Dil',
}

export default tr
export type TranslationKey = keyof typeof tr
