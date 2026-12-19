'use client';

import clsx from 'clsx';
import { GraduationCap, Globe } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useT } from '@/i18n';

export function AppHeader() {
  const { t, locale, setLocale } = useT();
  const pathname = usePathname();

  const links = [
    { href: '/', label: t.nav.home },
    { href: '/planner', label: t.nav.planner },
    { href: '/schools', label: t.nav.schools },
    { href: '/programs', label: t.nav.programs },
    { href: '/ib-ap', label: t.nav.ibAp },
    { href: '/compare', label: t.nav.compare },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C8102E] text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-bold text-slate-900 group-hover:text-[#C8102E] transition-colors">
                {t.brand}
              </div>
              <div className="hidden sm:block text-[11px] text-slate-500">
                {t.brandSub}
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={clsx(
                    'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#FDF2F4] text-[#C8102E]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/onboarding"
            className="hidden sm:inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
          >
            {t.nav.onboarding}
          </Link>

          <button
            type="button"
            onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle language"
          >
            <Globe className="h-3.5 w-3.5 text-[#C8102E]" />
            <span>{locale === 'zh' ? 'EN' : '中文'}</span>
          </button>
        </div>
      </div>

      {/* Compact mobile nav */}
      <nav className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-1.5">
        {links.map((link) => {
          const active =
            link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                'shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                active
                  ? 'bg-[#FDF2F4] text-[#C8102E]'
                  : 'text-slate-600 hover:bg-slate-100',
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
