import type {
  Course,
  GraduationRequirementResult,
  GraduationResult,
  GraduationRuleset,
  StudentPlan,
} from '@/lib/types';

export function evaluateGraduation(
  plan: StudentPlan,
  ruleset: GraduationRuleset,
  courseMap: Record<string, Course>,
): GraduationResult {
  // Deduplicate by courseCode so a duplicated course doesn't inflate graduation credits
  const uniqueCourses: Course[] = [];
  const seen = new Set<string>();
  for (const item of plan.items) {
    if (seen.has(item.courseCode)) continue;
    const c = courseMap[item.courseCode];
    if (!c) continue;
    // Ignore courses not offered by the student's board? Wait: let prereq engine flag board mismatch,
    // and still show credits only for valid courses so CCSD religion never sneaks into CBE if misadded.
    if (c.boards && !c.boards.includes(plan.board)) continue;
    seen.add(item.courseCode);
    uniqueCourses.push(c);
  }

  const totalCredits = uniqueCourses.reduce((sum, c) => sum + c.credits, 0);
  const byCode = new Map(uniqueCourses.map((c) => [c.code, c]));

  // Track which exact course codes satisfy ELA 30 & Social 30 so they cannot double-count into "extra 10 credits 30-level".
  const consumedForCore30 = new Set<string>();

  const requirements: GraduationRequirementResult[] = [];

  for (const rule of ruleset.rules) {
    if (rule.kind === 'TOTAL_CREDITS') {
      requirements.push({
        id: rule.id,
        labelZh: rule.labelZh,
        labelEn: rule.labelEn,
        explainZh: rule.explainZh,
        explainEn: rule.explainEn,
        met: totalCredits >= rule.needed,
        earned: totalCredits,
        needed: rule.needed,
        unit: rule.unit,
        contributingCourses: uniqueCourses.map((c) => c.code),
        sourceUrl: rule.sourceUrl ?? ruleset.sourceUrl,
      });
      continue;
    }

    if (rule.kind === 'ANY_OF_COURSES') {
      const candidates = rule.courses ?? [];
      const foundCode = candidates.find((code) => byCode.has(code));
      const foundCourse = foundCode ? byCode.get(foundCode) : undefined;
      if (foundCode && (rule.id === 'ela-30' || rule.id === 'social-30')) {
        consumedForCore30.add(foundCode);
      }
      requirements.push({
        id: rule.id,
        labelZh: rule.labelZh,
        labelEn: rule.labelEn,
        explainZh: rule.explainZh,
        explainEn: rule.explainEn,
        met: Boolean(foundCourse),
        earned: foundCourse ? foundCourse.credits : 0,
        needed: rule.needed,
        unit: rule.unit,
        contributingCourses: foundCourse ? [foundCourse.code] : [],
        sourceUrl: rule.sourceUrl ?? ruleset.sourceUrl,
      });
      continue;
    }

    if (rule.kind === 'SCIENCE_20_OR_COMBO') {
      const candidates = rule.courses ?? [];
      const foundCode = candidates.find((code) => byCode.has(code));
      if (foundCode) {
        const c = byCode.get(foundCode)!;
        requirements.push({
          id: rule.id,
          labelZh: rule.labelZh,
          labelEn: rule.labelEn,
          explainZh: rule.explainZh,
          explainEn: rule.explainEn,
          met: true,
          earned: c.credits,
          needed: rule.needed,
          unit: rule.unit,
          contributingCourses: [foundCode],
          sourceUrl: rule.sourceUrl ?? ruleset.sourceUrl,
        });
      } else if (byCode.has('SCI-14') && byCode.has('SCI-10')) {
        requirements.push({
          id: rule.id,
          labelZh: rule.labelZh,
          labelEn: rule.labelEn,
          explainZh: rule.explainZh,
          explainEn: rule.explainEn,
          met: true,
          earned: 10,
          needed: rule.needed,
          unit: rule.unit,
          contributingCourses: ['SCI-14', 'SCI-10'],
          sourceUrl: rule.sourceUrl ?? ruleset.sourceUrl,
        });
      } else {
        requirements.push({
          id: rule.id,
          labelZh: rule.labelZh,
          labelEn: rule.labelEn,
          explainZh: rule.explainZh,
          explainEn: rule.explainEn,
          met: false,
          earned: 0,
          needed: rule.needed,
          unit: rule.unit,
          contributingCourses: [],
          sourceUrl: rule.sourceUrl ?? ruleset.sourceUrl,
        });
      }
      continue;
    }

    if (rule.kind === 'SKILL_AREA_CREDITS') {
      const allowedAreas = new Set(rule.areas ?? []);
      const contributing = uniqueCourses.filter((c) => {
        if (!allowedAreas.has(c.area)) return false;
        // Mandatory PE-10 does not count toward the 10-credit exploratory/skill block
        if (c.code === 'PE-10') return false;
        return true;
      });
      const earned = contributing.reduce((sum, c) => sum + c.credits, 0);
      requirements.push({
        id: rule.id,
        labelZh: rule.labelZh,
        labelEn: rule.labelEn,
        explainZh: rule.explainZh,
        explainEn: rule.explainEn,
        met: earned >= rule.needed,
        earned,
        needed: rule.needed,
        unit: rule.unit,
        contributingCourses: contributing.map((c) => c.code),
        sourceUrl: rule.sourceUrl ?? ruleset.sourceUrl,
      });
      continue;
    }

    if (rule.kind === 'EXTRA_30_LEVEL_CREDITS') {
      const contributing = uniqueCourses.filter((c) => {
        const is30Level = c.level === 30 || c.level === 31 || c.level === 35;
        if (!is30Level) return false;
        // Exclude courses already consumed by ELA 30 / Social 30 requirement
        if (consumedForCore30.has(c.code)) return false;
        // Also never allow another ELA-30-* or SOC-30-* to fulfill the "other 30-level" rule
        if (c.code.startsWith('ELA-30-') || c.code.startsWith('SOC-30-')) return false;
        return true;
      });
      const earned = contributing.reduce((sum, c) => sum + c.credits, 0);
      requirements.push({
        id: rule.id,
        labelZh: rule.labelZh,
        labelEn: rule.labelEn,
        explainZh: rule.explainZh,
        explainEn: rule.explainEn,
        met: earned >= rule.needed,
        earned,
        needed: rule.needed,
        unit: rule.unit,
        contributingCourses: contributing.map((c) => c.code),
        sourceUrl: rule.sourceUrl ?? ruleset.sourceUrl,
      });
    }
  }

  // CCSD Religious Studies overlay based on startGrade
  if (plan.board === 'CCSD') {
    const rule = ruleset.ccsdOverlayRule;
    const neededCodes =
      plan.startGrade === 10
        ? ['REL-15', 'REL-25', 'REL-35']
        : plan.startGrade === 11
          ? ['REL-25', 'REL-35']
          : ['REL-35'];
    const found = neededCodes.filter((code) => byCode.has(code));
    requirements.push({
      id: rule.id,
      labelZh: rule.labelZh,
      labelEn: rule.labelEn,
      explainZh: rule.explainZh,
      explainEn: rule.explainEn,
      met: found.length >= neededCodes.length,
      earned: found.length,
      needed: neededCodes.length,
      unit: 'courses',
      contributingCourses: found,
      sourceUrl: rule.sourceUrl,
    });
  }

  return {
    rulesetId: ruleset.id,
    isDraftNotice: Boolean(ruleset.draft),
    totalCredits,
    neededCredits: 100,
    requirements,
    met: requirements.every((r) => r.met),
  };
}
