'use client';

import { usePlansStore } from '@/store/plans';
import type { Course, Locale } from '@/lib/types';
import { en } from './en';
import { zh, type Messages } from './zh';

export function useT(): { t: Messages; locale: Locale; setLocale: (l: Locale) => void } {
  const locale = usePlansStore((s) => s.locale);
  const setLocale = usePlansStore((s) => s.setLocale);
  return {
    t: locale === 'zh' ? zh : en,
    locale,
    setLocale,
  };
}

export function formatCourseLabel(course: Course, locale: Locale): string {
  if (locale === 'zh') {
    return `${course.nameZh} (${course.code})`;
  }
  return course.nameEn;
}
