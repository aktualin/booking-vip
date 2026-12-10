"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import Container from "@/components/ui/Container";
import Popover from "@/components/ui/Popover";
import PaxPopover, {
  DEFAULT_PAX,
  formatPaxSummary,
  type PaxCounts,
} from "@/components/ui/PaxPopover";
import DateTimePopover from "@/components/ui/DateTimePopover";
import {
  ChevronDown,
  SearchIcon,
  SwapIcon,
  TicketIcon,
} from "@/components/icons";
import { Car, Compass, FileCheck2, Plane } from "lucide-react";
import {
  serviceNav,
  serviceRailMeta,
  serviceSearchFields,
  type ServiceRailIcon,
} from "@/data/services";
import {
  chainComplete,
  fieldValueKeys,
  firstUnfilledIndex,
  paxKeys,
  resetDownstream,
} from "@/lib/heroSearchChain";
import { loadDraft, rememberSearch } from "@/lib/searchDraft";
import { SERVICE_LABEL_KEYS } from "@/lib/serviceLabels";
import { logSearch } from "@/app/actions/search";
import { getOptions, getPlaceOptions } from "@/app/actions/catalog";
import PlaceOptionList from "@/components/ui/PlaceOptionList";
import { hasPlaceMatch, type PlaceNode } from "@/lib/places";
import { useHomeContent, useSearchFields, useTimeSlots } from "@/lib/useContent";
import type { OptionDTO, SearchFieldDTO, ServiceSearchField } from "@/types";
import { useLocale } from "@/components/providers/LocaleProvider";
import { en } from "@/i18n/en";
import type { DictKey } from "@/i18n";

/**
 * The single service. The DB line slug stays `vip-service` — the search
 * fields, service types and catalog are keyed by it — while the nav entry
 * and the booking tool itself live at /airport-vip.
 */
