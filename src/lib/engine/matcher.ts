import {
  APPROVED_ACADEMIC_COURSES,
  APPROVED_COURSES_AND_OPTIONS,
} from '@/data/approved';
import type {
  Course,
  Grade,
  Issue,
  PlanItem,
  PostSecProgram,
  Prereq,
  ProgramMatchResult,
  ProgramSuggestion,
  Slot,
  SlotMatchResult,
  StudentPlan,
  Term,
} from '@/lib/types';
import { GRADES, termOrder } from './order';

function getSlotCandidates(slot: Slot): string[] {
  if ('anyOf' in slot) {
    return slot.anyOf;
  }
  const base =
    slot.approved === 'COURSE'
      ? APPROVED_ACADEMIC_COURSES
      : APPROVED_COURSES_AND_OPTIONS;
  if (!slot.excludeCodes || slot.excludeCodes.length === 0) {
    return base;
  }
  const excluded = new Set(slot.excludeCodes);
  return base.filter((c) => !excluded.has(c));
}

function collectFirstPrereqChain(
  courseCode: string,
  courseMap: Record<string, Course>,
  existingCodes: Set<string>,
  visited = new Set<string>(),
): string[] {
  if (visited.has(courseCode) || existingCodes.has(courseCode)) return [];
  visited.add(courseCode);
  const course = courseMap[courseCode];
  if (!course) return [];

  const deps: string[] = [];
  if (course.prereq) {
    deps.push(...pickPrereqsToAdd(course.prereq, courseMap, existingCodes, visited));
  }
  deps.push(courseCode);
  return deps;
}

function pickPrereqsToAdd(
  prereq: Prereq,
  courseMap: Record<string, Course>,
  existingCodes: Set<string>,
  visited: Set<string>,
): string[] {
  if ('course' in prereq) {
    if (existingCodes.has(prereq.course)) return [];
    return collectFirstPrereqChain(prereq.course, courseMap, existingCodes, visited);
  }
  if ('all' in prereq) {
    return prereq.all.flatMap((sub) =>
      pickPrereqsToAdd(sub, courseMap, existingCodes, visited),
    );
  }
  // 'any' -> if any branch is already satisfied in plan, no dep needed
  const hasAny = prereq.any.some((sub) => 'course' in sub && existingCodes.has(sub.course));
  if (hasAny) return [];
  if (prereq.any.length > 0) {
    return pickPrereqsToAdd(prereq.any[0], courseMap, existingCodes, visited);
  }
  return [];
}

function findEarliestAvailableSlot(
  course: Course,
  minOrder: number,
  termCounts: Map<string, number>,
): { grade: Grade; term: Term } {
  // Prefer regular S1/S2 terms for academic 30-level courses where block count < 4
  const preferredTerms: Term[] = ['S1', 'S2'];
  const preferredGrades: Grade[] =
    course.level >= 30 ? [12, 11, 10] : course.level >= 20 ? [11, 12, 10] : [10, 11, 12];

  // First try grades in natural level order respecting minOrder
  for (const grade of [...GRADES]) {
    for (const term of preferredTerms) {
      if (termOrder(grade, term) < minOrder) continue;
      const key = `${grade}-${term}`;
      const count = termCounts.get(key) ?? 0;
      if (count < 4 && (course.level < 30 || grade >= 11)) {
        return { grade, term };
      }
    }
  }

  // Fallback to natural grade even if full (user can rebalance later)
  const fallbackGrade = preferredGrades[0];
  for (const term of preferredTerms) {
    if (termOrder(fallbackGrade, term) >= minOrder) {
      return { grade: fallbackGrade, term };
    }
  }
  return { grade: 12, term: 'S2' };
}

/**
 * Exact backtracking maximum matching across program slots.
 * Guarantees no single course fills two slots and maximizes filled slots
 * (tie-breaking by highest available estimated mark).
 */
