import { m } from '@/paraglide/messages';

/** Brands FESA lists as distributed on its own site, with each brand's own logo. */
const brands = [
  { name: 'Truper', file: 'truper.webp' },
  { name: 'Stanley', file: 'stanley.svg' },
  { name: '3M', file: '3m.svg' },
  { name: 'WD-40', file: 'wd-40.svg' },
  { name: 'Bellota', file: 'bellota.webp' },
  { name: 'Leviton', file: 'leviton.svg' },
  { name: 'bticino', file: 'bticino.svg' },
  { name: 'Tramontina', file: 'tramontina.svg' },
  { name: 'Norton', file: 'norton.webp' },
  { name: 'Urrea', file: 'urrea.webp' },
  { name: 'Abro', file: 'abro.webp' },
  { name: 'Tiger', file: 'tiger.webp' },
  { name: 'Toolcraft', file: 'toolcraft.webp' },
];

function BrandList({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden}
      aria-label={hidden ? undefined : m.landing_brands_label()}
      className={
        hidden
          ? 'flex shrink-0 gap-4 pr-4 motion-reduce:hidden'
          : 'flex shrink-0 gap-4 pr-4 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:pr-0'
      }
    >
      {brands.map((brand) => (
        <li
          key={brand.name}
          className="flex h-20 w-44 shrink-0 items-center justify-center rounded-2xl bg-logo-plate px-8"
        >
          <img
            src={`/images/brands/${brand.file}`}
            alt={hidden ? '' : brand.name}
            loading="lazy"
            className="max-h-9 w-full object-contain"
          />
        </li>
      ))}
    </ul>
  );
}

/** A strip that slides without end; it pauses under the pointer and stands still on request. */
export function BrandMarquee() {
  return (
    <div className="group mask-x-from-90% overflow-hidden">
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none">
        <BrandList />
        <BrandList hidden />
      </div>
    </div>
  );
}
