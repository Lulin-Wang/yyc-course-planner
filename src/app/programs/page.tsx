'use client';

import clsx from 'clsx';
import { AlertCircle, Check, ExternalLink, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useClientReady } from '@/components/useClientReady';
import { PROGRAMS } from '@/data/programs';
import { useT } from '@/i18n';
import { useActivePlan, usePlansStore } from '@/store/plans';

export default function ProgramsPage() {
  const { t, locale } = useT();
  const ready = useClientReady();
  const activePlan = useActivePlan();
  const setTargets = usePlansStore((s) => s.setTargets);

  const [query, setQuery] = useState('');
  const [institution, setInstitution] = useState('ALL');

  const institutions = useMemo(
    () => [...new Set(PROGRAMS.map((p) => p.institution))],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROGRAMS.filter((p) => {
      if (institution !== 'ALL' && p.institution !== institution) return false;
      if (!q) return true;
      return (
        p.nameEn.toLowerCase().includes(q) ||
        p.nameZh.toLowerCase().includes(q) ||
        p.institution.toLowerCase().includes(q)
      );
    });
  }, [query, institution]);

  const toggleTarget = (programId: string) => {
    if (!activePlan) return;
    const exists = activePlan.targetProgramIds.includes(programId);
    if (exists) {
      setTargets(
        activePlan.id,
        activePlan.targetProgramIds.filter((id) => id !== programId),
      );
    } else if (activePlan.targetProgramIds.length < 5) {
      setTargets(activePlan.id, [...activePlan.targetProgramIds, programId]);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.programs.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl">{t.programs.subtitle}</p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.programs.searchPlaceholder}
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-[#C8102E] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setInstitution('ALL')}
            className={clsx(
              'rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
              institution === 'ALL'
                ? 'bg-[#C8102E] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50',
            )}
          >
            {t.programs.allInstitutions}
          </button>
          {institutions.map((inst) => (
            <button
              key={inst}
              type="button"
              onClick={() => setInstitution(inst)}
              className={clsx(
                'rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                institution === inst
                  ? 'bg-[#C8102E] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50',
              )}
            >
              {inst}
            </button>
          ))}
        </div>
      </div>

      {/* Program cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((prog) => {
          const isTracked =
            ready && activePlan?.targetProgramIds.includes(prog.id);
          const canAdd =
            ready &&
            activePlan &&
            !isTracked &&
            activePlan.targetProgramIds.length < 5;

          return (
            <div
              key={prog.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#C8102E]">
                    {prog.institution}
                  </div>
                  <h2 className="mt-1 text-base font-bold text-slate-900">
                    {locale === 'zh' ? prog.nameZh : prog.nameEn}
                  </h2>
                  {locale === 'zh' && (
                    <div className="text-xs text-slate-500">{prog.nameEn}</div>
                  )}
                </div>

                {ready && activePlan && (
                  <button
                    type="button"
                    disabled={!isTracked && !canAdd}
                    onClick={() => toggleTarget(prog.id)}
                    className={clsx(
                      'shrink-0 inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                      isTracked
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                        : canAdd
                          ? 'bg-slate-900 text-white hover:bg-[#C8102E]'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed',
                    )}
                  >
                    {isTracked ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        {t.programs.addedToActive}
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        {t.programs.addToActive}
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="mt-4">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
                  {t.programs.slotsTitle} ({prog.slots.length})
                </div>
                <ul className="space-y-1.5">
                  {prog.slots.map((slot, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-md bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[10px] font-bold text-slate-700">
                        {idx + 1}
                      </span>
                      <span>
                        <span className="font-medium">
                          {locale === 'zh' ? slot.labelZh : slot.labelEn}
                        </span>
                        {'anyOf' in slot && slot.anyOf.length > 0 && (
                          <span className="ml-1.5 text-[11px] text-slate-500">
                            [{slot.anyOf.join(' / ')}]
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {(prog.notesZh || prog.notesEn) && (
                <p className="mt-3 text-xs leading-relaxed text-slate-600 bg-slate-50/70 rounded-md p-2.5 border border-slate-100">
                  {locale === 'zh' ? prog.notesZh ?? prog.notesEn : prog.notesEn ?? prog.notesZh}
                </p>
              )}

              <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 text-[11px] text-slate-500">
                <div className="flex items-center gap-2">
                  <a
                    href={prog.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#C8102E] hover:underline"
                  >
                    {t.programs.sourceLink}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span>·</span>
                  <span>
                    {t.programs.lastVerified}: {prog.lastVerified}
                  </span>
                </div>
                {prog.needsVerification && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    <AlertCircle className="h-3 w-3" />
                    {t.programs.needsVerification}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
