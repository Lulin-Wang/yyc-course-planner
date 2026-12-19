'use client';

import clsx from 'clsx';
import { Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { getCourse } from '@/data/courses';
import { findEquivalencyForCourse } from '@/data/ibApRules';
import { useT } from '@/i18n';
import { GRADES, TERMS } from '@/lib/engine';
import type { Course, Grade, Issue, PlanItem, Term } from '@/lib/types';

interface ItemModalProps {
  item: PlanItem;
  issues: Issue[];
  onClose: () => void;
  onMove: (grade: Grade, term: Term) => void;
  onSetMark: (mark: number | undefined) => void;
  onToggleCompleted: () => void;
  onRemove: () => void;
}

export function ItemModal({
  item,
  issues,
  onClose,
  onMove,
  onSetMark,
  onToggleCompleted,
  onRemove,
}: ItemModalProps) {
  const { t, locale } = useT();
  const course = getCourse(item.courseCode);
  const [grade, setGrade] = useState<Grade>(item.grade);
  const [term, setTerm] = useState<Term>(item.term);
  const [markStr, setMarkStr] = useState(
    item.estMark !== undefined ? String(item.estMark) : '',
  );

  const handleSave = () => {
    if (grade !== item.grade || term !== item.term) {
      onMove(grade, term);
    }
    const parsed = markStr.trim() === '' ? undefined : Number(markStr);
    if (parsed === undefined || (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 100)) {
      onSetMark(parsed);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-mono text-xs font-bold text-[#C8102E]">
              {item.courseCode}
              {course && (
                <span className="ml-2 font-sans font-normal text-slate-500">
                  {course.credits} {t.planner.creditsUnit}
                  {course.diplomaExam ? ` · ${t.planner.diplomaBadge}` : ''}
                </span>
              )}
            </div>
            <h3 className="mt-0.5 text-base font-bold text-slate-900">
              {course ? (locale === 'zh' ? course.nameZh : course.nameEn) : item.courseCode}
            </h3>
            {course && locale === 'zh' && (
              <div className="text-xs text-slate-500">{course.nameEn}</div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {course && (
          <p className="text-xs leading-relaxed text-slate-600">
            {locale === 'zh' ? course.descZh : course.descEn}
          </p>
        )}

        {course?.tipZh && locale === 'zh' && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs leading-relaxed text-amber-900">
            <strong className="font-semibold">{t.planner.tipLabel}：</strong>
            {course.tipZh}
          </div>
        )}

        {(() => {
          const eq = findEquivalencyForCourse(item.courseCode);
          if (!eq) return null;
          return (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">{t.planner.ibApEquivLabel}</div>
              <div>
                <strong>{t.planner.ibLabel}:</strong> {eq.ibEquiv}
              </div>
              <div>
                <strong>{t.planner.apLabel}:</strong> {eq.apEquiv}
              </div>
              {(eq.companion35Zh || eq.companion35En) && (
                <div className="text-slate-500">
                  <strong>{t.planner.companion35Label}:</strong>{' '}
                  {locale === 'zh' ? eq.companion35Zh : eq.companion35En}
                </div>
              )}
            </div>
          );
        })()}

        {issues.length > 0 && (
          <div className="space-y-1">
            {issues.map((iss) => (
              <div
                key={iss.id}
                className={clsx(
                  'rounded-md px-2.5 py-1.5 text-xs',
                  iss.severity === 'error'
                    ? 'bg-red-50 text-red-800 border border-red-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200',
                )}
              >
                {locale === 'zh' ? iss.messageZh : iss.messageEn}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              {t.planner.moveCourse} ({locale === 'zh' ? '年级' : 'Grade'})
            </label>
            <select
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value) as Grade)}
              className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              {GRADES.map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              {locale === 'zh' ? '学期' : 'Term'}
            </label>
            <select
              value={term}
              onChange={(e) => setTerm(e.target.value as Term)}
              className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              {TERMS.map((tm) => (
                <option key={tm} value={tm}>
                  {tm}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
              {t.planner.estMark} (0–100)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={markStr}
              onChange={(e) => setMarkStr(e.target.value)}
              placeholder={locale === 'zh' ? '例如 88' : 'e.g. 88'}
              className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>
          <label className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(item.completed)}
              onChange={onToggleCompleted}
              className="rounded border-slate-300 accent-[#C8102E]"
            />
            {t.planner.completed}
          </label>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              onRemove();
              onClose();
            }}
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.planner.removeCourse}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {locale === 'zh' ? '取消' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-md bg-[#C8102E] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#A00D25] cursor-pointer"
            >
              {locale === 'zh' ? '确定' : 'OK'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CourseInfoModal({
  course,
  onClose,
}: {
  course: Course;
  onClose: () => void;
}) {
  const { t, locale } = useT();
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-mono text-xs font-bold text-[#C8102E]">
              {course.code} · {course.credits} {t.planner.creditsUnit}
              {course.diplomaExam ? ` · ${t.planner.diplomaBadge}` : ''}
            </div>
            <h3 className="mt-0.5 text-base font-bold text-slate-900">
              {locale === 'zh' ? course.nameZh : course.nameEn}
            </h3>
            {locale === 'zh' && (
              <div className="text-xs text-slate-500">{course.nameEn}</div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-slate-600">
          {locale === 'zh' ? course.descZh : course.descEn}
        </p>

        {course.boards && (
          <div className="text-xs text-slate-600">
            <strong>{t.planner.boardOnlyLabel}:</strong> {course.boards.join(', ')}
          </div>
        )}

        {(course.tipZh || course.tipEn) && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
            <strong>{t.planner.tipLabel}: </strong>
            {locale === 'zh' ? course.tipZh ?? course.tipEn : course.tipEn ?? course.tipZh}
          </div>
        )}
      </div>
    </div>
  );
}
