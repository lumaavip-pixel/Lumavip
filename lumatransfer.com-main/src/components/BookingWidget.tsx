// @ts-nocheck
import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useCurrency } from "../context/CurrencyContext";
import { useLanguage } from "../context/LanguageContext";
import type { Tour } from "../types/database";

/* ─── Icon set (self-contained SVGs) ─────────────────────────── */
const Icon = ({ d, size = 18, stroke = 1.25, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={stroke}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {d}
  </svg>
);
const IconPin = (p) => (
  <Icon
    {...p}
    d={
      <>
        <path d="M12 21s-7-6.2-7-12a7 7 0 1 1 14 0c0 5.8-7 12-7 12Z" />
        <circle cx="12" cy="9" r="2.4" />
      </>
    }
  />
);
const IconPlane = (p) => (
  <Icon
    {...p}
    d={
      <>
        <path d="M3 13l8-1 4-7 2 0 -2 8 5 -1 1 1 -5 3 -1 5 -2 0 -2 -4 -8 -1z" />
      </>
    }
  />
);
const IconArrow = (p) => (
  <Icon
    {...p}
    d={
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    }
  />
);
const IconCalendar = (p) => (
  <Icon
    {...p}
    d={
      <>
        <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
        <path d="M3.5 10h17" />
        <path d="M8 3.5v3M16 3.5v3" />
      </>
    }
  />
);
const IconClock = (p) => (
  <Icon
    {...p}
    d={
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 1.8" />
      </>
    }
  />
);
const IconUsers = (p) => (
  <Icon
    {...p}
    d={
      <>
        <circle cx="9" cy="9" r="3.2" />
        <path d="M3.5 19c.7-3 3.1-4.6 5.5-4.6S13.8 16 14.5 19" />
        <path d="M15.5 6.2a3.2 3.2 0 0 1 0 6" />
        <path d="M17 14.4c2.4 0 4.3 1.6 4.5 4.6" />
      </>
    }
  />
);
const IconChevron = (p) => <Icon {...p} d={<path d="m6 9 6 6 6-6" />} />;
const IconSwap = (p) => (
  <Icon
    {...p}
    d={
      <>
        <path d="M7 7h12l-3-3" />
        <path d="M17 17H5l3 3" />
      </>
    }
  />
);
const IconBag = (p) => (
  <Icon
    {...p}
    d={
      <>
        <rect x="4.5" y="7" width="15" height="13" rx="2" />
        <path d="M9 7V5a3 3 0 0 1 6 0v2" />
      </>
    }
  />
);
const IconSpark = (p) => (
  <Icon
    {...p}
    d={
      <>
        <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />
      </>
    }
  />
);
const IconCompass = (p) => (
  <Icon
    {...p}
    d={
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z" />
      </>
    }
  />
);
const IconSearch = (p) => (
  <Icon
    {...p}
    d={
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.35-4.35" />
      </>
    }
  />
);

const cls = (...a) => a.filter(Boolean).join(" ");

/* ─── Segmented control ────────────────────────────────────────── */
function Segmented({
  value,
  onChange,
  options,
  size = "md",
  id,
  dark = false,
}) {
  const pad = size === "lg" ? "px-6 py-3 text-[13px]" : "px-4 py-2 text-[12px]";
  return (
    <LayoutGroup id={id}>
      <div
        className={cls(
          "relative inline-flex items-center rounded-full p-1",
          dark
            ? "bg-white/[0.12] border border-white/[0.25] shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]"
            : "bg-black/[0.04] border border-black/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]",
        )}
      >
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              onClick={() => onChange(o.value)}
              className={cls(
                "relative z-10 rounded-full tracking-[0.14em] uppercase transition-colors duration-300",
                pad,
                active
                  ? "text-[#0A0A0B]"
                  : dark
                    ? "text-white/75 hover:text-white"
                    : "text-black/45 hover:text-black/75",
              )}
            >
              {active && (
                <motion.span
                  layoutId={`seg-${id}`}
                  className="absolute inset-0 rounded-full"
                  style={{
                    background:
                      "linear-gradient(180deg,#F2DDB0 0%,#D4B681 55%,#B8965E 100%)",
                    boxShadow:
                      "0 8px 24px -10px rgba(212,182,129,0.55), inset 0 1px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(0,0,0,0.18)",
                  }}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span className="relative flex items-center gap-2">
                {o.icon}
                {o.label}
              </span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

/* ─── Field shell ─────────────────────────────────────────────── */
function Field({ icon, label, children, onClick, active, hint, divider }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cls(
        "group relative flex items-center gap-4 px-6 py-5 text-left w-full transition-all duration-500",
        divider && "lg:border-l lg:border-black/[0.06]",
      )}
    >
      <span
        className={cls(
          "pointer-events-none absolute inset-y-2 inset-x-1 rounded-2xl transition-opacity duration-500",
          active ? "opacity-100" : "opacity-0 group-hover:opacity-60",
        )}
        style={{
          background:
            "radial-gradient(120% 120% at 50% 0%, rgba(212,182,129,0.14) 0%, rgba(212,182,129,0) 60%)",
          boxShadow: active
            ? "inset 0 0 0 1px rgba(184,150,94,0.45)"
            : "inset 0 0 0 1px rgba(0,0,0,0.04)",
        }}
      />
      <span
        className={cls(
          "relative grid place-items-center w-10 h-10 rounded-full shrink-0 transition-colors",
          active
            ? "text-[#A88345] bg-[#D4B681]/[0.18]"
            : "text-black/55 group-hover:text-[#A88345] bg-black/[0.03]",
        )}
        style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.05)" }}
      >
        {icon}
      </span>
      <span className="relative flex flex-col min-w-0">
        <span className="text-[10px] tracking-[0.22em] uppercase text-black/40 font-medium">
          {label}
        </span>
        <span className="mt-1 text-[15px] text-[#0A0A0B] font-light truncate">
          {children}
        </span>
        {hint && (
          <span className="text-[11px] text-black/40 mt-0.5 truncate">
            {hint}
          </span>
        )}
      </span>
    </button>
  );
}

/* ─── Popover ─────────────────────────────────────────────────── */
function Popover({ open, onClose, children, anchor = "left", width = 380 }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={cls(
            "absolute top-[calc(100%+12px)] z-[200]",
            anchor === "left" && "left-2",
            anchor === "right" && "right-2",
            anchor === "center" && "left-1/2 -translate-x-1/2",
          )}
          style={{ width }}
        >
          <div
            className="rounded-3xl p-2 overflow-hidden"
            style={{
              background: "linear-gradient(180deg, #ffffff 0%, #fbf9f5 100%)",
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow:
                "0 30px 80px -20px rgba(20,16,8,0.25), 0 0 0 1px rgba(212,182,129,0.18), inset 0 1px 0 rgba(255,255,255,0.8)",
            }}
          >
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ─── Location list (DB-driven) ───────────────────────────────── */
function LocationList({ query, locations, onPick }) {
  const isAirport = (name) => /havali|airport|aeroport|flughafen/i.test(name);

  const filtered = locations.filter(
    (loc) => !query || loc.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="max-h-[320px] overflow-y-auto py-1">
      {filtered.length === 0 && (
        <div className="px-5 py-6 text-black/40 text-sm">Sonuç bulunamadı.</div>
      )}
      {filtered.map((loc, i) => (
        <motion.button
          key={loc}
          onClick={() => onPick(loc)}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.025 }}
          className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl hover:bg-black/[0.04] transition-colors text-left"
        >
          <span
            className="grid place-items-center w-9 h-9 rounded-full bg-[#D4B681]/[0.12] text-[#A88345]"
            style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.05)" }}
          >
            {isAirport(loc) ? <IconPlane size={16} /> : <IconPin size={16} />}
          </span>
          <span className="text-[14px] text-[#0A0A0B] font-light truncate">
            {loc}
          </span>
        </motion.button>
      ))}
    </div>
  );
}

