# LumaTransfer — VIP Transfer & Tour Booking Platform

> Professional VIP airport transfer and tour reservation platform for Antalya region.
> Built with React + Vite, Tailwind CSS v4, and Supabase.

---

## 🌐 Live Demo

**Production:** https://lumatransfer-com.vercel.app  
**Admin Panel:** https://lumatransfer-com.vercel.app/admin

---

## ✅ Mevcut Durum (V1 + V2 + V3)

### V1 — Temel Platform
| Alan | Durum |
|---|---|
| Supabase veritabanı şeması | ✅ Tamamlandı |
| Araç yönetimi (CRUD) | ✅ Tamamlandı |
| Rota yönetimi (mesafe/süre manuel) | ✅ Tamamlandı |
| Rota-Araç fiyatlandırması (USD/EUR/TRY) | ✅ Tamamlandı |
| Tur paketi yönetimi | ✅ Tamamlandı |
| Döviz kuru yönetimi | ✅ Tamamlandı |
| Transfer arama ve araç listeleme | ✅ Tamamlandı |
| Rezervasyon formu (Nakit ödeme) | ✅ Tamamlandı |
| Admin paneli (login, dashboard) | ✅ Tamamlandı |
| Vercel deploy (SPA routing) | ✅ Tamamlandı |

