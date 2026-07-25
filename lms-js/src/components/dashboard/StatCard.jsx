import { Card } from "@/components/ui/card";
import { cn } from "@/components/ui/utils";

export function StatCard({ icon: Icon, label, value, hint, tone = "primary" }) {
  const toneClasses = {
    primary: "bg-secondary text-primary",
    gold: "bg-gold-soft text-gold-soft-foreground",
    success: "bg-success-soft text-success",
    info: "bg-info-soft text-info",
  }[tone];

  // The label and icon share the top row; the value gets a row to itself so a
  // long figure (₹48,20,000) can never collide with the icon in a narrow card.
  // h-full + justify-between keeps every value on the same baseline across the
  // row even when one card's label wraps to two lines.
  return (
    <Card className="flex h-full flex-col justify-between gap-4 p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm leading-snug text-muted-foreground">{label}</p>
        {Icon && (
          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", toneClasses)}>
            <Icon className="size-[18px]" />
          </span>
        )}
      </div>
      <div>
        <p className="font-display text-2xl font-semibold leading-none tracking-tight tabular-nums">
          {value}
        </p>
        {/* Always reserved, hint or not, so one card carrying a hint doesn't
            lift its figure above the rest of the row. */}
        <p className="mt-2 h-4 truncate text-xs leading-4 text-muted-foreground">{hint}</p>
      </div>
    </Card>
  );
}
