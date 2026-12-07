import { siteCopy } from "@/content/site";
import type { Locale } from "@/content/types";
import { REVIEW_MODE } from "@/lib/review";

export function ReviewNotice({ locale }: { locale: Locale }) {
  if (!REVIEW_MODE) return null;

  return (
    <aside
      aria-label={locale === "zh" ? "审阅说明" : "Review notice"}
      className="pointer-events-none fixed bottom-4 left-4 z-30 hidden rounded-full bg-ink/70 px-3 py-1 text-[12px] font-medium tracking-wide text-ivory/85 backdrop-blur-sm md:block"
    >
      {siteCopy[locale].footer.reviewNotice}
    </aside>
  );
}
