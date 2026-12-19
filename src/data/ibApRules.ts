export interface IbApEquivalency {
  albertaCodes: string[];
  subjectZh: string;
  subjectEn: string;
  companion35Zh?: string;
  companion35En?: string;
  ibEquiv: string;
  apEquiv: string;
  ucalgaryNoteZh: string;
  ucalgaryNoteEn: string;
  ualbertaNoteZh: string;
  ualbertaNoteEn: string;
}

export interface TransferPolicy {
  id: string;
  institution: string;
  apMinScore: string;
  ibMinScore: string;
  fullDiplomaRuleZh: string;
  fullDiplomaRuleEn: string;
  engineeringCaveatZh: string;
  engineeringCaveatEn: string;
  sourceUrl: string;
  lastVerified: string;
  needsVerification: true;
}

export const IB_AP_EQUIVALENCIES: IbApEquivalency[] = [
  {
    albertaCodes: ['ELA-30-1'],
    subjectZh: '英语语言艺术 30-1',
    subjectEn: 'English Language Arts 30-1',
    companion35Zh: 'English 35 (AP/IB 伴随学分)',
    companion35En: 'English 35 (AP/IB companion)',
    ibEquiv: 'English A: Literature (HL/SL) · Lang & Lit (HL/SL)',
    apEquiv: 'AP English Literature / Language & Comp · AP Capstone (Seminar 25 / Research 35)',
    ucalgaryNoteZh: 'IB HL ≥ 5 或 AP ≥ 4 可申请初级英文/选修换学分（记为 CR，不计入 GPA）。',
    ucalgaryNoteEn: 'IB HL ≥ 5 or AP ≥ 4 eligible for junior English/option transfer credit (CR, non-GPA).',
    ualbertaNoteZh: 'AP ≥ 4 或 IB HL ≥ 6（部分 ≥ 5）可申请对应大一英文或高级修读资格。',
    ualbertaNoteEn: 'AP ≥ 4 or IB HL ≥ 6 (select ≥ 5) eligible for junior English credit / advanced placement.',
  },
  {
    albertaCodes: ['MATH-30-1', 'MATH-31'],
    subjectZh: '数学 30-1 & 微积分 31',
    subjectEn: 'Math 30-1 & Math 31 (Calculus)',
    companion35Zh: 'Mathematics 35 (IB/AP 伴随学分)',
    companion35En: 'Mathematics 35 (IB/AP companion)',
    ibEquiv: 'Math: Analysis & Approaches (HL/SL) · Applications & Interpretation (HL)',
    apEquiv: 'AP Calculus AB / BC · AP Statistics',
    ucalgaryNoteZh: 'AP Calculus AB/BC ≥ 4 或 IB Math AA HL ≥ 5 可换微积分学分；工科通常建议慎用或按学院规定。',
    ucalgaryNoteEn: 'AP Calculus AB/BC ≥ 4 or IB Math AA HL ≥ 5 may grant calculus credit; check Engineering restrictions.',
    ualbertaNoteZh: 'AP Calculus AB/BC ≥ 4 或 IB Math HL ≥ 6 可申请微积分免修/换学分；工科有独立限制。',
    ualbertaNoteEn: 'AP Calculus ≥ 4 or IB Math HL ≥ 6 eligible for calculus credit; Engineering applies faculty rules.',
  },
  {
    albertaCodes: ['BIO-30'],
    subjectZh: '生物 30',
    subjectEn: 'Biology 30',
    companion35Zh: 'Biology 35 (IB/AP 伴随学分)',
    companion35En: 'Biology 35 (IB/AP companion)',
    ibEquiv: 'Biology (HL / SL)',
    apEquiv: 'AP Biology',
    ucalgaryNoteZh: 'AP Biology ≥ 4 或 IB Biology HL ≥ 5 可换取大一生物导论学分（如 BIOL 241 等，以官方表为准）。',
    ucalgaryNoteEn: 'AP Biology ≥ 4 or IB Biology HL ≥ 5 eligible for introductory biology transfer credit.',
    ualbertaNoteZh: 'AP ≥ 4 或 IB HL ≥ 6 可换大一生科学分；若未来申医学院，部分医学院要求重修大学实验课。',
    ualbertaNoteEn: 'AP ≥ 4 or IB HL ≥ 6 eligible for junior bio credit; pre-med students should check med school rules.',
  },
  {
    albertaCodes: ['CHEM-30'],
    subjectZh: '化学 30',
    subjectEn: 'Chemistry 30',
    companion35Zh: 'Chemistry 35 (IB/AP 伴随学分)',
    companion35En: 'Chemistry 35 (IB/AP companion)',
    ibEquiv: 'Chemistry (HL / SL)',
    apEquiv: 'AP Chemistry',
    ucalgaryNoteZh: 'AP Chemistry ≥ 4 或 IB Chemistry HL ≥ 5 可申请大一化学换学分（记 CR）。',
    ucalgaryNoteEn: 'AP Chemistry ≥ 4 or IB Chemistry HL ≥ 5 eligible for introductory chemistry credit (CR).',
    ualbertaNoteZh: 'AP ≥ 4 或 IB HL ≥ 6 可申请化学换学分；工程系通常有统一大一化学安排。',
    ualbertaNoteEn: 'AP ≥ 4 or IB HL ≥ 6 eligible for chemistry credit; Engineering students follow faculty advising.',
  },
  {
    albertaCodes: ['PHYS-30'],
    subjectZh: '物理 30',
    subjectEn: 'Physics 30',
    companion35Zh: 'Physics 35 (IB/AP 伴随学分)',
    companion35En: 'Physics 35 (IB/AP companion)',
    ibEquiv: 'Physics (HL / SL)',
    apEquiv: 'AP Physics 1 / 2 · AP Physics C (Mech / E&M)',
    ucalgaryNoteZh: 'AP Physics C / Physics 1+2 ≥ 4 或 IB Physics HL ≥ 5 可换物理选修或导论学分（工科受限）。',
    ucalgaryNoteEn: 'AP Physics ≥ 4 or IB Physics HL ≥ 5 may grant junior physics credit (restricted in Engineering).',
    ualbertaNoteZh: 'AP ≥ 4 或 IB HL ≥ 6 可申请大一物理学分；工程系一般仍要求修读工科物理核心课。',
    ualbertaNoteEn: 'AP ≥ 4 or IB HL ≥ 6 eligible for physics credit; Engineering usually requires faculty physics.',
  },
  {
    albertaCodes: ['SOC-30-1'],
    subjectZh: '社会研究 30-1',
    subjectEn: 'Social Studies 30-1',
    companion35Zh: 'Social / History 35 (AP/IB 伴随学分)',
    companion35En: 'Social / History 35 (AP/IB companion)',
    ibEquiv: 'History (HL/SL) · Economics (HL/SL) · Psychology (HL/SL)',
    apEquiv: 'AP European History · World/US History · Macro/Microeconomics · Psychology',
    ucalgaryNoteZh: '对应 AP ≥ 4 或 IB HL ≥ 5 可换取历史/经济/心理等大一人文社科学分。',
    ucalgaryNoteEn: 'AP ≥ 4 or IB HL ≥ 5 eligible for junior History/Econ/Psych transfer credit.',
    ualbertaNoteZh: '对应 AP ≥ 4 或 IB HL ≥ 6 可换取对应 100-level 人文社科学分。',
    ualbertaNoteEn: 'AP ≥ 4 or IB HL ≥ 6 eligible for 100-level humanities/social science credit.',
  },
  {
    albertaCodes: ['CS-30'],
    subjectZh: '计算机科学 30（CTS）',
    subjectEn: 'Computing Science 30 (Advanced CTS)',
    ibEquiv: 'Computer Science (HL / SL)',
    apEquiv: 'AP Computer Science A',
    ucalgaryNoteZh: 'AP CS A ≥ 4 或 IB CS HL ≥ 5 可申请初级计算机课程换学分（以当年对照表为准）。',
    ucalgaryNoteEn: 'AP CS A ≥ 4 or IB CS HL ≥ 5 eligible for junior Computer Science credit.',
    ualbertaNoteZh: 'AP CS A ≥ 4 或 IB CS HL ≥ 6 可申请 CMPUT 入门课免修或选修学分。',
    ualbertaNoteEn: 'AP CS A ≥ 4 or IB CS HL ≥ 6 eligible for introductory CMPUT credit/placement.',
  },
  {
    albertaCodes: ['FR-30-3Y', 'SP-30-3Y', 'ZH-30-3Y', 'DE-30-3Y', 'JP-30-3Y', 'IT-30-3Y'],
    subjectZh: '第二语言 30 级',
    subjectEn: 'Second Languages (30-level)',
    ibEquiv: 'Language B (HL/SL) · ab initio (SL)',
    apEquiv: 'AP Chinese · AP French · AP Spanish',
    ucalgaryNoteZh: 'AP 语言 ≥ 4 或 IB Language B HL ≥ 5 可换大一语言学分或直接跳修高阶语言课。',
    ucalgaryNoteEn: 'AP Language ≥ 4 or IB Language B HL ≥ 5 may grant junior language credit or higher placement.',
    ualbertaNoteZh: 'AP ≥ 4 或 IB HL ≥ 6 可申请语言学分与跳级（需符合母语/非母语认定规则）。',
    ualbertaNoteEn: 'AP ≥ 4 or IB HL ≥ 6 eligible for language credit/placement (subject to native-speaker rules).',
  },
  {
    albertaCodes: ['ART-30'],
    subjectZh: '美术 30',
    subjectEn: 'Art 30',
    companion35Zh: 'Art 35 (AP/IB 伴随学分)',
    companion35En: 'Art 35 (AP/IB companion)',
    ibEquiv: 'Visual Arts (HL / SL)',
    apEquiv: 'AP Studio Art (Drawing / 2D / 3D)',
    ucalgaryNoteZh: 'AP Studio Art ≥ 4 或 IB Visual Arts HL ≥ 5 可申请艺术选修学分。',
    ucalgaryNoteEn: 'AP Studio Art ≥ 4 or IB Visual Arts HL ≥ 5 eligible for junior fine arts option credit.',
    ualbertaNoteZh: 'AP ≥ 4 或 IB HL ≥ 6 可申请艺术系基础选修学分。',
    ualbertaNoteEn: 'AP ≥ 4 or IB HL ≥ 6 eligible for junior art option credit.',
  },
];

