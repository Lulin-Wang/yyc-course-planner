import type { Grade, Term } from '@/lib/types';

export const GRADES: Grade[] = [10, 11, 12];
export const TERMS: Term[] = ['S1', 'S2', 'SUMMER', 'ONLINE'];

const TERM_ORDER_WEIGHT: Record<Term, number> = {
  S1: 1,
  S2: 2,
  ONLINE: 2,
  SUMMER: 3,
};

/**
 * Comparable numeric ordering for a (grade, term) slot.
 * S1 < S2 == ONLINE < SUMMER within each grade.
 */
export function termOrder(grade: Grade, term: Term): number {
  return grade * 10 + TERM_ORDER_WEIGHT[term];
}

export function formatTermLabel(grade: Grade, term: Term, locale: 'zh' | 'en'): string {
  const termNames: Record<Term, { zh: string; en: string }> = {
    S1: { zh: '上学期 (S1)', en: 'Sem 1' },
    S2: { zh: '下学期 (S2)', en: 'Sem 2' },
    SUMMER: { zh: '暑校', en: 'Summer' },
    ONLINE: { zh: '网课', en: 'Online' },
  };
  return `G${grade} ${termNames[term][locale]}`;
}
