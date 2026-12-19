# YYC 高中选课助手（Calgary Course Planner）

面向 **Calgary（卡尔加里）本地华人及中英双语家庭** 的高中三年选课规划 Web 应用（MVP）。覆盖 **CBE（公立教育局）** 与 **CCSD（天主教教育局）** 通用规则，帮助学生和家长在提交 **myBlueprint** 前，把毕业学分、先修链条、省考压力与大学录取门槛全部算清楚。

> **免责声明**：本工具仅供选课规划参考，不收集任何个人身份信息（无需注册、无需手机号、无需 Alberta Student Number / ASN）。所有方案均保存在浏览器本地 `localStorage`。最终毕业资格与大学录取要求请以所在学校 **Guidance Counselor**、**Alberta myPass** 及各大学官方 **Undergraduate Calendar** 为准。

---

## 核心功能

- **中英双语界面**：默认简体中文，顶部一键切换 `中文 / EN`；课程代码始终保留英文官方原名（如 `MATH-30-1`、`ELA-30-1`）。
- **5 步快速向导（`/onboarding`）**：支持选择学区（CBE / CCSD）、入学年级与预计毕业年份（含 2028 新规草案提醒）、项目标签（Regular / IB / AP / FI）、目标大学专业（1–5 个）及内置起步模板（理工 / 商科 / 文科 / 空白）。
- **交互式 3 年排课画板（`/planner`）**：
  - 左侧课程库支持关键词搜索、学科筛选、学区/先修置灰提示与拖拽或一键加入。
  - 中间 `Grade 10 / 11 / 12 × S1 / S2 / Summer / Online` 可视化拖拽网格（基于 `@dnd-kit/core`），移动端支持点击课程卡片通过「移动到…」弹窗调整。
  - 右侧校验与分析面板（移动端为底部抽屉）：
    - **毕业进度**：Alberta 100 学分进度条、各项必修/选修明细及 CCSD 宗教课（15/25/35）自动叠加校验。
    - **问题列表**：实时检测先修顺序错误、重复排课、互斥分流、学区不符、学期超 4 Block、暑校超 2 门、单学期省考 ≥ 3 门与压力分过高；点击问题可高亮对应课程卡片。
    - **目标专业匹配**：基于精确回溯匹配的 5 槽位评估（避免同一门课重复占槽），支持预估均分计算与「一键补齐缺失先修链」。
    - **负荷分布**：各学期压力分与省考数量可视化。
- **专业库（`/programs`）**：浏览全部 15 个大学/学院专业槽位要求、官方来源链接及核实状态。
- **双方案对比（`/compare`）**：最多保存 5 套方案，可任选两套并排对比毕业状态、总学分与专业匹配矩阵。
- **打印 / 导出 PDF（`/print`）**：专为打印优化的汇总页，自动根据当前方案问题生成「可以问学校 Counselor 的问题清单」，点击即可调用浏览器打印或另存为 PDF。

---

## 快速开始

```bash
# 安装依赖
pnpm install

# 运行规则引擎与模板单元测试（Vitest）
pnpm test

# 启动本地开发服务器
pnpm dev

# 生产构建与 Lint 检查
pnpm lint
pnpm build
```

打开浏览器访问 `http://localhost:3000`。

---

## 目录与数据结构

```text
src/
├── data/
│   ├── courses.ts      # Alberta 高中核心与通用选修课库（含先修 AST、省考标记、负荷权重、中文家长提示）
│   ├── approved.ts     # 30-level Approved Academic Courses / Approved Options 集合
│   ├── rulesets.ts     # AB-DIPLOMA-CURRENT 与 AB-DIPLOMA-2028（草案占位）毕业规则集
│   ├── programs.ts     # 15 个大学/学院目标专业槽位定义与官方溯源链接
│   └── templates.ts    # 理工 / 商科 / 文科 / 空白 4 套起步模板（均已通过 CBE & CCSD 测试）
├── lib/
│   ├── types.ts        # 全局 TypeScript 领域类型
│   └── engine/         # 纯 TypeScript 确定性规则引擎（零 React 依赖）
│       ├── order.ts        # 学期时序权重
│       ├── prereq.ts       # 先修链、共修、重复、互斥分流与学区不符校验
│       ├── graduation.ts   # 100 学分毕业规则与 CCSD 宗教课叠加（防重复计分）
│       ├── load.ts         # 学期 Block、暑校、省考数量与压力分预警
│       ├── matcher.ts      # 精确回溯槽位匹配 + 预估均分 + 先修链补课建议
│       ├── index.ts        # analyzePlan 统一入口
│       └── __tests__/      # Vitest 单元测试
├── store/
│   └── plans.ts        # Zustand + persist（localStorage key: yyc-course-planner）
├── i18n/
│   ├── zh.ts / en.ts   # 中英文字典
│   └── index.ts        # useT() hook
├── components/
│   ├── AppHeader.tsx / AppFooter.tsx / useClientReady.ts
│   └── planner/        # CatalogSidebar / CourseCard / CourseModal / InspectorPanel
└── app/
    ├── page.tsx        # 首页
    ├── onboarding/     # 新建方案向导
    ├── planner/        # 核心排课画板
    ├── programs/       # 专业库
    ├── compare/        # 双方案并排对比
    └── print/          # 打印/PDF 汇总页
```