export const TRANSFER_POLICIES: TransferPolicy[] = [
  {
    id: 'ucalgary',
    institution: 'University of Calgary',
    apMinScore: 'AP ≥ 4 (CR, non-GPA)',
    ibMinScore: 'IB HL ≥ 5 (CR, non-GPA)',
    fullDiplomaRuleZh:
      '完成完整 IB 文凭（Full Diploma）最高可获 30 学分（相当于大一全年 5 门双学期课）；HL ≥ 5 获对应单科学分，其余可补为大一通用选修学分。仅读单科 IB 证书（Partial）只按 HL ≥ 5 单科兑换。',
    fullDiplomaRuleEn:
      'Full IB Diploma awards up to 30 units (1 full year): specific credit for HL ≥ 5 plus junior unassigned option credit up to 30 units. Partial IB receives HL ≥ 5 course-by-course credit only.',
    engineeringCaveatZh:
      'Schulich 工程系大一课程结构固定，AP/IB 换学分政策较严格（部分核心微积分/物理/化学可能不建议或不允许直接跳过），请以录取后学院 Advising 为准。',
    engineeringCaveatEn:
      'Schulich Engineering has a fixed first-year common core; confirm with Engineering Student Centre before using transfer credit to skip core courses.',
    sourceUrl: 'https://ucalgary.ca/future-students/undergraduate/transfer-credit/high-school',
    lastVerified: '2026-12',
    needsVerification: true,
  },
  {
    id: 'ualberta',
    institution: 'University of Alberta',
    apMinScore: 'AP ≥ 4',
    ibMinScore: 'IB HL ≥ 6 (select HL/SL ≥ 5)',
    fullDiplomaRuleZh:
      '完整 IB 文凭（达到合格标准）通常可获 3 学分 100-level 自由选修；单科兑换通常要求 IB HL ≥ 6（部分学科 ≥ 5 可获高级修读/免修资格），AP 要求 ≥ 4。',
    fullDiplomaRuleEn:
      'Full IB Diploma typically grants 3 units of 100-level open elective; individual course credit generally requires IB HL ≥ 6 (select ≥ 5 for advanced standing) or AP ≥ 4.',
    engineeringCaveatZh:
      'UAlberta 工程系大一（Qualifying Year）通常要求修满指定学分负荷以参与大二专业分流，是否使用 AP/IB 免修需提前咨询工程系顾问。',
    engineeringCaveatEn:
      'UAlberta Engineering Qualifying Year has minimum course-load rules for second-year discipline placement; consult Engineering Advising before claiming credit.',
    sourceUrl: 'https://www.ualberta.ca/en/admissions/how-to-apply/ap-and-ib-students/index.html',
    lastVerified: '2026-12',
    needsVerification: true,
  },
];

export function findEquivalencyForCourse(
  courseCode: string,
): IbApEquivalency | undefined {
  return IB_AP_EQUIVALENCIES.find((eq) => eq.albertaCodes.includes(courseCode));
}
