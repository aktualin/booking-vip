"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DOMPurify from "dompurify";
import {
  BadgeCheck,
  Calendar,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  Fuel,
  Luggage,
  MessageCircle,
  RefreshCcw,
  Settings2,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import Container from "@/components/ui/Container";
import Thumb from "@/components/ui/Thumb";
import RelatedProductsSection from "@/components/sections/RelatedProductsSection";
import { useLocale } from "@/components/providers/LocaleProvider";
import type {
  TransportDetailDTO,
  TransportSpec,
} from "@/app/actions/transport";
import TransportPackages from "./TransportPackages";

export type TransportDetailSearch = {
  date?: string;
  time?: string;
  returnDate?: string;
  returnTime?: string;
  totalDays?: string;
  driverOption?: string;
};

/** The icon of one spec, by its stable key. */
function SpecIcon({ specKey }: { specKey: string }) {
  const props = { width: 16, height: 16, className: "shrink-0 text-muted" };
  switch (specKey) {
    case "luggage":
      return <Luggage {...props} />;
    case "passengers":
      return <Users {...props} />;
    case "clean":
      return <BadgeCheck {...props} />;
    case "driver_language":
      return <MessageCircle {...props} />;
    case "transmission":
      return <Settings2 {...props} />;
    case "fuel":
      return <Fuel {...props} />;
    case "electric":
      return <Zap {...props} />;
    case "year":
      return <Calendar {...props} />;
    default:
      return <BadgeCheck {...props} />;
  }
}

/**
 * The vehicle detail — photo carousel, vendor card, sanitized description,
 * booking rules, the selectable rental packages and the sticky total bar
 * that carries the chosen package into the booking wizard.
 */
const TIME_SLOTS = [
  "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00",
];

function tomorrowDate(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

export default function TransportDetailClient({
  detail,
  search,
}: {
  detail: TransportDetailDTO;
  search: TransportDetailSearch;
}) {
  const router = useRouter();
  const { formatMoney, t, lang } = useLocale();

  const [selectedId, setSelectedId] = useState<string>(
    detail.packages[0]?.id ?? "",
  );
  const selected =
    detail.packages.find((pkg) => pkg.id === selectedId) ?? detail.packages[0];

  const [date, setDate] = useState<string>(search.date || tomorrowDate());
  const [time, setTime] = useState<string>(search.time || "09:00");
  const [days, setDays] = useState<number>(
    Math.max(1, Number(search.totalDays) || 1),
  );
  const [dateError, setDateError] = useState(false);

  const minDate = new Date().toISOString().slice(0, 10);
  const estimatedUsd = selected ? (selected.unitUsdCents / 100) * days : 0;

  function handleBook() {
    if (!selected) return;
    if (!date) {
      setDateError(true);
      return;
    }
    setDateError(false);
    const qs = new URLSearchParams({
      vehicle: `${detail.slug}::${selected.id}`,
      date,
      time: time || "09:00",
      days: String(days),
      driverOption: detail.driverOption,
    });
    router.push(`/transport/booking?${qs.toString()}`);
  }

  // DOMPurify needs a DOM, so sanitizing during SSR throws and forces a
  // client-render fallback. Render a tag-stripped plain-text version on the
  // server and on the first client render (hydration matches), then swap in
  // the sanitized HTML once mounted.
  const plainDescription = useMemo(
    () => detail.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    [detail.description],
  );
  const [safeDescription, setSafeDescription] = useState<string | null>(null);
  useEffect(() => {
    setSafeDescription(DOMPurify.sanitize(detail.description));
  }, [detail.description]);

  const withDriver = detail.driverOption !== "without_driver";

  return (
    <div>
      <Container className="space-y-10 py-6 md:py-8">
        {/* Photo carousel */}
        <PhotoCarousel photos={detail.photos} title={detail.title} tone={detail.tone} />

        {/* Vehicle + vendor */}
        <section>
          <h2 className="text-[20px] font-bold tracking-[-0.01em] text-ink">
            {t("transport.detailHeading")}
          </h2>
          <div className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white sm:h-36 sm:w-52">
                {detail.photos[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={detail.photos[0].url}
                    alt={detail.photos[0].alt ?? detail.title}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <Thumb tone={detail.tone} className="h-full w-full" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-muted">
                  {withDriver ? t("transport.withDriver") : t("transport.withoutDriver")}
                </p>
                <h3 className="mt-0.5 text-[17px] font-bold text-ink">{detail.title}</h3>
                {detail.vendor ? (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[12px] text-muted">
                    <Car width={14} height={14} className="text-brand" />
                    {detail.vendor}
                  </p>
                ) : null}

                {/* Stock state — sold out disables the booking CTA below. */}
                <p className="mt-2">
                  {detail.availableStock <= 0 ? (
                    <span className="inline-flex items-center rounded-md bg-danger px-2 py-0.5 text-[11px] font-bold text-white">
                      {t("transport.soldOut")}
                    </span>
                  ) : (
                    <span className="text-[12px] font-medium text-muted">
                      {t("transport.stockLeft", { n: detail.availableStock })}
                    </span>
                  )}
                </p>

                {/* Spec grid */}
                <div className="mt-4 grid gap-x-8 sm:grid-cols-2">
                  {detail.specs.map((spec: TransportSpec) => (
                    <div
                      key={spec.key}
                      className="flex items-center gap-2.5 border-b border-dashed border-line py-2.5 text-[13px] text-ink"
                    >
                      <SpecIcon specKey={spec.key} />
                      {spec.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sanitized HTML description (plain text until mounted) */}
            {safeDescription === null ? (
              plainDescription ? (
                <div className="transport-description mt-5 border-t border-line pt-4 text-[13px] leading-relaxed text-muted">
                  {plainDescription}
                </div>
              ) : null
            ) : safeDescription.trim() ? (
              <div
                className="transport-description mt-5 border-t border-line pt-4 text-[13px] leading-relaxed text-muted"
                dangerouslySetInnerHTML={{ __html: safeDescription }}
              />
            ) : null}
          </div>
        </section>

        {/* Important notes */}
        <section>
          <h2 className="text-[20px] font-bold tracking-[-0.01em] text-ink">
            {t("transport.importantHeading")}
          </h2>
          <div className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-[13px] text-ink">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-canvas text-muted">
                  <Clock width={15} height={15} />
                </span>
                <span>
                  <strong>
                    {t("transport.ruleUsage", {
                      n: detail.packages[0]?.durationHours ?? 12,
                    })}
                  </strong>{" "}
                  {t("transport.ruleUsageNote")}
                </span>
              </li>
              <li className="flex items-start gap-3 text-[13px] text-ink">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-canvas text-muted">
                  <UserCheck width={15} height={15} />
                </span>
                <span>
                  {t("transport.ruleConfirm", { n: detail.rules.minLeadHours })}
                </span>
              </li>
              <li className="flex items-start gap-3 text-[13px] text-ink">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-canvas text-muted">
                  <RefreshCcw width={15} height={15} />
                </span>
                <span>{t("transport.ruleRefund")}</span>
              </li>
            </ul>
            <Link
              href="/transport/terms"
              className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[13px] font-semibold text-brand hover:underline"
            >
              {t("transport.termsLink")}
              <ChevronRight width={16} height={16} />
            </Link>
          </div>
        </section>

        {/* Packages + excluded costs */}
        <TransportPackages
          packages={detail.packages}
          selectedId={selected?.id ?? ""}
          onSelect={setSelectedId}
          formatMoney={formatMoney}
        />

        {/* Booking date/time + Order CTA */}
        {selected ? (
          <section className="rounded-2xl border border-line bg-white p-5 shadow-sm md:p-6">
            <h2 className="text-[18px] font-bold text-ink">
              {lang === "id" ? "Jadwal & Pemesanan" : "Schedule & Booking"}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="transport-date"
                  className="mb-1.5 block text-xs font-semibold text-ink"
                >
                  {lang === "id" ? "Tanggal Mulai" : "Start Date"}
                </label>
                <input
                  id="transport-date"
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
                {dateError ? (
                  <p className="mt-1 text-xs text-danger">
                    {lang === "id" ? "Silakan pilih tanggal." : "Please select a date."}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="transport-time"
                  className="mb-1.5 block text-xs font-semibold text-ink"
                >
                  {lang === "id" ? "Jam Jemput" : "Pickup Time"}
                </label>
                <select
                  id="transport-time"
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

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  {lang === "id" ? "Durasi (Hari)" : "Duration (Days)"}
                </label>
                <div className="flex h-11 items-center justify-between rounded-xl border border-line px-3">
                  <button
                    type="button"
                    onClick={() => setDays((d) => Math.max(1, d - 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-sm font-bold text-ink hover:bg-canvas"
                  >
                    −
                  </button>
                  <span className="text-sm font-bold text-ink">
                    {days} {lang === "id" ? "hari" : days > 1 ? "days" : "day"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDays((d) => d + 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-sm font-bold text-ink hover:bg-canvas"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-line pt-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs text-muted">
                  {selected.label} · {days} {lang === "id" ? "hari" : days > 1 ? "days" : "day"}
                </p>
                <p className="text-xl font-extrabold text-ink">
                  {formatMoney(estimatedUsd)}
                </p>
              </div>
              <button
                type="button"
                disabled={detail.availableStock <= 0}
                onClick={handleBook}
                className="w-full rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {detail.availableStock <= 0
                  ? t("transport.soldOut")
                  : lang === "id"
                    ? "Pesan Sekarang"
                    : "Order Now"}
              </button>
            </div>
          </section>
        ) : null}

        <RelatedProductsSection lineSlug="transport" excludeSlug={detail.slug} />
      </Container>

    </div>
  );
}

/** The photo gallery — arrows + dots, gradient placeholder when empty. */
function PhotoCarousel({
  photos,
  title,
  tone,
}: {
  photos: { url: string; alt: string | null; credit: string | null }[];
  title: string;
  tone: string;
}) {
  const [index, setIndex] = useState(0);
  const count = photos.length;
  const current = photos[index];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      <div className="flex h-64 items-center justify-center bg-white md:h-96">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current.url}
            alt={current.alt ?? title}
            className="h-full w-full object-contain"
          />
        ) : (
          <Thumb tone={tone} className="h-full w-full" />
        )}
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => setIndex((i) => (i - 1 + count) % count)}
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-ink shadow-sm transition-colors hover:bg-canvas"
          >
            <ChevronLeft width={18} height={18} />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => setIndex((i) => (i + 1) % count)}
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-ink shadow-sm transition-colors hover:bg-canvas"
          >
            <ChevronRight width={18} height={18} />
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {photos.map((photo, i) => (
              <button
                key={photo.url}
                type="button"
                aria-label={`Photo ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-5 bg-brand" : "w-2 bg-line"
                }`}
              />
            ))}
          </div>
        </>
      ) : null}

      {current?.credit ? (
        <p className="absolute bottom-3 right-3 rounded bg-white/85 px-2 py-0.5 text-[10px] text-muted">
          {current.credit}
        </p>
      ) : null}
    </div>
  );
}