'use client';

import clsx from 'clsx';
import { AlertCircle, BookOpen, ExternalLink, Info, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { IB_AP_EQUIVALENCIES, TRANSFER_POLICIES } from '@/data/ibApRules';
import { useT } from '@/i18n';

export default function IbApPage() {
  const { t, locale } = useT();
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<'ALL' | 'IB' | 'AP'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return IB_AP_EQUIVALENCIES;
    return IB_AP_EQUIVALENCIES.filter(
      (eq) =>
        eq.albertaCodes.some((c) => c.toLowerCase().includes(q)) ||
        eq.subjectEn.toLowerCase().includes(q) ||
        eq.subjectZh.toLowerCase().includes(q) ||
        eq.ibEquiv.toLowerCase().includes(q) ||
        eq.apEquiv.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.ibAp.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl">{t.ibAp.subtitle}</p>
      </div>

      {/* Core Rule Callout */}
      <div className="rounded-xl border border-[#C8102E]/20 bg-[#FDF2F4] p-4 sm:p-5 flex items-start gap-3">
        <Info className="h-5 w-5 shrink-0 text-[#C8102E] mt-0.5" />
        <div>
          <h2 className="text-sm font-bold text-slate-900">{t.ibAp.keyRuleTitle}</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-700">
            {t.ibAp.keyRuleDesc}
          </p>
        </div>
      </div>

      {/* Transfer Policies */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">{t.ibAp.policiesTitle}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {TRANSFER_POLICIES.map((pol) => (
            <div
              key={pol.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  {pol.institution}
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                  <AlertCircle className="h-3 w-3" />
                  {t.programs.needsVerification}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                  <div className="text-[10px] font-semibold text-slate-500">
                    {t.ibAp.apThreshold}
                  </div>
                  <div className="mt-0.5 font-bold text-slate-900">{pol.apMinScore}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 border border-slate-100">
                  <div className="text-[10px] font-semibold text-slate-500">
                    {t.ibAp.ibThreshold}
                  </div>
                  <div className="mt-0.5 font-bold text-slate-900">{pol.ibMinScore}</div>
                </div>
              </div>

              <div className="text-xs leading-relaxed text-slate-600 space-y-2">
                <p>
                  <strong className="text-slate-800">{t.ibAp.fullDiplomaLabel}: </strong>
                  {locale === 'zh' ? pol.fullDiplomaRuleZh : pol.fullDiplomaRuleEn}
                </p>
                <p className="rounded-md bg-amber-50/70 border border-amber-100 p-2 text-amber-900">
                  <strong>{t.ibAp.engCaveatLabel}: </strong>
                  {locale === 'zh' ? pol.engineeringCaveatZh : pol.engineeringCaveatEn}
                </p>
              </div>

              <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <a
                  href={pol.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#C8102E] hover:underline"
                >
                  {t.programs.sourceLink}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <span>
                  {t.programs.lastVerified}: {pol.lastVerified}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Equivalency Matrix */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#C8102E]" />
            {t.ibAp.matrixTitle}
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.ibAp.searchPlaceholder}
                className="w-64 rounded-lg border border-slate-300 bg-white pl-8 pr-3 py-1.5 text-xs focus:border-[#C8102E] focus:outline-none"
              />
            </div>

            <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
              {(['ALL', 'IB', 'AP'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={clsx(
                    'rounded-md px-2.5 py-1 transition-colors cursor-pointer',
                    mode === m ? 'bg-[#C8102E] text-white' : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  {m === 'ALL' ? t.planner.allAreas : m}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3.5 w-52">{t.ibAp.colAlberta}</th>
                  {(mode === 'ALL' || mode === 'IB') && (
                    <th className="p-3.5">{t.ibAp.colIb}</th>
                  )}
                  {(mode === 'ALL' || mode === 'AP') && (
                    <th className="p-3.5">{t.ibAp.colAp}</th>
                  )}
                  <th className="p-3.5">{t.ibAp.colTransfer}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((eq) => (
                  <tr key={eq.albertaCodes.join('-')} className="hover:bg-slate-50/70 align-top">
                    <td className="p-3.5">
                      <div className="flex flex-wrap gap-1">
                        {eq.albertaCodes.map((c) => (
                          <span
                            key={c}
                            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-slate-900"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                      <div className="mt-1 font-medium text-slate-700">
                        {locale === 'zh' ? eq.subjectZh : eq.subjectEn}
                      </div>
                      {(eq.companion35Zh || eq.companion35En) && (
                        <div className="mt-0.5 text-[10px] text-slate-500">
                          + {locale === 'zh' ? eq.companion35Zh : eq.companion35En}
                        </div>
                      )}
                    </td>

                    {(mode === 'ALL' || mode === 'IB') && (
                      <td className="p-3.5 text-slate-700 leading-relaxed">{eq.ibEquiv}</td>
                    )}

                    {(mode === 'ALL' || mode === 'AP') && (
                      <td className="p-3.5 text-slate-700 leading-relaxed">{eq.apEquiv}</td>
                    )}

                    <td className="p-3.5 text-slate-600 leading-relaxed space-y-1">
                      <div>
                        <strong className="text-slate-800">UCalgary: </strong>
                        {locale === 'zh' ? eq.ucalgaryNoteZh : eq.ucalgaryNoteEn}
                      </div>
                      <div>
                        <strong className="text-slate-800">UAlberta: </strong>
                        {locale === 'zh' ? eq.ualbertaNoteZh : eq.ualbertaNoteEn}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
