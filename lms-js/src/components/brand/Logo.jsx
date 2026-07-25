import { cn } from "@/components/ui/utils";
import { INSTITUTION } from "@/data/institution";

/**
 * NFSU brand mark — the official crest, set in a clean chip so it reads on both
 * light and dark surfaces.
 */
export function Emblem({ className, size = 34 }) {
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-black/5", className)}
      style={{ width: size, height: size, padding: Math.round(size * 0.08) }}
    >
      <img src={INSTITUTION.crest} alt="NFSU crest" className="size-full object-contain" />
    </span>
  );
}

/**
 * Full lockup: crest + wordmark.
 * @param {{ tone?: "default"|"onDark", showText?: boolean, subtitle?: string }} props
 */
export function Logo({ className, tone = "default", showText = true, subtitle = "Learning & Examination", size = 34 }) {
  const textColor = tone === "onDark" ? "text-white" : "text-foreground";
  const subColor = tone === "onDark" ? "text-white/60" : "text-muted-foreground";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Emblem size={size} />
      {showText && (
        <span className="flex flex-col leading-none">
          <span className={cn("font-display text-lg font-semibold tracking-tight", textColor)}>
            NFSU <span className="text-gold">LMS</span>
          </span>
          {subtitle && <span className={cn("mt-0.5 text-[11px] font-medium", subColor)}>{subtitle}</span>}
        </span>
      )}
    </span>
  );
}
