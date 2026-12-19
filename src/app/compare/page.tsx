'use client';

import clsx from 'clsx';
import { CheckCircle2, Plus, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useClientReady } from '@/components/useClientReady';
import { PROGRAM_MAP } from '@/data/programs';
import { useT } from '@/i18n';
import { analyzePlan, matchProgram } from '@/lib/engine';
import { COURSE_MAP } from '@/data/courses';
import { usePlansStore } from '@/store/plans';

export default function ComparePage() {
  const { t, locale } = useT();
  const ready = useClientReady();
  const plans = usePlansStore((s) => s.plans);

  const [leftId, setLeftId] = useState<string>('');
  const [rightId, setRightId] = useState<string>('');

  const effectiveLeft = plans.find((p) => p.id === leftId) ?? plans[0];
  const effectiveRight =
    plans.find((p) => p.id === rightId && p.id !== effectiveLeft?.id) ??
    plans.find((p) => p.id !== effectiveLeft?.id);

  const leftAnalysis = useMemo(
    () => (effectiveLeft ? analyzePlan(effectiveLeft) : null),
    [effectiveLeft],
  );
  const rightAnalysis = useMemo(
    () => (effectiveRight ? analyzePlan(effectiveRight) : null),
    [effectiveRight],
  );

  const unionPrograms = useMemo(() => {
    if (!effectiveLeft || !effectiveRight) return [];
    const ids = [
      ...new Set([
        ...effectiveLeft.targetProgramIds,
        ...effectiveRight.targetProgramIds,
      ]),
    ];
    return ids.map((id) => PROGRAM_MAP[id]).filter(Boolean);
  }, [effectiveLeft, effectiveRight]);

  if (!ready) {
    return <div className="p-10 text-center text-sm text-slate-500">Loading…</div>;
  }

  if (plans.length < 2 || !effectiveLeft || !effectiveRight || !leftAnalysis || !rightAnalysis) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-slate-900">{t.compare.title}</h1>
        <p className="mt-3 text-sm text-slate-600">{t.compare.needTwoPlans}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/planner"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            {t.nav.planner}
          </Link>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C8102E] px-4 py-2 text-sm font-bold text-white hover:bg-[#A00D25]"
          >
            <Plus className="h-4 w-4" />
            {t.nav.onboarding}
          </Link>
        </div>
      </div>
    );
  }

  const badgeFor = (status: 'MET' | 'IN_PROGRESS' | 'MISSING') => {
    if (status === 'MET') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
          {t.planner.statusMET}
        </span>
      );
    }
    if (status === 'IN_PROGRESS') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
          {t.planner.statusIN_PROGRESS}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
        {t.planner.statusMISSING}
      </span>
    );
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.compare.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{t.compare.subtitle}</p>
      </div>

      {/* Plan pickers & summary cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {[
          {
            label: t.compare.leftPlan,
            plan: effectiveLeft,
            analysis: leftAnalysis,
            onChange: setLeftId,
          },
          {
            label: t.compare.rightPlan,
            plan: effectiveRight,
            analysis: rightAnalysis,
            onChange: setRightId,
          },
        ].map((side) => {
          const errs = side.analysis.allIssues.filter((i) => i.severity === 'error').length;
          const warns = side.analysis.allIssues.filter((i) => i.severity === 'warning').length;
          return (
            <div
              key={side.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1.5">
                  {side.label}
                </div>
                <select
                  value={side.plan.id}
                  onChange={(e) => side.onChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-bold text-slate-900"
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.board})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-[10px] text-slate-500">{t.compare.gradStatus}</div>
                  <div className="mt-1 flex justify-center">
                    {side.analysis.graduation.met ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-[10px] text-slate-500">{t.compare.totalCredits}</div>
                  <div className="mt-1 text-base font-extrabold text-slate-900">
                    {side.analysis.graduation.totalCredits}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <div className="text-[10px] text-slate-500">{t.compare.issuesLabel}</div>
                  <div className="mt-1 text-sm font-bold">
                    <span className={errs > 0 ? 'text-red-600' : 'text-emerald-600'}>{errs}</span>
                    <span className="text-slate-400"> / </span>
                    <span className={warns > 0 ? 'text-amber-600' : 'text-slate-600'}>{warns}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Program Matrix */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">{t.compare.matrixTitle}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">{t.compare.programCol}</th>
                <th className="px-4 py-3">{effectiveLeft.name}</th>
                <th className="px-4 py-3">{effectiveRight.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {unionPrograms.map((prog) => {
                const lMatch = matchProgram(
                  effectiveLeft,
                  prog,
                  COURSE_MAP,
                  leftAnalysis.prereqIssues,
                );
                const rMatch = matchProgram(
                  effectiveRight,
                  prog,
                  COURSE_MAP,
                  rightAnalysis.prereqIssues,
                );
                return (
                  <tr key={prog.id} className={clsx('hover:bg-slate-50/70')}>
                    <td className="px-4 py-3">
                      <div className="text-[11px] font-semibold text-slate-500">
                        {prog.institution}
                      </div>
                      <div className="font-bold text-slate-900">
                        {locale === 'zh' ? prog.nameZh : prog.nameEn}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{badgeFor(lMatch.status)}</div>
                      {lMatch.missing.length > 0 && (
                        <div className="mt-1 text-[11px] text-red-600 font-mono">
                          {lMatch.missing.join(', ')}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div>{badgeFor(rMatch.status)}</div>
                      {rMatch.missing.length > 0 && (
                        <div className="mt-1 text-[11px] text-red-600 font-mono">
                          {rMatch.missing.join(', ')}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
