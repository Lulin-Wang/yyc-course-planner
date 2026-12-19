'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import { Check, GripVertical, Info, Lock, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { COURSES } from '@/data/courses';
import { getSchool } from '@/data/schools';
import { useT } from '@/i18n';
import { isCourseEligibleAt, isOfferedAtSchool } from '@/lib/engine';
import type { Course, Grade, School, StudentPlan, SubjectArea, Term } from '@/lib/types';

const AREA_FILTERS: Array<'ALL' | SubjectArea> = [
  'ALL',
  'ELA',
  'SOCIAL',
  'MATH',
  'SCIENCE',
  'PE',
  'CALM',
  'CTS',
  'FINE_ARTS',
  'LANG',
  'RELIGION',
  'OTHER',
];

function CatalogItem({
  course,
  plan,
  school,
  inPlan,
  quickTarget,
  onQuickAdd,
  onShowInfo,
}: {
  course: Course;
  plan: StudentPlan;
  school: School | undefined;
  inPlan: boolean;
  quickTarget: { grade: Grade; term: Term };
  onQuickAdd: (code: string) => void;
  onShowInfo: (course: Course) => void;
}) {
  const { t, locale } = useT();
  const boardBlocked = Boolean(course.boards && !course.boards.includes(plan.board));
  const notListed = Boolean(school && !boardBlocked && !isOfferedAtSchool(course.code, school));
  const eligibility = isCourseEligibleAt(course, plan, quickTarget.grade, quickTarget.term);
  const dimmed = boardBlocked || !eligibility.eligible;

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `catalog::${course.code}`,
    data: {
      source: 'catalog',
      courseCode: course.code,
    },
  });

  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;
  const tooltip = boardBlocked
    ? eligibility.reasonZh
    : !eligibility.eligible
      ? `${locale === 'zh' ? eligibility.reasonZh : eligibility.reasonEn} — ${t.planner.ineligibleTip}`
      : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      title={tooltip}
      className={clsx(
        'group rounded-lg border bg-white p-2 text-left transition-all',
        isDragging && 'opacity-40 shadow-lg',
        dimmed
          ? 'border-slate-200 bg-slate-50/90 opacity-65'
          : inPlan
            ? 'border-emerald-200 bg-emerald-50/30'
            : 'border-slate-200 hover:border-[#C8102E]/40',
      )}
    >
      <div className="flex items-start gap-1.5">
        <button
          type="button"
          {...listeners}
          {...attributes}
          className="mt-0.5 shrink-0 cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 touch-none"
          aria-label={`Drag ${course.code}`}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-mono text-[11px] font-bold text-slate-900">
              {course.code}
            </span>
            <span className="text-[10px] text-slate-500">{course.credits}cr</span>
            {course.diplomaExam && (
              <span className="rounded bg-[#C8102E]/10 px-1 py-px text-[9px] font-bold text-[#C8102E]">
                {t.planner.diplomaBadge}
              </span>
            )}
            {dimmed && <Lock className="h-3 w-3 text-slate-400" />}
            {inPlan && !dimmed && <Check className="h-3 w-3 text-emerald-600" />}
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-slate-600 truncate">
            {locale === 'zh' ? course.nameZh : course.nameEn}
          </div>
          {boardBlocked && (
            <div className="mt-0.5 text-[10px] text-amber-700">
              {t.planner.boardOnlyLabel}: {course.boards?.join('/')}
            </div>
          )}
          {notListed && (
            <span className="mt-0.5 inline-block rounded bg-slate-100 px-1.5 py-px text-[9px] font-medium text-slate-500">
              {t.planner.notListedAtSchool}
            </span>
          )}
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onShowInfo(course)}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            title={t.planner.courseDetailTitle}
          >
            <Info className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onQuickAdd(course.code)}
            className="rounded p-1 text-slate-500 hover:bg-[#FDF2F4] hover:text-[#C8102E] cursor-pointer"
            title={`${t.planner.addTo} G${quickTarget.grade} ${quickTarget.term}`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface CatalogSidebarProps {
  plan: StudentPlan;
  onAddCourse: (courseCode: string, grade: Grade, term: Term) => void;
  onShowInfo: (course: Course) => void;
}

export function CatalogSidebar({
  plan,
  onAddCourse,
  onShowInfo,
}: CatalogSidebarProps) {
  const { t } = useT();
  const [query, setQuery] = useState('');
  const [area, setArea] = useState<'ALL' | SubjectArea>('ALL');
  const [onlySchool, setOnlySchool] = useState(true);
  const [quickGrade, setQuickGrade] = useState<Grade>(11);
  const [quickTerm, setQuickTerm] = useState<Term>('S1');

  const school = getSchool(plan.schoolId);

  const plannedCodes = useMemo(
    () => new Set(plan.items.map((i) => i.courseCode)),
    [plan.items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSES.filter((c) => {
      if (area !== 'ALL' && c.area !== area) return false;
      if (school && onlySchool && !isOfferedAtSchool(c.code, school)) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.nameZh.toLowerCase().includes(q)
      );
    });
  }, [query, area, school, onlySchool]);

  return (
    <aside className="flex h-full flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">{t.planner.catalogTitle}</h2>
          <span className="text-[11px] font-medium text-slate-500">
            {filtered.length}
          </span>
        </div>

        <div className="relative">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.planner.searchPlaceholder}
            className="w-full rounded-md border border-slate-200 bg-slate-50 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 focus:border-[#C8102E] focus:bg-white focus:outline-none"
          />
        </div>

        {/* Quick-add destination selector */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
          <span className="shrink-0 font-medium">{t.planner.addTo}:</span>
          <select
            value={quickGrade}
            onChange={(e) => setQuickGrade(Number(e.target.value) as Grade)}
            className="rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px] font-medium"
          >
            <option value={10}>G10</option>
            <option value={11}>G11</option>
            <option value={12}>G12</option>
          </select>
          <select
            value={quickTerm}
            onChange={(e) => setQuickTerm(e.target.value as Term)}
            className="flex-1 rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px] font-medium"
          >
            <option value="S1">S1</option>
            <option value="S2">S2</option>
            <option value="SUMMER">Summer</option>
            <option value="ONLINE">Online</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1">
          {AREA_FILTERS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setArea(a)}
              className={clsx(
                'rounded px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer',
                area === a
                  ? 'bg-[#C8102E] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
              )}
            >
              {a === 'ALL' ? t.planner.allAreas : t.areas[a]}
            </button>
          ))}
        </div>

        {school && (
          <label className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer pt-0.5">
            <input
              type="checkbox"
              checked={onlySchool}
              onChange={(e) => setOnlySchool(e.target.checked)}
              className="rounded border-slate-300 accent-[#C8102E]"
            />
            <span>{t.planner.onlySchoolOfferings}</span>
          </label>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
        {filtered.map((course) => (
          <CatalogItem
            key={course.code}
            course={course}
            plan={plan}
            school={school}
            inPlan={plannedCodes.has(course.code)}
            quickTarget={{ grade: quickGrade, term: quickTerm }}
            onQuickAdd={(code) => onAddCourse(code, quickGrade, quickTerm)}
            onShowInfo={onShowInfo}
          />
        ))}
      </div>
    </aside>
  );
}
