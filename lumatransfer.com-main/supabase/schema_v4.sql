-- ══════════════════════════════════════════════════════════════════
-- LumaTransfer Schema V4 — FAQ, Legal pages, Contact, Vehicle specs
-- ══════════════════════════════════════════════════════════════════

-- 1. S.S.S (FAQ) tablosu
CREATE TABLE IF NOT EXISTS faqs (
  id           uuid         DEFAULT gen_random_uuid() PRIMARY KEY,
  question_tr  TEXT         NOT NULL,
  question_en  TEXT,
  answer_tr    TEXT         NOT NULL,
  answer_en    TEXT,
  category     TEXT         DEFAULT 'general',
  sort_order   INTEGER      DEFAULT 0,
  is_active    BOOLEAN      DEFAULT true,
  created_at   TIMESTAMPTZ  DEFAULT NOW()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read active faqs" ON faqs FOR SELECT USING (is_active = true);
CREATE POLICY "Service role manages faqs" ON faqs USING (true) WITH CHECK (true);

-- 2. Yasal Sayfalar (Kullanım Koşulları, Gizlilik, KVKK)
CREATE TABLE IF NOT EXISTS legal_pages (
  id          uuid         DEFAULT gen_random_uuid() PRIMARY KEY,
  slug        TEXT         UNIQUE NOT NULL,
  title_tr    TEXT         NOT NULL,
  title_en    TEXT,
  content_tr  TEXT,
  content_en  TEXT,
  updated_at  TIMESTAMPTZ  DEFAULT NOW()
);

ALTER TABLE legal_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read legal pages" ON legal_pages FOR SELECT USING (true);
CREATE POLICY "Service role manages legal pages" ON legal_pages USING (true) WITH CHECK (true);

-- 3. İletişim Formu Mesajları
CREATE TABLE IF NOT EXISTS contact_messages (
  id         uuid         DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name  TEXT         NOT NULL,
  email      TEXT,
  phone      TEXT,
  message    TEXT         NOT NULL,
  is_read    BOOLEAN      DEFAULT false,
  created_at TIMESTAMPTZ  DEFAULT NOW()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public insert contact messages" ON contact_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Service role manages contact messages" ON contact_messages USING (true) WITH CHECK (true);

-- 4. Araçlara specs ve galeri kolonları
ALTER TABLE vehicles
  ADD COLUMN IF NOT EXISTS specs          jsonb    DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS gallery_images text[]   DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS sort_order     INTEGER  DEFAULT 0,
  ADD COLUMN IF NOT EXISTS short_desc     TEXT;

-- 5. Turlara slug kolonu (detail URL için)
ALTER TABLE tours
  ADD COLUMN IF NOT EXISTS slug TEXT;

-- Mevcut turlar için slug oluştur (id bazlı)
UPDATE tours SET slug = 'tour-' || REPLACE(id::text, '-', '')::text WHERE slug IS NULL;

-- 6. Yeni site_settings kayıtları
INSERT INTO site_settings (key, value) VALUES
  ('about_title_tr',       'Hakkımızda'),
  ('about_title_en',       'About Us'),
  ('about_content_tr',     '<h2>Biz Kimiz?</h2><p>LumaTransfer, Antalya bölgesinde VIP transfer ve tur hizmetleri sunan profesyonel bir seyahat şirketidir. 10 yılı aşkın deneyimimizle yüz binlerce misafirimize güvenli ve konforlu yolculuk deneyimi sunduk.</p>'),
  ('about_content_en',     '<h2>Who We Are?</h2><p>LumaTransfer is a professional travel company offering VIP transfer and tour services in the Antalya region. With over 10 years of experience, we have provided safe and comfortable travel experiences to hundreds of thousands of guests.</p>'),
  ('tursab_number',        ''),
  ('tursab_logo_url',      ''),
  ('contact_gallery_1',    ''),
  ('contact_gallery_2',    ''),
  ('contact_gallery_3',    ''),
  ('contact_gallery_4',    ''),
  ('contact_map_embed',    '')
ON CONFLICT (key) DO NOTHING;

-- 7. Sample FAQ data
INSERT INTO faqs (question_tr, question_en, answer_tr, answer_en, category, sort_order) VALUES
  ('Rezervasyon nasıl yapılır?', 'How do I make a reservation?',
   'Arama formundan kalkış ve varış noktasını girdikten sonra araç seçimi yaparak rezervasyon formunu doldurunuz. Ödeme araçta nakit olarak gerçekleştirilir.',
   'Enter your pickup and drop-off location in the search form, select a vehicle, and fill out the booking form. Payment is made in cash upon arrival.',
   'booking', 1),
  ('Ödeme nasıl yapılır?', 'How do I pay?',
   'Tüm transferlerde ödeme araçta nakit olarak yapılır (Cash on Board). TRY, USD veya EUR kabul edilmektedir.',
   'All payments are made in cash on board (Cash on Board). TRY, USD, or EUR are accepted.',
   'payment', 2),
  ('Havalimanında nasıl karşılanırım?', 'How will I be met at the airport?',
   'Sürücümüz isminizin yazılı olduğu bir tabelayla terminal çıkışında sizi bekleyecektir. Uçuş numaranızı girerseniz gecikmeler otomatik takip edilir.',
   'Your driver will be waiting at the terminal exit with a sign bearing your name. If you enter your flight number, delays are automatically tracked.',
   'pickup', 3),
  ('İptal politikası nedir?', 'What is the cancellation policy?',
   '24 saatten önce yapılan iptallerde herhangi bir ücret alınmamaktadır. Transfer saatinden 24 saat içindeki iptaller için lütfen müşteri hizmetlerimizi arayınız.',
   'Cancellations made more than 24 hours in advance are free of charge. For cancellations within 24 hours of the transfer, please contact our customer service.',
   'cancellation', 4),
  ('Bebek koltuğu talep edebilir miyim?', 'Can I request a baby seat?',
   'Evet, rezervasyon notlar alanına bebek koltuğu talebinizi belirtebilirsiniz. Ücretsiz olarak sağlanmaktadır.',
   'Yes, you can specify your baby seat request in the booking notes field. It is provided free of charge.',
   'service', 5),
  ('Kaç kişiyle seyahat edebilirim?', 'How many people can travel?',
   'Araçlarımız 1 ila 15+ kişilik gruplara hizmet vermektedir. Araç seçim ekranında grubunuza uygun araç kapasitelerini görebilirsiniz.',
   'Our vehicles serve groups from 1 to 15+ people. You can see suitable vehicle capacities on the vehicle selection screen.',
   'service', 6)
ON CONFLICT DO NOTHING;

-- 8. Sample legal pages
INSERT INTO legal_pages (slug, title_tr, title_en, content_tr, content_en) VALUES
  ('terms',
   'Kullanım Koşulları',
   'Terms of Service',
   '<h2>Kullanım Koşulları</h2><p>Bu web sitesini ve hizmetlerimizi kullanarak aşağıdaki koşulları kabul etmiş sayılırsınız.</p><h3>1. Hizmet Kapsamı</h3><p>LumaTransfer, Antalya bölgesinde özel transfer ve tur hizmetleri sunmaktadır. Hizmetlerimiz yalnızca bu web sitesi üzerinden rezervasyon yapılarak kullanılabilir.</p><h3>2. Rezervasyon ve İptal</h3><p>Rezervasyonlar onaylandıktan sonra bağlayıcıdır. İptal koşulları için müşteri hizmetlerimizi arayınız.</p><h3>3. Ödeme</h3><p>Tüm ödemeler araçta nakit olarak yapılır. TRY, USD ve EUR kabul edilmektedir.</p>',
   '<h2>Terms of Service</h2><p>By using our website and services, you agree to the following terms.</p><h3>1. Scope of Service</h3><p>LumaTransfer provides private transfer and tour services in the Antalya region.</p><h3>2. Reservation and Cancellation</h3><p>Reservations are binding once confirmed. Contact customer service for cancellation terms.</p><h3>3. Payment</h3><p>All payments are made in cash on board. TRY, USD, and EUR are accepted.</p>'),
  ('privacy',
   'Gizlilik Politikası',
   'Privacy Policy',
   '<h2>Gizlilik Politikası</h2><p>LumaTransfer olarak kişisel verilerinizin güvenliğine önem veriyoruz.</p><h3>1. Toplanan Veriler</h3><p>Rezervasyon sürecinde ad-soyad, telefon, e-posta ve uçuş bilgileri toplanmaktadır.</p><h3>2. Verilerin Kullanımı</h3><p>Toplanan veriler yalnızca hizmet sunumu amacıyla kullanılmakta, üçüncü taraflarla paylaşılmamaktadır.</p><h3>3. Çerezler</h3><p>Sitemiz performans ve kullanıcı deneyimi için çerezler kullanmaktadır.</p>',
   '<h2>Privacy Policy</h2><p>At LumaTransfer, we value the security of your personal data.</p><h3>1. Data Collected</h3><p>Name, phone, email and flight information are collected during the reservation process.</p><h3>2. Use of Data</h3><p>Collected data is used only for service delivery and is not shared with third parties.</p>'),
  ('gdpr',
   'KVKK Aydınlatma Metni',
   'GDPR / KVKK Notice',
   '<h2>KVKK Kapsamında Aydınlatma Metni</h2><p>6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, veri sorumlusu sıfatıyla LumaTransfer tarafından kişisel verileriniz işlenmektedir.</p><h3>Veri Sorumlusu</h3><p>LumaTransfer — Antalya, Türkiye</p><h3>İşlenen Kişisel Veriler</h3><p>Ad-soyad, telefon numarası, e-posta adresi, uçuş bilgisi.</p><h3>İşleme Amaçları</h3><p>Transfer ve tur hizmetinin sunulması, rezervasyon yönetimi, iletişim kurulması.</p><h3>Haklarınız</h3><p>KVKK''nın 11. maddesi uyarınca kişisel verilerinize erişim, düzeltme, silme ve itiraz haklarına sahipsiniz.</p>',
   '<h2>GDPR Notice</h2><p>Your personal data is processed by LumaTransfer as data controller under GDPR regulations.</p>')
ON CONFLICT (slug) DO NOTHING;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_faqs_sort ON faqs(sort_order, is_active);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON contact_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_legal_pages_slug ON legal_pages(slug);
