import { m } from '@/paraglide/messages';

/** FESA's mark. Decorative next to the name; pass `labelled` when it stands alone. */
export function BrandMark({
  className,
  labelled = false,
}: {
  className?: string;
  labelled?: boolean;
}) {
  return (
    <img
      src="/images/logo.png"
      alt={labelled ? m.logo_alt() : ''}
      width={249}
      height={256}
      className={className}
    />
  );
}
