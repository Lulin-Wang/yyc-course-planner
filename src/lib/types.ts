export type Board = 'CBE' | 'CCSD';
export type Grade = 10 | 11 | 12;
export type Term = 'S1' | 'S2' | 'SUMMER' | 'ONLINE';
export type ProgramTrack = 'REGULAR' | 'IB' | 'AP' | 'FI';
export type Locale = 'zh' | 'en';

export type SubjectArea =
  | 'ELA'
  | 'SOCIAL'
  | 'MATH'
  | 'SCIENCE'
  | 'PE'
  | 'CALM'
  | 'CTS'
  | 'FINE_ARTS'
  | 'LANG'
  | 'RELIGION'
  | 'OTHER';

export type Prereq =
  | { all: Prereq[] }
  | { any: Prereq[] }
  | { course: string; coreq?: boolean };

export interface Course {
  code: string;
  nameEn: string;
  nameZh: string;
  level: 10 | 15 | 20 | 25 | 30 | 31 | 35;
  credits: number;
  area: SubjectArea;
  diplomaExam: boolean;
  workload: 1 | 2 | 3 | 4 | 5;
  prereq?: Prereq;
  /** Used to warn when conflicting streams of the same subject & level are taken in the same grade (e.g., MATH-20). */
  streamGroup?: string;
  stream?: string;
  /** Undefined means offered across all boards (CBE & CCSD). */
  boards?: Board[];
  descZh: string;
  descEn: string;
  tipZh?: string;
  tipEn?: string;
}

export interface PlanItem {
  id: string;
  courseCode: string;
  grade: Grade;
  term: Term;
  estMark?: number;
  completed?: boolean;
}

export type OfferingConfidence = 'official' | 'core-assumed';

export type SchoolProgramTag =
  | 'IB'
  | 'AP'
  | 'FI'
  | 'SPANISH_BILINGUAL'
  | 'SPORTS'
  | 'ARTS'
  | 'OTHER';

export interface SchoolOffering {
  courseCode: string;
  confidence: OfferingConfidence;
  noteZh?: string;
  noteEn?: string;
}

export interface School {
  id: string;
  board: Board;
  nameEn: string;
  nameZh: string;
  area?: string;
  programs: SchoolProgramTag[];
  programNotesZh?: string;
  programNotesEn?: string;
  offeringsStatus: 'partial' | 'core-only';
  offerings: SchoolOffering[];
  sourceUrls: string[];
  lastVerified: string;
  needsVerification: true;
}

export interface StudentPlan {
  id: string;
  name: string;
  board: Board;
  schoolId?: string;
  gradYear: number;
  startGrade: Grade;
  program: ProgramTrack;
  items: PlanItem[];
  targetProgramIds: string[];
}

export type Slot =
  | {
      kind?: 'courses';
      labelZh: string;
      labelEn: string;
      anyOf: string[];
    }
  | {
      kind?: 'approved';
      approved: 'COURSE' | 'COURSE_OR_OPTION';
      labelZh: string;
      labelEn: string;
      /** Optional restriction preventing double-counting or limiting fine arts options; MVP checks approved list. */
      excludeCodes?: string[];
    };

export interface PostSecProgram {
  id: string;
  institution: string;
  category: 'ENGINEERING' | 'SCIENCE_CS' | 'BUSINESS' | 'ARTS_HEALTH' | 'TRADES_DIPLOMA';
  nameEn: string;
  nameZh: string;
  slots: Slot[];
  minAvgNoteZh?: string;
  minAvgNoteEn?: string;
  competitiveAvg?: string;
  sourceUrl: string;
  lastVerified: string;
  needsVerification: boolean;
  notesZh?: string;
  notesEn?: string;
}

export type GraduationRuleKind =
  | 'TOTAL_CREDITS'
  | 'ANY_OF_COURSES'
  | 'SCIENCE_20_OR_COMBO'
  | 'SKILL_AREA_CREDITS'
  | 'EXTRA_30_LEVEL_CREDITS'
  | 'CCSD_RELIGION';

export interface GraduationRule {
  id: string;
  kind: GraduationRuleKind;
  labelZh: string;
  labelEn: string;
  explainZh: string;
  explainEn: string;
  needed: number;
  unit: 'credits' | 'courses';
  courses?: string[];
  areas?: SubjectArea[];
  sourceUrl?: string;
}

export interface GraduationRuleset {
  id: string;
  nameZh: string;
  nameEn: string;
  draft?: boolean;
  effectiveNoteZh: string;
  effectiveNoteEn: string;
  sourceUrl: string;
  rules: GraduationRule[];
  ccsdOverlayRule: GraduationRule;
}

export interface PlanTemplate {
  id: 'STEM' | 'BUSINESS' | 'ARTS' | 'BLANK';
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  defaultTargets: string[];
  items: Omit<PlanItem, 'id'>[];
  ccsdExtras?: Omit<PlanItem, 'id'>[];
}

export type IssueSeverity = 'error' | 'warning';
export type IssueCategory =
  | 'PREREQ'
  | 'DUPLICATE'
  | 'MUTUAL_STREAM'
  | 'BOARD_MISMATCH'
  | 'NOT_OFFERED_AT_SCHOOL'
  | 'OVERLOAD'
  | 'DIPLOMA_LOAD'
  | 'WORKLOAD'
  | 'SUMMER_LIMIT'
  | 'UNKNOWN_COURSE';

export interface Issue {
  id: string;
  severity: IssueSeverity;
  category: IssueCategory;
  itemId?: string;
  courseCode?: string;
  grade?: Grade;
  term?: Term;
  messageZh: string;
  messageEn: string;
}

export interface GraduationRequirementResult {
  id: string;
  labelZh: string;
  labelEn: string;
  explainZh: string;
  explainEn: string;
  met: boolean;
  earned: number;
  needed: number;
  unit: 'credits' | 'courses';
  contributingCourses: string[];
  sourceUrl?: string;
}

export interface GraduationResult {
  rulesetId: string;
  isDraftNotice: boolean;
  totalCredits: number;
  neededCredits: number;
  requirements: GraduationRequirementResult[];
  met: boolean;
}

export interface TermLoad {
  grade: Grade;
  term: Term;
  credits: number;
  blocks: number;
  maxBlocks: number;
  courseCount: number;
  diplomaExamCount: number;
  workloadScore: number;
  itemIds: string[];
  warnings: Issue[];
}

export interface SlotMatchResult {
  slot: Slot;
  filledBy?: string;
  filledByItemId?: string;
  filledByMark?: number;
  candidates: string[];
}

export interface ProgramSuggestion {
  courseCode: string;
  suggestedGrade: Grade;
  suggestedTerm: Term;
  reasonZh: string;
  reasonEn: string;
  isPrereqChain?: boolean;
}

export interface ProgramMatchResult {
  programId: string;
  program: PostSecProgram;
  status: 'MET' | 'IN_PROGRESS' | 'MISSING';
  slots: SlotMatchResult[];
  missingSlots: Slot[];
  missing: string[];
  suggestions: ProgramSuggestion[];
  avgEstimate?: number;
  avgCount: number;
}

export interface PlanAnalysis {
  prereqIssues: Issue[];
  offeringIssues: Issue[];
  loadIssues: Issue[];
  allIssues: Issue[];
  graduation: GraduationResult;
  load: TermLoad[];
  matches: ProgramMatchResult[];
}
