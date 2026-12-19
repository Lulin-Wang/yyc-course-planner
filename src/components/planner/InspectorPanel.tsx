'use client';

import clsx from 'clsx';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  Plus,
  Target,
  X,
} from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { COURSE_MAP, getCourse } from '@/data/courses';
import { PROGRAMS } from '@/data/programs';
import { useT } from '@/i18n';
import { evaluateIbApPotential } from '@/lib/engine';
import type { Grade, Issue, PlanAnalysis, StudentPlan, Term } from '@/lib/types';

export type InspectorTab = 'grad' | 'issues' | 'targets' | 'load';

interface InspectorPanelProps {
  plan: StudentPlan;
  analysis: PlanAnalysis;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  onHighlightItem: (itemId: string) => void;
  onAddSuggestion: (courseCode: string, grade: Grade, term: Term) => void;
  onUpdateTargets: (ids: string[]) => void;
}

export function InspectorPanel({
  plan,
  analysis,
  activeTab,
  onTabChange,
  onHighlightItem,
  onAddSuggestion,
  onUpdateTargets,
}: InspectorPanelProps) {
  const { t, locale } = useT();
  const [expandedReq, setExpandedReq] = useState<string | null>(null);
  const [editingTargets, setEditingTargets] = useState(false);

  const errorCount = analysis.allIssues.filter((i) => i.severity === 'error').length;
  const warningCount = analysis.allIssues.filter((i) => i.severity === 'warning').length;
  const pct = Math.min(
    100,
    Math.round((analysis.graduation.totalCredits / analysis.graduation.neededCredits) * 100),
  );

  const plannedCodes = new Set(plan.items.map((i) => i.courseCode));

  const tabs: Array<{
    id: InspectorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: React.ReactNode;
  }> = [
    {
      id: 'grad',
      label: t.planner.tabs.grad,
      icon: GraduationCap,
      badge: (
        <span
          className={clsx(
            'rounded-full px-1.5 py-px text-[10px] font-bold',
            analysis.graduation.met
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-slate-200 text-slate-700',
          )}
        >
          {analysis.graduation.totalCredits}
        </span>
      ),
    },
    {
      id: 'issues',
      label: t.planner.tabs.issues,
      icon: AlertCircle,
      badge:
        analysis.allIssues.length > 0 ? (
          <span
            className={clsx(
              'rounded-full px-1.5 py-px text-[10px] font-bold',
              errorCount > 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800',
            )}
          >
            {analysis.allIssues.length}
          </span>
        ) : undefined,
    },
    {
      id: 'targets',
      label: t.planner.tabs.targets,
      icon: Target,
      badge: (
        <span className="rounded-full bg-slate-100 px-1.5 py-px text-[10px] font-bold text-slate-700">
          {analysis.matches.length}
        </span>
      ),
    },
    {
      id: 'load',
      label: t.planner.tabs.load,
      icon: BarChart3,
    },
  ];

  const handleToggleTarget = (id: string) => {
    const exists = plan.targetProgramIds.includes(id);
    if (exists) {
      onUpdateTargets(plan.targetProgramIds.filter((x) => x !== id));
    } else if (plan.targetProgramIds.length < 5) {
      onUpdateTargets([...plan.targetProgramIds, id]);
    }
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Tab bar */}
      <div className="grid grid-cols-4 border-b border-slate-200 bg-slate-50/70">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={clsx(
                'flex flex-col items-center justify-center gap-0.5 py-2.5 px-1 text-[10px] font-semibold border-b-2 transition-colors cursor-pointer',
                active
                  ? 'border-[#C8102E] bg-white text-[#C8102E]'
                  : 'border-transparent text-slate-600 hover:text-slate-900',
              )}
            >
              <div className="flex items-center gap-1">
                <Icon className="h-3.5 w-3.5" />
                {tab.badge}
              </div>
              <span className="truncate max-w-full">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* ================= GRADUATION ================= */}
        {activeTab === 'grad' && (
          <>
            <div
              className={clsx(
                'rounded-xl border p-3.5',
                analysis.graduation.met
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-amber-200 bg-amber-50/60',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={clsx(
                    'inline-flex items-center gap-1.5 text-sm font-bold',
                    analysis.graduation.met ? 'text-emerald-800' : 'text-amber-900',
                  )}
                >
                  {analysis.graduation.met ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  )}
                  {analysis.graduation.met ? t.planner.gradMet : t.planner.gradNotMet}
                </span>
                <span className="text-xs font-bold text-slate-700">
                  {plan.board}
                </span>
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>{t.planner.totalCredits}</span>
                  <span>
                    {analysis.graduation.totalCredits} / {analysis.graduation.neededCredits}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/80 border border-slate-200/70">
                  <div
                    className={clsx(
                      'h-full rounded-full transition-all',
                      analysis.graduation.met ? 'bg-emerald-500' : 'bg-[#C8102E]',
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              {analysis.graduation.requirements.map((req) => {
                const open = expandedReq === req.id;
                return (
                  <div
                    key={req.id}
                    className="rounded-lg border border-slate-200 bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedReq(open ? null : req.id)}
                      className="flex w-full items-start gap-2 p-2.5 text-left hover:bg-slate-50 cursor-pointer"
                    >
                      <span
                        className={clsx(
                          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
                          req.met
                            ? 'bg-emerald-500 text-white'
                            : 'border border-slate-300 bg-white',
                        )}
                      >
                        {req.met && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 leading-snug">
                          {locale === 'zh' ? req.labelZh : req.labelEn}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                          <span className={req.met ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                            {req.earned} / {req.needed}{' '}
                            {req.unit === 'credits' ? t.planner.creditsUnit : ''}
                          </span>
                        </div>
                      </div>
                      {open ? (
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                    </button>

                    {open && (
                      <div className="border-t border-slate-100 bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-600 space-y-1.5">
                        <p>{locale === 'zh' ? req.explainZh : req.explainEn}</p>
                        {req.contributingCourses.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {req.contributingCourses.slice(0, 12).map((code) => (
                              <span
                                key={code}
                                className="rounded bg-white border border-slate-200 px-1.5 py-px font-mono text-[10px] text-slate-700"
                              >
                                {code}
                              </span>
                            ))}
                            {req.contributingCourses.length > 12 && (
                              <span className="text-[10px] text-slate-400">
                                +{req.contributingCourses.length - 12}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* IB / AP Transfer Credit Potential */}
            {(() => {
              const ibAp = evaluateIbApPotential(plan, COURSE_MAP);
              if (ibAp.eligibleCourses.length === 0 && plan.program !== 'IB' && plan.program !== 'AP') {
                return null;
              }
              return (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {t.planner.ibApBoxTitle}
                    </span>
                    <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-[#C8102E]">
                      {plan.program}
                    </span>
                  </div>

                  {(locale === 'zh' ? ibAp.advisoriesZh : ibAp.advisoriesEn).map((adv, idx) => (
                    <p key={idx} className="text-[11px] leading-relaxed text-slate-600">
                      {adv}
                    </p>
                  ))}

                  {ibAp.eligibleCourses.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {ibAp.eligibleCourses.map((c) => (
                        <span
                          key={c.courseCode}
                          className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
                        >
                          {c.courseCode}
                        </span>
                      ))}
                    </div>
                  )}

                  <Link
                    href="/ib-ap"
                    className="inline-block text-[11px] font-semibold text-[#C8102E] hover:underline pt-0.5"
                  >
                    {t.planner.ibApFullGuide}
                  </Link>
                </div>
              );
            })()}
          </>
        )}

        {/* ================= ISSUES ================= */}
        {activeTab === 'issues' && (
          <>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-red-50 border border-red-200 px-2.5 py-0.5 text-red-700">
                {t.planner.errorsCount.replace('{n}', String(errorCount))}
              </span>
              <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-amber-800">
                {t.planner.warningsCount.replace('{n}', String(warningCount))}
              </span>
            </div>

            {analysis.allIssues.length === 0 ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center">
                <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-600" />
                <p className="mt-2 text-xs font-medium text-emerald-800">
                  {t.planner.noIssues}
                </p>
              </div>
            ) : (
              <>
                <p className="text-[11px] text-slate-500">{t.planner.jumpHint}</p>
                <div className="space-y-2">
                  {analysis.allIssues.map((issue: Issue) => (
                    <button
                      key={issue.id}
                      type="button"
                      onClick={() => {
                        if (issue.itemId) onHighlightItem(issue.itemId);
                      }}
                      className={clsx(
                        'w-full rounded-lg border p-2.5 text-left text-xs leading-relaxed transition-colors cursor-pointer',
                        issue.severity === 'error'
                          ? 'border-red-200 bg-red-50/70 text-red-900 hover:bg-red-50'
                          : 'border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-50',
                      )}
                    >
                      <div className="flex items-start gap-2">
                        {issue.severity === 'error' ? (
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
                        ) : (
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        )}
                        <div>
                          <div className="font-medium">
                            {locale === 'zh' ? issue.messageZh : issue.messageEn}
                          </div>
                          {issue.grade && issue.term && (
                            <div className="mt-0.5 text-[10px] opacity-75">
                              G{issue.grade} {issue.term}
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {/* ================= TARGET PROGRAMS ================= */}
        {activeTab === 'targets' && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                {analysis.matches.length}/5
              </span>
              <button
                type="button"
                onClick={() => setEditingTargets((v) => !v)}
                className="text-xs font-semibold text-[#C8102E] hover:underline cursor-pointer"
              >
                {editingTargets ? t.planner.closePanel : t.planner.editTargets}
              </button>
            </div>

            {editingTargets && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 max-h-56 overflow-y-auto space-y-1">
                {PROGRAMS.map((p) => {
                  const active = plan.targetProgramIds.includes(p.id);
                  const disabled = !active && plan.targetProgramIds.length >= 5;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleToggleTarget(p.id)}
                      className={clsx(
                        'flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[11px] transition-colors cursor-pointer',
                        active
                          ? 'bg-[#FDF2F4] text-[#C8102E] font-semibold'
                          : disabled
                            ? 'text-slate-400 cursor-not-allowed'
                            : 'bg-white text-slate-700 hover:bg-slate-100',
                      )}
                    >
                      <span className="truncate">
                        {p.institution} · {locale === 'zh' ? p.nameZh : p.nameEn}
                      </span>
                      {active ? (
                        <X className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Plus className="h-3.5 w-3.5 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="space-y-3">
              {analysis.matches.map((m) => {
                const statusBadge =
                  m.status === 'MET'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                    : m.status === 'IN_PROGRESS'
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-red-100 text-red-800 border-red-200';
                const statusText =
                  m.status === 'MET'
                    ? t.planner.statusMET
                    : m.status === 'IN_PROGRESS'
                      ? t.planner.statusIN_PROGRESS
                      : t.planner.statusMISSING;

                return (
                  <div
                    key={m.programId}
                    className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                          {m.program.institution}
                        </div>
                        <div className="text-xs font-bold text-slate-900 leading-snug">
                          {locale === 'zh' ? m.program.nameZh : m.program.nameEn}
                        </div>
                      </div>
                      <span
                        className={clsx(
                          'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold',
                          statusBadge,
                        )}
                      >
                        {statusText}
                      </span>
                    </div>

                    {m.avgEstimate !== undefined && (
                      <div className="text-[11px] font-medium text-slate-600">
                        {t.planner.avgEstLabel}:{' '}
                        <span className="font-bold text-slate-900">
                          {m.avgEstimate}%
                        </span>{' '}
                        <span className="text-slate-400">({m.avgCount}/{m.slots.length})</span>
                      </div>
                    )}

                    <ul className="space-y-1">
                      {m.slots.map((s, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between gap-2 rounded bg-slate-50 px-2 py-1 text-[11px]"
                        >
                          <span className="truncate text-slate-600">
                            {locale === 'zh' ? s.slot.labelZh : s.slot.labelEn}
                          </span>
                          {s.filledBy ? (
                            <span className="shrink-0 font-mono font-semibold text-emerald-700">
                              {s.filledBy}
                              {s.filledByMark !== undefined ? ` (${s.filledByMark}%)` : ''}
                            </span>
                          ) : (
                            <span className="shrink-0 font-semibold text-red-600">
                              {t.planner.slotEmpty}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>

                    {m.suggestions.length > 0 && (
                      <div className="border-t border-slate-100 pt-2 space-y-1.5">
                        <div className="text-[10px] font-semibold text-slate-500">
                          {t.planner.suggestionsTitle}
                        </div>
                        {m.suggestions.map((sug) => {
                          const already = plannedCodes.has(sug.courseCode);
                          const c = getCourse(sug.courseCode);
                          return (
                            <div
                              key={`${m.programId}-${sug.courseCode}`}
                              className="flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-2 py-1.5"
                            >
                              <div className="min-w-0">
                                <div className="font-mono text-[11px] font-bold text-slate-900">
                                  {sug.courseCode}
                                  <span className="ml-1.5 font-sans font-normal text-[10px] text-slate-500">
                                    → G{sug.suggestedGrade} {sug.suggestedTerm}
                                  </span>
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">
                                  {c && locale === 'zh' ? `${c.nameZh} · ` : ''}
                                  {locale === 'zh' ? sug.reasonZh : sug.reasonEn}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={already}
                                onClick={() =>
                                  onAddSuggestion(
                                    sug.courseCode,
                                    sug.suggestedGrade,
                                    sug.suggestedTerm,
                                  )
                                }
                                className={clsx(
                                  'shrink-0 rounded px-2 py-1 text-[10px] font-bold transition-colors cursor-pointer',
                                  already
                                    ? 'bg-slate-100 text-slate-400 cursor-default'
                                    : 'bg-[#C8102E] text-white hover:bg-[#A00D25]',
                                )}
                              >
                                {already ? t.planner.alreadyInPlan : t.planner.oneClickAdd}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* IB / AP Transfer Credit Potential */}
            {(() => {
              const ibAp = evaluateIbApPotential(plan, COURSE_MAP);
              if (ibAp.eligibleCourses.length === 0 && plan.program !== 'IB' && plan.program !== 'AP') {
                return null;
              }
              return (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {t.planner.ibApBoxTitle}
                    </span>
                    <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-[#C8102E]">
                      {plan.program}
                    </span>
                  </div>

                  {(locale === 'zh' ? ibAp.advisoriesZh : ibAp.advisoriesEn).map((adv, idx) => (
                    <p key={idx} className="text-[11px] leading-relaxed text-slate-600">
                      {adv}
                    </p>
                  ))}

                  {ibAp.eligibleCourses.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {ibAp.eligibleCourses.map((c) => (
                        <span
                          key={c.courseCode}
                          className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
                        >
                          {c.courseCode}
                        </span>
                      ))}
                    </div>
                  )}

                  <Link
                    href="/ib-ap"
                    className="inline-block text-[11px] font-semibold text-[#C8102E] hover:underline pt-0.5"
                  >
                    {t.planner.ibApFullGuide}
                  </Link>
                </div>
              );
            })()}
          </>
        )}

        {/* ================= LOAD ================= */}
        {activeTab === 'load' && (
          <>
            <div>
              <h3 className="text-xs font-bold text-slate-900">{t.planner.loadTitle}</h3>
              <p className="mt-0.5 text-[11px] text-slate-500">{t.planner.loadLegend}</p>
            </div>
            <div className="space-y-2">
              {analysis.load
                .filter((l) => l.courseCount > 0 || l.term === 'S1' || l.term === 'S2')
                .map((l) => {
                  const pctScore = Math.min(100, Math.round((l.workloadScore / 20) * 100));
                  const high = l.workloadScore >= 14 || l.diplomaExamCount >= 3;
                  const overloaded = l.warnings.some(
                    (w) => w.category === 'OVERLOAD' || w.category === 'SUMMER_LIMIT',
                  );
                  return (
                    <div
                      key={`${l.grade}-${l.term}`}
                      className={clsx(
                        'rounded-lg border p-2.5 space-y-1.5',
                        overloaded
                          ? 'border-red-300 bg-red-50/50'
                          : high
                            ? 'border-amber-300 bg-amber-50/50'
                            : 'border-slate-200 bg-white',
                      )}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900">
                          G{l.grade} {l.term}
                        </span>
                        <span className="text-[11px] text-slate-600">
                          {l.blocks}/{l.maxBlocks} {t.planner.blocksLabel} · {l.credits}cr
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={clsx(
                            'h-full rounded-full transition-all',
                            overloaded
                              ? 'bg-red-500'
                              : high
                                ? 'bg-amber-500'
                                : 'bg-emerald-500',
                          )}
                          style={{ width: `${pctScore}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span>
                          {t.planner.workloadLabel}: <strong className="text-slate-700">{l.workloadScore}</strong>
                        </span>
                        <span>
                          {t.planner.diplomaCountLabel}:{' '}
                          <strong className={l.diplomaExamCount >= 3 ? 'text-amber-700' : 'text-slate-700'}>
                            {l.diplomaExamCount}
                          </strong>
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* IB / AP Transfer Credit Potential */}
            {(() => {
              const ibAp = evaluateIbApPotential(plan, COURSE_MAP);
              if (ibAp.eligibleCourses.length === 0 && plan.program !== 'IB' && plan.program !== 'AP') {
                return null;
              }
              return (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {t.planner.ibApBoxTitle}
                    </span>
                    <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-[#C8102E]">
                      {plan.program}
                    </span>
                  </div>

                  {(locale === 'zh' ? ibAp.advisoriesZh : ibAp.advisoriesEn).map((adv, idx) => (
                    <p key={idx} className="text-[11px] leading-relaxed text-slate-600">
                      {adv}
                    </p>
                  ))}

                  {ibAp.eligibleCourses.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {ibAp.eligibleCourses.map((c) => (
                        <span
                          key={c.courseCode}
                          className="rounded bg-white border border-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700"
                        >
                          {c.courseCode}
                        </span>
                      ))}
                    </div>
                  )}

                  <Link
                    href="/ib-ap"
                    className="inline-block text-[11px] font-semibold text-[#C8102E] hover:underline pt-0.5"
                  >
                    {t.planner.ibApFullGuide}
                  </Link>
                </div>
              );
            })()}
          </>
        )}
      </div>
    </div>
  );
}
