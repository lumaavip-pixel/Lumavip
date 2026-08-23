import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Shield,
  Clock,
  Star,
  PhoneCall,
  Globe,
  Award,
  ArrowRight,
  Compass,
  MapPin,
  Clock3,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Users,
  Mail,
  MessageCircle,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";

import { supabase } from "../../lib/supabase";
import type { Tour, Route, HeroSlide, Testimonial } from "../../types/database";
import TopBar from "../../components/landing/TopBar";
import Navbar from "../../components/landing/Navbar";
import BookingWidget from "../../components/BookingWidget";
import { useSiteSettings } from "../../context/SiteSettingsContext";
import { useCurrency } from "../../context/CurrencyContext";
import { useLanguage } from "../../context/LanguageContext";

/* ── Social SVG icons (same as TopBar) ─────────────────────────── */
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);
const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);
const TwitterXIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.912-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const YoutubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

export default function LandingPage() {
  const { settings } = useSiteSettings();
  const { getSymbol, activeCurrency } = useCurrency();
  const { t, lang } = useLanguage();

  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [featuredTours, setFeaturedTours] = useState<Tour[]>([]);
  const [featuredRoutes, setFeaturedRoutes] = useState<Route[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [momentIdx, setMomentIdx] = useState(0);

  const tourSliderRef = useRef<HTMLDivElement>(null);

  const symbol = getSymbol(activeCurrency);
  const priceKey = `price_${activeCurrency.toLowerCase()}` as
    | "price_usd"
    | "price_eur"
    | "price_try";

  useEffect(() => {
    supabase
      .from("hero_slides")
      .select("*")
      .eq("is_active", true)
      .order("sort_order")
      .then(({ data }) => {
        if (data?.length) setSlides(data);
      });

    supabase
      .from("tours")
      .select("*")
      .eq("is_active", true)
      .eq("is_featured", true)
      .limit(8)
      .then(({ data }) => setFeaturedTours(data ?? []));

    supabase
      .from("routes")
      .select("*")
      .eq("is_active", true)
      .eq("is_featured", true)
      .limit(6)
      .then(({ data }) => setFeaturedRoutes(data ?? []));

    supabase
      .from("testimonials")
      .select("*")
      .eq("is_active", true)
      .order("sort_order")
      .limit(12)
      .then(({ data }) => setTestimonials(data ?? []));
  }, []);

  // Auto-advance hero slides
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(
      () => setSlideIdx((i) => (i + 1) % slides.length),
      5000,
    );
    return () => clearInterval(timer);
  }, [slides.length]);

  // Auto-advance moments gallery
  const momentImages = [
    settings.moments_gallery_1,
    settings.moments_gallery_2,
    settings.moments_gallery_3,
    settings.moments_gallery_4,
    settings.moments_gallery_5,
  ].filter(Boolean);

  useEffect(() => {
    if (momentImages.length <= 1) return;
    const timer = setInterval(
      () => setMomentIdx((i) => (i + 1) % momentImages.length),
      3500,
    );
    return () => clearInterval(timer);
  }, [momentImages.length]);

  const currentSlide = slides[slideIdx];
  const heroTitle = currentSlide
    ? lang === "en" && currentSlide.title_en
      ? currentSlide.title_en
      : currentSlide.title_tr
    : lang === "en"
      ? "VIP Transfer & Tour Services"
      : "VIP Transfer & Tur Hizmetleri";
  const heroSub = currentSlide
    ? lang === "en" && currentSlide.subtitle_en
      ? currentSlide.subtitle_en
      : currentSlide.subtitle_tr
    : lang === "en"
      ? "Premium airport transfers and private tours from Antalya"
      : "Antalya havalimanından otel transferleri ve özel tur paketleri";

  const features = [
    { icon: Shield, title: t("feat_safe"), desc: t("feat_safe_desc") },
    { icon: Clock, title: t("feat_247"), desc: t("feat_247_desc") },
    { icon: Star, title: t("feat_vip"), desc: t("feat_vip_desc") },
    { icon: Globe, title: t("feat_multilang"), desc: t("feat_multilang_desc") },
  ];

  const stats = [
    { value: "15.000+", label: t("hero_stats_customers") },
    { value: "50+", label: t("hero_stats_vehicles") },
    { value: "100+", label: t("hero_stats_routes") },
    { value: "10 Yıl", label: t("hero_stats_years") },
  ];

  function scrollTours(dir: "left" | "right") {
    if (!tourSliderRef.current) return;
    tourSliderRef.current.scrollBy({
      left: dir === "right" ? 320 : -320,
      behavior: "smooth",
    });
  }

  const socials = [
    { url: settings.social_facebook, Icon: FacebookIcon, label: "Facebook" },
    { url: settings.social_instagram, Icon: InstagramIcon, label: "Instagram" },
    { url: settings.social_twitter, Icon: TwitterXIcon, label: "Twitter/X" },
    { url: settings.social_youtube, Icon: YoutubeIcon, label: "YouTube" },
  ].filter((s) => s.url);

  const momentsTitle =
    lang === "en" && settings.moments_title_en
      ? settings.moments_title_en
      : settings.moments_title_tr;
  const momentsSub =
    lang === "en" && settings.moments_subtitle_en
      ? settings.moments_subtitle_en
      : settings.moments_subtitle_tr;

  return (
    <div className="min-h-screen">
      <TopBar />
      <Navbar variant="transparent" />

      {/* ══ Hero ══ */}
      <section className="relative h-[calc(62vh+36px)] min-h-[640px] flex flex-col justify-center px-4 pt-24 pb-6 overflow-visible">
        {/* Background — only this div has overflow-hidden + rounded top corners */}
        <div className="absolute inset-0 overflow-hidden rounded-t-4xl ">
          {currentSlide?.image_url ? (
            <img
              key={currentSlide.id}
              src={currentSlide.image_url}
              alt={heroTitle}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/65 via-slate-900/55 to-slate-900/80" />
        </div>

        {/* Slide indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlideIdx(i)}
                className={`h-2 rounded-full transition-all ${i === slideIdx ? "bg-amber-400 w-6" : "bg-white/40 w-2"}`}
              />
            ))}
          </div>
        )}
        {slides.length > 1 && (
          <>
            <button
              onClick={() =>
                setSlideIdx((i) => (i - 1 + slides.length) % slides.length)
              }
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {/* Content — fixed-height text area so widget doesn't jump on slide change */}
        <div className="relative z-10 flex flex-col items-center text-center gap-5 max-w-7xl mx-auto w-full ">
          {settings.hero_badge_text && (
            <div className="absolute flex items-center gap-2 bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-medium px-7 py-1 rounded-full mt-20">
              <Award size={12} className="shrink-0" />
              <span>{settings.hero_badge_text}</span>
            </div>
          )}
          <div className="h-[4.5rem] md:h-[5rem] flex items-center justify-center ">
            <h1 className=" absolute text-2xl md:text-4xl lg:text-5xl font-bold text-white leading-tight whitespace-nowrap overflow-hidden text-ellipsis max-w-[90vw] mt-55">
              {heroTitle}
            </h1>
          </div>
          {heroSub && (
            <p className="text-sm md:text-base text-white/60 max-w-xl mt-30">
              {heroSub}
            </p>
          )}
          <div className="w-full">
            <BookingWidget />
          </div>
        </div>
      </section>

      {/* ══ Stats Cards ══ */}
      <section className="py-10 px-4 bg-white mt-20">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="text-center bg-slate-50 border border-slate-100 rounded-2xl py-6 px-4 hover:border-amber-200 hover:bg-amber-50/50 transition-colors"
            >
              <div className="text-3xl font-bold text-amber-500 mb-1">
                {value}
              </div>
              <div className="text-xs text-slate-500 tracking-wide">
                {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══ Featured Tours — Horizontal Slider ══ */}
      {featuredTours.length > 0 && (
        <section className="py-16 px-4 bg-white overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {t("featured_tours")}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {t("tours_subtitle")}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => scrollTours("left")}
                  className="p-2 rounded-xl border border-gray-200 hover:border-amber-400 hover:bg-amber-50 text-gray-500 hover:text-amber-600 transition-all"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={() => scrollTours("right")}
                  className="p-2 rounded-xl border border-gray-200 hover:border-amber-400 hover:bg-amber-50 text-gray-500 hover:text-amber-600 transition-all"
                >
                  <ChevronRight size={18} />
                </button>
                <Link
                  to={`/tours?passengers=1&currency=${activeCurrency}`}
                  className="flex items-center gap-1 text-amber-600 hover:text-amber-700 text-sm font-medium transition-colors"
                >
                  {t("view_all")} <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            <div
              ref={tourSliderRef}
              className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {featuredTours.map((tour) => {
                const name =
                  lang === "en" && tour.name_en ? tour.name_en : tour.name;
                const desc =
                  lang === "en" && tour.description_en
                    ? tour.description_en
                    : tour.description;
                return (
                  <Link
                    key={tour.id}
                    to={`/tours/${tour.id}`}
                    className="snap-start shrink-0 w-72 group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 block"
                  >
                    <div className="relative overflow-hidden h-44">
                      {tour.image_url ? (
                        <img
                          src={tour.image_url}
                          alt={name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center">
                          <Compass size={40} className="text-amber-300" />
                        </div>
                      )}
                      {tour.duration_hours && (
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-xs font-medium text-gray-700 px-2 py-1 rounded-full flex items-center gap-1">
                          <Clock3 size={11} /> {tour.duration_hours}h
                        </div>
                      )}
                    </div>
                    <div className="p-4">
                      <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-1">
                        {name}
                      </h3>
                      {desc && (
                        <p className="text-xs text-gray-500 line-clamp-2 mb-3">
                          {desc}
                        </p>
                      )}
                      {tour.highlights.slice(0, 2).map((h) => (
                        <div
                          key={h}
                          className="flex items-center gap-1.5 text-xs text-gray-600 mb-1"
                        >
                          <CheckCircle
                            size={11}
                            className="text-green-500 shrink-0"
                          />{" "}
                          {h}
                        </div>
                      ))}
                      <div className="flex items-center justify-between pt-3 border-t border-gray-50 mt-3">
                        <div>
                          <div className="text-base font-bold text-gray-900">
                            {symbol}
                            {tour[priceKey].toFixed(0)}
                          </div>
                          <div className="text-xs text-gray-400">
                            {t("per_person")}
                          </div>
                        </div>
                        <span className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors">
                          {t("book_now")}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ══ Featured Routes ══ */}
      {featuredRoutes.length > 0 && (
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {t("featured_transfers")}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  {lang === "en"
                    ? "Most popular transfer routes"
                    : "En popüler transfer rotaları"}
                </p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featuredRoutes.map((route) => {
                const label =
                  lang === "en" && route.display_name_en
                    ? route.display_name_en
                    : (route.display_name_tr ??
                      `${route.origin} → ${route.destination}`);
                return (
                  <Link
                    key={route.id}
                    to={`/search?origin=${encodeURIComponent(route.origin)}&destination=${encodeURIComponent(route.destination)}&passengers=1&roundtrip=false&currency=${activeCurrency}`}
                    className="group bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-amber-200 transition-all text-left block"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <MapPin size={16} className="text-amber-500" />
                      <ArrowRight
                        size={14}
                        className="text-gray-300 group-hover:text-amber-500 transition-colors"
                      />
                    </div>
                    <div className="font-semibold text-gray-900 text-sm mb-1">
                      {label}
                    </div>
                    <div className="flex gap-3 text-xs text-gray-400">
                      {route.distance_km && <span>{route.distance_km} km</span>}
                      {route.duration_min && (
                        <span>
                          ~{Math.floor(route.duration_min / 60)}s{" "}
                          {route.duration_min % 60}d
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ══ Özel Anlar Section ══ */}
      <section className="py-20 px-4 bg-white overflow-hidden">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: text */}
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-snug mb-5">
              {momentsTitle}
            </h2>
            <p className="text-gray-500 text-base leading-relaxed mb-8">
              {momentsSub}
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 text-gray-700 text-sm">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <Star size={14} className="text-amber-600" />
                </div>
                {lang === "en" ? "Premium VIP vehicles" : "Premium VIP araçlar"}
              </div>
              <div className="flex items-center gap-3 text-gray-700 text-sm">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <Shield size={14} className="text-amber-600" />
                </div>
                {lang === "en"
                  ? "Fully insured & licensed"
                  : "Tam sigortalı & lisanslı"}
              </div>
              <div className="flex items-center gap-3 text-gray-700 text-sm">
                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                  <Globe size={14} className="text-amber-600" />
                </div>
                {lang === "en" ? "Multilingual drivers" : "Çok dilli şoförler"}
              </div>
            </div>
          </div>

          {/* Right: image slider */}
          <div className="relative h-[420px] rounded-3xl overflow-hidden shadow-2xl bg-slate-100">
            {momentImages.length > 0 ? (
              <>
                {momentImages.map((img, i) => (
                  <img
                    key={img}
                    src={img}
                    alt=""
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i === momentIdx ? "opacity-100" : "opacity-0"}`}
                  />
                ))}
                {momentImages.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                    {momentImages.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setMomentIdx(i)}
                        className={`h-1.5 rounded-full transition-all ${i === momentIdx ? "bg-white w-5" : "bg-white/50 w-1.5"}`}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-amber-100 to-orange-200 flex items-center justify-center">
                <div className="text-center text-amber-600/60">
                  <Star size={48} className="mx-auto mb-3" />
                  <p className="text-sm font-medium">
                    {lang === "en"
                      ? "Add gallery images in admin"
                      : "Admin panelden görsel ekleyin"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ══ Why Us ══ */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              {t("why_us")}
            </h2>
            <p className="text-gray-500">{t("why_us_desc")}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="text-center p-6 rounded-2xl bg-white hover:bg-amber-50 transition-colors group border border-gray-100"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-100 group-hover:bg-amber-200 flex items-center justify-center mx-auto mb-4 transition-colors">
                  <Icon size={22} className="text-amber-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ Testimonials ══ */}
      {testimonials.length > 0 && (
        <section className="py-20 px-4 bg-slate-900 overflow-hidden">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white mb-3">
                {lang === "en"
                  ? "What Our Guests Say"
                  : "Misafirlerimiz Ne Diyor?"}
              </h2>
              <p className="text-white/50">
                {lang === "en"
                  ? "Real reviews from verified customers"
                  : "Gerçek müşterilerden gelen doğrulanmış yorumlar"}
              </p>
            </div>

            <Swiper
              modules={[Autoplay, Pagination]}
              autoplay={{ delay: 4000, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              spaceBetween={24}
              slidesPerView={1}
              breakpoints={{
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
              className="pb-10"
            >
              {testimonials.map((t) => (
                <SwiperSlide key={t.id}>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6 h-full">
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={
                            i < t.rating
                              ? "text-amber-400 fill-amber-400"
                              : "text-white/20"
                          }
                        />
                      ))}
                    </div>
                    <p className="text-white/80 text-sm leading-relaxed mb-6 line-clamp-5">
                      "{t.content}"
                    </p>
                    <div className="flex items-center gap-3 mt-auto">
                      {t.avatar_url ? (
                        <img
                          src={t.avatar_url}
                          alt={t.author_name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                          <Users size={16} className="text-amber-400" />
                        </div>
                      )}
                      <div>
                        <div className="text-white font-semibold text-sm">
                          {t.author_name}
                        </div>
                        {t.author_role && (
                          <div className="text-white/40 text-xs">
                            {t.author_role}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </section>
      )}

      {/* ══ CTA ══ */}
      <section className="py-16 px-4 bg-gradient-to-r from-amber-500 to-amber-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            {t("cta_title")}
          </h2>
          <p className="text-white/80 mb-8">{t("cta_desc")}</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {settings.top_bar_phone && (
              <a
                href={`tel:${settings.top_bar_phone.replace(/\s/g, "")}`}
                className="inline-flex items-center justify-center gap-2 bg-white text-amber-600 font-semibold px-8 py-4 rounded-xl transition-colors shadow-lg hover:bg-amber-50"
              >
                <PhoneCall size={18} />
                {t("cta_call")}: {settings.top_bar_phone}
              </a>
            )}
            {settings.top_bar_whatsapp && (
              <a
                href={`https://wa.me/${settings.top_bar_whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white/20 hover:bg-white/30 border border-white/40 text-white font-semibold px-8 py-4 rounded-xl transition-colors"
              >
                <MessageCircle size={18} />
                WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>

      {/* ══ Footer ══ */}
      <footer className="bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              {settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={settings.company_name}
                  className="h-8 w-auto"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-sm">
                  LT
                </div>
              )}
              <span className="font-bold text-white text-lg">
                {settings.company_name || "LumaTransfer"}
              </span>
            </div>
            {settings.footer_address && (
              <p className="text-white/40 text-sm leading-relaxed">
                {settings.footer_address}
              </p>
            )}
            {/* Social SVG icons */}
            {socials.length > 0 && (
              <div className="flex gap-2 mt-5">
                {socials.map(({ url, Icon, label }) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={label}
                    className="w-8 h-8 rounded-lg bg-white/10 hover:bg-amber-500 flex items-center justify-center text-white/60 hover:text-white transition-all"
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              {lang === "en" ? "Services" : "Hizmetler"}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/50">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors">
                  VIP Transfer
                </Link>
              </li>
              <li>
                <Link
                  to={`/tours?passengers=1&currency=${activeCurrency}`}
                  className="hover:text-amber-400 transition-colors"
                >
                  {lang === "en" ? "Tour Packages" : "Tur Paketleri"}
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="hover:text-amber-400 transition-colors"
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  to={`/search?origin=&destination=&passengers=1&roundtrip=false&currency=${activeCurrency}`}
                  className="hover:text-amber-400 transition-colors"
                >
                  {lang === "en" ? "Search" : "Araç Ara"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              {lang === "en" ? "Contact" : "İletişim"}
            </h4>
            <ul className="space-y-3 text-sm text-white/50">
              {settings.top_bar_phone && (
                <li>
                  <a
                    href={`tel:${settings.top_bar_phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-2 hover:text-amber-400 transition-colors"
                  >
                    <PhoneCall size={13} /> {settings.top_bar_phone}
                  </a>
                </li>
              )}
              {settings.top_bar_email && (
                <li>
                  <a
                    href={`mailto:${settings.top_bar_email}`}
                    className="flex items-center gap-2 hover:text-amber-400 transition-colors"
                  >
                    <Mail size={13} /> {settings.top_bar_email}
                  </a>
                </li>
              )}
              {settings.top_bar_whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${settings.top_bar_whatsapp.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-amber-400 transition-colors"
                  >
                    <MessageCircle size={13} /> WhatsApp
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Payment */}
          <div>
            <h4 className="font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              {lang === "en" ? "Payment" : "Ödeme"}
            </h4>
            <div className="flex items-center gap-2 bg-white/5 rounded-lg px-3 py-2.5 text-sm text-white/60">
              <span className="text-white/40 text-xs uppercase tracking-widest mr-1">
                {lang === "en" ? "Cash" : "Nakit"}
              </span>
              <span className="text-white font-medium">₺</span>
              <span className="text-white/40">·</span>
              <span className="text-white font-medium">$</span>
              <span className="text-white/40">·</span>
              <span className="text-white font-medium">€</span>
            </div>
          </div>
        </div>

        {/* Bottom bar: legal links + copyright */}
        <div className="border-t border-white/5 py-6 px-6 flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-white/30 text-xs">
            <Link
              to="/legal/privacy"
              className="hover:text-white/60 transition-colors whitespace-nowrap"
            >
              Gizlilik ve Güvenlik
            </Link>
            <span className="text-white/15">|</span>
            <Link
              to="/legal/passenger"
              className="hover:text-white/60 transition-colors whitespace-nowrap"
            >
              Yolcu Taşıma Sözleşmesi
            </Link>
            <span className="text-white/15">|</span>
            <Link
              to="/legal/purchase"
              className="hover:text-white/60 transition-colors whitespace-nowrap"
            >
              Satın Alma Sözleşmesi
            </Link>
            <span className="text-white/15">|</span>
            <Link
              to="/legal/terms"
              className="hover:text-white/60 transition-colors whitespace-nowrap"
            >
              Kullanım Koşulları
            </Link>
            <span className="text-white/15">|</span>
            <Link
              to="/legal/gdpr"
              className="hover:text-white/60 transition-colors whitespace-nowrap"
            >
              Veri Koruma
            </Link>
          </div>
          <p className="text-white/20 text-xs">{settings.footer_copyright}</p>
        </div>
      </footer>
    </div>
  );
}
