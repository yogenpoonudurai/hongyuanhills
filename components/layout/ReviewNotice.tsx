import { siteCopy } from "@/content/site";
import type { Locale } from "@/content/types";
import { REVIEW_MODE } from "@/lib/review";

export function ReviewNotice({ locale }: { locale: Locale }) {
  if (!REVIEW_MODE) return null;

  return (
    <p className="pointer-events-none fixed bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.75rem)] left-4 z-30 rounded-full bg-ink/70 px-3 py-1 text-[10px] font-medium tracking-wide text-ivory/85 backdrop-blur-sm md:bottom-4">
      {siteCopy[locale].footer.reviewNotice}
    </p>
  );
}