/* ─── Date / time picker ──────────────────────────────────────── */
function fmtDate(d) {
  return d.toLocaleDateString("tr-TR", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function addMonths(d, n) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}
function sameDay(a, b) {
  return a && b && a.toDateString() === b.toDateString();
}

function DateTimePicker({ value, onChange, onClose }) {
  const [view, setView] = useState(startOfMonth(value || new Date()));
  const [time, setTime] = useState(
    value ? value.toTimeString().slice(0, 5) : "09:00",
  );
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const days = useMemo(() => {
    const first = startOfMonth(view);
    const startDow = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(
      view.getFullYear(),
      view.getMonth() + 1,
      0,
    ).getDate();
    const cells = [];
    for (let i = 0; i < startDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++)
      cells.push(new Date(view.getFullYear(), view.getMonth(), d));
    return cells;
  }, [view]);

  const slots = [
    "06:00",
    "06:30",
    "07:00",
    "07:30",
    "08:00",
    "08:30",
    "09:00",
    "09:30",
    "10:00",
    "11:30",
    "14:00",
    "16:30",
    "18:30",
    "20:00",
    "22:30",
  ];

  const pick = (d) => {
    const [h, m] = time.split(":").map(Number);
    const dd = new Date(d);
    dd.setHours(h, m, 0, 0);
    onChange(dd);
  };

  return (
    <div className="px-3 pb-3 pt-2">
      <div className="flex items-center justify-between px-2 pb-3">
        <button
          onClick={() => setView(addMonths(view, -1))}
          className="w-8 h-8 grid place-items-center rounded-full hover:bg-black/[0.05] text-black/55"
        >
          <IconChevron className="rotate-90" size={16} />
        </button>
        <div className="text-[12px] tracking-[0.22em] uppercase text-black/70">
          {view.toLocaleDateString("tr-TR", { month: "long", year: "numeric" })}
        </div>
        <button
          onClick={() => setView(addMonths(view, 1))}
          className="w-8 h-8 grid place-items-center rounded-full hover:bg-black/[0.05] text-black/55"
        >
          <IconChevron className="-rotate-90" size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 px-1 pb-2">
        {["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pa"].map((d) => (
          <div
            key={d}
            className="text-[10px] text-black/35 text-center py-1 tracking-[0.18em]"
          >
            {d}
          </div>
        ))}
        {days.map((d, i) => {
          if (!d) return <div key={i} />;
          const past = d < today;
          const sel = value && sameDay(d, value);
          return (
            <button
              key={i}
              disabled={past}
              onClick={() => pick(d)}
              className={cls(
                "h-9 rounded-xl text-[13px] font-light transition-all",
                past && "text-black/15 cursor-not-allowed",
                !past && !sel && "text-black/75 hover:bg-black/[0.05]",
                sel && "text-[#0A0A0B]",
              )}
              style={
                sel
                  ? {
                      background: "linear-gradient(180deg,#F2DDB0,#D4B681)",
                      boxShadow: "0 6px 16px -6px rgba(212,182,129,0.55)",
                    }
                  : undefined
              }
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
      <div className="mt-1 px-2 pt-3 border-t border-black/[0.06]">
        <div className="flex items-center justify-between mb-2">
          <div className="text-[10px] tracking-[0.22em] uppercase text-black/45">
            Alış saati
          </div>
          <div className="flex items-center gap-1.5 text-[13px] text-[#A88345]">
            <IconClock size={14} /> {time}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {slots.map((s) => (
            <button
              key={s}
              onClick={() => {
                setTime(s);
                if (value) {
                  const [h, m] = s.split(":").map(Number);
                  const dd = new Date(value);
                  dd.setHours(h, m, 0, 0);
                  onChange(dd);
                }
              }}
              className={cls(
                "py-2 rounded-xl text-[12px] tracking-wide transition-all font-light",
                s === time
                  ? "text-[#0A0A0B]"
                  : "text-black/70 bg-black/[0.03] hover:bg-black/[0.06]",
              )}
              style={
                s === time
                  ? { background: "linear-gradient(180deg,#F2DDB0,#D4B681)" }
                  : undefined
              }
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 px-2 pt-3 mt-2 border-t border-black/[0.06]">
        <button
          onClick={onClose}
          className="px-4 py-2 text-[12px] tracking-[0.18em] uppercase text-black/55 hover:text-black"
        >
          Tamam
        </button>
      </div>
    </div>
  );
}

/* ─── Stepper row ─────────────────────────────────────────────── */
function StepperRow({ icon, label, sub, value, onChange, min = 0, max = 20 }) {
  return (
    <div className="flex items-center gap-4 px-3 py-3.5">
      <span
        className="grid place-items-center w-10 h-10 rounded-full bg-[#D4B681]/[0.12] text-[#A88345]"
        style={{ boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.05)" }}
      >
        {icon}
      </span>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] text-[#0A0A0B] font-light">{label}</div>
        <div className="text-[11px] text-black/45">{sub}</div>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className={cls(
            "w-8 h-8 rounded-full grid place-items-center text-black/75 transition",
            value <= min
              ? "opacity-30 cursor-not-allowed"
              : "bg-black/[0.05] hover:bg-black/[0.1]",
          )}
        >
          −
        </button>
        <div className="w-7 text-center text-[14px] font-light tabular-nums">
          {value}
        </div>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className={cls(
            "w-8 h-8 rounded-full grid place-items-center text-black/75 transition",
            value >= max
              ? "opacity-30 cursor-not-allowed"
              : "bg-black/[0.05] hover:bg-black/[0.1]",
          )}
        >
          +
        </button>
      </div>
    </div>
  );
}

function PaxPanel({ pax, setPax, lug, setLug }) {
  return (
    <div className="p-2">
      <div className="px-3 pt-2 pb-1 text-[10px] tracking-[0.22em] uppercase text-black/45">
        Yolcu & Bagaj
      </div>
      <StepperRow
        icon={<IconUsers size={16} />}
        label="Yolcu"
        sub="Yetişkin & çocuk"
        value={pax}
        onChange={setPax}
        min={1}
      />
      <StepperRow
        icon={<IconBag size={16} />}
        label="Bagaj"
        sub="Standart valiz"
        value={lug}
        onChange={setLug}
        min={0}
      />
    </div>
  );
}

/* ─── Tour dropdown popover ───────────────────────────────────── */
function TourPicker({ tours, selected, onPick, onClose, lang }) {
  const [q, setQ] = useState("");
  const filtered = tours.filter((t) => {
    const name = lang === "en" && t.name_en ? t.name_en : t.name;
    return !q || name.toLowerCase().includes(q.toLowerCase());
  });
  return (
    <div className="px-2 pt-2 pb-2">
      <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-black/[0.04] border border-black/[0.05] mb-2">
        <IconSearch size={14} className="text-[#A88345] shrink-0" />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tur ara..."
          className="flex-1 bg-transparent outline-none text-[14px] text-[#0A0A0B] placeholder:text-black/35 font-light"
        />
      </div>
      <div className="max-h-[280px] overflow-y-auto">
        {filtered.length === 0 && (
          <div className="px-4 py-4 text-black/40 text-sm text-center">
            Tur bulunamadı
          </div>
        )}
        {filtered.map((t, i) => {
          const name = lang === "en" && t.name_en ? t.name_en : t.name;
          const active = selected?.id === t.id;
          return (
            <motion.button
              key={t.id}
              onClick={() => {
                onPick(t);
                onClose();
              }}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.02 }}
              className={cls(
                "w-full flex items-center gap-3 px-3 py-3 rounded-2xl transition-colors text-left",
                active ? "bg-[#D4B681]/[0.15]" : "hover:bg-black/[0.04]",
              )}
            >
              {t.image_url ? (
                <img
                  src={t.image_url}
                  alt={name}
                  className="w-10 h-10 rounded-xl object-cover shrink-0"
                />
              ) : (
                <span className="grid place-items-center w-10 h-10 rounded-xl bg-[#D4B681]/[0.12] text-[#A88345] shrink-0">
                  <IconCompass size={16} />
                </span>
              )}
              <div className="flex-1 min-w-0">
                <div className="text-[13px] text-[#0A0A0B] font-light truncate">
                  {name}
                </div>
                {t.duration_hours && (
                  <div className="text-[10px] text-black/45 mt-0.5">
                    {t.duration_hours} saat
                  </div>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Premium CTA button ──────────────────────────────────────── */
function PremiumCTA({ onClick, disabled, label = "Rezervasyon Yap" }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={cls(
        "relative group flex items-center gap-3 pl-7 pr-5 py-4 rounded-full",
        "text-[#0A0A0B] text-[13px] tracking-[0.22em] uppercase font-medium",
        "transition-transform duration-500 hover:-translate-y-[1px]",
        disabled && "opacity-40 cursor-not-allowed",
      )}
      style={{
        background:
          "linear-gradient(180deg,#F2DDB0 0%,#D4B681 55%,#A88345 100%)",
        boxShadow:
          "0 18px 40px -12px rgba(212,182,129,0.55), inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(0,0,0,0.2)",
      }}
    >
      <span
        aria-hidden
        className={cls(
          "absolute -inset-2 rounded-full pointer-events-none transition-opacity duration-700",
          hover ? "opacity-100" : "opacity-60",
        )}
        style={{
          background:
            "radial-gradient(60% 80% at 50% 50%, rgba(232,207,160,0.7), transparent 70%)",
          filter: "blur(14px)",
          zIndex: -1,
        }}
      />
      <span
        aria-hidden
        className="absolute inset-0 rounded-full overflow-hidden"
      >
        <motion.span
          initial={{ x: "-120%" }}
          animate={hover && !disabled ? { x: "120%" } : { x: "-120%" }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 w-[40%] block"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)",
          }}
        />
      </span>
      <span className="relative">{label}</span>
      <span
        className="relative grid place-items-center w-9 h-9 rounded-full bg-[#0A0A0B]/95 text-[#E8CFA0]"
        style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" }}
      >
        <IconArrow size={16} />
      </span>
    </button>
  );
}

/* ══════════════════════════════════════════════════════════════════
                       BOOKING WIDGET (main)
═══════════════════════════════════════════════════════════════════ */
export default function BookingWidget() {
  const navigate = useNavigate();
  const { currencies, activeCurrency, setActiveCurrency, getSymbol } =
    useCurrency();
  const { lang } = useLanguage();

  /* DB data */
  const [routeMap, setRouteMap] = useState([]);
  const [tours, setTours] = useState([]);
  const [minPrice, setMinPrice] = useState(null);

  /* Mode */
  const [mode, setMode] = useState("transfer");
  const [trip, setTrip] = useState("oneway");

  /* Transfer state */
  const [pickup, setPickup] = useState("");
  const [dest, setDest] = useState("");
  const [pickupQ, setPickupQ] = useState("");
  const [destQ, setDestQ] = useState("");

  /* Tour state */
  const [selectedTour, setSelectedTour] = useState(null);

  /* Shared state */
  const [date, setDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    d.setHours(9, 0, 0, 0);
    return d;
  });
  const [returnDate, setReturnDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    d.setHours(11, 0, 0, 0);
    return d;
  });
  const [pax, setPax] = useState(2);
  const [lug, setLug] = useState(2);

  /* UI state */
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);

  useEffect(() => {
    supabase
      .from("routes")
      .select("origin, destination")
      .eq("is_active", true)
      .then(({ data }) => setRouteMap(data ?? []));
    supabase
      .from("tours")
      .select("*")
      .eq("is_active", true)
      .order("created_at")
      .then(({ data }) => setTours((data ?? []) as Tour[]));
  }, []);

  /* Derived location lists — after all state declarations */
  const allOrigins = useMemo(
    () => [...new Set(routeMap.map((r) => r.origin))].sort(),
    [routeMap],
  );
  const allDestinations = useMemo(() => {
    if (!pickup) return [...new Set(routeMap.map((r) => r.destination))].sort();
    return [
      ...new Set(
        routeMap.filter((r) => r.origin === pickup).map((r) => r.destination),
      ),
    ].sort();
  }, [routeMap, pickup]);

  const swap = () => {
    setPickup(dest);
    setDest(pickup);
  };

  /* Fetch minimum price for selected transfer route */
  useEffect(() => {
    if (!pickup || !dest) {
      setMinPrice(null);
      return;
    }
    supabase
      .from("routes")
      .select("id")
      .eq("origin", pickup)
      .eq("destination", dest)
      .single()
      .then(({ data: route }) => {
        if (!route) {
          setMinPrice(null);
          return;
        }
        supabase
          .from("route_prices")
          .select("price_usd, price_eur, price_try")
          .eq("route_id", route.id)
          .eq("is_active", true)
          .then(({ data: prices }) => {
            if (!prices?.length) {
              setMinPrice(null);
              return;
            }
            const key = `price_${activeCurrency.toLowerCase()}`;
            setMinPrice(Math.min(...prices.map((p) => p[key])));
          });
      });
  }, [pickup, dest, activeCurrency]);

  /* Navigate on CTA */
  function handleSearch() {
    if (mode === "transfer") {
      if (!pickup || !dest) return;
      let url = `/search?origin=${encodeURIComponent(pickup)}&destination=${encodeURIComponent(dest)}&passengers=${pax}&roundtrip=${trip === "round"}&currency=${activeCurrency}`;
      if (date) url += `&date=${date.toISOString().split("T")[0]}`;
      navigate(url);
    } else {
      if (!selectedTour) return;
      const tourName =
        lang === "en" && selectedTour.name_en
          ? selectedTour.name_en
          : selectedTour.name;
      navigate("/book", {
        state: {
          type: "tour",
          tourId: selectedTour.id,
          passengers: pax,
          currency: activeCurrency,
          price: selectedTour[`price_${activeCurrency.toLowerCase()}`],
          tourName,
        },
      });
    }
  }

  /* Currency options from context (fallback to 3 defaults) */
  const currencyOptions =
    currencies.length > 0
      ? currencies.map((c) => ({ code: c.code, sym: c.symbol, name: c.code }))
      : [
          { code: "TRY", sym: "₺", name: "TRY" },
          { code: "USD", sym: "$", name: "USD" },
          { code: "EUR", sym: "€", name: "EUR" },
        ];

  const activeCur =
    currencyOptions.find((c) => c.code === activeCurrency) ??
    currencyOptions[0];
  const symbol = getSymbol(activeCurrency) || activeCur?.sym || "";

  /* Tour price in active currency */
  const tourPrice = selectedTour
    ? (selectedTour[`price_${activeCurrency.toLowerCase()}`] ??
      selectedTour.price_usd)
    : null;

  /* Transfer: ready to search? */
  const transferReady = !!(pickup && dest);
  const tourReady = !!selectedTour;

  return (
    <div className="relative w-full max-w-[1600px] mx-auto px-4">
      {/* ── Top tab row ── */}
      <div className="flex items-center justify-between gap-4 mb-5 px-1">
        <Segmented
          id="mode"
          value={mode}
          onChange={(v) => {
            setMode(v);
            setOpen(null);
          }}
          size="lg"
          dark
          options={[
            { value: "transfer", label: "Transfer" },
            { value: "tour", label: "Turlar" },
          ]}
        />

        {/* Compact pax stepper in outer bar
        <div className="flex items-center gap-1.5 bg-white/[0.12] border border-white/[0.25] rounded-full px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
          <IconUsers size={14} className="text-[#D4B681] mr-1 shrink-0" />
          <button onClick={() => setPax(p => Math.max(1, p - 1))}
            className="w-6 h-6 rounded-full grid place-items-center text-white/75 hover:text-white hover:bg-white/15 transition text-base leading-none">−</button>
          <span className="w-7 text-center text-white text-[13px] font-light tabular-nums">{pax}</span>
          <button onClick={() => setPax(p => Math.min(20, p + 1))}
            className="w-6 h-6 rounded-full grid place-items-center text-white/75 hover:text-white hover:bg-white/15 transition text-base leading-none">+</button>
          <span className="text-white/55 text-[11px] tracking-[0.18em] uppercase ml-1 hidden sm:inline">Yolcu</span>
        </div> */}

        <div className="hidden lg:flex items-center gap-2 text-white/50 text-[11px] tracking-[0.22em] uppercase">
          <IconSpark size={14} className="text-[#ffffff]" />
          <span>7/24 hizmet · İstanbul & çevresi</span>
        </div>
      </div>

      {/* ── Widget shell ── */}
      <div className="relative">
        <div
          className="absolute -inset-px rounded-[32px] pointer-events-none"
          style={{
            background:
              "linear-gradient(135deg, rgba(232,207,160,0.55), rgba(255,255,255,0.4) 30%, rgba(212,182,129,0.35) 70%, rgba(255,255,255,0.2))",
            filter: "blur(0.5px)",
          }}
        />
        <div
          className="relative rounded-[32px] overflow-visible"
          style={{
            background: "linear-gradient(180deg, #ffffff 0%, #fbf8f1 100%)",
            border: "1px solid rgba(0,0,0,0.06)",
            boxShadow:
              "0 50px 120px -30px rgba(40,30,10,0.25), 0 20px 60px -25px rgba(40,30,10,0.18), inset 0 1px 0 rgba(255,255,255,0.9)",
          }}
        >
          {/* ── Row 1: trip toggle + currency ── */}
          <div className="flex items-center justify-between gap-4 px-6 pt-6">
            {/* Transfer: show oneway/round — Tour: no toggle */}
            {mode === "transfer" ? (
              <Segmented
                id="trip"
                value={trip}
                onChange={setTrip}
                options={[
                  { value: "oneway", label: "Tek Yön" },
                  { value: "round", label: "Gidiş‑Dönüş" },
                ]}
              />
            ) : (
              <div className="text-[11px] tracking-[0.22em] uppercase text-white/50">
                Tur Seçin &amp; Rezervasyon Yapın
              </div>
            )}

            {/* Currency picker (uses CurrencyContext) */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="relative">
                <button
                  onClick={() => setOpen(open === "ccy" ? null : "ccy")}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/[0.03] hover:bg-black/[0.06] border border-black/[0.06] text-[12px] tracking-[0.16em] uppercase text-black/70 transition"
                >
                  <span className="text-[#A88345]">{symbol}</span>
                  {activeCurrency}
                  <IconChevron size={12} />
                </button>
                <Popover
                  open={open === "ccy"}
                  onClose={close}
                  anchor="right"
                  width={220}
                >
                  <div className="p-1">
                    <div className="px-3 py-2 text-[10px] tracking-[0.22em] uppercase text-black/45">
                      Para birimi
                    </div>
                    {currencyOptions.map((c) => {
                      const active = c.code === activeCurrency;
                      return (
                        <button
                          key={c.code}
                          onClick={() => {
                            setActiveCurrency(c.code);
                            close();
                          }}
                          className={cls(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl transition",
                            active
                              ? "bg-[#D4B681]/[0.12]"
                              : "hover:bg-black/[0.04]",
                          )}
                        >
                          <span
                            className={cls(
                              "w-8 grid place-items-center text-[14px]",
                              active ? "text-[#A88345]" : "text-black/65",
                            )}
                          >
                            {c.sym}
                          </span>
                          <span className="flex-1 text-left">
                            <span className="block text-[13px] text-[#0A0A0B] font-light">
                              {c.code}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Popover>
              </div>
            </div>
          </div>

          {/* ══ TRANSFER mode fields ══ */}

          <AnimatePresence mode="wait">
            {mode === "transfer" && (
              <motion.div
                key="transfer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative grid grid-cols-1 lg:grid-cols-12 mt-2 items-center bg-white rounded-2xl border border-black/5 shadow-sm overflow-visible">
                  {/* PICKUP */}
                  <div className="lg:col-span-3">
                    <Field
                      icon={<IconPin size={18} />}
                      label="Alış neresi"
                      onClick={() =>
                        setOpen(open === "pickup" ? null : "pickup")
                      }
                      active={open === "pickup"}
                      hint={pickup ? undefined : "Şehir, havalimanı veya bölge"}
                    >
                      {pickup || "Sizi nereden alalım"}
                    </Field>
                    <Popover
                      open={open === "pickup"}
                      onClose={close}
                      width={400}
                    >
                      <div className="px-2 pt-2">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-black/[0.04] border border-black/[0.05]">
                          <IconPin size={14} className="text-[#A88345]" />
                          <input
                            autoFocus
                            value={pickupQ}
                            onChange={(e) => setPickupQ(e.target.value)}
                            placeholder="Havalimanı, otel veya adres"
                            className="flex-1 bg-transparent outline-none text-[14px] text-[#0A0A0B] placeholder:text-black/35 font-light"
                          />
                        </div>
                        <div className="px-2 pt-2 pb-1 text-[10px] tracking-[0.22em] uppercase text-black/45">
                          {pickupQ ? "Eşleşmeler" : "Popüler alış noktaları"}
                        </div>
                      </div>
                      <LocationList
                        query={pickupQ}
                        locations={allOrigins}
                        onPick={(l) => {
                          setPickup(l);
                          setPickupQ("");
                          setDest("");
                          close();
                        }}
                      />
                    </Popover>
                  </div>

                  {/* Swap button */}
                  <div className="relative hidden lg:flex items-center justify-center w-0">
                    <button
                      onClick={swap}
                      title="Yer değiştir"
                      className="absolute z-20 left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full grid place-items-center text-black/65 hover:text-[#A88345] transition"
                      style={{
                        background: "linear-gradient(180deg,#ffffff,#f6f0e2)",
                        border: "1px solid rgba(0,0,0,0.08)",
                        boxShadow:
                          "0 8px 22px -8px rgba(40,30,10,0.25), inset 0 1px 0 rgba(255,255,255,0.8)",
                      }}
                    >
                      <IconSwap size={16} />
                    </button>
                  </div>

                  {/* DESTINATION */}
                  <div className="lg:col-span-3 border-l border-black/[0.04]">
                    <Field
                      icon={<IconPlane size={18} />}
                      label="Varış neresi"
                      onClick={() => setOpen(open === "dest" ? null : "dest")}
                      active={open === "dest"}
                      hint={dest ? undefined : "Otel, bölge veya adres"}
                      divider
                    >
                      {dest || "Sizi nereye bırakalım"}
                    </Field>
                    <Popover
                      open={open === "dest"}
                      onClose={close}
                      anchor="center"
                      width={400}
                    >
                      <div className="px-2 pt-2">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-black/[0.04] border border-black/[0.05]">
                          <IconPlane size={14} className="text-[#A88345]" />
                          <input
                            autoFocus
                            value={destQ}
                            onChange={(e) => setDestQ(e.target.value)}
                            placeholder="Otel, havalimanı veya adres"
                            className="flex-1 bg-transparent outline-none text-[14px] text-[#0A0A0B] placeholder:text-black/35 font-light"
                          />
                        </div>
                        <div className="px-2 pt-2 pb-1 text-[10px] tracking-[0.22em] uppercase text-black/45">
                          {pickup
                            ? `${pickup} güzergahındaki varış noktaları`
                            : "Varış noktaları"}
                        </div>
                      </div>
                      {allDestinations.length === 0 && pickup && (
                        <div className="px-5 py-4 text-black/40 text-sm">
                          Önce alış noktası seçin
                        </div>
                      )}
                      <LocationList
                        query={destQ}
                        locations={allDestinations}
                        onPick={(l) => {
                          setDest(l);
                          setDestQ("");
                          close();
                        }}
                      />
                    </Popover>
                  </div>
                  {/* PASSENGERS */}
                  <div className="lg:col-span-2 border-l border-black/[0.04]">
                    <Field
                      icon={<IconUsers size={18} />}
                      label="Yolcu"
                      onClick={() => setOpen(open === "pax" ? null : "pax")}
                      active={open === "pax"}
                      hint="Yolcu & bagaj"
                      divider
                    >
                      {pax} Yolcu
                    </Field>

                    <Popover
                      open={open === "pax"}
                      onClose={close}
                      anchor="center"
                      width={340}
                    >
                      <PaxPanel
                        pax={pax}
                        setPax={setPax}
                        lug={lug}
                        setLug={setLug}
                      />
                    </Popover>
                  </div>

                  {/* DATE */}
                  <div className="lg:col-span-2 border-l border-black/[0.04]">
                    <Field
                      icon={<IconCalendar size={18} />}
                      label="Tarih"
                      onClick={() => setOpen(open === "date" ? null : "date")}
                      active={open === "date"}
                      hint={date.toLocaleTimeString("tr-TR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      divider
                    >
                      {fmtDate(date)}
                    </Field>
                    <Popover
                      open={open === "date"}
                      onClose={close}
                      anchor="right"
                      width={360}
                    >
                      <DateTimePicker
                        value={date}
                        onChange={setDate}
                        onClose={close}
                      />
                    </Popover>
                  </div>
                </div>

                {/* Return row */}
                <AnimatePresence initial={false}>
                  {trip === "round" && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-visible"
                    >
                      <div className="border-t border-black/[0.06] mx-6" />
                      <div className="grid grid-cols-1 lg:grid-cols-12">
                        <div className="lg:col-span-8 relative">
                          <Field
                            icon={<IconArrow size={18} />}
                            label="Dönüş tarihi"
                            onClick={() =>
                              setOpen(open === "return" ? null : "return")
                            }
                            active={open === "return"}
                            hint="Varış noktasından alış noktasına"
                          >
                            {fmtDate(returnDate)} ·{" "}
                            {returnDate.toLocaleTimeString("tr-TR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Field>
                          <Popover
                            open={open === "return"}
                            onClose={close}
                            width={360}
                          >
                            <DateTimePicker
                              value={returnDate}
                              onChange={setReturnDate}
                              onClose={close}
                            />
                          </Popover>
                        </div>
                        <div className="lg:col-span-4 hidden lg:flex items-center justify-end pr-6 text-[11px] text-black tracking-[0.18em] uppercase">
                          60 dk ücretsiz bekleme dahil
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* ══ TOUR mode fields ══ */}
            {mode === "tour" && (
              <motion.div
                key="tour"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative grid grid-cols-1 lg:grid-cols-12 mt-2">
                  {/* Tour selection */}
                  <div className="relative lg:col-span-6">
                    <Field
                      icon={<IconCompass size={18} />}
                      label="Tur Seçin"
                      onClick={() => setOpen(open === "tour" ? null : "tour")}
                      active={open === "tour"}
                      hint={
                        selectedTour?.duration_hours
                          ? `${selectedTour.duration_hours} saat`
                          : "Tüm turları görün"
                      }
                    >
                      {selectedTour
                        ? lang === "en" && selectedTour.name_en
                          ? selectedTour.name_en
                          : selectedTour.name
                        : "Tur seçin"}
                    </Field>
                    <Popover
                      open={open === "tour"}
                      onClose={close}
                      anchor="left"
                      width={420}
                    >
                      <TourPicker
                        tours={tours}
                        selected={selectedTour}
                        onPick={setSelectedTour}
                        onClose={close}
                        lang={lang}
                      />
                    </Popover>
                  </div>

                  {/* DATE */}
                  <div className="relative lg:col-span-4">
                    <Field
                      icon={<IconCalendar size={18} />}
                      label="Tarih"
                      onClick={() => setOpen(open === "tdate" ? null : "tdate")}
                      active={open === "tdate"}
                      hint={date.toLocaleTimeString("tr-TR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      divider
                    >
                      {fmtDate(date)}
                    </Field>
                    <Popover
                      open={open === "tdate"}
                      onClose={close}
                      anchor="right"
                      width={360}
                    >
                      <DateTimePicker
                        value={date}
                        onChange={setDate}
                        onClose={close}
                      />
                    </Popover>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Footer: price + CTA ── */}
          <div className="border-t border-black/[0.06] mt-2 px-6 py-5 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex items-center gap-6 flex-1">
              {mode === "transfer" && (
                <>
                  <div>
                    <div className="text-[10px] tracking-[0.22em] uppercase text-black/45">
                      {minPrice ? "Başlangıç fiyatı" : "Ücretsiz iptal"}
                    </div>
                    <div className="flex items-baseline gap-2 mt-0.5">
                      {minPrice ? (
                        <>
                          <span className="text-[26px] font-light text-[#0A0A0B] tracking-tight">
                            {symbol}
                            {minPrice.toLocaleString("tr-TR", {
                              maximumFractionDigits: 0,
                            })}
                          </span>
                          <span className="text-[11px] text-black tracking-[0.18em] uppercase">
                            Her şey dahil
                          </span>
                        </>
                      ) : (
                        <span className="text-[14px] text-black font-light">
                          {pickup && dest
                            ? "Bu rota için fiyat listesi yükleniyor..."
                            : "Rota seçin, fiyatı görün"}
                        </span>
                      )}
                    </div>
                  </div>
                  {minPrice && (
                    <>
                      <div className="hidden md:block w-px h-8 bg-black" />
                      <div className="hidden md:block">
                        <div className="text-[10px] tracking-[0.22em] uppercase text-black/45">
                          Dahil
                        </div>
                        <div className="text-[12px] text-black/65 mt-1 font-light">
                          Karşılama · Uçuş takibi · 60 dk bekleme
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}

              {mode === "tour" && selectedTour && (
                <div>
                  <div className="text-[10px] tracking-[0.22em] uppercase text-black/45">
                    Kişi başı fiyat
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-[26px] font-light text-[#0A0A0B] tracking-tight">
                      {symbol}
                      {(tourPrice ?? 0).toLocaleString("tr-TR", {
                        maximumFractionDigits: 0,
                      })}
                    </span>
                    <span className="text-[11px] text-black/45 tracking-[0.18em] uppercase">
                      kişi başı
                    </span>
                  </div>
                </div>
              )}

              {mode === "tour" && !selectedTour && (
                <div className="text-[14px] text-black/55 font-light">
                  Yukarıdan bir tur seçin
                </div>
              )}
            </div>

            <PremiumCTA
              onClick={handleSearch}
              disabled={mode === "transfer" ? !transferReady : !tourReady}
              label={mode === "transfer" ? "Araç Ara" : "Turu Rezerve Et"}
            />
          </div>
        </div>

        {/* Trust strip */}
        <div className="mt-5 px-2 flex flex-wrap items-center justify-between gap-3 text-[11px] tracking-[0.22em] uppercase text-black">
          <div className="flex items-center gap-6">
            <span>VIP Transfer · İstanbul</span>
            <span className="hidden md:inline">7/24 Destek</span>
            <span className="hidden lg:inline">TÜRSAB Üyesi</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4FAA5C] shadow-[0_0_8px_#4FAA5C]" />
            <span>Hemen müsait araçlar var</span>
          </div>
        </div>
      </div>
    </div>
  );
}