function lineSlugOf(href: string): string {
  return href === "/airport-vip" ? "vip-service" : href.replace(/^\//, "");
}

function RailGlyph({ icon }: { icon: ServiceRailIcon }) {
  switch (icon) {
    case "plane":
      return <Plane width={18} height={18} />;
    case "car":
      return <Car width={18} height={18} />;
    case "compass":
      return <Compass width={18} height={18} />;
    case "passport":
      return <FileCheck2 width={18} height={18} />;
  }
}

/** A search field with its copy already resolved to the active language. */
type ResolvedField = {
  key: string;
  label: string;
  placeholder?: string;
  kind: ServiceSearchField["kind"];
};

/**
 * Dictionary overrides for the static field copy, keyed by
 * `hero.field.<prefix>.<field key>` (+ `.ph` for the placeholder). The DB copy
 * wins whenever it carries the active language; these keep the static
 * fallback fully translated instead of leaking English into the ID locale.
 */
const FIELD_COPY_PREFIX: Record<string, string> = {
  "vip-service": "vip",
  transport: "transport",
  "tour-package": "tour",
  evoa: "evoa",
};

const EN_DICT = en as Record<string, string>;

/**
 * Hero tabs with strict sequential progressive disclosure: only the fields
 * up to the first unfilled one render, and changing a field clears and hides
 * everything after it. The chain is the positional order of `fields` (the DB
 * `sortOrder`), so re-sorting the fields in the admin re-sequences this too.
 */
const PROGRESSIVE_TAB_SLUGS = new Set(["vip-service"]);

/** The shared look of a field tile — muted label on top, bold value below. */
const TILE =
  "flex min-h-[64px] min-w-0 flex-1 basis-full flex-col justify-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/90 px-4 py-2.5 transition-all focus-within:border-brand focus-within:bg-white focus-within:ring-2 focus-within:ring-brand/15 sm:basis-[calc(50%-0.375rem)] lg:basis-0";

/**
 * DateTimePopover / PaxPopover render the shared FieldShell (icon + label on
 * the left). These scoped overrides restyle that shell into the hero tile
 * without touching the shared widget: hide the icon slot, 12px label,
 * 15px bold value, focus-within ring.
 */
const WIDGET_TILE = [
  "min-w-0 flex-1 basis-full sm:basis-[calc(50%-0.375rem)] lg:basis-0",
  "[&>div]:h-full [&>div]:min-h-[64px] [&>div]:rounded-xl [&>div]:border [&>div]:border-slate-200/80 [&>div]:bg-slate-50/90 [&>div]:px-4 [&>div]:py-2.5",
  "[&>div]:transition-all [&>div]:focus-within:border-brand [&>div]:focus-within:bg-white [&>div]:focus-within:ring-2 [&>div]:focus-within:ring-brand/15",
  "[&>div>span:first-child]:hidden",
  "[&>div>span:last-child>span:first-child]:text-xs",
  "[&>div>span:last-child>div>button>span]:text-[15px] [&>div>span:last-child>div>button>span]:font-bold",
].join(" ");

/** Read the passenger counts of a `pax` field out of the value map. */
function readPax(values: Record<string, string>, key: string): PaxCounts {
  const k = paxKeys(key);
  const num = (raw?: string) => {
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  return {
    adults: num(values[k.adults]) || DEFAULT_PAX.adults,
    children: num(values[k.children]),
    infants: num(values[k.infants]),
  };
}

/**
 * A dropdown field — a tile whose trigger opens a searchable list of options.
 */
function SelectField({
  field,
  value,
  options,
  tree,
  onChange,
  searchable,
  className,
}: {
  field: ResolvedField;
  value: string;
  options: OptionDTO[];
  /** The place hierarchy — when present the list is rendered in groups. */
  tree?: PlaceNode[];
  onChange: (v: string) => void;
  /** Show a search box above the list (used for the long airport list). */
  searchable?: boolean;
  /** Extra classes on the tile root (the reveal animation on gated tabs). */
  className?: string;
}) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q)
    );
  }, [options, query]);

  // The grouped list is used for the place dropdowns (airport / city).
  const hasTree = Boolean(tree && tree.length > 0);
  const treeEmpty = hasTree && !hasPlaceMatch(tree ?? [], query);

  return (
    <div className={className ? `${TILE} ${className}` : TILE}>
      <span className="text-xs text-muted">{field.label}</span>
      <Popover
        ariaLabel={field.label}
        panelClassName="w-[min(22rem,calc(100vw-2rem))] sm:w-[24rem]"
        trigger={
          <span
            className={`flex items-center gap-1 text-[15px] font-bold ${
              value ? "text-ink" : "text-muted"
            }`}
          >
            <span className="truncate">
              {value || field.placeholder || field.label}
            </span>
            <ChevronDown width={16} height={16} className="shrink-0 text-muted" />
          </span>
        }
      >
        {({ close }) => (
          <div className="flex min-h-0 flex-1 flex-col">
            {searchable && (
              <div className="relative mb-2 shrink-0">
                <SearchIcon
                  width={16}
                  height={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  // The panel is pinned by a layout effect one beat after
                  // mount — focus without scrolling the page to its
                  // not-yet-placed position.
                  ref={(el) => {
                    el?.focus({ preventScroll: true });
                  }}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("search.airportSearch")}
                  className="w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 text-sm text-ink outline-none focus:border-brand"
                />
              </div>
            )}

            {hasTree ? (
              <>
                <PlaceOptionList
                  nodes={tree ?? []}
                  query={query}
                  selected={value}
                  onSelect={(v) => {
                    onChange(v);
                    close();
                  }}
                />
                {treeEmpty && (
                  <p className="px-3 py-6 text-center text-xs text-muted">
                    {t("search.noResults")}
                  </p>
                )}
              </>
            ) : (
              <ul className="min-h-0 flex-1 overflow-y-auto">
                {list.map((opt) => (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(opt.label);
                        close();
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-canvas ${
                        value === opt.label
                          ? "bg-brand-soft font-semibold text-brand"
                          : "text-ink"
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {value === opt.label && (
                        <span className="text-xs font-bold text-brand">✓</span>
                      )}
                    </button>
                  </li>
                ))}
                {list.length === 0 && (
                  <li className="px-3 py-6 text-center text-xs text-muted">
                    {t("search.noResults")}
                  </li>
                )}
              </ul>
            )}
          </div>
        )}
      </Popover>
    </div>
  );
}

