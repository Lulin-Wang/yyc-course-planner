import { getCourse } from '@/data/courses';
import type { Course, Issue, PlanItem, Prereq, StudentPlan } from '@/lib/types';
import { termOrder } from './order';

/**
 * Check whether a prereq AST is satisfied at a target term order.
 * Returns missing course codes if unsatisfied.
 */
export function evaluatePrereq(
  prereq: Prereq,
  targetOrder: number,
  earliestByCourse: Map<string, number>,
): { satisfied: boolean; missingDescriptionsZh: string[]; missingDescriptionsEn: string[] } {
  if ('course' in prereq) {
    const courseOrder = earliestByCourse.get(prereq.course);
    const ok =
      courseOrder !== undefined &&
      (prereq.coreq ? courseOrder <= targetOrder : courseOrder < targetOrder);
    if (ok) {
      return { satisfied: true, missingDescriptionsZh: [], missingDescriptionsEn: [] };
    }
    const c = getCourse(prereq.course);
    const label = c ? `${c.nameZh} (${c.code})` : prereq.course;
    const labelEn = c ? c.code : prereq.course;
    if (courseOrder === undefined) {
      return {
        satisfied: false,
        missingDescriptionsZh: [prereq.coreq ? `${label}（可同修）` : label],
        missingDescriptionsEn: [prereq.coreq ? `${labelEn} (co-req ok)` : labelEn],
      };
    }
    return {
      satisfied: false,
      missingDescriptionsZh: [
        prereq.coreq
          ? `${label} 需在同学期或更早修读`
          : `${label} 需在更早学期修读`,
      ],
      missingDescriptionsEn: [
        prereq.coreq
          ? `${labelEn} must be taken in the same or an earlier term`
          : `${labelEn} must be completed in an earlier term`,
      ],
    };
  }

  if ('all' in prereq) {
    const results = prereq.all.map((sub) =>
      evaluatePrereq(sub, targetOrder, earliestByCourse),
    );
    const unsatisfied = results.filter((r) => !r.satisfied);
    if (unsatisfied.length === 0) {
      return { satisfied: true, missingDescriptionsZh: [], missingDescriptionsEn: [] };
    }
    return {
      satisfied: false,
      missingDescriptionsZh: unsatisfied.flatMap((r) => r.missingDescriptionsZh),
      missingDescriptionsEn: unsatisfied.flatMap((r) => r.missingDescriptionsEn),
    };
  }

  // 'any'
  const results = prereq.any.map((sub) =>
    evaluatePrereq(sub, targetOrder, earliestByCourse),
  );
  if (results.some((r) => r.satisfied)) {
    return { satisfied: true, missingDescriptionsZh: [], missingDescriptionsEn: [] };
  }
  return {
    satisfied: false,
    missingDescriptionsZh: [results.flatMap((r) => r.missingDescriptionsZh).join(' 或 ')],
    missingDescriptionsEn: [results.flatMap((r) => r.missingDescriptionsEn).join(' or ')],
  };
}

export function isCourseEligibleAt(
  course: Course,
  plan: StudentPlan,
  grade: PlanItem['grade'],
  term: PlanItem['term'],
): { eligible: boolean; reasonZh?: string; reasonEn?: string } {
  if (course.boards && !course.boards.includes(plan.board)) {
    return {
      eligible: false,
      reasonZh: `仅限 ${course.boards.join('/')} 学区开设`,
      reasonEn: `Only offered in ${course.boards.join('/')}`,
    };
  }
  if (!course.prereq) return { eligible: true };

  const earliest = new Map<string, number>();
  for (const item of plan.items) {
    const ord = termOrder(item.grade, item.term);
    const prev = earliest.get(item.courseCode);
    if (prev === undefined || ord < prev) {
      earliest.set(item.courseCode, ord);
    }
  }
  const res = evaluatePrereq(course.prereq, termOrder(grade, term), earliest);
  if (res.satisfied) return { eligible: true };
  return {
    eligible: false,
    reasonZh: `缺少先修：${res.missingDescriptionsZh.join('、')}`,
    reasonEn: `Missing prereq: ${res.missingDescriptionsEn.join(', ')}`,
  };
}

