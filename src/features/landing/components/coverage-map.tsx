import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { m } from '@/paraglide/messages';
import { coverageMap } from '../coverage-map.data';

const [base, ...rest] = coverageMap.places;
// Santo Domingo Este is 10 km from the base: at this scale it sits under the base marker.
const places = rest.filter((place) => place.name !== 'Santo Domingo');

/** Sized so the two closest places (30 units apart) do not touch. */
const PIN = 28;
const BASE_PIN = 40;
const LOGO_RATIO = 256 / 249;

function Mark({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <image
      href="/images/logo.png"
      x={x - size / 2}
      y={y - (size * LOGO_RATIO) / 2}
      width={size}
      height={size * LOGO_RATIO}
    />
  );
}

/** Real outlines and real coordinates; every mark names its place on hover or keyboard focus. */
export function CoverageMap() {
  return (
    <TooltipProvider delayDuration={0}>
      <svg
        viewBox={`0 0 ${coverageMap.width} ${coverageMap.height}`}
        role="img"
        aria-label={m.landing_coverage_alt()}
        className="h-auto w-full"
      >
        <g
          className="fill-foreground/10 stroke-background"
          strokeWidth={2.5}
          strokeLinejoin="round"
        >
          {coverageMap.provinces.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {places.map((place) => (
          <Tooltip key={place.name}>
            <TooltipTrigger asChild>
              <g
                tabIndex={0}
                className="origin-center cursor-default outline-none drop-shadow-sm transition-transform duration-200 [transform-box:fill-box] hover:scale-150 focus-visible:scale-150"
              >
                <circle cx={place.x} cy={place.y} r={PIN * 0.7} className="fill-transparent" />
                <Mark x={place.x} y={place.y} size={PIN} />
              </g>
            </TooltipTrigger>
            <TooltipContent>{place.name}</TooltipContent>
          </Tooltip>
        ))}
        <g>
          <circle
            cx={base.x}
            cy={base.y}
            r={28}
            className="origin-center fill-foreground/20 [transform-box:fill-box] motion-safe:animate-ping motion-safe:[animation-duration:2.4s]"
          />
          <circle cx={base.x} cy={base.y} r={31} className="fill-background drop-shadow-md" />
          <Mark x={base.x} y={base.y - 2} size={BASE_PIN} />
          <rect
            x={base.x - 36}
            y={base.y + 38}
            width={72}
            height={30}
            rx={15}
            className="fill-foreground"
          />
          <text
            x={base.x}
            y={base.y + 59}
            textAnchor="middle"
            className="fill-background font-semibold text-[18px]"
          >
            {m.landing_coverage_hq()}
          </text>
        </g>
      </svg>
    </TooltipProvider>
  );
}
