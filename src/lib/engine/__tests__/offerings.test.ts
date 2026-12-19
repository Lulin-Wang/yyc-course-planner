import { describe, expect, it } from 'vitest';
import { COURSE_MAP } from '@/data/courses';
import { SCHOOL_MAP, SCHOOLS } from '@/data/schools';
import type { PlanItem, StudentPlan } from '@/lib/types';
import { analyzePlan, checkSchoolOfferings, isOfferedAtSchool } from '../index';

function makePlan(
  items: Omit<PlanItem, 'id'>[],
  overrides: Partial<StudentPlan> = {},
): StudentPlan {
  return {
    id: 'test-school-plan',
    name: 'Test School Plan',
    board: 'CBE',
    gradYear: 2029,
    startGrade: 10,
    program: 'REGULAR',
    items: items.map((it, idx) => ({ ...it, id: `item-${idx}` })),
    targetProgramIds: [],
    ...overrides,
  };
}

describe('School Offerings Engine & Data Integrity', () => {
  it('1. returns no offering issues when no schoolId is selected', () => {
    const plan = makePlan([
      { courseCode: 'CONST-10', grade: 10, term: 'S1' },
      { courseCode: 'DE-10-3Y', grade: 10, term: 'S2' },
    ]);
    expect(checkSchoolOfferings(plan, SCHOOL_MAP, COURSE_MAP)).toHaveLength(0);
  });

  it('2. warns for unlisted elective in S1 at a partial school, exempts ONLINE/SUMMER', () => {
    // Western Canada explicitly does NOT offer on-campus Construction (CONST-10)
    const inPerson = makePlan([{ courseCode: 'CONST-10', grade: 10, term: 'S1' }], {
      board: 'CBE',
      schoolId: 'cbe-western-canada',
    });
    const issues = checkSchoolOfferings(inPerson, SCHOOL_MAP, COURSE_MAP);
    expect(issues).toHaveLength(1);
    expect(issues[0].severity).toBe('warning');
    expect(issues[0].category).toBe('NOT_OFFERED_AT_SCHOOL');
    expect(issues[0].courseCode).toBe('CONST-10');

    const online = makePlan([{ courseCode: 'CONST-10', grade: 10, term: 'ONLINE' }], {
      board: 'CBE',
      schoolId: 'cbe-western-canada',
    });
    expect(checkSchoolOfferings(online, SCHOOL_MAP, COURSE_MAP)).toHaveLength(0);

    const summer = makePlan([{ courseCode: 'CONST-10', grade: 10, term: 'SUMMER' }], {
      board: 'CBE',
      schoolId: 'cbe-western-canada',
    });
    expect(checkSchoolOfferings(summer, SCHOOL_MAP, COURSE_MAP)).toHaveLength(0);
  });

  it('3. never warns for core-assumed courses like MATH-30-1 across any school', () => {
    for (const school of SCHOOLS) {
      const plan = makePlan([{ courseCode: 'MATH-30-1', grade: 12, term: 'S1' }], {
        board: school.board,
        schoolId: school.id,
      });
      expect(
        checkSchoolOfferings(plan, SCHOOL_MAP, COURSE_MAP),
        school.id,
      ).toHaveLength(0);
    }
  });

  it('4. returns a BOARD_MISMATCH error when school.board !== plan.board', () => {
    const plan = makePlan([{ courseCode: 'MATH-30-1', grade: 12, term: 'S1' }], {
      board: 'CBE',
      schoolId: 'ccsd-st-francis',
    });
    const analysis = analyzePlan(plan);
    expect(
      analysis.offeringIssues.some(
        (i) => i.severity === 'error' && i.category === 'BOARD_MISMATCH',
      ),
    ).toBe(true);
    expect(
      analysis.allIssues.some(
        (i) => i.severity === 'error' && i.category === 'BOARD_MISMATCH',
      ),
    ).toBe(true);
  });

  it('5. validates integrity across all 11 schools', () => {
    expect(SCHOOLS).toHaveLength(11);
    const ids = new Set<string>();
    for (const school of SCHOOLS) {
      expect(ids.has(school.id), `duplicate id ${school.id}`).toBe(false);
      ids.add(school.id);

      expect(school.sourceUrls.length, `${school.id} sourceUrls`).toBeGreaterThanOrEqual(1);
      for (const off of school.offerings) {
        expect(
          COURSE_MAP[off.courseCode],
          `${school.id} unknown course ${off.courseCode}`,
        ).toBeDefined();
      }
      if (school.board === 'CCSD') {
        const codes = new Set(school.offerings.map((o) => o.courseCode));
        expect(codes.has('REL-15'), `${school.id} REL-15`).toBe(true);
        expect(codes.has('REL-25'), `${school.id} REL-25`).toBe(true);
        expect(codes.has('REL-35'), `${school.id} REL-35`).toBe(true);
      }
    }
  });

  it('helper isOfferedAtSchool accurately distinguishes listed vs unlisted courses', () => {
    const wahs = SCHOOL_MAP['cbe-william-aberhart'];
    expect(isOfferedAtSchool('CS-30', wahs)).toBe(true);
    expect(isOfferedAtSchool('FOODS-10', wahs)).toBe(false);
    expect(isOfferedAtSchool('FIN-10', wahs)).toBe(false);
    expect(isOfferedAtSchool('FOODS-10', undefined)).toBe(true);
  });

  it('warns when plan track (e.g. IB) is not offered at selected school (e.g. QEHS)', () => {
    const plan = makePlan([{ courseCode: 'MATH-30-1', grade: 12, term: 'S1' }], {
      board: 'CBE',
      schoolId: 'cbe-queen-elizabeth',
      program: 'IB',
    });
    const issues = checkSchoolOfferings(plan, SCHOOL_MAP, COURSE_MAP);
    expect(
      issues.some(
        (i) => i.severity === 'warning' && i.id.includes('school-program-'),
      ),
    ).toBe(true);
  });
});
