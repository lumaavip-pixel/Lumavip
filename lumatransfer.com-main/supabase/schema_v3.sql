-- ══════════════════════════════════════════════════════════════════
-- LumaTransfer Schema V3 — Passenger tracking, testimonials, logo
-- ══════════════════════════════════════════════════════════════════

-- 1. Bookings: yolcu listesi, seçilen kur ve nihai fiyat
ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS passenger_list   jsonb          DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS selected_currency TEXT          DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS final_price      NUMERIC(10,2);

-- Mevcut kayıtlara final_price'ı price_total'dan al
UPDATE bookings SET final_price = price_total WHERE final_price IS NULL;
UPDATE bookings SET selected_currency = currency WHERE selected_currency IS NULL OR selected_currency = 'USD';

-- 2. Testimonials (müşteri yorumları)
CREATE TABLE IF NOT EXISTS testimonials (
  id          uuid          DEFAULT gen_random_uuid() PRIMARY KEY,
  author_name TEXT          NOT NULL,
  author_role TEXT,
  content     TEXT          NOT NULL,
  rating      INTEGER       DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  avatar_url  TEXT,
  is_active   BOOLEAN       DEFAULT true,
  sort_order  INTEGER       DEFAULT 0,
  created_at  TIMESTAMPTZ   DEFAULT NOW()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active testimonials"
  ON testimonials FOR SELECT USING (is_active = true);

CREATE POLICY "Service role manages testimonials"
  ON testimonials USING (true) WITH CHECK (true);

-- Örnek yorumlar
INSERT INTO testimonials (author_name, author_role, content, rating, sort_order) VALUES
  ('Michael Johnson', 'United Kingdom', 'Excellent service! The driver was punctual, professional, and the vehicle was spotless. Will definitely use again for our next trip to Antalya.', 5, 1),
  ('Elena Petrova',   'Russia',         'Великолепный сервис! Трансфер прошёл идеально, водитель встретил нас вовремя. Рекомендую всем!', 5, 2),
  ('Klaus Weber',     'Germany',        'Sehr professioneller Service! Pünktlich, sauber und freundlich. Absolut empfehlenswert für Transfers in der Region.', 5, 3),
  ('Sophie Martin',   'France',         'Service impeccable du début à la fin. Chauffeur très professionnel. Je recommande vivement cette société.', 5, 4),
  ('Ahmed Al-Rashid', 'UAE',            'خدمة راقية جداً! السائق كان في غاية الاحترافية والالتزام بالمواعيد. سأستخدم الخدمة مرة أخرى بكل تأكيد.', 5, 5),
  ('Yuki Tanaka',     'Japan',          'とても素晴らしいサービスでした。ドライバーさんは時間通りに来てくれて、車内も清潔でした。ぜひまた利用したいです。', 5, 6)
ON CONFLICT DO NOTHING;

-- 3. Site Settings: logo_url ekle
INSERT INTO site_settings (key, value) VALUES
  ('logo_url', '')
ON CONFLICT (key) DO NOTHING;

-- 4. Vehicles: pax_limit kolon alias (capacity zaten var, bu sadece dökümantasyon için)
-- Araç kapasitesi filtresi zaten capacity >= passengers şeklinde çalışıyor.
-- Ayrıca yolcu sayısı tabanlı sıralama için index:
CREATE INDEX IF NOT EXISTS idx_vehicles_capacity ON vehicles(capacity);
CREATE INDEX IF NOT EXISTS idx_bookings_travel_date ON bookings(travel_date DESC);
CREATE INDEX IF NOT EXISTS idx_testimonials_sort ON testimonials(sort_order, is_active);
