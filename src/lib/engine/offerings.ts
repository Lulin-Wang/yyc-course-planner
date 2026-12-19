import type {
  Course,
  Issue,
  OfferingConfidence,
  School,
  StudentPlan,
} from '@/lib/types';

export function getOfferingConfidence(
  courseCode: string,
  school: School | undefined,
): OfferingConfidence | null {
  if (!school) return null;
  const hit = school.offerings.find((o) => o.courseCode === courseCode);
  return hit ? hit.confidence : null;
}

export function isOfferedAtSchool(
  courseCode: string,
  school: School | undefined,
): boolean {
  if (!school) return true;
  return school.offerings.some((o) => o.courseCode === courseCode);
}

const CORE_AREAS = new Set(['ELA', 'SOCIAL', 'MATH', 'SCIENCE', 'PE', 'CALM', 'RELIGION']);

/**
 * Check whether courses placed in regular S1/S2 terms are listed in the selected school's offerings.
 * SUMMER and ONLINE terms are exempted (students may take courses via CBe-learn, Vista Virtual, etc.).
 * Unlisted courses produce warnings (never errors); board mismatch produces an error.
 */
export function checkSchoolOfferings(
  plan: StudentPlan,
  schoolMap: Record<string, School>,
  courseMap: Record<string, Course>,
): Issue[] {
  if (!plan.schoolId) return [];
  const school = schoolMap[plan.schoolId];
  if (!school) return [];

  const issues: Issue[] = [];

  if (school.board !== plan.board) {
    issues.push({
      id: `school-board-${school.id}`,
      severity: 'error',
      category: 'BOARD_MISMATCH',
      messageZh: `所选学校「${school.nameZh}」属于 ${school.board} 学区，与当前方案学区（${plan.board}）不一致。`,
      messageEn: `Selected school "${school.nameEn}" belongs to ${school.board}, which does not match the plan board (${plan.board}).`,
    });
    return issues;
  }

  // Check special program track (IB / AP / FI) against school's supported programs
  if (
    (plan.program === 'IB' || plan.program === 'AP' || plan.program === 'FI') &&
    !school.programs.includes(plan.program)
  ) {
    issues.push({
      id: `school-program-${school.id}-${plan.program}`,
      severity: 'warning',
      category: 'NOT_OFFERED_AT_SCHOOL',
      messageZh: `所选学校「${school.nameZh}」官方未开设 ${plan.program} 项目，请考虑改选 Regular / 本校开设项目，或在学校库中选择提供 ${plan.program} 的高中。`,
      messageEn: `${school.nameEn} does not offer the ${plan.program} program. Consider switching to Regular or selecting a school that offers ${plan.program}.`,
    });
  }

  const offeredSet = new Set(school.offerings.map((o) => o.courseCode));
  let coreOnlySummaryAdded = false;

  for (const item of plan.items) {
    // Exempt Summer & Online terms since students can take them outside their home school
    if (item.term === 'SUMMER' || item.term === 'ONLINE') continue;

    const course = courseMap[item.courseCode];
    if (!course) continue;
    // Skip if already wrong board (handled by checkPrereqs)
    if (course.boards && !course.boards.includes(plan.board)) continue;

    if (!offeredSet.has(item.courseCode)) {
      if (school.offeringsStatus === 'core-only') {
        if (!CORE_AREAS.has(course.area) && !coreOnlySummaryAdded) {
          coreOnlySummaryAdded = true;
          issues.push({
            id: `core-only-${school.id}`,
            severity: 'warning',
            category: 'NOT_OFFERED_AT_SCHOOL',
            messageZh: `「${school.nameZh}」尚无官方选修清单（仅确认核心课），请向学校 Counselor 确认所选选修/CTS/语言课程是否开设。`,
            messageEn: `"${school.nameEn}" currently has core courses confirmed only. Verify elective/CTS/language availability with your counselor.`,
          });
        }
        continue;
      }

      issues.push({
        id: `not-offered-${item.id}`,
        severity: 'warning',
        category: 'NOT_OFFERED_AT_SCHOOL',
        itemId: item.id,
        courseCode: item.courseCode,
        grade: item.grade,
        term: item.term,
        messageZh: `${school.nameZh}官方资料中未列出 ${course.nameZh} (${course.code})，可考虑网课（${plan.board === 'CBE' ? 'CBe-learn' : 'Online'}）/ 暑校，或向 Counselor 确认本校当年是否开设。`,
        messageEn: `${course.code} is not listed in official materials for ${school.nameEn}. Consider Online (${plan.board === 'CBE' ? 'CBe-learn' : 'Virtual'}) / Summer school, or confirm with your counselor.`,
      });
    }
  }

  return issues;
}