/**
 * The home hero search card — a floating white card for the single Airport
 * VIP Service. The category rail is hidden (one service needs no switcher);
 * the fields are the VIP chain (country → airport → service type → date &
 * time → passengers). Submit navigates to the /airport-vip booking tool
 * with the entered values in the query string, and every search is
 * persisted locally and in the database.
 */
export default function HeroSearch() {
  const router = useRouter();
  const { t, lang } = useLocale();
  const [activeIdx, setActiveIdx] = useState(0);
  // The entered values — keyed per service line so switching tabs preserves drafts.
  const [valuesByService, setValuesByService] = useState<
    Record<string, Record<string, string>>
  >({});
  const [resume, setResume] = useState<{ href: string; label: string } | null>(
    null
  );
  const [options, setOptions] = useState<Record<string, OptionDTO[]>>({});
  // The place hierarchies (airport / city) — grouped dropdowns.
  const [placeTrees, setPlaceTrees] = useState<Record<string, PlaceNode[]>>({});
  const [swapSpin, setSwapSpin] = useState(0);
  const [pending, setPending] = useState(false);

  const activeNav = serviceNav[activeIdx] ?? serviceNav[0]!;
  const service = activeNav.label;
  const bookingHref = activeNav.href;
  const lineSlug = lineSlugOf(activeNav.href);

  // The fields and quick time slots come from the database; the static copy
  // is the fallback while it loads.
  const timeSlots = useTimeSlots();
  const home = useHomeContent();

  // The hero copy lives in the database as well.
  const heroCopy = useMemo(() => {
    const raw = home?.settings["hero.copy"];
    const picked =
      raw && typeof raw === "object" && !Array.isArray(raw)
        ? ((raw as Record<string, unknown>)[lang === "id" ? "id" : "en"] ??
          (raw as Record<string, unknown>).en)
        : null;
    return (picked ?? {}) as Record<string, string>;
  }, [home, lang]);

  // The fields come from the database; the static serviceSearchFields copy is
  // the fallback.
  const staticFields = useMemo<SearchFieldDTO[]>(
    () =>
      (serviceSearchFields[service] ?? []).map((f) => ({
        key: f.key,
        label: { en: f.label, id: null },
        placeholder: f.placeholder ? { en: f.placeholder, id: null } : null,
        icon: f.icon,
        kind: f.kind,
      })),
    [service]
  );
  const dbFields = useSearchFields(lineSlug);
  const rawFields = dbFields.length > 0 ? dbFields : staticFields;

  /** The fields of the service, with their copy resolved. */
  const fields = useMemo<ResolvedField[]>(() => {
    const prefix = FIELD_COPY_PREFIX[lineSlug];
    const resolve = (copy: { en: string; id: string | null }, key: string) => {
      if (lang !== "id") return copy.en;
      if (copy.id) return copy.id;
      const dictKey = prefix ? `hero.field.${prefix}.${key}` : null;
      return dictKey && EN_DICT[dictKey] !== undefined
        ? t(dictKey as DictKey)
        : copy.en;
    };
    return rawFields.map((f) => ({
      key: f.key,
      label: resolve(f.label, f.key),
      placeholder: f.placeholder
        ? resolve(f.placeholder, `${f.key}.ph`)
        : undefined,
      kind: f.kind,
    }));
  }, [rawFields, lineSlug, lang, t]);

  // Fetch options for select fields
  useEffect(() => {
    const kinds = new Set<string>();
    for (const f of fields) {
      if (f.kind === "select-airport") kinds.add("airport");
      else if (f.kind === "select-city") kinds.add("city");
      else if (f.kind === "select-service-type") kinds.add("serviceType");
      else if (f.kind === "select-country") kinds.add("country");
    }

    for (const kind of kinds) {
      const key = kind as "airport" | "city" | "serviceType" | "country";
      // Create a unique cache key that includes the line slug for serviceType
      const cacheKey = key === "serviceType" ? `serviceType:${lineSlug}` : key;
      if (!options[cacheKey]) {
        // Pass the line slug for serviceType to scope the options
        const opts = key === "serviceType" ? lineSlug : undefined;
        getOptions(key, opts).then((opts) => {
          setOptions((prev) => ({ ...prev, [cacheKey]: opts }));
        });
      }
    }
  }, [fields, lineSlug, options]);

  // Fetch the place hierarchy for the grouped airport / city / destination dropdowns.
  useEffect(() => {
    const kinds = new Set<"airport" | "city" | "destination">();
    for (const f of fields) {
      if (f.kind === "select-airport") kinds.add("airport");
      else if (f.kind === "select-city") {
        kinds.add(lineSlug === "tour-package" ? "destination" : "city");
      }
    }

    for (const kind of kinds) {
      if (placeTrees[kind]) continue;
      getPlaceOptions(kind).then((tree) => {
        setPlaceTrees((prev) => ({ ...prev, [kind]: tree }));
      });
    }
  }, [fields, lineSlug, placeTrees]);

  // Restore the last submitted search (persisted on this device).
  useEffect(() => {
    const draft = loadDraft();
    if (!draft) return;
    const matchedIdx = serviceNav.findIndex((s) => s.label === draft.service);
    if (matchedIdx < 0) return;
    const targetNav = serviceNav[matchedIdx]!;
    const params = new URLSearchParams(draft.values ?? {});
    params.set("service", draft.service);
    setResume({
      href: `${targetNav.href}?${params.toString()}`,
      label: draft.service,
    });
    if (draft.values && serviceSearchFields[draft.service]) {
      setValuesByService((prev) => ({
        ...prev,
        [draft.service]: draft.values,
      }));
    }
  }, []);

  const currentValues = valuesByService[service] ?? {};
  const setValues = (
    updater:
      | Record<string, string>
      | ((prev: Record<string, string>) => Record<string, string>)
  ) => {
    setValuesByService((prev) => {
      const curr = prev[service] ?? {};
      const next = typeof updater === "function" ? updater(curr) : updater;
      return { ...prev, [service]: next };
    });
  };

  // Strict sequential disclosure on the gated tabs: render the chain only up
  // to the first unfilled step.
  const isProgressive = PROGRESSIVE_TAB_SLUGS.has(lineSlug);
  const revealIndex = isProgressive
    ? firstUnfilledIndex(fields, currentValues)
    : -1;
  const visibleFields =
    isProgressive && revealIndex >= 0
      ? fields.slice(0, revealIndex + 1)
      : fields;
  // The search CTA stays locked until every step of the chain is filled.
  const chainLocked = isProgressive && !chainComplete(fields, currentValues);

  const setField = (key: string, value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  /** Store the passenger counts plus the readable summary of a `pax` field. */
  const setPax = (key: string, counts: PaxCounts) => {
    const k = paxKeys(key);
    setValues((v) => ({
      ...v,
      [key]: formatPaxSummary(counts, t),
      [k.adults]: String(counts.adults),
      [k.children]: String(counts.children),
      [k.infants]: String(counts.infants),
    }));
  };

  /**
   * `setField` on the gated tabs: writing a step's value also drops every
   * value key of the steps after it, so downstream tiles hide and refill
   * from clean state. An identical re-select behaves exactly as today —
   * nothing downstream is touched.
   */
  const setFieldCascading = (key: string, value: string) => {
    const idx = isProgressive
      ? fields.findIndex((f) => fieldValueKeys(f).includes(key))
      : -1;
    if (idx < 0 || currentValues[key] === value) {
      setField(key, value);
      return;
    }
    setValues(resetDownstream({ ...currentValues, [key]: value }, fields, idx));
  };

  /** `setPax` with the same reset-on-change contract as `setFieldCascading`. */
  const setPaxCascading = (key: string, counts: PaxCounts) => {
    const summary = formatPaxSummary(counts, t);
    const idx = isProgressive ? fields.findIndex((f) => f.key === key) : -1;
    if (idx < 0 || currentValues[key] === summary) {
      setPax(key, counts);
      return;
    }
    const k = paxKeys(key);
    setValues(
      resetDownstream(
        {
          ...currentValues,
          [key]: summary,
          [k.adults]: String(counts.adults),
          [k.children]: String(counts.children),
          [k.infants]: String(counts.infants),
        },
        fields,
        idx
      )
    );
  };

  // The swap button only exists when the active service has two place fields.
  const placeKeys = useMemo(
    () =>
      fields
        .filter((f) => f.kind === "select-airport" || f.kind === "select-city")
        .map((f) => f.key),
    [fields]
  );
  const swapEnabled = placeKeys.length === 2;

  const swap = () => {
    const [a, b] = placeKeys;
    setValues((v) => ({
      ...v,
      [a]: v[b] ?? "",
      [b]: v[a] ?? "",
    }));
    setSwapSpin((n) => n + 1);
  };

  const submit = () => {
    if (pending) return;

    const tomorrowStr = () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      return d.toISOString().slice(0, 10);
    };
    const nextDayStr = (iso: string) => {
      const d = new Date(`${iso}T00:00:00`);
      d.setDate(d.getDate() + 1);
      return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : tomorrowStr();
    };

    let href = bookingHref;
    const params = new URLSearchParams();

    // Only the keys of the fields this form actually has.
    const liveKeys = new Set<string>();
    for (const f of fields) {
      liveKeys.add(f.key);
      if (f.kind === "datetime") liveKeys.add(`${f.key}Time`);
      if (f.kind === "pax") for (const k of Object.values(paxKeys(f.key))) liveKeys.add(k);
    }

    const submitted: Record<string, string> = {};
    for (const [key, value] of Object.entries(currentValues)) {
      if (!value || !liveKeys.has(key)) continue;
      submitted[key] = value;
      params.set(key, value);
    }
    params.set("service", service);

    if (lineSlug === "transport") {
      href = "/transport/armada";
      const date = currentValues.datetime || tomorrowStr();
      const time = currentValues.datetimeTime || "09:00";
      params.set("date", date);
      params.set("time", time);
      params.set("returnDate", nextDayStr(date));
      params.set("returnTime", "09:00");
      params.set("totalDays", "1");
      params.set("driverOption", "with_driver");
    } else if (lineSlug === "tour-package") {
      href = "/tour-package/paket";
      const date = currentValues.startDate || tomorrowStr();
      const time = currentValues.startDateTime || "09:00";
      params.set("date", date);
      params.set("time", time);
      params.set("adults", currentValues.travelersAdults || "1");
      if (currentValues.travelersChildren) params.set("children", currentValues.travelersChildren);
      if (currentValues.travelersInfants) params.set("infants", currentValues.travelersInfants);
    } else if (lineSlug === "evoa") {
      href = "/evoa/apply";
    }

    rememberSearch({
      service,
      href,
      values: submitted,
      savedAt: Date.now(),
    });

    logSearch({ service, href, values: submitted });

    setPending(true);
    setTimeout(() => setPending(false), 1500);
    router.push(`${href}?${params.toString()}`);
  };

  const renderField = (f: ResolvedField) => {
    const value = currentValues[f.key] ?? "";
    // Tiles are keyed by f.key and only mount when revealed, so the CSS
    // reveal animation runs exactly once per step — never on re-renders.
    const tileIn = isProgressive ? " hero-tile-in" : "";

    switch (f.kind) {
      case "select-airport":
      case "select-city":
      case "select-service-type":
      case "select-country": {
        let fieldOptions: OptionDTO[] = [];
        let tree: PlaceNode[] | undefined;
        if (f.kind === "select-airport") {
          fieldOptions = options.airport ?? [];
          tree = placeTrees.airport;
        } else if (f.kind === "select-city") {
          fieldOptions = options.city ?? [];
          tree = lineSlug === "tour-package" ? placeTrees.destination : placeTrees.city;
        } else if (f.kind === "select-country") fieldOptions = options.country ?? [];
        else {
          fieldOptions = options[`serviceType:${lineSlug}`] ?? [];
        }

        return (
          <SelectField
            key={f.key}
            field={f}
            value={value}
            options={fieldOptions}
            tree={tree}
            onChange={(v) => setFieldCascading(f.key, v)}
            searchable={f.kind === "select-airport" || f.kind === "select-city"}
            className={isProgressive ? "hero-tile-in" : undefined}
          />
        );
      }

      case "datetime":
        return (
          <div key={f.key} className={`${WIDGET_TILE}${tileIn}`}>
            <DateTimePopover
              label={f.label}
              placeholder={f.placeholder}
              date={value}
              time={currentValues[`${f.key}Time`] ?? ""}
              onDate={(v) => setFieldCascading(f.key, v)}
              onTime={(v) => setFieldCascading(`${f.key}Time`, v)}
              timeSlots={timeSlots}
            />
          </div>
        );

      case "pax":
        return (
          <div key={f.key} className={`${WIDGET_TILE}${tileIn}`}>
            <PaxPopover
              label={f.label}
              placeholder={f.placeholder}
              value={readPax(currentValues, f.key)}
              onChange={(counts) => setPaxCascading(f.key, counts)}
              align="right"
            />
          </div>
        );

      default:
        return (
          <div key={f.key} className={`${TILE}${tileIn}`}>
            <span className="text-xs text-muted">{f.label}</span>
            <input
              value={value}
              onChange={(e) => setFieldCascading(f.key, e.target.value)}
              placeholder={f.placeholder}
              aria-label={f.label}
              className="w-full bg-transparent text-[15px] font-bold text-ink outline-none placeholder:font-semibold placeholder:text-muted"
            />
          </div>
        );
    }
  };

  // Field tiles, with the swap button inserted between the two place tiles.
  // Gated tabs only walk the revealed prefix — the row grows as the user
  // progresses, no layout reserve.
  const tiles: ReactNode[] = [];
  for (const f of visibleFields) {
    if (swapEnabled && f.key === placeKeys[1]) {
      tiles.push(
        <button
          key="swap"
          type="button"
          aria-label={t("hero.swap")}
          title={t("hero.swap")}
          onClick={swap}
          className="flex h-12 w-12 shrink-0 items-center justify-center self-center rounded-lg border border-line bg-white text-ink shadow-sm transition hover:border-brand/50 hover:text-brand active:scale-90"
        >
          <span
            className="flex transition-transform duration-300"
            style={{ transform: `rotate(${swapSpin * 180}deg)` }}
          >
            <SwapIcon width={18} height={18} />
          </span>
        </button>
      );
    }
    tiles.push(renderField(f));
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-hero-from via-hero-via to-hero-to pb-12 pt-40 md:pt-44">
      {/* Layered sky-to-sea backdrop: soft glows + grain, no image assets. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70rem_32rem_at_85%_-12%,rgba(56,189,248,0.30),transparent_65%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55rem_28rem_at_8%_115%,rgba(45,212,191,0.20),transparent_60%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='160'%20height='160'%3E%3Cfilter%20id='n'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='0.9'%20numOctaves='2'/%3E%3C/filter%3E%3Crect%20width='160'%20height='160'%20filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/20 to-transparent" />

      {/* Entrance motion — skipped entirely under prefers-reduced-motion. */}
      <style>{`
        @keyframes heroRise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        @keyframes heroTab { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        @keyframes heroTileIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .hero-card { animation: heroRise .55s cubic-bezier(.22,1,.36,1) both; }
        .hero-tab { animation: heroTab .4s ease-out both; }
        .hero-tile-in { animation: heroTileIn .25s ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .hero-card, .hero-tab, .hero-tile-in { animation: none; }
        }
      `}</style>

      <Container className="relative">
        {/* Heading */}
        <div className="hidden pb-12 pt-6 text-center md:block">
          <h1 className="text-[34px] font-normal text-white">
            {heroCopy.heading1 ?? t("hero.heading1")}
            <span className="font-extrabold">
              {heroCopy.heading2 ?? t("hero.heading2")}
            </span>
          </h1>
          <p className="mt-2 text-sm text-white/85">
            {heroCopy.subtitle ?? t("hero.subtitle")}
          </p>
        </div>

        {/* Search card with floating pill category rail (tiket.com style) */}
        <div className="relative mx-auto max-w-[1120px]">
          {/* Floating pill bar */}
          <div className="hero-tab relative z-10 mx-auto -mb-6 flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-full bg-white p-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.16)] no-scrollbar">
            {serviceNav.map((s, idx) => {
              const slug = lineSlugOf(s.href);
              const meta = serviceRailMeta[slug] ?? serviceRailMeta[s.href.replace(/^\//, "")];
              const active = idx === activeIdx;
              const label = SERVICE_LABEL_KEYS[s.label]
                ? t(SERVICE_LABEL_KEYS[s.label])
                : s.label;

              return (
                <button
                  key={s.href}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    active
                      ? "bg-brand-soft text-brand shadow-xs"
                      : "text-ink hover:bg-canvas"
                  }`}
                >
                  {meta ? (
                    <span className={active ? "text-brand" : "text-muted"}>
                      <RailGlyph icon={meta.icon} />
                    </span>
                  ) : null}
                  <span>{label}</span>
                  {meta?.discountPercent ? (
                    <span className="rounded-full bg-danger px-2 py-0.5 text-[10px] font-bold leading-none text-white">
                      -{meta.discountPercent}%
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="hero-card relative rounded-3xl bg-white px-4 pb-5 pt-10 shadow-2xl shadow-slate-900/20 md:px-7 md:pb-6 md:pt-11">
            {/* Field row + search CTA */}
            <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
              <div className="flex flex-1 flex-wrap gap-3">{tiles}</div>
              <button
                onClick={submit}
                disabled={pending || chainLocked}
                aria-busy={pending}
                className="min-h-[64px] w-full shrink-0 rounded-xl bg-brand px-8 text-base font-bold text-white shadow-sm transition hover:bg-brand-dark active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 lg:w-auto lg:self-stretch"
              >
                {pending ? t("common.loading") : t("hero.search")}
              </button>
            </div>

            {/* Resume the last search saved on this device */}
            {resume && (
              <p className="mt-4 flex flex-wrap items-center gap-1 border-t border-line/70 pt-3.5 text-sm text-muted">
                {t("hero.resume")}
                <Link
                  href={resume.href}
                  className="font-semibold text-brand hover:underline"
                >
                  {SERVICE_LABEL_KEYS[resume.label]
                    ? t(SERVICE_LABEL_KEYS[resume.label])
                    : resume.label}
                </Link>
                <span>{t("hero.resumeDevice")}</span>
              </p>
            )}

            {/* Promo strip */}
            <div className="mt-4 flex items-center gap-3 border-t border-line/70 pt-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <TicketIcon width={18} height={18} />
              </span>
              <p className="min-w-0 flex-1 text-xs text-muted sm:text-sm">
                {heroCopy.promo ?? t("hero.promo")}{" "}
                <Link
                  href="/search?q=promo"
                  className="font-bold text-brand hover:underline"
                >
                  {heroCopy.promoCta ?? t("hero.promoCta")}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}