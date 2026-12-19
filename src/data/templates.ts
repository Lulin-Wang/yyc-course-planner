import type { PlanTemplate } from '@/lib/types';

export const TEMPLATES: PlanTemplate[] = [
  {
    id: 'STEM',
    nameZh: '理工科路线（工程 / CS / 理科）',
    nameEn: 'STEM Track (Engineering / CS / Science)',
    descZh: '覆盖 Math 30-1、Math 31、Physics 30、Chemistry 30 与 ELA 30-1，通过毕业校验及 UCalgary 工程/理学院匹配，并将重课均匀分散在三年。',
    descEn: 'Includes Math 30-1, Math 31, Physics 30, Chemistry 30, and ELA 30-1 with balanced Diploma Exam load.',
    defaultTargets: ['ucalgary-eng', 'ucalgary-sci-cs', 'sait-softdev'],
    items: [
      // Grade 10 (36 credits)
      { courseCode: 'ELA-10-1', grade: 10, term: 'S1' },
      { courseCode: 'MATH-10C', grade: 10, term: 'S1' },
      { courseCode: 'SCI-10', grade: 10, term: 'S1' },
      { courseCode: 'PE-10', grade: 10, term: 'S1' },

      { courseCode: 'SOC-10-1', grade: 10, term: 'S2' },
      { courseCode: 'CS-10', grade: 10, term: 'S2' },
      { courseCode: 'ART-10', grade: 10, term: 'S2' },
      { courseCode: 'CALM', grade: 10, term: 'SUMMER' },

      // Grade 11 (35 credits)
      { courseCode: 'ELA-20-1', grade: 11, term: 'S1' },
      { courseCode: 'MATH-20-1', grade: 11, term: 'S1' },
      { courseCode: 'CHEM-20', grade: 11, term: 'S1' },
      { courseCode: 'CS-20', grade: 11, term: 'S1' },

      { courseCode: 'SOC-20-1', grade: 11, term: 'S2' },
      { courseCode: 'PHYS-20', grade: 11, term: 'S2' },
      { courseCode: 'MATH-30-1', grade: 11, term: 'S2' },

      // Grade 12 (30 credits) -> Total 101 credits (CBE)
      { courseCode: 'ELA-30-1', grade: 12, term: 'S1' },
      { courseCode: 'CHEM-30', grade: 12, term: 'S1' },
      { courseCode: 'CS-30', grade: 12, term: 'S1' },

      { courseCode: 'SOC-30-1', grade: 12, term: 'S2' },
      { courseCode: 'PHYS-30', grade: 12, term: 'S2' },
      { courseCode: 'MATH-31', grade: 12, term: 'S2' },
    ],
    ccsdExtras: [
      { courseCode: 'REL-15', grade: 10, term: 'S2' },
      { courseCode: 'REL-25', grade: 11, term: 'S2' },
      { courseCode: 'REL-35', grade: 12, term: 'S1' },
    ],
  },
  {
    id: 'BUSINESS',
    nameZh: '商科路线（Haskayne / MRU / 金融）',
    nameEn: 'Business Track (Haskayne / MRU / Finance)',
    descZh: '包含 Math 30-1、ELA 30-1、Social 30-1、Science 30 及财务管理 CTS，兼顾 Haskayne BComm、MRU BBA 与 UCalgary CS/Arts 灵活性。',
    descEn: 'Includes Math 30-1, ELA 30-1, Social 30-1, Science 30, and Financial Management CTS.',
    defaultTargets: ['ucalgary-bcomm', 'mru-bba', 'sait-business'],
    items: [
      // Grade 10 (36 credits)
      { courseCode: 'ELA-10-1', grade: 10, term: 'S1' },
      { courseCode: 'MATH-10C', grade: 10, term: 'S1' },
      { courseCode: 'SCI-10', grade: 10, term: 'S1' },
      { courseCode: 'PE-10', grade: 10, term: 'S1' },

      { courseCode: 'SOC-10-1', grade: 10, term: 'S2' },
      { courseCode: 'FIN-10', grade: 10, term: 'S2' },
      { courseCode: 'FR-10-3Y', grade: 10, term: 'S2' },
      { courseCode: 'CALM', grade: 10, term: 'SUMMER' },

      // Grade 11 (35 credits)
      { courseCode: 'ELA-20-1', grade: 11, term: 'S1' },
      { courseCode: 'MATH-20-1', grade: 11, term: 'S1' },
      { courseCode: 'SCI-20', grade: 11, term: 'S1' },
      { courseCode: 'FIN-20', grade: 11, term: 'S1' },

      { courseCode: 'SOC-20-1', grade: 11, term: 'S2' },
      { courseCode: 'FR-20-3Y', grade: 11, term: 'S2' },
      { courseCode: 'MATH-30-1', grade: 11, term: 'S2' },

      // Grade 12 (30 credits) -> Total 101 credits (CBE)
      { courseCode: 'ELA-30-1', grade: 12, term: 'S1' },
      { courseCode: 'SCI-30', grade: 12, term: 'S1' },
      { courseCode: 'FIN-30', grade: 12, term: 'S1' },

      { courseCode: 'SOC-30-1', grade: 12, term: 'S2' },
      { courseCode: 'FR-30-3Y', grade: 12, term: 'S2' },
      { courseCode: 'ABST-30', grade: 12, term: 'S2' },
    ],
    ccsdExtras: [
      { courseCode: 'REL-15', grade: 10, term: 'S2' },
      { courseCode: 'REL-25', grade: 11, term: 'S2' },
      { courseCode: 'REL-35', grade: 12, term: 'S1' },
    ],
  },
  {
    id: 'ARTS',
    nameZh: '文科 / 社科路线（Arts / 艺术 / 语言）',
    nameEn: 'Arts & Humanities Track',
    descZh: '强化英文、社科、艺术与第二语言，搭配 Math 30-2 与 Science 30，压力均衡、均分友好，适合申文学院及跨学科专业。',
    descEn: 'Balanced humanities, arts, and language pathway with Math 30-2 and Science 30.',
    defaultTargets: ['ucalgary-arts', 'mru-bba'],
    items: [
      // Grade 10 (36 credits)
      { courseCode: 'ELA-10-1', grade: 10, term: 'S1' },
      { courseCode: 'MATH-10C', grade: 10, term: 'S1' },
      { courseCode: 'SCI-10', grade: 10, term: 'S1' },
      { courseCode: 'PE-10', grade: 10, term: 'S1' },

      { courseCode: 'SOC-10-1', grade: 10, term: 'S2' },
      { courseCode: 'ART-10', grade: 10, term: 'S2' },
      { courseCode: 'SP-10-3Y', grade: 10, term: 'S2' },
      { courseCode: 'CALM', grade: 10, term: 'SUMMER' },

      // Grade 11 (35 credits)
      { courseCode: 'ELA-20-1', grade: 11, term: 'S1' },
      { courseCode: 'MATH-20-2', grade: 11, term: 'S1' },
      { courseCode: 'BIO-20', grade: 11, term: 'S1' },
      { courseCode: 'ART-20', grade: 11, term: 'S1' },

      { courseCode: 'SOC-20-1', grade: 11, term: 'S2' },
      { courseCode: 'SP-20-3Y', grade: 11, term: 'S2' },
      { courseCode: 'DRAMA-10', grade: 11, term: 'S2' },

      // Grade 12 (30 credits) -> Total 101 credits (CBE)
      { courseCode: 'ELA-30-1', grade: 12, term: 'S1' },
      { courseCode: 'MATH-30-2', grade: 12, term: 'S1' },
      { courseCode: 'ART-30', grade: 12, term: 'S1' },

      { courseCode: 'SOC-30-1', grade: 12, term: 'S2' },
      { courseCode: 'SCI-30', grade: 12, term: 'S2' },
      { courseCode: 'SP-30-3Y', grade: 12, term: 'S2' },
    ],
    ccsdExtras: [
      { courseCode: 'REL-15', grade: 10, term: 'S2' },
      { courseCode: 'REL-25', grade: 11, term: 'S2' },
      { courseCode: 'REL-35', grade: 12, term: 'S1' },
    ],
  },
  {
    id: 'BLANK',
    nameZh: '从空白开始',
    nameEn: 'Start from Scratch',
    descZh: '自己从左侧课程库拖拽课程，自由构建专属 3 年计划。',
    descEn: 'Build your own 3-year plan from scratch using the course catalog.',
    defaultTargets: ['ucalgary-sci-cs'],
    items: [],
    ccsdExtras: [],
  },
];

export function getTemplate(id: PlanTemplate['id']): PlanTemplate {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0];
}