### V2 — Profesyonel Platform
| Alan | Durum |
|---|---|
| Site Ayarları (telefon, sosyal medya, footer) | ✅ Tamamlandı |
| Top Bar (telefon, e-posta, sosyal linkler) | ✅ Tamamlandı |
| Hero Slide yönetimi (görsel URL) | ✅ Tamamlandı |
| Otomatik geçen hero carousel | ✅ Tamamlandı |
| Ana sayfada öne çıkan turlar | ✅ Tamamlandı |
| Ana sayfada öne çıkan rotalar | ✅ Tamamlandı |
| Blog sistemi (TR/EN, yayınla/taslak) | ✅ Tamamlandı |
| Çoklu dil (TR/EN) — i18n | ✅ Tamamlandı |
| Arama widget'ında autocomplete | ✅ Tamamlandı |
| Tek Yön / Gidiş-Dönüş switch | ✅ Tamamlandı |
| Gidiş-dönüş indirim (admin ayarlı) | ✅ Tamamlandı |
| Döviz çevirici (header'da anlık) | ✅ Tamamlandı |

### V3 — Lüks Platform
| Alan | Durum |
|---|---|
| Price Matrix (TRY/USD/EUR araç kartında yan yana) | ✅ Tamamlandı |
| Araç filtreleme: kapasite >= kişi sayısı | ✅ Tamamlandı |
| Dinamik yolcu isim listesi (N kişi = N input) | ✅ Tamamlandı |
| Uçuş numarası zorunlu (transfer rezervasyonları) | ✅ Tamamlandı |
| Yolcu listesi Supabase'e jsonb olarak kaydediliyor | ✅ Tamamlandı |
| selected_currency + final_price DB alanları | ✅ Tamamlandı |
| Admin: rezervasyonda yolcu listesi + uçuş görünümü | ✅ Tamamlandı |
| Öne Çıkan Turlar — yatay swipe slider | ✅ Tamamlandı |
| Testimonials — Swiper.js carousel (6 dil yorumu) | ✅ Tamamlandı |
| Admin Testimonials CRUD (puan, sıra, aktif/pasif) | ✅ Tamamlandı |
| Zengin Footer (brand, servisler, iletişim, ödeme) | ✅ Tamamlandı |
| Logo URL desteği (navbar + footer) | ✅ Tamamlandı |
| WhatsApp CTA butonu | ✅ Tamamlandı |

---

## 🗄️ Veritabanı Şeması (Supabase)

### V1 Tablolar

| Tablo | Açıklama |
|---|---|
| `currencies` | Para birimleri ve manuel döviz kurları (USD, EUR, TRY) |
| `vehicles` | Araç filosu (kategori, kapasite, özellikler) |
| `routes` | Transfer rotaları (origin, destination, km, dakika) |
| `route_prices` | Rota × Araç fiyatları (3 para birimi, RT indirim %) |
| `tours` | Tur paketleri (TR/EN içerik, fiyatlar, highlight) |
| `bookings` | Tüm rezervasyonlar (transfer + tur, Cash on Board) |

### V2 Ek Tablolar

| Tablo | Açıklama |
|---|---|
| `site_settings` | Site geneli key/value ayarları (telefon, sosyal, footer) |
| `hero_slides` | Ana sayfa hero carousel görselleri (TR/EN başlık) |
| `blog_posts` | Blog yazıları (slug, TR/EN içerik, kapak görseli, SEO) |

### V2 Ek Kolonlar

```sql
-- tours
is_featured BOOLEAN    -- "Ana Sayfada Göster" seçeneği
name_en TEXT           -- İngilizce ad
description_en TEXT    -- İngilizce açıklama

-- routes
is_featured BOOLEAN    -- Popüler rotalar bölümünde göster
display_name_tr TEXT   -- Özel görünen ad (TR)
display_name_en TEXT   -- Özel görünen ad (EN)

-- bookings
booking_ref TEXT       -- Otomatik: LT-XXXXXXXX
booking_type TEXT      -- 'transfer' | 'tour'
payment_method TEXT    -- 'cash_on_board'
```

---

## 🛠️ Teknik Stack

| Paket | Sürüm | Kullanım |
|---|---|---|
| React | 19 | UI framework |
| Vite | 8 | Build tool |
| TypeScript | 6 | Type safety |
| Tailwind CSS | 4 | Styling (utility-first) |
| @supabase/supabase-js | 2 | Database, RLS, realtime |
| react-router-dom | 7 | Client-side routing |
| lucide-react | latest | İkon kütüphanesi |
| react-hot-toast | 2 | Toast bildirimleri |
| date-fns | 4 | Tarih formatlama |

---

## 📁 Proje Yapısı

```
src/
├── App.tsx                     # Router + provider sarmalayıcı
├── context/
│   ├── AuthContext.tsx          # Admin session auth (sessionStorage)
│   ├── CurrencyContext.tsx      # Döviz ve aktif para birimi state
│   ├── LanguageContext.tsx      # TR/EN dil yönetimi (localStorage)
│   └── SiteSettingsContext.tsx  # Site geneli ayarlar (Supabase'den)
├── translations/
│   ├── tr.ts                   # Türkçe UI metinleri
│   └── en.ts                   # İngilizce UI metinleri
├── components/
│   ├── ui/                     # Button, Input, Select, Modal, Badge
│   ├── admin/
│   │   └── AdminLayout.tsx     # Sidebar nav + auth guard
│   └── landing/
│       ├── TopBar.tsx          # Telefon, sosyal, dil, para birimi
│       └── SearchWidget.tsx    # Tabbed arama (autocomplete + RT switch)
├── pages/
│   ├── admin/
│   │   ├── Dashboard.tsx       # İstatistikler + son rezervasyonlar
│   │   ├── Vehicles.tsx        # Araç CRUD
│   │   ├── Routes.tsx          # Rota CRUD
│   │   ├── RoutePricing.tsx    # Rota × Araç fiyat eşleştirme
│   │   ├── Tours.tsx           # Tur CRUD + öne çıkan toggle
│   │   ├── Bookings.tsx        # Rezervasyon yönetimi + durum
│   │   ├── Currencies.tsx      # Döviz kuru + canlı önizleme
│   │   ├── HeroManager.tsx     # Hero carousel slide yönetimi
│   │   ├── BlogAdmin.tsx       # Blog CRUD (TR/EN sekmeli)
│   │   └── SiteSettings.tsx    # Telefon, sosyal, footer ayarları
│   └── public/
│       ├── LandingPage.tsx     # Ana sayfa (hero + öne çıkan + widget)
│       ├── SearchResults.tsx   # Transfer arama sonuçları
│       ├── ToursPage.tsx       # Tur listesi (i18n)
│       ├── BookingForm.tsx     # Rezervasyon formu (Cash on Board)
│       ├── BlogPage.tsx        # Blog yazı listesi
│       └── BlogPost.tsx        # Blog yazı detay (markdown render)
├── types/database.ts           # TypeScript tip tanımları
└── lib/supabase.ts             # Supabase client init
supabase/
├── schema.sql                  # V1 tablolar + RLS + sample data
└── schema_v2.sql               # V2 ek tablolar + kolonlar
vercel.json                     # SPA routing rewrite
```

---

## 🚀 Kurulum

### 1. Bağımlılıkları yükleyin
```bash
npm install
```

### 2. Supabase kurulumu
1. [app.supabase.com](https://app.supabase.com) → Yeni proje oluşturun
2. SQL Editor → `supabase/schema.sql` yapıştırıp çalıştırın
3. SQL Editor → `supabase/schema_v2.sql` çalıştırın

### 3. Environment Variables
```bash
cp .env.example .env
```
`.env` düzenleyin:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ADMIN_PASSWORD=güçlü_şifre_seçin
```

### 4. Başlatın
```bash
npm run dev
```

---

## ⚙️ Vercel Deployment

### İlk Kurulum
1. [vercel.com](https://vercel.com) → **Add New Project** → GitHub repo import
2. **Framework**: Vite (otomatik algılanır)
3. **Environment Variables** ekleyin (yukarıdaki 3 değişken)
4. **Deploy** — `vercel.json` SPA routing'i otomatik halleder

### Otomatik Deploy
| Branch | Davranış |
|---|---|
| `main` | → Production deploy (otomatik) |
| Diğer branch'ler | → Preview URL (otomatik) |

GitHub'da PR merge etmek yeterli — Vercel tetiklenir.

---

## 👤 Admin Paneli Referansı

URL: `/admin` → şifre: `VITE_ADMIN_PASSWORD`

| Menü Öğesi | Açıklama |
|---|---|
| **Dashboard** | Canlı sayaçlar + son 5 rezervasyon |
| **Araçlar** | Araç ekle/düzenle/sil (özellikler virgülle) |
| **Rotalar** | Kalkış-varış, mesafe km, süre dakika |
| **Rota Fiyatları** | Rota seç → araç ata → USD/EUR/TRY fiyat + RT indirim % |
| **Turlar** | Tur oluştur → **Ana Sayfada Göster** seçeneğiyle öne çıkar |
| **Rezervasyonlar** | Durum yönetimi: Bekliyor → Onaylandı → Tamamlandı |
| **Döviz Kurları** | 1 USD = X formatında kur girişi + canlı önizleme |
| **Hero Yönetimi** | Slide ekle: TR/EN başlık + görsel URL + sıra |
| **Yorumlar** | Testimonial CRUD — yazar, içerik, yıldız, sıra, aktif/pasif |
| **Blog** | TR/EN yazı oluştur, yayınla/taslak, kapak görseli |
| **Site Ayarları** | Logo URL, top bar telefon, sosyal medya URL, footer metni |

---

## 🗺️ Roadmap

### ✅ Yapıldı — V3
- [x] Price Matrix: araç kartında TRY/USD/EUR yan yana kur seçimi
- [x] Araç kapasitesi >= yolcu sayısı filtresi
- [x] Dinamik yolcu isim listesi (N kişi → N input)
- [x] Uçuş numarası zorunlu (transfer için)
- [x] Swiper.js testimonials carousel
- [x] Yatay tur slider (ok tuşları)
- [x] Zengin footer (4 kolon: brand, hizmetler, iletişim, ödeme)
- [x] Logo URL desteği
- [x] Admin: testimonials CRUD

### 💳 Online Ödeme
- **Stripe** — uluslararası kartlar, Apple Pay, Google Pay
- **İyzico** — Türk kredi/banka kartları
- Ödeme onayı anında rezervasyon onayına dönüştürülür

### 📱 Driver App (Şoför Paneli)
- Şoföre özel giriş ve mobil görünüm
- Günlük transfer listesi (tarih/saat sıralı)
- Müşteri bilgileri ve Google Maps yön tarifi
- "Transfer Tamamlandı" onay butonu

### 📲 Bildirim Sistemi
- **SMS** (Twilio / NetGSM) — rezervasyon özeti müşteriye
- **WhatsApp** (Twilio) — otomatik onay mesajı
- **E-posta** (Resend API) — müşteri + admin bildirimi

### 🗺️ Harita Entegrasyonu
- Google Maps / Mapbox ile rota önizleme
- Gerçek zamanlı mesafe/süre (Places API)
- Araç takibi — şoförün canlı konumu

### 📊 Gelişmiş Analitik
- Aylık/yıllık gelir grafikleri (Recharts)
- En popüler rotalar ısı haritası
- Rezervasyon dönüşüm oranı takibi
- Müşteri tekrarlama analizi

### 🌍 Dil Genişletmesi
- Almanca (DE), Rusça (RU), Arapça (AR)
- RTL layout desteği (AR)

### 🔐 Gerçek Kimlik Doğrulama
- Supabase Auth ile e-posta/şifre login
- Müşteri portalı (geçmiş rezervasyonlar, iptal)
- Şoför hesabı ayrımı
- Admin çok kullanıcılı yapı

---

## 🌑 Distopik Özellikler (Spekülatif Roadmap)

> İleri düzey, alışılmışın dışında özellikler. Hem teknik meydan okuma hem de rekabet farkı.

### 🧠 Yolcu Profil Hafızası
Daha önce rezervasyon yapan müşteri tekrar girdiğinde; isim, telefon, ülke kodu otomatik doldurulur. Uçuş numarası geçmiş uçuşlarına göre tahmin edilir. `localStorage` + opsiyonel Supabase müşteri tablosu.

### 📡 Uçuş Tracking (Aviation API)
Girilen uçuş numarasını AviationStack veya FlightAware API ile sorgula. Uçuş gecikmesi varsa şoföre otomatik bildirim git. Karşılama saatini dinamik hesapla. Şoför gereksiz yere havalimanında beklemesin.

### 🎛️ Surge Pricing (Dinamik Fiyat)
Yüksek talep dönemlerinde (tatil, bayram, Expo, Formula 1 gibi etkinlikler) fiyatları otomatik %X artır. Admin panelinden tarih aralığı + çarpan tanımla. Araç kartındaki fiyatlar anlık güncellenir.

### 🕵️ Fraud Detection
Aynı IP'den kısa sürede 5+ rezervasyon gelirse otomatik "inceleme" flagı at. Bot kayıt denemelerini honeypot alanla tespit et. Şüpheli rezervasyonları admin dashboardına özel sütunda göster.

### 📸 Araç İçi Kamera Doğrulaması
Rezervasyon tamamlandığında sürücü; aracı, plakayı ve yolcuyu birlikte fotoğraflıyor. Supabase Storage'a yükleniyor. Admin sadece kapalı vakalarda erişiyor. Sürücü güvencesi + müşteri güvencesi.

### 🌐 Dark Web Fiyat Takibi
Rakip platformların fiyatlarını (Transferjet, Antalya Transfer vb.) headless browser ile günde 1 kez çek, normalize et, karşılaştırmalı rapor oluştur. Admin dashboard'da "Piyasa Konumumuz" widget'ı göster.

### 🔊 Sesli Rezervasyon (Voice UI)
Web Speech API ile kullanıcı mikrofona "Antalya havalimanından Kemer'e 3 kişi rezervasyon yap" der. NLP parse ile formu otomatik doldur. Özellikle yaşlı ve teknik olmayan turistler için erişilebilirlik kazanımı.

### 🤖 GPT-4 Concierge Bot
Her rezervasyon sonrası müşteriye Antalya önerileri sunan AI asistan. "En iyi restaurant?", "Hava nasıl?", "Transfer sonrası ne yapabilirim?" sorularını cevaplar. Anthropic Claude API (claude-sonnet-4-6) ile bağlanır.
