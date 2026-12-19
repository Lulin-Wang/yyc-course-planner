import { describe, expect, it } from 'vitest';
import { COURSE_MAP } from '@/data/courses';
import { PROGRAM_MAP } from '@/data/programs';
import { AB_DIPLOMA_CURRENT } from '@/data/rulesets';
import { TEMPLATES } from '@/data/templates';
import type { Board, PlanItem, StudentPlan } from '@/lib/types';
import {
  analyzePlan,
  checkPrereqs,
  evaluateGraduation,
  evaluateLoad,
  matchProgram,
} from '../index';

function makePlan(
  items: Omit<PlanItem, 'id'>[],
  overrides: Partial<StudentPlan> = {},
): StudentPlan {
  return {
    id: 'test-plan',
    name: 'Test Plan',
    board: 'CBE',
    gradYear: 2029,
    startGrade: 10,
    program: 'REGULAR',
    items: items.map((it, idx) => ({ ...it, id: `item-${idx}` })),
    targetProgramIds: [],
    ...overrides,
  };
}

describe('Rule Engine', () => {
  it('1. standard CBE STEM plan graduates (>=100 cr) and matches Schulich & UCalgary Science', () => {
    const stem = TEMPLATES.find((t) => t.id === 'STEM')!;
    const plan = makePlan(stem.items, {
      board: 'CBE',
      targetProgramIds: ['ucalgary-eng', 'ucalgary-sci-cs'],
    });
    const analysis = analyzePlan(plan);

    expect(analysis.graduation.totalCredits).toBeGreaterThanOrEqual(100);
    expect(analysis.graduation.met).toBe(true);
    expect(analysis.prereqIssues.filter((i) => i.severity === 'error')).toHaveLength(0);

    const eng = analysis.matches.find((m) => m.programId === 'ucalgary-eng')!;
    const sci = analysis.matches.find((m) => m.programId === 'ucalgary-sci-cs')!;
    expect(eng.status).toBe('MET');
    expect(sci.status).toBe('MET');
  });

  it('2. switching same CBE plan to CCSD without Religion 15/25/35 fails graduation', () => {
    const stem = TEMPLATES.find((t) => t.id === 'STEM')!;
    const ccsdWithoutRel = makePlan(stem.items, { board: 'CCSD' });
    const gradFail = evaluateGraduation(ccsdWithoutRel, AB_DIPLOMA_CURRENT, COURSE_MAP);
    expect(gradFail.met).toBe(false);
    const relReq = gradFail.requirements.find((r) => r.id === 'ccsd-religion')!;
    expect(relReq.met).toBe(false);
    expect(relReq.earned).toBe(0);
    expect(relReq.needed).toBe(3);

    const ccsdWithRel = makePlan([...stem.items, ...(stem.ccsdExtras ?? [])], {
      board: 'CCSD',
    });
    const gradPass = evaluateGraduation(ccsdWithRel, AB_DIPLOMA_CURRENT, COURSE_MAP);
    expect(gradPass.met).toBe(true);
  });

  it('3. Physics 30 placed before Physics 20 triggers a prereq error', () => {
    const plan = makePlan([
      { courseCode: 'SCI-10', grade: 10, term: 'S1' },
      { courseCode: 'PHYS-30', grade: 10, term: 'S2' },
      { courseCode: 'PHYS-20', grade: 11, term: 'S1' },
    ]);
    const issues = checkPrereqs(plan, COURSE_MAP);
    expect(issues.some((i) => i.category === 'PREREQ' && i.courseCode === 'PHYS-30')).toBe(
      true,
    );
  });

  it('4. Math 31 co-req with Math 30-1 is valid; Math 31 before Math 30-1 errors', () => {
    const valid = makePlan([
      { courseCode: 'MATH-10C', grade: 10, term: 'S1' },
      { courseCode: 'MATH-20-1', grade: 11, term: 'S1' },
      { courseCode: 'MATH-30-1', grade: 12, term: 'S1' },
      { courseCode: 'MATH-31', grade: 12, term: 'S1' },
    ]);
    expect(checkPrereqs(valid, COURSE_MAP)).toHaveLength(0);

    const invalid = makePlan([
      { courseCode: 'MATH-10C', grade: 10, term: 'S1' },
      { courseCode: 'MATH-20-1', grade: 11, term: 'S1' },
      { courseCode: 'MATH-31', grade: 12, term: 'S1' },
      { courseCode: 'MATH-30-1', grade: 12, term: 'S2' },
    ]);
    const issues = checkPrereqs(invalid, COURSE_MAP);
    expect(issues.some((i) => i.category === 'PREREQ' && i.courseCode === 'MATH-31')).toBe(
      true,
    );
  });

  it('5. Math 20-2 path misses Schulich (needs 30-1 & 31) but passes SAIT Software Dev', () => {
    const plan = makePlan(
      [
        { courseCode: 'ELA-10-1', grade: 10, term: 'S1' },
        { courseCode: 'ELA-20-1', grade: 11, term: 'S1' },
        { courseCode: 'ELA-30-1', grade: 12, term: 'S1' },
        { courseCode: 'MATH-10C', grade: 10, term: 'S1' },
        { courseCode: 'MATH-20-2', grade: 11, term: 'S1' },
        { courseCode: 'MATH-30-2', grade: 12, term: 'S1' },
        { courseCode: 'SCI-10', grade: 10, term: 'S2' },
        { courseCode: 'CHEM-20', grade: 11, term: 'S1' },
        { courseCode: 'CHEM-30', grade: 12, term: 'S1' },
        { courseCode: 'PHYS-20', grade: 11, term: 'S2' },
        { courseCode: 'PHYS-30', grade: 12, term: 'S2' },
      ],
      { targetProgramIds: ['ucalgary-eng', 'sait-softdev'] },
    );

    const eng = matchProgram(plan, PROGRAM_MAP['ucalgary-eng'], COURSE_MAP);
    expect(eng.status).toBe('MISSING');
    expect(eng.missing).toContain('MATH-30-1');
    expect(eng.missing).toContain('MATH-31');

    const sait = matchProgram(plan, PROGRAM_MAP['sait-softdev'], COURSE_MAP);
    expect(sait.status).toBe('MET');
  });

  it('6. ELA 30-1 + Social 30-1 + one 30-level option gives 5/10 on extra 30-level credits', () => {
    const plan = makePlan([
      { courseCode: 'ELA-30-1', grade: 12, term: 'S1' },
      { courseCode: 'SOC-30-1', grade: 12, term: 'S2' },
      { courseCode: 'ART-30', grade: 12, term: 'S1' },
    ]);
    const grad = evaluateGraduation(plan, AB_DIPLOMA_CURRENT, COURSE_MAP);
    const extra30 = grad.requirements.find((r) => r.id === 'extra-30')!;
    expect(extra30.earned).toBe(5);
    expect(extra30.needed).toBe(10);
    expect(extra30.met).toBe(false);
    expect(extra30.contributingCourses).toEqual(['ART-30']);
  });

  it('7. matcher never reuses the same course (Chem 30) to fill two slots', () => {
    const plan = makePlan([
      { courseCode: 'ELA-30-1', grade: 12, term: 'S1' },
      { courseCode: 'MATH-30-1', grade: 12, term: 'S1' },
      { courseCode: 'CHEM-30', grade: 12, term: 'S2' },
    ]);
    const sci = matchProgram(plan, PROGRAM_MAP['ucalgary-sci-cs'], COURSE_MAP);
    expect(sci.status).toBe('MISSING');
    const filled = sci.slots.map((s) => s.filledBy).filter(Boolean);
    expect(new Set(filled).size).toBe(filled.length);
  });

  it('8. 3 Diploma Exam courses triggers warning; 5 x 5-credit courses triggers overload error', () => {
    const plan = makePlan([
      { courseCode: 'ELA-30-1', grade: 12, term: 'S1' },
      { courseCode: 'CHEM-30', grade: 12, term: 'S1' },
      { courseCode: 'PHYS-30', grade: 12, term: 'S1' },
      { courseCode: 'MATH-31', grade: 12, term: 'S1' },
      { courseCode: 'CS-30', grade: 12, term: 'S1' },
    ]);
    const loads = evaluateLoad(plan, COURSE_MAP);
    const g12s1 = loads.find((l) => l.grade === 12 && l.term === 'S1')!;
    expect(g12s1.diplomaExamCount).toBe(3);
    expect(g12s1.warnings.some((w) => w.category === 'DIPLOMA_LOAD')).toBe(true);
    expect(g12s1.warnings.some((w) => w.category === 'OVERLOAD')).toBe(true);
  });

  it('9. backtracking slot assignment succeeds for Science with Bio 30, Chem 30, Social 30-1', () => {
    const plan = makePlan([
      { courseCode: 'ELA-30-1', grade: 12, term: 'S1', estMark: 88 },
      { courseCode: 'MATH-30-1', grade: 12, term: 'S1', estMark: 92 },
      { courseCode: 'BIO-30', grade: 12, term: 'S2', estMark: 90 },
      { courseCode: 'CHEM-30', grade: 12, term: 'S2', estMark: 94 },
      { courseCode: 'SOC-30-1', grade: 12, term: 'S2', estMark: 86 },
    ]);
    const sci = matchProgram(plan, PROGRAM_MAP['ucalgary-sci-cs'], COURSE_MAP);
    expect(sci.status).toBe('MET');
    expect(sci.avgCount).toBe(5);
    expect(sci.avgEstimate).toBe(90);
    const filled = sci.slots.map((s) => s.filledBy);
    expect(new Set(filled).size).toBe(5);
  });

  it('board mismatch flags Religion 15 inside a CBE plan', () => {
    const plan = makePlan([{ courseCode: 'REL-15', grade: 10, term: 'S1' }], {
      board: 'CBE',
    });
    const issues = checkPrereqs(plan, COURSE_MAP);
    expect(issues.some((i) => i.category === 'BOARD_MISMATCH')).toBe(true);
  });

  it('all non-blank templates graduate cleanly for both CBE and CCSD with zero errors', () => {
    const boards: Board[] = ['CBE', 'CCSD'];
    for (const tpl of TEMPLATES.filter((t) => t.id !== 'BLANK')) {
      for (const board of boards) {
        const items =
          board === 'CCSD' ? [...tpl.items, ...(tpl.ccsdExtras ?? [])] : tpl.items;
        const plan = makePlan(items, {
          board,
          targetProgramIds: tpl.defaultTargets,
        });
        const analysis = analyzePlan(plan);
        expect(analysis.graduation.met, `${tpl.id} ${board} graduation`).toBe(true);
        const errors = analysis.allIssues.filter((i) => i.severity === 'error');
        expect(errors, `${tpl.id} ${board} errors`).toHaveLength(0);
        for (const match of analysis.matches) {
          expect(match.status, `${tpl.id} ${board} ${match.programId}`).toBe('MET');
        }
      }
    }
  });
});
