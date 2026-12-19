import type { Course, Issue, StudentPlan, TermLoad } from '@/lib/types';
import { GRADES, TERMS } from './order';

export const MAX_REGULAR_BLOCKS = 4;
export const MAX_SUMMER_COURSES = 2;
export const DIPLOMA_WARNING_THRESHOLD = 3;
export const WORKLOAD_WARNING_THRESHOLD = 14;

export function evaluateLoad(
  plan: StudentPlan,
  courseMap: Record<string, Course>,
): TermLoad[] {
  const results: TermLoad[] = [];

  for (const grade of GRADES) {
    for (const term of TERMS) {
      const items = plan.items.filter((i) => i.grade === grade && i.term === term);
      let credits = 0;
      let diplomaExamCount = 0;
      let workloadScore = 0;

      for (const item of items) {
        const c = courseMap[item.courseCode];
        if (!c) continue;
        credits += c.credits;
        if (c.diplomaExam) diplomaExamCount += 1;
        workloadScore += c.workload;
      }

      const blocks = items.length;
      const maxBlocks = term === 'SUMMER' ? MAX_SUMMER_COURSES : MAX_REGULAR_BLOCKS;
      const warnings: Issue[] = [];

      if ((term === 'S1' || term === 'S2') && (blocks > MAX_REGULAR_BLOCKS || credits > 20)) {
        warnings.push({
          id: `overload-${grade}-${term}`,
          severity: 'error',
          category: 'OVERLOAD',
          grade,
          term,
          messageZh: `G${grade} ${term} 超出学期容量（${blocks} 门 / ${credits} 学分），常规每学期最多 4 个 Block（约 20 学分）。`,
          messageEn: `G${grade} ${term} exceeds capacity (${blocks} courses / ${credits} cr). Max 4 blocks (~20 cr) per semester.`,
        });
      }

      if (term === 'SUMMER' && blocks > MAX_SUMMER_COURSES) {
        warnings.push({
          id: `summer-${grade}-${term}`,
          severity: 'error',
          category: 'SUMMER_LIMIT',
          grade,
          term,
          messageZh: `G${grade} 暑校已排 ${blocks} 门课，通常暑校最多只能修读 2 门。`,
          messageEn: `G${grade} Summer has ${blocks} courses. Summer school typically allows at most 2.`,
        });
      }

      if (diplomaExamCount >= DIPLOMA_WARNING_THRESHOLD) {
        warnings.push({
          id: `diploma-${grade}-${term}`,
          severity: 'warning',
          category: 'DIPLOMA_LOAD',
          grade,
          term,
          messageZh: `G${grade} ${term} 同一学期包含 ${diplomaExamCount} 门省考课（Diploma Exam），备考压力很高，建议错峰拆分。`,
          messageEn: `G${grade} ${term} has ${diplomaExamCount} Diploma Exam courses in one term. Consider spreading them out.`,
        });
      }

      if (workloadScore >= WORKLOAD_WARNING_THRESHOLD) {
        warnings.push({
          id: `workload-${grade}-${term}`,
          severity: 'warning',
          category: 'WORKLOAD',
          grade,
          term,
          messageZh: `G${grade} ${term} 综合课业压力指数 ${workloadScore}（≥ ${WORKLOAD_WARNING_THRESHOLD}），建议调剂一门轻负荷选修或使用暑校/网课。`,
          messageEn: `G${grade} ${term} workload score is ${workloadScore} (≥ ${WORKLOAD_WARNING_THRESHOLD}). Consider balancing the term.`,
        });
      }

      results.push({
        grade,
        term,
        credits,
        blocks,
        maxBlocks,
        courseCount: items.length,
        diplomaExamCount,
        workloadScore,
        itemIds: items.map((i) => i.id),
        warnings,
      });
    }
  }

  return results;
}
