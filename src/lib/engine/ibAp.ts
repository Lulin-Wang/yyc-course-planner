import {
  findEquivalencyForCourse,
  IB_AP_EQUIVALENCIES,
  type IbApEquivalency,
} from '@/data/ibApRules';
import type { Course, StudentPlan } from '@/lib/types';

export interface IbApCourseMatch {
  courseCode: string;
  equivalency: IbApEquivalency;
}

export interface IbApAnalysis {
  track: StudentPlan['program'];
  hasEngineeringTarget: boolean;
  eligibleCourses: IbApCourseMatch[];
  advisoriesZh: string[];
  advisoriesEn: string[];
}

const ENGINEERING_PROGRAM_IDS = new Set([
  'ucalgary-eng',
  'ualberta-eng',
  'uoft-eng',
]);

export function evaluateIbApPotential(
  plan: StudentPlan,
  courseMap: Record<string, Course>,
): IbApAnalysis {
  const seen = new Set<string>();
  const eligibleCourses: IbApCourseMatch[] = [];

  for (const item of plan.items) {
    if (seen.has(item.courseCode)) continue;
    if (!courseMap[item.courseCode]) continue;
    const eq = findEquivalencyForCourse(item.courseCode);
    if (eq) {
      seen.add(item.courseCode);
      eligibleCourses.push({ courseCode: item.courseCode, equivalency: eq });
    }
  }

  const hasEngineeringTarget = plan.targetProgramIds.some((id) =>
    ENGINEERING_PROGRAM_IDS.has(id),
  );

  const advisoriesZh: string[] = [];
  const advisoriesEn: string[] = [];

  if (plan.program === 'IB') {
    advisoriesZh.push(
      'IB 路线说明：Alberta 成绩单上常同时记录 30 级省考课与 35 级 IB 伴随课（如 Biology 35）；大学录取看 30 级课，而大一换学分看官方 IB 统考成绩（UCalgary 通常要求 HL ≥ 5，UAlberta 通常 HL ≥ 6；Full Diploma 在 UCalgary 最高可换 30 学分）。',
    );
    advisoriesEn.push(
      'IB note: Alberta transcripts often pair 30-level diploma courses with 35-level IB companion courses. Admissions use 30-level marks; university transfer credit depends on official IB exam scores (UCalgary HL ≥ 5 / up to 30 units for Full Diploma; UAlberta typically HL ≥ 6).',
    );
  } else if (plan.program === 'AP') {
    advisoriesZh.push(
      'AP 路线说明：Alberta 成绩单常搭配 35 级 AP 伴随学分（可计入毕业额外 30-level 学分）；大学大一换学分一般要求官方 AP 统考 ≥ 4 分（记为 CR，不计入大学 GPA）。',
    );
    advisoriesEn.push(
      'AP note: Schools often pair 30-level courses with 35-level AP companion credits (counting toward extra 30-level graduation credits). University transfer credit generally requires official AP exam scores ≥ 4 (recorded as CR).',
    );
  }

  if (hasEngineeringTarget && (plan.program === 'IB' || plan.program === 'AP')) {
    advisoriesZh.push(
      '工科提醒：UCalgary / UAlberta / UofT 工程系大一课表固定，部分核心微积分、化学或物理课程通常不建议或限制用 AP/IB 直接跳过，请录取后先向工学院 Academic Advisor 确认。',
    );
    advisoriesEn.push(
      'Engineering caveat: Engineering first-year cohorts have fixed core courses; check with Engineering Advising before claiming AP/IB credit to skip Calculus, Chemistry, or Physics.',
    );
  }

  return {
    track: plan.program,
    hasEngineeringTarget,
    eligibleCourses,
    advisoriesZh,
    advisoriesEn,
  };
}

export { IB_AP_EQUIVALENCIES };
