import { describe, expect, it } from 'vitest';
import { COURSE_MAP } from '@/data/courses';
import {
  findEquivalencyForCourse,
  IB_AP_EQUIVALENCIES,
  TRANSFER_POLICIES,
} from '@/data/ibApRules';
import type { StudentPlan } from '@/lib/types';
import { evaluateIbApPotential } from '../ibAp';

function makePlan(overrides: Partial<StudentPlan> = {}): StudentPlan {
  return {
    id: 'ib-ap-test',
    name: 'IB/AP Test',
    board: 'CBE',
    gradYear: 2029,
    startGrade: 10,
    program: 'IB',
    items: [
      { id: '1', courseCode: 'ELA-30-1', grade: 12, term: 'S1' },
      { id: '2', courseCode: 'MATH-30-1', grade: 11, term: 'S2' },
      { id: '3', courseCode: 'MATH-31', grade: 12, term: 'S2' },
      { id: '4', courseCode: 'CHEM-30', grade: 12, term: 'S1' },
      { id: '5', courseCode: 'PHYS-30', grade: 12, term: 'S2' },
    ],
    targetProgramIds: ['ucalgary-eng'],
    ...overrides,
  };
}

describe('IB / AP Equivalency & Transfer Credit Rules', () => {
  it('maps core 30-level courses to IB/AP equivalents', () => {
    const mathEq = findEquivalencyForCourse('MATH-31');
    expect(mathEq).toBeDefined();
    expect(mathEq?.apEquiv).toContain('Calculus');
    expect(mathEq?.ibEquiv).toContain('Analysis & Approaches');

    const csEq = findEquivalencyForCourse('CS-30');
    expect(csEq?.apEquiv).toContain('Computer Science A');
  });

  it('evaluates IB plan with engineering target and emits both IB and engineering advisories', () => {
    const res = evaluateIbApPotential(makePlan({ program: 'IB' }), COURSE_MAP);
    expect(res.eligibleCourses.map((c) => c.courseCode)).toEqual([
      'ELA-30-1',
      'MATH-30-1',
      'MATH-31',
      'CHEM-30',
      'PHYS-30',
    ]);
    expect(res.hasEngineeringTarget).toBe(true);
    expect(res.advisoriesZh.length).toBe(2);
    expect(res.advisoriesEn.length).toBe(2);
  });

  it('evaluates AP plan without engineering target', () => {
    const res = evaluateIbApPotential(
      makePlan({
        program: 'AP',
        targetProgramIds: ['ucalgary-bcomm'],
      }),
      COURSE_MAP,
    );
    expect(res.hasEngineeringTarget).toBe(false);
    expect(res.advisoriesZh).toHaveLength(1);
    expect(res.advisoriesZh[0]).toContain('AP');
  });

  it('verifies all equivalency codes exist in COURSE_MAP and policies have sourceUrls', () => {
    for (const eq of IB_AP_EQUIVALENCIES) {
      for (const code of eq.albertaCodes) {
        expect(COURSE_MAP[code], `missing course ${code}`).toBeDefined();
      }
    }
    for (const pol of TRANSFER_POLICIES) {
      expect(pol.sourceUrl).toMatch(/^https:\/\//);
    }
  });
});
