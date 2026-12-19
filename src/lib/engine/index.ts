import { COURSE_MAP } from '@/data/courses';
import { PROGRAM_MAP } from '@/data/programs';
import { pickRulesetForGradYear } from '@/data/rulesets';
import { SCHOOL_MAP } from '@/data/schools';
import type {
  Course,
  PlanAnalysis,
  PostSecProgram,
  School,
  StudentPlan,
} from '@/lib/types';
import { evaluateGraduation } from './graduation';
import { evaluateLoad } from './load';
import { matchProgram } from './matcher';
import { checkSchoolOfferings } from './offerings';
import { checkPrereqs } from './prereq';

export { checkPrereqs, isCourseEligibleAt } from './prereq';
export {
  checkSchoolOfferings,
  getOfferingConfidence,
  isOfferedAtSchool,
} from './offerings';
export { evaluateIbApPotential, IB_AP_EQUIVALENCIES } from './ibAp';
export { evaluateGraduation } from './graduation';
export { evaluateLoad } from './load';
export { matchProgram } from './matcher';
export { termOrder, formatTermLabel, GRADES, TERMS } from './order';

export function analyzePlan(
  plan: StudentPlan,
  courseMap: Record<string, Course> = COURSE_MAP,
  programMap: Record<string, PostSecProgram> = PROGRAM_MAP,
  schoolMap: Record<string, School> = SCHOOL_MAP,
): PlanAnalysis {
  const prereqIssues = checkPrereqs(plan, courseMap);
  const offeringIssues = checkSchoolOfferings(plan, schoolMap, courseMap);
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
    offeringIssues,
    loadIssues,
    allIssues: [...prereqIssues, ...offeringIssues, ...loadIssues],
    graduation,
    load,
    matches,
  };
}
