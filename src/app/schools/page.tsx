'use client';

import clsx from 'clsx';
import { AlertCircle, Check, ExternalLink, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useClientReady } from '@/components/useClientReady';
import { SCHOOLS } from '@/data/schools';
import { useT } from '@/i18n';
import type { Board } from '@/lib/types';
import { useActivePlan, usePlansStore } from '@/store/plans';

export default function SchoolsPage() {
  const { t, locale } = useT();
  const ready = useClientReady();
  const activePlan = useActivePlan();
  const updatePlanMeta = usePlansStore((s) => s.updatePlanMeta);

  const [boardFilter, setBoardFilter] = useState<'ALL' | Board>('ALL');

  const filtered = SCHOOLS.filter(
    (s) => boardFilter === 'ALL' || s.board === boardFilter,
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.schools.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600 max-w-3xl">
          {t.schools.subtitle}
        </p>
      </div>

      {/* Board filter */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {(['ALL', 'CBE', 'CCSD'] as const).map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBoardFilter(b)}
            className={clsx(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              boardFilter === b
                ? 'bg-[#C8102E] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50',
            )}
          >
            {b === 'ALL' ? t.schools.allBoards : b}
          </button>
        ))}

        {ready && !activePlan && (
          <span className="ml-2 text-xs text-slate-500">
            {t.schools.noActivePlanHint}
          </span>
        )}
      </div>

      {/* School cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((school) => {
          const officialCount = school.offerings.filter(
            (o) => o.confidence === 'official',
          ).length;
          const isCurrent = ready && activePlan?.schoolId === school.id;
          const boardMismatch =
            ready && activePlan && activePlan.board !== school.board;

          return (
            <div
              key={school.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-700">
                      {school.board}
                    </span>
                    {school.area && (
                      <span className="inline-flex items-center gap-0.5 text-slate-500">
                        <MapPin className="h-3 w-3" />
                        {school.area}
                      </span>
                    )}
                    <span
                      className={clsx(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold',
                        school.offeringsStatus === 'partial'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-100 text-slate-600',
                      )}
                    >
                      {school.offeringsStatus === 'partial'
                        ? t.schools.statusPartial
                        : t.schools.statusCoreOnly}
                    </span>
                  </div>

                  <h2 className="mt-2 text-base font-bold text-slate-900">
                    {locale === 'zh' ? school.nameZh : school.nameEn}
                  </h2>
                  {locale === 'zh' && (
                    <div className="text-xs text-slate-500">{school.nameEn}</div>
                  )}
                </div>

                {ready && activePlan && (
                  <button
                    type="button"
                    disabled={Boolean(boardMismatch)}
                    onClick={() =>
                      updatePlanMeta(activePlan.id, {
                        schoolId: isCurrent ? undefined : school.id,
                      })
                    }
                    className={clsx(
                      'shrink-0 inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                      isCurrent
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : boardMismatch
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-slate-900 text-white hover:bg-[#C8102E]',
                    )}
                  >
                    {isCurrent ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        {t.schools.currentSchool}
                      </>
                    ) : boardMismatch ? (
                      t.schools.boardMismatchBtn
                    ) : (
                      t.schools.setActiveSchool
                    )}
                  </button>
                )}
              </div>

              {/* Program tags */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {school.programs.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#C8102E]/20 bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#C8102E]"
                  >
                    {t.schools.programTags[tag]}
                  </span>
                ))}
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {t.schools.officialCount}: {officialCount}
                </span>
              </div>

              {(school.programNotesZh || school.programNotesEn) && (
                <p className="mt-3 text-xs leading-relaxed text-slate-600 bg-slate-50/70 rounded-md p-2.5 border border-slate-100">
                  {locale === 'zh'
                    ? school.programNotesZh ?? school.programNotesEn
                    : school.programNotesEn ?? school.programNotesZh}
                </p>
              )}

              <div className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 text-[11px] text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  {school.sourceUrls.map((url, idx) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#C8102E] hover:underline"
                    >
                      {t.schools.sourceLink}
                      {school.sourceUrls.length > 1 ? ` ${idx + 1}` : ''}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                  <span>·</span>
                  <span>
                    {t.schools.lastVerified}: {school.lastVerified}
                  </span>
                </div>

                {school.needsVerification && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    <AlertCircle className="h-3 w-3" />
                    {t.schools.needsVerification}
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
