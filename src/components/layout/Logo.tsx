import Image from "next/image";

/**
 * The BALI FAST TRIP brand lockup: the gold temple-and-bird emblem with the
 * wordmark and the "Airport Fast Track" tagline.
 *
 * `dark` renders the text in a deeper gold for light surfaces (the solid
 * header and the footer); the default lighter gold reads on dark overlays.
 */
export default function Logo({
  dark = false,
  showTagline = true,
  className = "",
}: {
  dark?: boolean;
  showTagline?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Image
        src="/brand/logo-emblem.png"
        alt=""
        width={927}
        height={833}
        priority
        className="h-9 w-auto shrink-0 md:h-11"
      />
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[15px] font-bold tracking-[0.14em] md:text-[19px] ${
            dark ? "text-[#9c7626]" : "text-[#d9b45c]"
          }`}
        >
          BALI FAST TRIP
        </span>
        {showTagline ? (
          <span
            className={`mt-1 text-[7px] font-medium tracking-[0.3em] md:text-[8px] ${
              dark ? "text-[#9c7626]/80" : "text-[#d9b45c]/80"
            }`}
          >
            AIRPORT FAST TRACK
          </span>
        ) : null}
      </span>
    </span>
  );
}
