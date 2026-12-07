import type { Metadata, Viewport } from "next";
import "../globals.css";
import { SiteShell } from "@/components/layout/SiteShell";
import { homeCopy } from "@/content/home";
import { fontClassNames } from "@/lib/fonts";
import { SITE_URL } from "@/lib/metadata";
import { REVIEW_MODE } from "@/lib/review";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: homeCopy.en.meta.title,
    template: "%s | Hong Yuan Hills",
  },
  description: homeCopy.en.meta.description,
  icons: { icon: "/favicon.ico" },
  robots: REVIEW_MODE ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#123328",
};

export default function EnglishRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={fontClassNames}
      suppressHydrationWarning
    >
      <body className="min-h-dvh bg-paper text-ink antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');if(t==='ivory'){document.documentElement.dataset.theme='ivory'}}catch(e){}",
          }}
        />
        <SiteShell locale="en">{children}</SiteShell>
      </body>
    </html>
  );
}
