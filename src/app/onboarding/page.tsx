'use client';

import clsx from 'clsx';
import { AlertTriangle, ArrowRight, Check, School, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PROGRAMS } from '@/data/programs';
import { getSchool, SCHOOLS } from '@/data/schools';
import { TEMPLATES } from '@/data/templates';
import { useT } from '@/i18n';
import type { Board, Grade, PlanTemplate, ProgramTrack } from '@/lib/types';
import { MAX_PLANS, usePlansStore } from '@/store/plans';

export default function OnboardingPage() {
  const { t, locale } = useT();
  const router = useRouter();
  const createPlanFromTemplate = usePlansStore((s) => s.createPlanFromTemplate);
  const planCount = usePlansStore((s) => s.plans.length);

  const [board, setBoard] = useState<Board>('CBE');
  const [schoolId, setSchoolId] = useState<string>('');
  const [startGrade, setStartGrade] = useState<Grade>(10);
  const [gradYear, setGradYear] = useState<number>(2029);
  const [program, setProgram] = useState<ProgramTrack>('REGULAR');
  const [targetIds, setTargetIds] = useState<string[]>([
    'ucalgary-eng',
    'ucalgary-sci-cs',
    'sait-softdev',
  ]);
  const [templateId, setTemplateId] = useState<PlanTemplate['id']>('STEM');
  const [planName, setPlanName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleToggleTarget = (id: string) => {
    setTargetIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  const handleStartGradeChange = (g: Grade) => {
    setStartGrade(g);
    // Current date is late 2026 -> G10 grad ~2029, G11 grad ~2028, G12 grad ~2027
    const suggested = g === 10 ? 2029 : g === 11 ? 2028 : 2027;
    setGradYear(suggested);
  };

  const handleTemplateSelect = (id: PlanTemplate['id']) => {
    setTemplateId(id);
    const tpl = TEMPLATES.find((x) => x.id === id);
    if (tpl && tpl.defaultTargets.length > 0 && id !== 'BLANK') {
      setTargetIds(tpl.defaultTargets.slice(0, 5));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (planCount >= MAX_PLANS) {
      setErrorMsg(t.onboarding.maxPlansError);
      return;
    }
    const created = createPlanFromTemplate({
      name: planName,
      board,
      schoolId: schoolId || undefined,
      startGrade,
      gradYear,
      program,
      targetProgramIds: targetIds,
      templateId,
    });
    if (!created) {
      setErrorMsg(t.onboarding.maxPlansError);
      return;
    }
    router.push('/planner');
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.onboarding.title}
        </h1>
        <p className="mt-2 text-sm text-slate-600">{t.onboarding.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Step 1: Board */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <School className="h-4 w-4 text-[#C8102E]" />
            {t.onboarding.stepBoard}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {([
              { id: 'CBE' as const, title: 'CBE（公立教育局）', titleEn: 'CBE (Public)', desc: t.onboarding.cbeDesc },
              { id: 'CCSD' as const, title: 'CCSD（天主教教育局）', titleEn: 'CCSD (Catholic)', desc: t.onboarding.ccsdDesc },
            ]).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setBoard(item.id);
                  const cur = getSchool(schoolId);
                  if (cur && cur.board !== item.id) {
                    setSchoolId('');
                  }
                }}
                className={clsx(
                  'rounded-lg border p-4 text-left transition-all cursor-pointer',
                  board === item.id
                    ? 'border-[#C8102E] bg-[#FDF2F4] ring-1 ring-[#C8102E]'
                    : 'border-slate-200 bg-white hover:border-slate-300',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {locale === 'zh' ? item.title : item.titleEn}
                  </span>
                  {board === item.id && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C8102E] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </button>
            ))}
          </div>

          {/* Optional school selector */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <label
              htmlFor="schoolSelect"
              className="block text-xs font-semibold text-slate-700 mb-2"
            >
              {t.onboarding.stepSchool}
            </label>
            <select
              id="schoolSelect"
              value={schoolId}
              onChange={(e) => setSchoolId(e.target.value)}
              className="w-full max-w-lg rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#C8102E] focus:outline-none"
            >
              <option value="">{t.onboarding.genericSchool}</option>
              {SCHOOLS.filter((s) => s.board === board).map((s) => (
                <option key={s.id} value={s.id}>
                  {locale === 'zh' ? `${s.nameZh} · ${s.nameEn}` : s.nameEn}
                  {s.area ? ` (${s.area})` : ''}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">{t.onboarding.schoolHint}</p>

            {(() => {
              const selectedSchool = getSchool(schoolId);
              if (!selectedSchool) return null;
              return (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {selectedSchool.programs.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#C8102E]/20 bg-[#FDF2F4] px-2.5 py-0.5 text-[11px] font-semibold text-[#C8102E]"
                    >
                      {t.schools.programTags[tag]}
                    </span>
                  ))}
                  <span className="text-[11px] text-slate-500 ml-1">
                    {selectedSchool.offeringsStatus === 'partial'
                      ? t.schools.statusPartial
                      : t.schools.statusCoreOnly}
                  </span>
                </div>
              );
            })()}
          </div>
        </section>

        {/* Step 2: Grade & Grad Year */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">{t.onboarding.stepGrade}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                {t.onboarding.startGradeLabel}
              </label>
              <div className="flex gap-2">
                {([10, 11, 12] as Grade[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleStartGradeChange(g)}
                    className={clsx(
                      'flex-1 rounded-lg border py-2.5 text-sm font-semibold transition-colors cursor-pointer',
                      startGrade === g
                        ? 'border-[#C8102E] bg-[#C8102E] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                    )}
                  >
                    Grade {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="gradYear"
                className="block text-xs font-semibold text-slate-700 mb-2"
              >
                {t.onboarding.gradYearLabel}
              </label>
              <select
                id="gradYear"
                value={gradYear}
                onChange={(e) => setGradYear(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#C8102E] focus:outline-none"
              >
                {[2027, 2028, 2029, 2030, 2031, 2032, 2033].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {gradYear >= 2031 && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{t.onboarding.draft2028Note}</span>
            </div>
          )}
        </section>

        {/* Step 3: Program track tag */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">{t.onboarding.stepProgram}</h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {([
              { id: 'REGULAR' as const, label: t.onboarding.programRegular },
              { id: 'IB' as const, label: t.onboarding.programIB },
              { id: 'AP' as const, label: t.onboarding.programAP },
              { id: 'FI' as const, label: t.onboarding.programFI },
            ]).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setProgram(p.id)}
                className={clsx(
                  'rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer',
                  program === p.id
                    ? 'border-[#C8102E] bg-[#FDF2F4] text-[#C8102E] font-semibold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-xs text-slate-500">{t.onboarding.programNote}</p>
        </section>

        {/* Step 4: Target programs */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">{t.onboarding.stepTargets}</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              {t.onboarding.targetsHint.replace('{n}', String(targetIds.length))}
            </span>
          </div>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAMS.map((prog) => {
              const selected = targetIds.includes(prog.id);
              const disabled = !selected && targetIds.length >= 5;
              return (
                <button
                  key={prog.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleToggleTarget(prog.id)}
                  className={clsx(
                    'rounded-lg border p-3 text-left transition-all cursor-pointer',
                    selected
                      ? 'border-[#C8102E] bg-[#FDF2F4] ring-1 ring-[#C8102E]'
                      : disabled
                        ? 'border-slate-100 bg-slate-50 opacity-50 cursor-not-allowed'
                        : 'border-slate-200 bg-white hover:border-slate-300',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      {prog.institution}
                    </span>
                    {selected && (
                      <Check className="h-4 w-4 shrink-0 text-[#C8102E]" />
                    )}
                  </div>
                  <div className="mt-1 text-sm font-bold text-slate-900 leading-snug">
                    {locale === 'zh' ? prog.nameZh : prog.nameEn}
                  </div>
                  {locale === 'zh' && (
                    <div className="mt-0.5 text-[11px] text-slate-500 truncate">
                      {prog.nameEn}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 5: Starter template */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#C8102E]" />
            {t.onboarding.stepTemplate}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleTemplateSelect(tpl.id)}
                className={clsx(
                  'rounded-lg border p-4 text-left transition-all cursor-pointer',
                  templateId === tpl.id
                    ? 'border-[#C8102E] bg-[#FDF2F4] ring-1 ring-[#C8102E]'
                    : 'border-slate-200 bg-white hover:border-slate-300',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">
                    {locale === 'zh' ? tpl.nameZh : tpl.nameEn}
                  </span>
                  {templateId === tpl.id && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C8102E] text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {locale === 'zh' ? tpl.descZh : tpl.descEn}
                </p>
              </button>
            ))}
          </div>

          <div className="mt-5">
            <label
              htmlFor="planName"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {t.onboarding.planNameLabel}
            </label>
            <input
              id="planName"
              type="text"
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder={t.onboarding.planNamePlaceholder}
              className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#C8102E] focus:outline-none"
            />
          </div>
        </section>

        {errorMsg && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-7 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#A00D25] transition-colors cursor-pointer"
          >
            {t.onboarding.createBtn}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
