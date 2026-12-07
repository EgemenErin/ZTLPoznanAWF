import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { LogOut, Search } from "lucide-react";

import { signOut } from "@/app/auth/actions";
import { AdminNotifications } from "@/components/admin-notifications";
import { AdminSectionQuickEdit } from "@/components/admin-section-quick-edit";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { ADMIN_NOTIFS_SEEN_COOKIE } from "@/lib/admin-notifications";
import { getAdminCommentNotifications, getCurrentProfile } from "@/lib/forum";
import { copy, type Locale } from "@/lib/i18n";
import { getSiteContent } from "@/lib/site-content-server";

function splitStackedBrand(title: string) {
  const match = title
    .trim()
    .match(/^(Zespół\s+Tańca\s+Ludowego|Folk\s+Dance\s+Ensemble)\s+(.+)$/i);
  if (!match) return null;
  return { primary: match[1], secondary: match[2] };
}

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = copy[locale].nav;
  const isEn = locale === "en";
  const [profile, siteContent] = await Promise.all([
    getCurrentProfile(),
    getSiteContent(),
  ]);
  const headerCopy = siteContent[locale].header;
  const stackedBrand = splitStackedBrand(headerCopy.brandTitle);
  const canSeeAdmin = profile?.role === "admin" || profile?.role === "moderator";
  const navItems = [
    { href: "/#about", label: headerCopy.navAbout || t.about },
    { href: "/news", label: headerCopy.navNews || t.news },
    { href: "/faq", label: "FAQ" },
    { href: "/kontakt", label: headerCopy.navContact || t.contact },
    ...(canSeeAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  const jar = await cookies();
  const notifications = canSeeAdmin
    ? await getAdminCommentNotifications(jar.get(ADMIN_NOTIFS_SEEN_COOKIE)?.value)
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/80 backdrop-blur-xl animate-in">
      <div className="container flex h-20 items-center justify-between gap-3 sm:gap-4">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 sm:gap-3.5"
          aria-label={headerCopy.brandTitle}
        >
          <Image
            src="/logo/ztllogo.png"
            alt="Logo ZTL Poznań AWF"
            width={56}
            height={56}
            className="h-11 w-11 shrink-0 sm:h-14 sm:w-14"
            priority
          />
          {stackedBrand ? (
            <div className="min-w-0 leading-tight">
              <p className="truncate font-serif text-[clamp(1rem,0.9rem+0.45vw,1.25rem)] font-semibold leading-[1.1] tracking-[-0.01em] text-ink transition-colors group-hover:text-wine">
                {stackedBrand.primary}
              </p>
              <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.2em] text-ink/55 sm:text-xs sm:tracking-[0.24em]">
                {stackedBrand.secondary}
              </p>
            </div>
          ) : (
            <div className="hidden min-w-0 leading-tight sm:block">
              <p className="font-serif text-xl font-semibold transition-colors group-hover:text-wine">
                {headerCopy.brandTitle}
              </p>
              {headerCopy.brandSubtitle ? (
                <p className="text-xs uppercase tracking-[0.24em] text-ink/55">
                  {headerCopy.brandSubtitle}
                </p>
              ) : null}
            </div>
          )}
        </Link>

        <nav className="hidden shrink-0 items-center gap-6 text-sm font-semibold uppercase tracking-[0.14em] text-ink/70 lg:flex xl:gap-7">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-motion-link whitespace-nowrap transition hover:text-wine"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {canSeeAdmin ? (
            <AdminSectionQuickEdit
              section="header"
              locale={locale}
              content={siteContent}
              label={isEn ? "Edit header" : "Edytuj nagłówek"}
              variant="compact"
              className="hidden sm:inline-flex"
            />
          ) : null}
          {canSeeAdmin ? (
            <AdminNotifications locale={locale} notifications={notifications} />
          ) : null}
          {profile ? (
            <form action={signOut}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 border-ink/20 bg-white/80 px-3 text-xs font-semibold uppercase tracking-[0.12em] text-ink hover:bg-wine hover:text-paper"
                title={isEn ? "Log out to view site normally" : "Wyloguj się, aby widzieć stronę normalnie"}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{isEn ? "Log out" : "Wyloguj"}</span>
              </Button>
            </form>
          ) : null}
          <LanguageSwitcher locale={locale} />
          <Button variant="ghost" size="sm" aria-label={t.search}>
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Mobile navigation row */}
      <nav className="container flex items-center gap-5 overflow-x-auto border-t border-ink/10 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-ink/70 lg:hidden">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="shrink-0 whitespace-nowrap transition hover:text-wine"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
