'use client';

import { useT } from '@/i18n';

export function AppFooter() {
  const { t } = useT();
  return (
    <footer className="no-print border-t border-slate-200 bg-white py-5 px-4 text-center">
      <p className="mx-auto max-w-4xl text-xs leading-relaxed text-slate-500">
        {t.disclaimerShort}
      </p>
    </footer>
  );
}
