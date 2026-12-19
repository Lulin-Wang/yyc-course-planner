/**
 * Approved 30-level courses and approved 5-credit options used by the
 * post-secondary program matcher.
 *
 * IMPORTANT: Exact approved option lists vary by university and faculty.
 * Verify each institution's current Undergraduate Calendar before finalizing.
 */

export const APPROVED_ACADEMIC_COURSES: string[] = [
  'ELA-30-1',
  'SOC-30-1',
  'SOC-30-2',
  'ABST-30',
  'MATH-30-1',
  'MATH-30-2',
  'MATH-31',
  'BIO-30',
  'CHEM-30',
  'PHYS-30',
  'SCI-30',
  'FR-30-3Y',
  'SP-30-3Y',
  'ZH-30-3Y',
  'DE-30-3Y',
  'JP-30-3Y',
  'IT-30-3Y',
];

export const APPROVED_OPTIONS: string[] = [
  'ART-30',
  'DRAMA-30',
  'MUSIC-30',
  'DANCE-35',
  'PE-30',
  'CS-30',
  'FIN-30',
];

export const APPROVED_COURSES_AND_OPTIONS: string[] = [
  ...APPROVED_ACADEMIC_COURSES,
  ...APPROVED_OPTIONS,
];

export const SCIENCE_30_COURSES: string[] = [
  'BIO-30',
  'CHEM-30',
  'PHYS-30',
  'SCI-30',
];
