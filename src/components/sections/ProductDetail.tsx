"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Gift,
  Info,
  MapPin,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import Thumb from "@/components/ui/Thumb";
import RelatedProductsSection from "@/components/sections/RelatedProductsSection";
import type { PackageDTO, ProductDetailDTO } from "@/types";
import { getProduct } from "@/app/actions/catalog";
import { pickLang } from "@/lib/content";
import { SERVICE_SLUG_KEYS } from "@/lib/serviceLabels";
import { useLocale } from "@/components/providers/LocaleProvider";
import { useAccountOverview } from "@/components/providers/AccountProvider";

const TIME_SLOTS = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
  "21:00", "22:00",
];

function defaultDate(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function DirectionLabel({ direction }: { direction: string }) {
  const { t } = useLocale();
  if (direction === "arrival") return <span>{t("product.arrival")}</span>;
  if (direction === "departure") return <span>{t("product.departure")}</span>;
  return <span>{t("product.bothDirections")}</span>;
}

function LeadTimeLabel({ hours, days }: { hours: number; days: number }) {
  const { t } = useLocale();
  if (days > 0) return <span>{t("product.leadTimeDays", { n: days, plural: days > 1 ? "s" : "" })}</span>;
  if (hours > 0) return <span>{t("product.leadTimeHours", { n: hours, plural: hours > 1 ? "s" : "" })}</span>;
  return <span>{t("product.availableNow")}</span>;
}

/**
 * Product detail page — Bento gallery, sticky section tabs, facilities,
 * location, rules, expandable about, FAQ accordion, inline schedule bar +
 * package booking cards, and related products.
 */
export default function ProductDetail({ lineSlug }: { lineSlug: string }) {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { t, lang, formatMoney } = useLocale();
  const { overview: account } = useAccountOverview();

  const [product, setProduct] = useState<ProductDetailDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("general-info");
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [galleryOpen, setGalleryOpen] = useState(false);

  // Schedule state for booking
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("09:00");
  const [qty, setQty] = useState(1);
  const [dateError, setDateError] = useState(false);

  useEffect(() => {
    setLoading(true);
    getProduct(slug).then((data) => {
      setProduct(data);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <Container className="py-10">
        <div className="animate-pulse space-y-5">
          <div className="h-5 w-64 rounded bg-canvas" />
          <div className="grid h-72 gap-2 md:grid-cols-4">
            <div className="rounded-xl bg-canvas md:col-span-2 md:row-span-2" />
            <div className="hidden rounded-xl bg-canvas md:block" />
            <div className="hidden rounded-xl bg-canvas md:block" />
            <div className="hidden rounded-xl bg-canvas md:block" />
            <div className="hidden rounded-xl bg-canvas md:block" />
          </div>
          <div className="h-12 rounded-xl bg-canvas" />
          <div className="h-48 rounded-xl bg-canvas" />
        </div>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container className="py-10">
        <div className="rounded-xl border border-line bg-canvas p-8 text-center">
          <p className="text-lg font-semibold text-ink">{t("product.notFoundTitle")}</p>
          <p className="mt-2 text-sm text-muted">{t("product.notFoundDesc")}</p>
          <Link
            href={`/${lineSlug}`}
            className="mt-4 inline-block rounded-xl bg-brand px-6 py-2 text-sm font-bold text-white hover:bg-brand-dark"
          >
            {t("product.backTo", { line: lineSlug })}
          </Link>
        </div>
      </Container>
    );
  }

  const title = pickLang(product.title, product.titleId, lang);
  const typeLabel = pickLang(product.typeLabel, product.typeLabelId, lang);
  const placeLabel = pickLang(product.placeLabel, product.placeLabelId, lang);
  const description = pickLang(product.description, product.descriptionId, lang);
  const ribbon = product.ribbon ? pickLang(product.ribbon, product.ribbonId, lang) : undefined;
  const durationLabel = product.durationLabel
    ? pickLang(product.durationLabel, product.durationLabelId, lang)
    : undefined;

  const requirements =
    lang === "id" && product.requirementsId?.length
      ? product.requirementsId
      : product.requirements;
  const included =
    lang === "id" && product.includedId?.length ? product.includedId : product.included;
  const notIncluded =
    lang === "id" && product.notIncludedId?.length
      ? product.notIncludedId
      : product.notIncluded;

  // Build gallery array from Media, falling back to product.imageUrl
  const gallery: { url: string; alt: string | null; credit: string | null }[] =
    product.photos && product.photos.length > 0
      ? product.photos
      : product.imageUrl
        ? [{ url: product.imageUrl, alt: title, credit: null }]
        : [];

  const minDate = new Date().toISOString().slice(0, 10);

  const sectionTabs = [
    { id: "general-info", label: lang === "id" ? "Info Umum" : "General Info" },
    { id: "reviews", label: lang === "id" ? "Ulasan" : "Reviews" },
    { id: "facilities", label: lang === "id" ? "Fasilitas" : "Facilities" },
    { id: "location", label: lang === "id" ? "Lokasi" : "Location" },
    { id: "rules", label: lang === "id" ? "Aturan & Syarat" : "Rules" },
    { id: "about", label: lang === "id" ? "Tentang" : "About" },
    { id: "packages", label: lang === "id" ? "Paket & Harga" : "Packages & Price" },
  ];

  const scrollToSection = (id: string) => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  function handleBookPackage(pkg?: PackageDTO) {
    if (!date) {
      setDateError(true);
      document.getElementById("packages")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setDateError(false);

    if (lineSlug === "evoa") {
      const qs = new URLSearchParams({ date });
      if (pkg) qs.set("pkg", pkg.id);
      router.push(`/evoa/apply?${qs.toString()}`);
      return;
    }

    const qs = new URLSearchParams({
      date,
      time: time || "09:00",
      adult: String(qty),
    });
    if (pkg) qs.set("pkg", pkg.id);
    router.push(`/booking/${product!.slug}?${qs.toString()}`);
  }

  const faqs =
    lang === "id"
      ? [
          {
            q: `Kapan batas waktu pemesanan untuk ${title}?`,
            a:
              product.leadTimeDays > 0
                ? `Pemesanan minimal ${product.leadTimeDays} hari sebelum jadwal layanan.`
                : product.leadTimeHours > 0
                  ? `Pemesanan minimal ${product.leadTimeHours} jam sebelum jadwal layanan.`
                  : "Tersedia untuk pemesanan langsung (selama slot tersedia).",
          },
          {
            q: `Di mana lokasi layanan ${title}?`,
            a: placeLabel
              ? `Layanan tersedia di ${placeLabel}${product.airportCode ? ` (${product.airportCode})` : ""}.`
              : "Detail titik temu akan dikirimkan setelah pemesanan terkonfirmasi.",
          },
          {
            q: "Apa saja dokumen atau persyaratan yang perlu disiapkan?",
            a:
              requirements.length > 0
                ? requirements.join(" • ")
                : "Siapkan kode booking / e-voucher dan identitas diri (paspor/KTP) yang masih berlaku.",
          },
          {
            q: "Bagaimana cara mengubah jadwal atau membatalkan pesanan?",
            a: "Anda dapat menghubungi tim customer service kami melalui halaman Bantuan atau WhatsApp resmi dengan menyertakan kode booking Anda.",
          },
        ]
      : [
          {
            q: `What is the booking lead time for ${title}?`,
            a:
              product.leadTimeDays > 0
                ? `Please book at least ${product.leadTimeDays} day(s) before your service date.`
                : product.leadTimeHours > 0
                  ? `Please book at least ${product.leadTimeHours} hour(s) before your service time.`
                  : "Available for immediate booking.",
          },
          {
            q: `Where does ${title} take place?`,
            a: placeLabel
              ? `This service operates at ${placeLabel}${product.airportCode ? ` (${product.airportCode})` : ""}.`
              : "Exact meeting point details will be shared upon confirmation.",
          },
          {
            q: "What requirements or documents do I need?",
            a:
              requirements.length > 0
                ? requirements.join(" • ")
                : "Please bring your booking e-voucher and a valid passport/ID.",
          },
          {
            q: "Can I reschedule or cancel my booking?",
            a: "Please reach out to our support team via the Help page or official WhatsApp with your booking code.",
          },
        ];

  const lowestPkgUsd =
    product.packages.length > 0
      ? Math.min(...product.packages.map((p) => p.adultUsd ?? p.unitUsd ?? product.fromUsd))
      : product.fromUsd;

  return (
    <Container className="py-6 md:py-8">
      {/* Breadcrumb */}
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-brand">
          {t("product.home")}
        </Link>
        <span>›</span>
        <Link
          href={`/${lineSlug}`}
          className={
            SERVICE_SLUG_KEYS[lineSlug]
              ? "hover:text-brand"
              : "capitalize hover:text-brand"
          }
        >
          {SERVICE_SLUG_KEYS[lineSlug]
            ? t(SERVICE_SLUG_KEYS[lineSlug])
            : lineSlug.replace("-", " ")}
        </Link>
        {placeLabel && (
          <>
            <span>›</span>
            <span>{placeLabel}</span>
          </>
        )}
        <span>›</span>
        <span className="font-medium text-ink">{title}</span>
      </nav>

      {/* Bento Photo Gallery */}
      <div className="relative mb-5 overflow-hidden rounded-2xl">
        {gallery.length >= 3 ? (
          <div className="grid h-64 gap-1.5 sm:h-80 md:grid-cols-4 md:grid-rows-2">
            <div className="relative overflow-hidden md:col-span-2 md:row-span-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={gallery[0].url}
                alt={gallery[0].alt ?? title}
                className="h-full w-full object-cover"
              />
            </div>
            {gallery.slice(1, 5).map((img, i) => (
              <div key={img.url + i} className="relative hidden overflow-hidden md:block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={img.alt ?? title}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        ) : gallery.length > 0 ? (
          <div className="h-64 w-full overflow-hidden rounded-2xl md:h-96">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={gallery[0].url}
              alt={gallery[0].alt ?? title}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <Thumb tone={product.tone} className="h-64 w-full rounded-2xl md:h-96" />
        )}

        {gallery.length > 1 && (
          <button
            type="button"
            onClick={() => setGalleryOpen(true)}
            className="absolute bottom-3 right-3 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:bg-black/85"
          >
            {lang === "id" ? `Lihat semua foto (${gallery.length})` : `See all photos (${gallery.length})`}
          </button>
        )}
      </div>

      {/* Login Benefit Banner */}
      {!account && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-pink-200 bg-pink-50/70 px-4 py-3">
          <div className="flex items-center gap-2.5 text-sm text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pink-100 text-pink-600">
              <Gift width={16} height={16} />
            </span>
            <span className="font-medium">
              {lang === "id"
                ? "Masuk untuk menikmati poin loyalitas & kemudahan kelola pesanan!"
                : "Log in to enjoy loyalty points and easy booking management!"}
            </span>
          </div>
          <Link
            href="/login"
            className="rounded-lg border border-line bg-white px-4 py-1.5 text-xs font-bold text-ink shadow-xs transition-colors hover:bg-canvas"
          >
            {t("header.signIn")}
          </Link>
        </div>
      )}

      {/* Sticky Anchor Navigation Tabs */}
      <div className="sticky top-0 z-20 -mx-4 mb-6 border-b border-line bg-white/95 px-4 backdrop-blur-sm sm:-mx-6 sm:px-6">
        <div className="no-scrollbar flex gap-6 overflow-x-auto">
          {sectionTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => scrollToSection(tab.id)}
                className={`whitespace-nowrap border-b-2 py-3.5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-brand text-brand"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* General Info Header */}
      <section id="general-info" className="scroll-mt-20 border-b border-line pb-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {typeLabel && <Badge variant="soft">{typeLabel}</Badge>}
              {ribbon && <Badge variant="danger">{ribbon}</Badge>}
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                <ShieldCheck width={12} height={12} />
                {lang === "id" ? "Mitra Terverifikasi" : "Verified Service"}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
              {title}
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-sm text-muted">
              {product.rating != null && (
                <span className="inline-flex items-center gap-1 font-semibold text-ink">
                  <Star width={15} height={15} className="fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}/5
                  {product.reviews != null && (
                    <span className="font-normal text-muted">
                      ({product.reviews} {lang === "id" ? "ulasan" : "reviews"})
                    </span>
                  )}
                </span>
              )}
              {placeLabel && (
                <span className="inline-flex items-center gap-1">
                  <MapPin width={14} height={14} className="text-brand" />
                  {placeLabel}
                  {product.airportCode ? ` (${product.airportCode})` : ""}
                </span>
              )}
            </div>
          </div>

          {/* Right Price Summary + CTA */}
          <div className="flex shrink-0 flex-col items-start md:items-end">
            <span className="text-xs text-muted">
              {lang === "id" ? "Mulai dari" : "Starts from"}
            </span>
            <p className="text-2xl font-extrabold text-danger">
              {formatMoney(lowestPkgUsd)}
            </p>
            <button
              type="button"
              onClick={() => scrollToSection("packages")}
              className="mt-2.5 rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark"
            >
              {lang === "id" ? "Pilih Paket" : "See packages"}
            </button>
          </div>
        </div>

        {/* Highlights row ("The Fun Awaits" style) */}
        <div className="mt-6">
          <h2 className="mb-3 text-base font-bold text-ink">
            {lang === "id" ? "Keunggulan Layanan" : "Service Highlights"}
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="flex items-start gap-3 rounded-xl border border-line bg-canvas/50 p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Plane width={18} height={18} />
              </span>
              <div>
                <p className="text-xs font-bold text-ink">
                  {lang === "id" ? "Arah Layanan" : "Service Direction"}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  <DirectionLabel direction={product.direction} />
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-line bg-canvas/50 p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Clock width={18} height={18} />
              </span>
              <div>
                <p className="text-xs font-bold text-ink">
                  {lang === "id" ? "Waktu Proses / Lead Time" : "Processing Lead Time"}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  <LeadTimeLabel hours={product.leadTimeHours} days={product.leadTimeDays} />
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-line bg-canvas/50 p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Sparkles width={18} height={18} />
              </span>
              <div>
                <p className="text-xs font-bold text-ink">
                  {durationLabel
                    ? lang === "id"
                      ? "Durasi Layanan"
                      : "Duration"
                    : lang === "id"
                      ? "Konfirmasi Cepat"
                      : "Instant Booking"}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {durationLabel ??
                    (lang === "id"
                      ? "E-voucher resmi terbit setelah pembayaran"
                      : "Official e-voucher issued after payment")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="scroll-mt-20 border-b border-line py-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">
            {lang === "id" ? "Ulasan Tamu" : "Guest Reviews"}
          </h2>
          {product.rating != null && (
            <div className="flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand">
              <Star width={13} height={13} className="fill-brand text-brand" />
              {product.rating.toFixed(1)} / 5
            </div>
          )}
        </div>

        {product.reviewsList && product.reviewsList.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {product.reviewsList.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-line bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-ink">{rev.userName}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500">
                    <Star width={12} height={12} className="fill-amber-400 text-amber-400" />
                    {rev.rating}.0
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{rev.body}</p>
                <p className="mt-2 text-[11px] text-muted/70">{rev.createdAt}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted">
            {lang === "id"
              ? "Belum ada ulasan tertulis untuk layanan ini."
              : "No written reviews yet for this service."}
          </p>
        )}
      </section>

      {/* Popular Facilities & Included */}
      <section id="facilities" className="scroll-mt-20 border-b border-line py-8">
        <h2 className="text-lg font-extrabold text-ink">
          {lang === "id" ? "Fasilitas & Yang Termasuk" : "Popular Facilities & Included"}
        </h2>

        {product.amenities && product.amenities.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {product.amenities.map((label) => (
              <div
                key={label}
                className="flex items-center gap-2 text-sm text-ink"
              >
                <Check width={16} height={16} className="shrink-0 text-brand" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        )}

        {included.length > 0 && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {included.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-2.5 rounded-xl bg-canvas/60 px-3.5 py-2.5 text-sm text-ink"
              >
                <Check width={16} height={16} className="mt-0.5 shrink-0 text-success" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        )}

        {(!product.amenities || product.amenities.length === 0) && included.length === 0 && (
          <p className="mt-3 text-sm text-muted">{t("product.none")}</p>
        )}
      </section>

      {/* Location Section */}
      <section id="location" className="scroll-mt-20 border-b border-line py-8">
        <h2 className="text-lg font-extrabold text-ink">
          {lang === "id" ? "Lokasi Layanan" : "Location"}
        </h2>
        <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-line bg-canvas/40 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <MapPin width={20} height={20} />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {placeLabel || (lang === "id" ? "Lokasi Sesuai Jadwal" : "Scheduled Service Location")}
                {product.airportCode ? ` (${product.airportCode})` : ""}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {product.countryName ? `${product.countryName} · ` : ""}
                <DirectionLabel direction={product.direction} />
              </p>
            </div>
          </div>
          {typeLabel && (
            <Badge variant="soft" className="self-start sm:self-center">
              {typeLabel}
            </Badge>
          )}
        </div>
      </section>

      {/* Rules & Requirements Section */}
      <section id="rules" className="scroll-mt-20 border-b border-line py-8">
        <h2 className="text-lg font-extrabold text-ink">
          {lang === "id" ? "Aturan & Persyaratan Layanan" : "Service Rules & Requirements"}
        </h2>

        {/* Announcement / Lead time box */}
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-4">
          <Info width={18} height={18} className="mt-0.5 shrink-0 text-rose-600" />
          <div className="text-xs leading-relaxed text-ink">
            <p className="font-bold text-rose-800">
              {lang === "id" ? "Informasi Penting Pemesanan" : "Important Booking Notice"}
            </p>
            <p className="mt-1 text-muted">
              <LeadTimeLabel hours={product.leadTimeHours} days={product.leadTimeDays} />
              {" · "}
              <DirectionLabel direction={product.direction} />
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {requirements.length > 0 && (
            <div>
              <h3 className="mb-2.5 text-sm font-bold text-ink">
                {t("product.requirements")}
              </h3>
              <ul className="space-y-2 text-sm text-muted">
                {requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {notIncluded.length > 0 && (
            <div>
              <h3 className="mb-2.5 text-sm font-bold text-ink">
                {t("product.notIncluded")}
              </h3>
              <ul className="space-y-2 text-sm text-muted">
                {notIncluded.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <X width={15} height={15} className="mt-0.5 shrink-0 text-danger" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* About & FAQ Section */}
      <section id="about" className="scroll-mt-20 border-b border-line py-8">
        {description && (
          <div className="mb-8">
            <h2 className="mb-2.5 text-lg font-extrabold text-ink">
              {lang === "id" ? `Tentang ${title}` : `About ${title}`}
            </h2>
            <p
              className={`text-sm leading-relaxed text-muted ${
                !aboutExpanded ? "line-clamp-3" : ""
              }`}
            >
              {description}
            </p>
            {description.length > 180 && (
              <button
                type="button"
                onClick={() => setAboutExpanded((v) => !v)}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
              >
                {aboutExpanded
                  ? lang === "id"
                    ? "Tampilkan lebih sedikit"
                    : "See less"
                  : lang === "id"
                    ? "Lihat selengkapnya"
                    : "See more"}
                <ChevronDown
                  width={14}
                  height={14}
                  className={`transition-transform ${aboutExpanded ? "rotate-180" : ""}`}
                />
              </button>
            )}
          </div>
        )}

        <div>
          <h2 className="mb-3 text-lg font-extrabold text-ink">
            {lang === "id" ? "Pertanyaan yang Sering Diajukan" : "Frequently Asked Questions"}
          </h2>
          <div className="divide-y divide-line rounded-2xl border border-line bg-white">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink hover:bg-canvas/40"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      width={16}
                      height={16}
                      className={`shrink-0 text-muted transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-muted">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Packages & Price + Inline Schedule Bar */}
      <section id="packages" className="scroll-mt-20 py-8">
        <h2 className="text-xl font-extrabold text-ink">
          {lang === "id" ? "Paket & Harga" : "Packages & Price"}
        </h2>

        {/* Schedule Bar (Date, Time, Guests) */}
        <div className="mt-4 rounded-2xl border border-line bg-canvas/50 p-4 shadow-xs">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="detail-date"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink"
              >
                <Calendar width={13} height={13} className="text-brand" />
                {lang === "id" ? "Tanggal Layanan" : "Service Date"}
              </label>
              <input
                id="detail-date"
                type="date"
                min={minDate}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (e.target.value) setDateError(false);
                }}
                className={`h-11 w-full rounded-xl border bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-brand ${
                  dateError ? "border-danger" : "border-line"
                }`}
              />
              {dateError && (
                <p className="mt-1 text-xs text-danger">
                  {lang === "id" ? "Silakan pilih tanggal." : "Please select a date."}
                </p>
              )}
            </div>

            {lineSlug !== "evoa" && (
              <div>
                <label
                  htmlFor="detail-time"
                  className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink"
                >
                  <Clock width={13} height={13} className="text-brand" />
                  {lang === "id" ? "Jam Layanan" : "Service Time"}
                </label>
                <select
                  id="detail-time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink outline-none transition-colors focus:border-brand"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Users width={13} height={13} className="text-brand" />
                {lang === "id" ? "Jumlah Tamu" : "Guests"}
              </label>
              <div className="flex h-11 items-center justify-between rounded-xl border border-line bg-white px-3">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-sm font-bold text-ink hover:bg-canvas"
                >
                  −
                </button>
                <span className="text-sm font-bold text-ink">
                  {qty} {lang === "id" ? "tamu" : qty > 1 ? "guests" : "guest"}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-sm font-bold text-ink hover:bg-canvas"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Package Cards */}
        <div className="mt-5 space-y-4">
          {product.packages.length > 0 ? (
            product.packages.map((pkg) => {
              const pkgLabel = pickLang(pkg.label, pkg.labelId, lang);
              const pkgDesc = pkg.description
                ? pickLang(pkg.description, pkg.descriptionId, lang)
                : "";
              const unitPrice = pkg.adultUsd ?? pkg.unitUsd ?? product.fromUsd;
              const total = unitPrice * qty;
              const hasPromo = pkg.fromUsd != null && pkg.fromUsd > unitPrice;

              return (
                <div
                  key={pkg.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-white p-5 shadow-xs transition-colors hover:border-brand/40 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-ink">{pkgLabel}</h3>
                      {hasPromo && (
                        <Badge variant="danger">
                          {lang === "id" ? "Promo" : "Deal"}
                        </Badge>
                      )}
                    </div>

                    {pkgDesc && (
                      <p className="mt-1 text-xs leading-relaxed text-muted">{pkgDesc}</p>
                    )}

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-muted">
                      <span>
                        {pkg.unitKind === "per_pax"
                          ? lang === "id"
                            ? "Harga per orang"
                            : "Per person"
                          : lang === "id"
                            ? "Harga per unit"
                            : "Per unit"}
                      </span>
                      {pkg.durationHours ? (
                        <span>· {pkg.durationHours} {lang === "id" ? "jam" : "hrs"}</span>
                      ) : null}
                      {pkg.childUsd != null && (
                        <span>
                          · {lang === "id" ? "Anak" : "Child"}: {formatMoney(pkg.childUsd)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-start gap-2 border-t border-line pt-4 md:items-end md:border-t-0 md:pt-0">
                    {hasPromo && (
                      <span className="text-xs text-muted line-through">
                        {formatMoney(pkg.fromUsd! * qty)}
                      </span>
                    )}
                    <div className="text-left md:text-right">
                      <p className="text-xl font-extrabold text-danger">
                        {formatMoney(total)}
                      </p>
                      <p className="text-[11px] text-muted">
                        {formatMoney(unitPrice)} × {qty}{" "}
                        {lang === "id" ? "tamu" : qty > 1 ? "guests" : "guest"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBookPackage(pkg)}
                      className="w-full rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark md:w-auto"
                    >
                      {lang === "id" ? "Pesan" : "Book"}
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-ink">{title}</h3>
                <p className="mt-1 text-xl font-extrabold text-danger">
                  {formatMoney(product.fromUsd * qty)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleBookPackage(undefined)}
                className="w-full rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark sm:w-auto"
              >
                {lang === "id" ? "Pesan Sekarang" : "Book Now"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      <RelatedProductsSection lineSlug={lineSlug} excludeSlug={product.slug} />

      {/* Photo Gallery Modal */}
      {galleryOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setGalleryOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">{title}</h3>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                className="rounded-full p-1.5 text-muted hover:bg-canvas hover:text-ink"
              >
                <X width={18} height={18} />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {gallery.map((img, i) => (
                <div key={img.url + i} className="overflow-hidden rounded-xl bg-canvas">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.alt ?? title}
                    className="h-60 w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Container>
  );
}
