import { COURSE_MAP } from '@/data/courses';
import { PROGRAM_MAP } from '@/data/programs';
import { pickRulesetForGradYear } from '@/data/rulesets';
import type { Course, PlanAnalysis, PostSecProgram, StudentPlan } from '@/lib/types';
import { evaluateGraduation } from './graduation';
import { evaluateLoad } from './load';
import { matchProgram } from './matcher';
import { checkPrereqs } from './prereq';

export { checkPrereqs, isCourseEligibleAt } from './prereq';
export { evaluateGraduation } from './graduation';
export { evaluateLoad } from './load';
export { matchProgram } from './matcher';
export { termOrder, formatTermLabel, GRADES, TERMS } from './order';

export function analyzePlan(
  plan: StudentPlan,
  courseMap: Record<string, Course> = COURSE_MAP,
  programMap: Record<string, PostSecProgram> = PROGRAM_MAP,
): PlanAnalysis {
  const prereqIssues = checkPrereqs(plan, courseMap);
  const ruleset = pickRulesetForGradYear(plan.gradYear);
  const graduation = evaluateGraduation(plan, ruleset, courseMap);
  const load = evaluateLoad(plan, courseMap);
  const loadIssues = load.flatMap((t) => t.warnings);

  const matches = plan.targetProgramIds
    .map((id) => programMap[id])
    .filter((p): p is PostSecProgram => Boolean(p))
    .map((program) => matchProgram(plan, program, courseMap, prereqIssues));

  return {
    prereqIssues,
    loadIssues,
    allIssues: [...prereqIssues, ...loadIssues],
    graduation,
    load,
    matches,
  };
}
