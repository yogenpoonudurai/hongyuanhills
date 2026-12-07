import { REVIEW_BADGE, REVIEW_MODE } from "@/lib/review";
import { cn } from "@/lib/utils";

export function ReviewBadge({ className }: { className?: string }) {
  if (!REVIEW_MODE) return null;

  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none z-10 select-none rounded-sm bg-ink/60 px-1.5 py-0.5 text-[10px] font-semibold leading-none tracking-[0.06em] text-ivory/90 ring-1 ring-ivory/25",
        className,
      )}
    >
      {REVIEW_BADGE}
    </span>
  );
}