---

## 当前 MVP 范围边界

- 暂不接入 AI 对话、用户登录或 Supabase 云端同步。
- 不抓取或直连 PowerSchool / myBlueprint。
- IB / AP / French Immersion 当前仅作为方案标签，课程匹配按对应 Alberta 课程标准计算。
- 未确定的历年录取竞争均分（`competitiveAvg`）均已留空，避免误导。

---

## 数据核实清单（`needsVerification`）

以下毕业规则与大学专业要求（`lastVerified: 2026-12`）在正式面向家长推广或每年新学年开始前，请对照官方链接逐项核对：

### 毕业规则集
- `AB-DIPLOMA-CURRENT` / `AB-DIPLOMA-2028`：[Alberta High School Graduation Requirements](https://www.alberta.ca/high-school-graduation-requirements)
- CCSD 宗教课程要求：[Calgary Catholic School District (CCSD)](https://www.cssd.ab.ca/)

### 大学与学院专业（共 15 个）
1. **University of Calgary — Schulich School of Engineering (`ucalgary-eng`)**  
   来源：[UCalgary Undergraduate Requirements](https://www.ucalgary.ca/future-students/undergraduate/requirements)
2. **University of Calgary — Faculty of Science / Computer Science (`ucalgary-sci-cs`)**  
   来源：[UCalgary Undergraduate Requirements](https://www.ucalgary.ca/future-students/undergraduate/requirements)
3. **University of Calgary — Haskayne School of Business (`ucalgary-bcomm`)**  
   来源：[UCalgary Undergraduate Requirements](https://www.ucalgary.ca/future-students/undergraduate/requirements)
4. **University of Calgary — Faculty of Arts (`ucalgary-arts`)**  
   来源：[UCalgary Undergraduate Requirements](https://www.ucalgary.ca/future-students/undergraduate/requirements)
5. **University of Calgary — Faculty of Kinesiology (`ucalgary-knes`)**  
   来源：[UCalgary Undergraduate Requirements](https://www.ucalgary.ca/future-students/undergraduate/requirements)
6. **University of Calgary — Faculty of Nursing (`ucalgary-nursing`)**  
   来源：[UCalgary Undergraduate Requirements](https://www.ucalgary.ca/future-students/undergraduate/requirements)
7. **University of Alberta — Faculty of Engineering (`ualberta-eng`)**  
   来源：[UAlberta Engineering](https://www.ualberta.ca/en/undergraduate-programs/bachelor-of-science-in-engineering-engineering.html)
8. **University of Alberta — Faculty of Science (`ualberta-sci`)**  
   来源：[UAlberta Science](https://www.ualberta.ca/en/science/programs/bachelor-of-science/index.html)
9. **Mount Royal University — BBA (`mru-bba`)**  
   来源：[MRU BBA](https://www.mtroyal.ca/ProgramsCourses/FacultiesSchoolsCentres/Business/Programs/BachelorofBusinessAdministration/index.htm)
10. **Mount Royal University — Bachelor of Nursing (`mru-nursing`)**  
    来源：[MRU Nursing](https://www.mtroyal.ca/ProgramsCourses/FacultiesSchoolsCentres/HealthCommunityEducation/Departments/SchoolofNursingandMidwifery/BachelorofNursing/index.htm)
11. **SAIT — Software Development Diploma (`sait-softdev`)**  
    来源：[SAIT Software Development](https://www.sait.ca/programs-and-courses/diplomas/software-development)
12. **SAIT — Business Administration Diploma (`sait-business`)**  
    来源：[SAIT Business Administration](https://www.sait.ca/programs-and-courses/diplomas/business-administration)
13. **UBC — Faculty of Science (`ubc-science`)**  
    来源：[UBC Alberta Requirements](https://you.ubc.ca/applying-ubc/requirements/canadian-high-schools/#alberta)
14. **University of Waterloo — Computer Science (`waterloo-cs`)**  
    来源：[Waterloo CS Alberta Requirements](https://uwaterloo.ca/future-students/admissions/admission-requirements/computer-science/canada/alberta)
15. **University of Toronto — Applied Science & Engineering (`uoft-eng`)**  
    来源：[UofT Engineering Admissions](https://discover.engineering.utoronto.ca/how-to-apply/canadian-applicants/)

> 另：`src/data/approved.ts` 中的 `APPROVED_ACADEMIC_COURSES` 与 `APPROVED_OPTIONS` 为通用 30-level 集合，各大学/学院具体认可清单（如 Fine Arts 门数上限、语言认可、CTS 高阶模块认定）须逐校复核。