export function matchProgram(
  plan: StudentPlan,
  program: PostSecProgram,
  courseMap: Record<string, Course>,
  prereqIssues: Issue[] = [],
): ProgramMatchResult {
  // Deduplicate plan items by courseCode, keeping the highest estMark if duplicated
  const itemByCode = new Map<string, PlanItem>();
  for (const item of plan.items) {
    const c = courseMap[item.courseCode];
    if (!c) continue;
    if (c.boards && !c.boards.includes(plan.board)) continue;
    const prev = itemByCode.get(item.courseCode);
    if (!prev || (item.estMark ?? -1) > (prev.estMark ?? -1)) {
      itemByCode.set(item.courseCode, item);
    }
  }

  const slotData = program.slots.map((slot, index) => {
    const allCandidates = getSlotCandidates(slot);
    const eligibleInPlan = allCandidates.filter((code) => itemByCode.has(code));
    // Sort eligible courses by estMark descending so higher marks are preferred
    eligibleInPlan.sort((a, b) => {
      const ma = itemByCode.get(a)?.estMark ?? -1;
      const mb = itemByCode.get(b)?.estMark ?? -1;
      return mb - ma;
    });
    return { index, slot, allCandidates, eligibleInPlan };
  });

  // Sort by fewest eligible candidates first (minimum remaining values heuristic)
  const ordered = [...slotData].sort(
    (a, b) => a.eligibleInPlan.length - b.eligibleInPlan.length,
  );

  let bestFilled = -1;
  let bestMarkSum = -1;
  let bestAssignment: (string | undefined)[] = Array(program.slots.length).fill(undefined);

  const current: (string | undefined)[] = Array(program.slots.length).fill(undefined);
  const used = new Set<string>();

  function dfs(pos: number, filled: number, markSum: number) {
    // Upper-bound pruning: can't beat bestFilled even if all remaining slots match
    if (filled + (ordered.length - pos) < bestFilled) return;

    if (pos === ordered.length) {
      if (filled > bestFilled || (filled === bestFilled && markSum > bestMarkSum)) {
        bestFilled = filled;
        bestMarkSum = markSum;
        bestAssignment = [...current];
      }
      return;
    }

    const entry = ordered[pos];
    let triedAny = false;
    for (const code of entry.eligibleInPlan) {
      if (used.has(code)) continue;
      triedAny = true;
      used.add(code);
      current[entry.index] = code;
      const mark = itemByCode.get(code)?.estMark ?? 0;
      dfs(pos + 1, filled + 1, markSum + mark);
      used.delete(code);
      current[entry.index] = undefined;
    }

    // Also allow leaving this slot empty (important when a course is needed by a tighter slot later)
    if (!triedAny || filled + (ordered.length - pos - 1) >= bestFilled) {
      dfs(pos + 1, filled, markSum);
    }
  }

  dfs(0, 0, 0);

  const slots: SlotMatchResult[] = program.slots.map((slot, i) => {
    const filledBy = bestAssignment[i];
    const item = filledBy ? itemByCode.get(filledBy) : undefined;
    return {
      slot,
      filledBy,
      filledByItemId: item?.id,
      filledByMark: item?.estMark,
      candidates: slotData[i].allCandidates,
    };
  });

  const missingSlots = slots.filter((s) => !s.filledBy).map((s) => s.slot);
  const missing: string[] = [];

  // Build suggestions along prerequisite chains for missing slots
  const existingCodes = new Set(itemByCode.keys());
  const scheduledSuggested = new Set<string>();
  const termCounts = new Map<string, number>();
  for (const item of plan.items) {
    const key = `${item.grade}-${item.term}`;
    termCounts.set(key, (termCounts.get(key) ?? 0) + 1);
  }
  const earliestByCode = new Map<string, number>();
  for (const item of plan.items) {
    const ord = termOrder(item.grade, item.term);
    const prev = earliestByCode.get(item.courseCode);
    if (prev === undefined || ord < prev) earliestByCode.set(item.courseCode, ord);
  }

  const suggestions: ProgramSuggestion[] = [];

  for (const slotResult of slots) {
    if (slotResult.filledBy) continue;
    const candidates = slotResult.candidates;
    // Choose first candidate not already in plan and not already suggested
    const pick =
      candidates.find((c) => !existingCodes.has(c) && !scheduledSuggested.has(c)) ??
      candidates[0];
    if (!pick) continue;

    missing.push(pick);

    const chain = collectFirstPrereqChain(pick, courseMap, existingCodes);
    let minOrd = termOrder(10, 'S1');
    for (const code of chain) {
      if (scheduledSuggested.has(code)) {
        const prevSug = suggestions.find((s) => s.courseCode === code);
        if (prevSug) {
          minOrd = Math.max(minOrd, termOrder(prevSug.suggestedGrade, prevSug.suggestedTerm) + 1);
        }
        continue;
      }
      const course = courseMap[code];
      if (!course) continue;

      // Ensure order is strictly after existing prerequisites (or equal if coreq)
      if (course.prereq && 'course' in course.prereq) {
        const preOrd = earliestByCode.get(course.prereq.course);
        if (preOrd !== undefined) {
          minOrd = Math.max(minOrd, course.prereq.coreq ? preOrd : preOrd + 1);
        }
      }

      const placement = findEarliestAvailableSlot(course, minOrd, termCounts);
      const key = `${placement.grade}-${placement.term}`;
      termCounts.set(key, (termCounts.get(key) ?? 0) + 1);
      earliestByCode.set(code, termOrder(placement.grade, placement.term));
      scheduledSuggested.add(code);

      const isPrereqChain = code !== pick;
      suggestions.push({
        courseCode: code,
        suggestedGrade: placement.grade,
        suggestedTerm: placement.term,
        isPrereqChain,
        reasonZh: isPrereqChain
          ? `${pick} 的前置先修课`
          : `满足「${slotResult.slot.labelZh}」槽位`,
        reasonEn: isPrereqChain
          ? `Prerequisite for ${pick}`
          : `Fulfills "${slotResult.slot.labelEn}"`,
      });

      minOrd = termOrder(placement.grade, placement.term) + 1;
    }
  }

  // Average estimate across matched slots with estMark
  const marks = slots
    .map((s) => s.filledByMark)
    .filter((m): m is number => typeof m === 'number' && !Number.isNaN(m));
  const avgEstimate =
    marks.length > 0
      ? Math.round((marks.reduce((a, b) => a + b, 0) / marks.length) * 10) / 10
      : undefined;

  // Determine status
  let status: ProgramMatchResult['status'];
  if (missingSlots.length > 0) {
    status = 'MISSING';
  } else {
    const matchedItemIds = new Set(
      slots.map((s) => s.filledByItemId).filter((id): id is string => Boolean(id)),
    );
    const hasPrereqErrorOnMatched = prereqIssues.some(
      (i) => i.severity === 'error' && i.itemId && matchedItemIds.has(i.itemId),
    );
    const anyCompletedInPlan = plan.items.some((i) => i.completed);
    const allMatchedCompleted = slots.every((s) => {
      const it = s.filledBy ? itemByCode.get(s.filledBy) : undefined;
      return Boolean(it?.completed);
    });
    if (hasPrereqErrorOnMatched || (anyCompletedInPlan && !allMatchedCompleted)) {
      status = 'IN_PROGRESS';
    } else {
      status = 'MET';
    }
  }

  return {
    programId: program.id,
    program,
    status,
    slots,
    missingSlots,
    missing,
    suggestions,
    avgEstimate,
    avgCount: marks.length,
  };
}
