'use client';

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import clsx from 'clsx';
import {
  AlertTriangle,
  Copy,
  GitCompareArrows,
  PanelBottomOpen,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { CatalogSidebar } from '@/components/planner/CatalogSidebar';
import { CourseCard } from '@/components/planner/CourseCard';
import { CourseInfoModal, ItemModal } from '@/components/planner/CourseModal';
import { InspectorPanel, type InspectorTab } from '@/components/planner/InspectorPanel';
import { useClientReady } from '@/components/useClientReady';
import { getCourse } from '@/data/courses';
import { SCHOOLS } from '@/data/schools';
import { useT } from '@/i18n';
import { analyzePlan, GRADES, TERMS } from '@/lib/engine';
import type { Course, Grade, Issue, PlanItem, Term, TermLoad } from '@/lib/types';
import { MAX_PLANS, useActivePlan, usePlansStore } from '@/store/plans';

function TermCell({
  grade,
  term,
  label,
  items,
  termLoad,
  issuesByItem,
  highlightedItemId,
  onSelectItem,
  emptyLabel,
}: {
  grade: Grade;
  term: Term;
  label: string;
  items: PlanItem[];
  termLoad: TermLoad | undefined;
  issuesByItem: Map<string, Issue[]>;
  highlightedItemId: string | null;
  onSelectItem: (item: PlanItem) => void;
  emptyLabel: string;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `cell::${grade}::${term}`,
    data: { grade, term },
  });

  const blocks = termLoad?.blocks ?? items.length;
  const maxBlocks = termLoad?.maxBlocks ?? (term === 'SUMMER' ? 2 : 4);
  const hasOverload = termLoad?.warnings.some(
    (w) => w.category === 'OVERLOAD' || w.category === 'SUMMER_LIMIT',
  );
  const hasDiplomaWarn = termLoad?.warnings.some(
    (w) => w.category === 'DIPLOMA_LOAD' || w.category === 'WORKLOAD',
  );

  return (
    <div
      ref={setNodeRef}
      data-cell={`${grade}-${term}`}
      className={clsx(
        'flex min-h-[140px] flex-col rounded-xl border p-2 transition-colors',
        isOver
          ? 'border-[#C8102E] bg-[#FDF2F4]/80 ring-2 ring-[#C8102E]/30'
          : hasOverload
            ? 'border-red-300 bg-red-50/30'
            : hasDiplomaWarn
              ? 'border-amber-300 bg-amber-50/20'
              : 'border-slate-200 bg-white',
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-1 px-0.5">
        <span className="text-[11px] font-bold text-slate-700 truncate">{label}</span>
        <span
          className={clsx(
            'shrink-0 rounded px-1.5 py-px text-[10px] font-semibold',
            hasOverload
              ? 'bg-red-100 text-red-700'
              : hasDiplomaWarn
                ? 'bg-amber-100 text-amber-800'
                : 'bg-slate-100 text-slate-600',
          )}
        >
          {blocks}/{maxBlocks} · {termLoad?.credits ?? 0}cr
        </span>
      </div>

      <div className="flex-1 space-y-1.5">
        {items.length === 0 ? (
          <div className="flex h-full min-h-[82px] items-center justify-center rounded-lg border border-dashed border-slate-200 px-2 text-center text-[10px] text-slate-400">
            {emptyLabel}
          </div>
        ) : (
          items.map((item) => (
            <CourseCard
              key={item.id}
              item={item}
              issues={issuesByItem.get(item.id) ?? []}
              highlighted={highlightedItemId === item.id}
              onSelect={onSelectItem}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function PlannerPage() {
  const { t, locale } = useT();
  const ready = useClientReady();

  const plans = usePlansStore((s) => s.plans);
  const activePlan = useActivePlan();
  const setActivePlan = usePlansStore((s) => s.setActivePlan);
  const duplicatePlan = usePlansStore((s) => s.duplicatePlan);
  const renamePlan = usePlansStore((s) => s.renamePlan);
  const deletePlan = usePlansStore((s) => s.deletePlan);
  const updatePlanMeta = usePlansStore((s) => s.updatePlanMeta);
  const addItem = usePlansStore((s) => s.addItem);
  const moveItem = usePlansStore((s) => s.moveItem);
  const removeItem = usePlansStore((s) => s.removeItem);
  const setEstMark = usePlansStore((s) => s.setEstMark);
  const toggleCompleted = usePlansStore((s) => s.toggleCompleted);
  const setTargets = usePlansStore((s) => s.setTargets);

  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('grad');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [infoCourse, setInfoCourse] = useState<Course | null>(null);
  const [highlightedItemId, setHighlightedItemId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [activeDrag, setActiveDrag] = useState<{
    source: 'catalog' | 'grid';
    itemId?: string;
    courseCode: string;
  } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileDrawerOpen(false);
        setSelectedItemId(null);
        setInfoCourse(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 5 } }),
  );

  const analysis = useMemo(
    () => (activePlan ? analyzePlan(activePlan) : null),
    [activePlan],
  );

  const issuesByItem = useMemo(() => {
    const map = new Map<string, Issue[]>();
    if (!analysis) return map;
    for (const iss of analysis.allIssues) {
      if (!iss.itemId) continue;
      const arr = map.get(iss.itemId) ?? [];
      arr.push(iss);
      map.set(iss.itemId, arr);
    }
    return map;
  }, [analysis]);

  const termLabel = (term: Term) => {
    switch (term) {
      case 'S1':
        return t.planner.termS1;
      case 'S2':
        return t.planner.termS2;
      case 'SUMMER':
        return t.planner.termSummer;
      case 'ONLINE':
        return t.planner.termOnline;
    }
  };

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center p-10 text-sm text-slate-500">
        Loading…
      </div>
    );
  }

  if (!activePlan || !analysis) {
    return (
      <div className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <h1 className="text-xl font-bold text-slate-900">{t.planner.noPlanTitle}</h1>
        <p className="mt-2 text-sm text-slate-600">{t.planner.noPlanDesc}</p>
        <Link
          href="/onboarding"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#A00D25]"
        >
          <Plus className="h-4 w-4" />
          {t.planner.goOnboarding}
        </Link>
      </div>
    );
  }

  const selectedItem = selectedItemId
    ? activePlan.items.find((i) => i.id === selectedItemId) ?? null
    : null;

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as {
      source: 'catalog' | 'grid';
      itemId?: string;
      courseCode: string;
    };
    if (data) setActiveDrag(data);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDrag(null);
    const over = event.over;
    if (!over) return;
    const targetData = over.data.current as { grade: Grade; term: Term } | undefined;
    const dragData = event.active.data.current as
      | { source: 'catalog' | 'grid'; itemId?: string; courseCode: string }
      | undefined;
    if (!targetData || !dragData) return;

    if (dragData.source === 'catalog') {
      addItem(activePlan.id, dragData.courseCode, targetData.grade, targetData.term);
    } else if (dragData.source === 'grid' && dragData.itemId) {
      moveItem(activePlan.id, dragData.itemId, targetData.grade, targetData.term);
    }
  };

  const handleHighlightItem = (itemId: string) => {
    setHighlightedItemId(itemId);
    setMobileDrawerOpen(false);
    setTimeout(() => {
      const el = document.querySelector(`[data-item-id="${itemId}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
    }, 50);
    setTimeout(() => setHighlightedItemId((cur) => (cur === itemId ? null : cur)), 2400);
  };

  const dragCourse = activeDrag ? getCourse(activeDrag.courseCode) : undefined;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-1 flex-col min-h-0">
        {/* Plan toolbar */}
        <div className="border-b border-slate-200 bg-white px-4 py-2.5">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <select
                value={activePlan.id}
                onChange={(e) => setActivePlan(e.target.value)}
                className="max-w-[210px] rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-[#C8102E] focus:outline-none"
                aria-label="Active plan"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.board})
                  </option>
                ))}
              </select>

              <select
                value={activePlan.schoolId ?? ''}
                onChange={(e) =>
                  updatePlanMeta(activePlan.id, {
                    schoolId: e.target.value || undefined,
                  })
                }
                aria-label={t.planner.schoolLabel}
                className="max-w-[200px] rounded-md border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 focus:border-[#C8102E] focus:outline-none"
              >
                <option value="">
                  {t.planner.schoolLabel}: {t.planner.genericSchoolShort}
                </option>
                {SCHOOLS.filter((s) => s.board === activePlan.board).map((s) => (
                  <option key={s.id} value={s.id}>
                    {locale === 'zh' ? s.nameZh : s.nameEn}
                  </option>
                ))}
              </select>

              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    renamePlan(activePlan.id, draftName);
                    setEditingName(false);
                  }}
                  className="flex items-center gap-1"
                >
                  <input
                    autoFocus
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onBlur={() => {
                      renamePlan(activePlan.id, draftName);
                      setEditingName(false);
                    }}
                    className="rounded border border-[#C8102E] px-2 py-1 text-xs"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(activePlan.name);
                    setEditingName(true);
                  }}
                  title={t.planner.renameTitle}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <span>{activePlan.board}</span>
                  <span>·</span>
                  <span>G{activePlan.startGrade}–12</span>
                  <span>·</span>
                  <span>{activePlan.gradYear}</span>
                  <span>·</span>
                  <span>{activePlan.program}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={plans.length >= MAX_PLANS}
                onClick={() => duplicatePlan(activePlan.id)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.planner.duplicatePlan}</span>
              </button>

              <Link
                href="/onboarding"
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.planner.newPlan}</span>
              </Link>

              <Link
                href="/compare"
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <GitCompareArrows className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.planner.comparePlans}</span>
              </Link>

              <Link
                href="/print"
                className="inline-flex items-center gap-1 rounded-md bg-[#C8102E] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#A00D25]"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.planner.printExport}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(t.planner.confirmDelete)) {
                    deletePlan(activePlan.id);
                  }
                }}
                className="inline-flex items-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                title={t.planner.deletePlan}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* 2028 draft banner */}
        {analysis.graduation.isDraftNotice && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
            <div className="mx-auto flex max-w-[1600px] items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                {t.planner.draftBanner.replace('{year}', String(activePlan.gradYear))}
              </span>
            </div>
          </div>
        )}

        {/* Main 3-column workspace */}
        <div className="mx-auto flex w-full max-w-[1600px] flex-1 min-h-0">
          {/* Left: Catalog Sidebar */}
          <div className="hidden lg:block w-[270px] shrink-0 h-[calc(100vh-112px)] sticky top-[112px]">
            <CatalogSidebar
              plan={activePlan}
              onAddCourse={(code, grade, term) => addItem(activePlan.id, code, grade, term)}
              onShowInfo={setInfoCourse}
            />
          </div>

          {/* Center: 3x4 Grid */}
          <div className="flex-1 min-w-0 overflow-x-auto p-3 sm:p-4 space-y-4">
            {/* Mobile quick summary strip */}
            <div className="flex lg:hidden items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900">
                  {analysis.graduation.totalCredits}/100 cr
                </span>
                <span
                  className={clsx(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold',
                    analysis.graduation.met
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-800',
                  )}
                >
                  {analysis.graduation.met ? t.planner.gradMet : t.planner.gradNotMet}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="inline-flex items-center gap-1 rounded-md bg-[#C8102E] px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                <PanelBottomOpen className="h-3.5 w-3.5" />
                {t.planner.mobilePanelBtn}
              </button>
            </div>

            {GRADES.map((grade) => {
              const gradeCredits = activePlan.items
                .filter((i) => i.grade === grade)
                .reduce((sum, i) => sum + (getCourse(i.courseCode)?.credits ?? 0), 0);

              return (
                <section key={grade} className="space-y-2">
                  <div className="flex items-center justify-between px-0.5">
                    <h2 className="text-sm font-extrabold text-slate-900">
                      Grade {grade}
                    </h2>
                    <span className="text-xs font-semibold text-slate-500">
                      {gradeCredits} {t.planner.creditsUnit}
                    </span>
                  </div>

                  <div className="grid min-w-[680px] grid-cols-4 gap-2.5 xl:min-w-0">
                    {TERMS.map((term) => {
                      const items = activePlan.items.filter(
                        (i) => i.grade === grade && i.term === term,
                      );
                      const load = analysis.load.find(
                        (l) => l.grade === grade && l.term === term,
                      );
                      return (
                        <TermCell
                          key={`${grade}-${term}`}
                          grade={grade}
                          term={term}
                          label={termLabel(term)}
                          items={items}
                          termLoad={load}
                          issuesByItem={issuesByItem}
                          highlightedItemId={highlightedItemId}
                          onSelectItem={(it) => setSelectedItemId(it.id)}
                          emptyLabel={t.planner.emptyTerm}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })}

            {/* Mobile Catalog collapsible section */}
            <div className="lg:hidden rounded-xl border border-slate-200 overflow-hidden h-[420px]">
              <CatalogSidebar
                plan={activePlan}
                onAddCourse={(code, grade, term) => addItem(activePlan.id, code, grade, term)}
                onShowInfo={setInfoCourse}
              />
            </div>
          </div>

          {/* Right: Desktop Inspector */}
          <div className="hidden xl:block w-[330px] shrink-0 border-l border-slate-200 h-[calc(100vh-112px)] sticky top-[112px]">
            <InspectorPanel
              plan={activePlan}
              analysis={analysis}
              activeTab={inspectorTab}
              onTabChange={setInspectorTab}
              onHighlightItem={handleHighlightItem}
              onAddSuggestion={(code, grade, term) =>
                addItem(activePlan.id, code, grade, term)
              }
              onUpdateTargets={(ids) => setTargets(activePlan.id, ids)}
            />
          </div>
        </div>

        {/* Tablet/Medium floating button for Inspector */}
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="hidden lg:inline-flex xl:hidden fixed bottom-5 right-5 z-30 items-center gap-2 rounded-full bg-[#C8102E] px-4 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-[#A00D25] cursor-pointer"
        >
          <PanelBottomOpen className="h-4 w-4" />
          {t.planner.mobilePanelBtn}
        </button>

        {/* Mobile/Tablet Drawer */}
        {mobileDrawerOpen && (
          <div
            className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-900/40 xl:hidden"
            onClick={() => setMobileDrawerOpen(false)}
          >
            <div
              className="h-[78vh] w-full rounded-t-2xl bg-white shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
                <span className="text-sm font-bold text-slate-900">
                  {t.planner.mobilePanelBtn}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="rounded-md p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0">
                <InspectorPanel
                  plan={activePlan}
                  analysis={analysis}
                  activeTab={inspectorTab}
                  onTabChange={setInspectorTab}
                  onHighlightItem={handleHighlightItem}
                  onAddSuggestion={(code, grade, term) =>
                    addItem(activePlan.id, code, grade, term)
                  }
                  onUpdateTargets={(ids) => setTargets(activePlan.id, ids)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Item detail / Move modal */}
        {selectedItem && (
          <ItemModal
            item={selectedItem}
            issues={issuesByItem.get(selectedItem.id) ?? []}
            onClose={() => setSelectedItemId(null)}
            onMove={(g, tm) => moveItem(activePlan.id, selectedItem.id, g, tm)}
            onSetMark={(mark) => setEstMark(activePlan.id, selectedItem.id, mark)}
            onToggleCompleted={() => toggleCompleted(activePlan.id, selectedItem.id)}
            onRemove={() => removeItem(activePlan.id, selectedItem.id)}
          />
        )}

        {/* Course Info modal */}
        {infoCourse && (
          <CourseInfoModal course={infoCourse} onClose={() => setInfoCourse(null)} />
        )}

        {/* Drag preview overlay */}
        <DragOverlay>
          {activeDrag && dragCourse ? (
            <div className="w-[180px] rounded-lg border-2 border-[#C8102E] bg-white p-2 shadow-xl opacity-95">
              <div className="font-mono text-[11px] font-bold text-slate-900">
                {dragCourse.code}
              </div>
              <div className="text-[11px] text-slate-600 truncate">
                {locale === 'zh' ? dragCourse.nameZh : dragCourse.nameEn}
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}
