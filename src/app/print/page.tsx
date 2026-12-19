'use client';

import clsx from 'clsx';
import { ArrowLeft, CheckCircle2, Printer, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';
import { useClientReady } from '@/components/useClientReady';
import { getCourse } from '@/data/courses';
import { getSchool } from '@/data/schools';
import { useT } from '@/i18n';
import { analyzePlan, GRADES, TERMS } from '@/lib/engine';
import { useActivePlan } from '@/store/plans';

export default function PrintPage() {
  const { t, locale } = useT();
  const ready = useClientReady();
  const activePlan = useActivePlan();

  const analysis = useMemo(
    () => (activePlan ? analyzePlan(activePlan) : null),
    [activePlan],
  );

  if (!ready) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading…</div>;
  }

  if (!activePlan || !analysis) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">{t.planner.noPlanTitle}</h1>
        <Link
          href="/onboarding"
          className="mt-4 inline-flex rounded-lg bg-[#C8102E] px-4 py-2 text-sm font-bold text-white"
        >
          {t.planner.goOnboarding}
        </Link>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);

  const counselorQuestions: string[] = [];
  for (const iss of analysis.allIssues) {
    counselorQuestions.push(locale === 'zh' ? iss.messageZh : iss.messageEn);
  }
  for (const m of analysis.matches) {
    if (m.status === 'MISSING') {
      counselorQuestions.push(
        locale === 'zh'
          ? `目标专业「${m.program.institution} - ${m.program.nameZh}」目前仍缺：${m.missing.join('、')}，请问本校建议安排在哪个学期修读？`
          : `For ${m.program.institution} - ${m.program.nameEn}, the plan is missing ${m.missing.join(', ')}. When does our school recommend taking these?`,
      );
    }
  }
  counselorQuestions.push(t.print.counselorGeneric1, t.print.counselorGeneric2);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 space-y-6 bg-white">
      {/* Top action bar (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
        <Link
          href="/planner"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-[#C8102E]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.print.backBtn}
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-5 py-2 text-sm font-bold text-white hover:bg-[#A00D25] cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          {t.print.printBtn}
        </button>
      </div>

      {/* Printable header */}
      <div className="border-b-2 border-[#C8102E] pb-4">
        <h1 className="text-2xl font-extrabold text-slate-900">{t.print.title}</h1>
        <div className="mt-1 text-base font-semibold text-slate-700">{activePlan.name}</div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600">
          <span>
            <strong>{t.print.metaBoard}:</strong> {activePlan.board}
          </span>
          {(() => {
            const sch = getSchool(activePlan.schoolId);
            if (!sch) return null;
            return (
              <span>
                <strong>{t.print.metaSchool}:</strong>{' '}
                {locale === 'zh' ? sch.nameZh : sch.nameEn}
              </span>
            );
          })()}
          <span>
            <strong>{t.print.metaGradYear}:</strong> {activePlan.gradYear}
          </span>
          <span>
            <strong>{t.print.metaProgram}:</strong> {activePlan.program}
          </span>
          <span>
            <strong>{t.print.metaCredits}:</strong> {analysis.graduation.totalCredits}
          </span>
          <span>
            <strong>{t.print.metaDate}:</strong> {today}
          </span>
        </div>
      </div>

      {/* 3-year schedule table */}
      <section>
        <h2 className="text-base font-bold text-slate-900 mb-3">{t.print.gridTitle}</h2>
        <table className="w-full border-collapse border border-slate-300 text-xs">
          <thead>
            <tr className="bg-slate-100">
              <th className="border border-slate-300 p-2 text-left w-20">Grade</th>
              {TERMS.map((term) => (
                <th key={term} className="border border-slate-300 p-2 text-left">
                  {term}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GRADES.map((grade) => (
              <tr key={grade}>
                <td className="border border-slate-300 p-2 font-bold align-top bg-slate-50">
                  Grade {grade}
                </td>
                {TERMS.map((term) => {
                  const items = activePlan.items.filter(
                    (i) => i.grade === grade && i.term === term,
                  );
                  return (
                    <td key={term} className="border border-slate-300 p-2 align-top">
                      {items.length === 0 ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <ul className="space-y-1">
                          {items.map((it) => {
                            const c = getCourse(it.courseCode);
                            return (
                              <li key={it.id} className="leading-snug">
                                <span className="font-mono font-bold text-slate-900">
                                  {it.courseCode}
                                </span>{' '}
                                <span className="text-slate-600">
                                  {c ? (locale === 'zh' ? c.nameZh : c.nameEn) : ''}
                                </span>
                                {c?.diplomaExam && (
                                  <span className="ml-1 text-[10px] font-bold text-[#C8102E]">
                                    [{t.planner.diplomaBadge}]
                                  </span>
                                )}
                                <span className="ml-1 text-[10px] text-slate-500">
                                  ({c?.credits ?? 0}cr)
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Graduation & Targets side by side */}
      <div className="grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
            {t.print.gradTitle}
            {analysis.graduation.met ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            ) : (
              <XCircle className="h-4 w-4 text-red-600" />
            )}
          </h2>
          <ul className="space-y-1.5 text-xs">
            {analysis.graduation.requirements.map((req) => (
              <li
                key={req.id}
                className="flex items-start justify-between gap-2 border-b border-slate-100 pb-1.5"
              >
                <span className="text-slate-800">
                  {req.met ? '☑' : '☐'} {locale === 'zh' ? req.labelZh : req.labelEn}
                </span>
                <span
                  className={clsx(
                    'shrink-0 font-semibold',
                    req.met ? 'text-emerald-700' : 'text-red-600',
                  )}
                >
                  {req.earned}/{req.needed}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-base font-bold text-slate-900 mb-2">{t.print.targetsTitle}</h2>
          <div className="space-y-2.5 text-xs">
            {analysis.matches.map((m) => (
              <div key={m.programId} className="rounded-lg border border-slate-200 p-2.5">
                <div className="flex items-center justify-between font-bold text-slate-900">
                  <span>
                    {m.program.institution} · {locale === 'zh' ? m.program.nameZh : m.program.nameEn}
                  </span>
                  <span
                    className={clsx(
                      'rounded px-1.5 py-px text-[10px]',
                      m.status === 'MET'
                        ? 'bg-emerald-100 text-emerald-800'
                        : m.status === 'IN_PROGRESS'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-800',
                    )}
                  >
                    {m.status === 'MET'
                      ? t.planner.statusMET
                      : m.status === 'IN_PROGRESS'
                        ? t.planner.statusIN_PROGRESS
                        : t.planner.statusMISSING}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-600 font-mono">
                  {m.slots.map((s) => s.filledBy ?? 'MISSING').join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Counselor checklist */}
      <section className="rounded-xl border border-slate-300 bg-slate-50 p-4">
        <h2 className="text-base font-bold text-slate-900 mb-2">{t.print.counselorTitle}</h2>
        <ul className="list-disc pl-5 space-y-1 text-xs leading-relaxed text-slate-700">
          {counselorQuestions.map((q, idx) => (
            <li key={idx}>{q}</li>
          ))}
        </ul>
      </section>

      {/* Print disclaimer */}
      <p className="hidden print:block border-t border-slate-200 pt-3 text-[11px] text-slate-500">
        {t.disclaimerShort}
      </p>
    </div>
  );
}