export function checkPrereqs(
  plan: StudentPlan,
  courseMap: Record<string, Course>,
): Issue[] {
  const issues: Issue[] = [];
  const earliestByCourse = new Map<string, number>();
  const seenByCourse = new Map<string, PlanItem[]>();
  const byGradeAndStream = new Map<string, PlanItem[]>();

  for (const item of plan.items) {
    const ord = termOrder(item.grade, item.term);
    const prev = earliestByCourse.get(item.courseCode);
    if (prev === undefined || ord < prev) {
      earliestByCourse.set(item.courseCode, ord);
    }
    const list = seenByCourse.get(item.courseCode) ?? [];
    list.push(item);
    seenByCourse.set(item.courseCode, list);

    const course = courseMap[item.courseCode];
    if (course?.streamGroup) {
      const key = `${item.grade}::${course.streamGroup}`;
      const streamList = byGradeAndStream.get(key) ?? [];
      streamList.push(item);
      byGradeAndStream.set(key, streamList);
    }
  }

  // 1. Unknown courses, board mismatches, prereq violations
  for (const item of plan.items) {
    const course = courseMap[item.courseCode];
    if (!course) {
      issues.push({
        id: `unknown-${item.id}`,
        severity: 'error',
        category: 'UNKNOWN_COURSE',
        itemId: item.id,
        courseCode: item.courseCode,
        grade: item.grade,
        term: item.term,
        messageZh: `未识别的课程代码：${item.courseCode}`,
        messageEn: `Unknown course code: ${item.courseCode}`,
      });
      continue;
    }

    if (course.boards && !course.boards.includes(plan.board)) {
      issues.push({
        id: `board-${item.id}`,
        severity: 'error',
        category: 'BOARD_MISMATCH',
        itemId: item.id,
        courseCode: item.courseCode,
        grade: item.grade,
        term: item.term,
        messageZh: `${course.nameZh} (${course.code}) 仅在 ${course.boards.join('/')} 学区开设，不适用于当前 ${plan.board} 方案。`,
        messageEn: `${course.code} is only offered in ${course.boards.join('/')}, not ${plan.board}.`,
      });
    }

    if (course.prereq) {
      const res = evaluatePrereq(
        course.prereq,
        termOrder(item.grade, item.term),
        earliestByCourse,
      );
      if (!res.satisfied) {
        issues.push({
          id: `prereq-${item.id}`,
          severity: 'error',
          category: 'PREREQ',
          itemId: item.id,
          courseCode: item.courseCode,
          grade: item.grade,
          term: item.term,
          messageZh: `${course.nameZh} (${course.code}) 先修条件未满足：${res.missingDescriptionsZh.join('，')}。`,
          messageEn: `Prerequisite not met for ${course.code}: ${res.missingDescriptionsEn.join(', ')}.`,
        });
      }
    }
  }

  // 2. Duplicate courses
  for (const [code, items] of seenByCourse.entries()) {
    if (items.length > 1) {
      const course = courseMap[code];
      const label = course ? `${course.nameZh} (${code})` : code;
      for (let i = 1; i < items.length; i++) {
        issues.push({
          id: `dup-${items[i].id}`,
          severity: 'error',
          category: 'DUPLICATE',
          itemId: items[i].id,
          courseCode: code,
          grade: items[i].grade,
          term: items[i].term,
          messageZh: `重复排课：${label} 已在计划中出现多次。`,
          messageEn: `Duplicate course: ${code} appears more than once in the plan.`,
        });
      }
    }
  }

  // 3. Mutual stream warning (e.g., Math 20-1 and Math 20-2 in the same grade)
  for (const [key, items] of byGradeAndStream.entries()) {
    const distinctCodes = [...new Set(items.map((i) => i.courseCode))];
    if (distinctCodes.length > 1) {
      const [gradeStr] = key.split('::');
      const gradeNum = Number(gradeStr) as PlanItem['grade'];
      issues.push({
        id: `stream-${key}`,
        severity: 'warning',
        category: 'MUTUAL_STREAM',
        itemId: items[1].id,
        courseCode: items[1].courseCode,
        grade: gradeNum,
        term: items[1].term,
        messageZh: `G${gradeNum} 同一年级同时选择了互斥分流课程：${distinctCodes.join(' 与 ')}，请确认是否为重修/转轨安排。`,
        messageEn: `Conflicting streams in G${gradeNum}: ${distinctCodes.join(' and ')}. Confirm if intentional.`,
      });
    }
  }

  return issues;
}
