import { nav, siteCopy } from "@/content/site";
import type { Locale } from "@/content/types";
import {
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/ui/Icons";
import { contact, mapsUrl, telHref, waLink } from "@/lib/contact";
import { homeHref, localizedHref } from "@/lib/i18n";
import { LanguageSwitchLink } from "@/components/layout/LanguageSwitchLink";
import { ThemeSwitch } from "@/components/layout/ThemeSwitch";
import { FacebookIcon, InstagramIcon } from "@/components/ui/Icons";
import { socialProfiles } from "@/content/social";
import { REVIEW_MODE } from "@/lib/review";
import Image from "next/image";

export function Footer({ locale }: { locale: Locale }) {
  const copy = siteCopy[locale];
  const home = homeHref(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-jade-deep text-ivory">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 md:py-20 lg:grid-cols-4">
        <div>
          <a href={home} className="inline-flex items-center gap-3 leading-none">
            <Image src="/images/client-logo.avif" alt="" aria-hidden="true" width={32} height={32} className="h-8 w-8 shrink-0 object-contain" />
            <span className="flex flex-col">
              <span className="font-display text-2xl tracking-[0.14em]">
                {copy.brand.name}
              </span>
              <span className="mt-1 text-[10px] font-semibold tracking-[0.38em] text-gold-light">
                {copy.brand.latin}
              </span>
            </span>
          </a>
          <p className="mt-5 max-w-xs text-sm leading-7 text-ivory/70">
            {copy.tagline}
          </p>
          <span aria-hidden="true" className="mt-4 block h-px w-12 bg-seal/70" />
          <LanguageSwitchLink
            locale={locale}
            label={copy.otherLangLabel}
            className="mt-5 inline-flex py-1 text-xs font-semibold tracking-[0.14em] text-gold-light transition hover:text-ivory"
          />
          <div className="mt-5 flex items-center gap-2">
            <a
              href={socialProfiles.facebook.url}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 text-ivory/70 transition hover:border-gold-light hover:text-gold-light"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a
              href={socialProfiles.instagram.url}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ivory/20 text-ivory/70 transition hover:border-gold-light hover:text-gold-light"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.26em] text-gold-light">
            {copy.footer.quickLinks}
          </h2>
          <ul className="mt-5 space-y-3">
            {nav.map((item) => (
              <li key={item.id}>
                <a
                  href={localizedHref(locale, item.href)}
                  className="inline-block py-0.5 text-sm text-ivory/75 transition hover:text-gold-light"
                >
                  {item.label[locale]}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.26em] text-gold-light">
            {copy.footer.contact}
          </h2>
          <ul className="mt-5 space-y-3 text-sm text-ivory/75">
            <li>
              <a
                href={telHref(contact.phone24h)}
                className="flex items-start gap-2.5 py-1 transition hover:text-gold-light"
              >
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                <span>
                  {copy.labels.phone24}
                  <br />
                  {contact.phone24hDisplay}
                </span>
              </a>
            </li>
            <li>
              <a
                href={telHref(contact.phoneOffice)}
                className="flex items-start gap-2.5 py-1 transition hover:text-gold-light"
              >
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                <span>
                  {copy.labels.officePhone}
                  <br />
                  {contact.phoneOfficeDisplay}
                </span>
              </a>
            </li>
            <li>
              <a
                href={waLink(copy.whatsapp.general)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 py-1 transition hover:text-gold-light"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 text-gold-light" />
                {copy.labels.whatsapp}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-2.5 py-1 transition hover:text-gold-light"
              >
                <MailIcon className="h-4 w-4 shrink-0 text-gold-light" />
                {contact.email}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.26em] text-gold-light">
            {copy.footer.visit}
          </h2>
          <ul className="mt-5 space-y-4 text-sm text-ivory/75">
            {copy.addresses.map((address) => (
              <li key={address.label}>
                <a
                  href={mapsUrl(address.value)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-2.5 py-1 transition hover:text-gold-light"
                >
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                  <span>
                    <span className="block text-[12px] uppercase tracking-[0.12em] text-ivory/70">
                      {address.label}
                    </span>
                    {address.value}
                  </span>
                </a>
              </li>
            ))}
            <li className="flex items-start gap-2.5">
              <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
              <span>
                <span className="block text-[12px] uppercase tracking-[0.12em] text-ivory/70">
                  {copy.labels.hours}
                </span>
                {copy.hours.value}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ivory/20">
        <div className="container-page flex flex-col gap-2 py-5 text-[12px] text-ivory/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {copy.brand.name} · {copy.brand.latin}. {copy.footer.rights}.
            {REVIEW_MODE ? (
              <span className="mt-1 block text-[12px] text-ivory/60">
                {copy.footer.reviewLine}
              </span>
            ) : null}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={localizedHref(locale, "/privacy-policy")}
              className="inline-block py-1 transition hover:text-gold-light"
            >
              {copy.footer.privacy}
            </a>
            <span aria-hidden="true" className="text-ivory/30">
              ·
            </span>
            <a
              href={localizedHref(locale, "/terms")}
              className="inline-block py-1 transition hover:text-gold-light"
            >
              {copy.footer.terms}
            </a>
            <span aria-hidden="true" className="text-ivory/30">
              ·
            </span>
            <span>{copy.footer.legalNote}</span>
          </div>
          <ThemeSwitch locale={locale} />
        </div>
      </div>
    </footer>
  );
}
