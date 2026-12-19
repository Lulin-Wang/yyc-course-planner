'use client';

import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import clsx from 'clsx';
import { AlertCircle, AlertTriangle, CheckCircle2, GripVertical, MoveRight } from 'lucide-react';
import { getCourse } from '@/data/courses';
import { useT } from '@/i18n';
import type { Issue, PlanItem } from '@/lib/types';

interface CourseCardProps {
  item: PlanItem;
  issues: Issue[];
  highlighted: boolean;
  onSelect: (item: PlanItem) => void;
  isOverlay?: boolean;
}

export function CourseCard({
  item,
  issues,
  highlighted,
  onSelect,
  isOverlay = false,
}: CourseCardProps) {
  const { t, locale } = useT();
  const course = getCourse(item.courseCode);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `plan-item::${item.id}`,
    data: {
      source: 'grid',
      itemId: item.id,
      courseCode: item.courseCode,
    },
    disabled: isOverlay,
  });

  const style = transform && !isOverlay
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  const hasError = issues.some((i) => i.severity === 'error');
  const hasWarning = !hasError && issues.some((i) => i.severity === 'warning');

  if (!course) {
    return (
      <div className="rounded-lg border border-red-400 bg-red-50 p-2 text-xs text-red-700">
        {item.courseCode}
      </div>
    );
  }

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      data-item-id={item.id}
      className={clsx(
        'group relative rounded-lg border bg-white p-2 text-left transition-all select-none',
        isDragging && 'opacity-30',
        isOverlay && 'shadow-xl ring-2 ring-[#C8102E] rotate-1 cursor-grabbing',
        highlighted && 'highlight-card',
        hasError
          ? 'border-red-500 bg-red-50/60 ring-1 ring-red-400'
          : hasWarning
            ? 'border-amber-400 bg-amber-50/50'
            : 'border-slate-200 hover:border-slate-300 shadow-2xs',
      )}
    >
      <div className="flex items-start gap-1.5">
        <button
          type="button"
          {...(isOverlay ? {} : listeners)}
          {...(isOverlay ? {} : attributes)}
          className="mt-0.5 shrink-0 cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-600 touch-none"
          aria-label={`Drag ${course.code}`}
          title="Drag"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onSelect(item)}
          className="min-w-0 flex-1 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1 flex-wrap">
            <span className="font-mono text-[11px] font-bold text-slate-900 whitespace-nowrap">
              {course.code}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              {course.diplomaExam && (
                <span className="rounded bg-[#C8102E]/10 px-1 py-px text-[9px] font-bold text-[#C8102E]">
                  {t.planner.diplomaBadge}
                </span>
              )}
              <span className="text-[10px] font-medium text-slate-500">
                {course.credits}cr
              </span>
            </div>
          </div>

          <div className="mt-0.5 text-[11px] leading-snug text-slate-600 truncate">
            {locale === 'zh' ? course.nameZh : course.nameEn}
          </div>

          {(item.estMark !== undefined || item.completed || hasError || hasWarning) && (
            <div className="mt-1 flex items-center gap-1.5 flex-wrap">
              {item.completed && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" />
                  {t.planner.completed}
                </span>
              )}
              {item.estMark !== undefined && (
                <span className="rounded bg-slate-100 px-1 py-px text-[10px] font-semibold text-slate-700">
                  {item.estMark}%
                </span>
              )}
              {hasError && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-red-700">
                  <AlertCircle className="h-3 w-3" />
                  {issues.filter((i) => i.severity === 'error').length}
                </span>
              )}
              {hasWarning && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-700">
                  <AlertTriangle className="h-3 w-3" />
                  {issues.filter((i) => i.severity === 'warning').length}
                </span>
              )}
            </div>
          )}
        </button>

        {!isOverlay && (
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="hidden sm:group-hover:inline-flex mt-0.5 shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            title={t.planner.moveCourse}
          >
            <MoveRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
