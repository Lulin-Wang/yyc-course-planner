'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getTemplate } from '@/data/templates';
import type {
  Board,
  Grade,
  Locale,
  PlanItem,
  PlanTemplate,
  ProgramTrack,
  StudentPlan,
  Term,
} from '@/lib/types';

export const MAX_PLANS = 5;

function makeId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

interface PlansState {
  locale: Locale;
  plans: StudentPlan[];
  activePlanId: string | null;
  hydrated: boolean;

  setHydrated: (value: boolean) => void;
  setLocale: (locale: Locale) => void;

  createPlanFromTemplate: (opts: {
    name?: string;
    board: Board;
    schoolId?: string;
    startGrade: Grade;
    gradYear: number;
    program: ProgramTrack;
    targetProgramIds: string[];
    templateId: PlanTemplate['id'];
  }) => StudentPlan | null;

  duplicatePlan: (planId: string) => StudentPlan | null;
  renamePlan: (planId: string, name: string) => void;
  deletePlan: (planId: string) => void;
  setActivePlan: (planId: string) => void;
  updatePlanMeta: (
    planId: string,
    patch: Partial<
      Pick<StudentPlan, 'board' | 'schoolId' | 'gradYear' | 'startGrade' | 'program'>
    >,
  ) => void;

  addItem: (planId: string, courseCode: string, grade: Grade, term: Term) => void;
  moveItem: (planId: string, itemId: string, grade: Grade, term: Term) => void;
  removeItem: (planId: string, itemId: string) => void;
  setEstMark: (planId: string, itemId: string, estMark: number | undefined) => void;
  toggleCompleted: (planId: string, itemId: string) => void;
  setTargets: (planId: string, targetProgramIds: string[]) => void;
}

export const usePlansStore = create<PlansState>()(
  persist(
    (set, get) => ({
      locale: 'zh',
      plans: [],
      activePlanId: null,
      hydrated: false,

      setHydrated: (value) => set({ hydrated: value }),
      setLocale: (locale) => set({ locale }),

      createPlanFromTemplate: (opts) => {
        const currentPlans = get().plans;
        if (currentPlans.length >= MAX_PLANS) {
          return null;
        }
        const tpl = getTemplate(opts.templateId);
        const rawItems =
          opts.board === 'CCSD' ? [...tpl.items, ...(tpl.ccsdExtras ?? [])] : tpl.items;
        const items: PlanItem[] = rawItems.map((it) => ({
          ...it,
          id: makeId('item'),
        }));
        const defaultName =
          get().locale === 'zh'
            ? `${opts.board} ${tpl.id === 'BLANK' ? '自定义方案' : tpl.nameZh.split('（')[0]}`
            : `${opts.board} ${tpl.nameEn.split(' (')[0]}`;

        const newPlan: StudentPlan = {
          id: makeId('plan'),
          name: opts.name?.trim() || defaultName,
          board: opts.board,
          schoolId: opts.schoolId || undefined,
          startGrade: opts.startGrade,
          gradYear: opts.gradYear,
          program: opts.program,
          items,
          targetProgramIds:
            opts.targetProgramIds.length > 0 ? opts.targetProgramIds : tpl.defaultTargets,
        };

        set({
          plans: [...currentPlans, newPlan],
          activePlanId: newPlan.id,
        });
        return newPlan;
      },

      duplicatePlan: (planId) => {
        const state = get();
        if (state.plans.length >= MAX_PLANS) return null;
        const src = state.plans.find((p) => p.id === planId);
        if (!src) return null;
        const copyLabel = state.locale === 'zh' ? '副本' : 'Copy';
        const copy: StudentPlan = {
          ...src,
          id: makeId('plan'),
          name: `${src.name} (${copyLabel})`,
          items: src.items.map((it) => ({ ...it, id: makeId('item') })),
          targetProgramIds: [...src.targetProgramIds],
        };
        set({
          plans: [...state.plans, copy],
          activePlanId: copy.id,
        });
        return copy;
      },

      renamePlan: (planId, name) =>
        set((state) => ({
          plans: state.plans.map((p) =>
            p.id === planId ? { ...p, name: name.trim() || p.name } : p,
          ),
        })),

      deletePlan: (planId) =>
        set((state) => {
          const nextPlans = state.plans.filter((p) => p.id !== planId);
          const nextActive =
            state.activePlanId === planId ? nextPlans[0]?.id ?? null : state.activePlanId;
          return { plans: nextPlans, activePlanId: nextActive };
        }),

      setActivePlan: (planId) => set({ activePlanId: planId }),

      updatePlanMeta: (planId, patch) =>
        set((state) => ({
          plans: state.plans.map((p) => (p.id === planId ? { ...p, ...patch } : p)),
        })),

      addItem: (planId, courseCode, grade, term) =>
        set((state) => ({
          plans: state.plans.map((p) => {
            if (p.id !== planId) return p;
            return {
              ...p,
              items: [
                ...p.items,
                { id: makeId('item'), courseCode, grade, term },
              ],
            };
          }),
        })),

      moveItem: (planId, itemId, grade, term) =>
        set((state) => ({
          plans: state.plans.map((p) => {
            if (p.id !== planId) return p;
            return {
              ...p,
              items: p.items.map((it) =>
                it.id === itemId ? { ...it, grade, term } : it,
              ),
            };
          }),
        })),

      removeItem: (planId, itemId) =>
        set((state) => ({
          plans: state.plans.map((p) => {
            if (p.id !== planId) return p;
            return {
              ...p,
              items: p.items.filter((it) => it.id !== itemId),
            };
          }),
        })),

      setEstMark: (planId, itemId, estMark) =>
        set((state) => ({
          plans: state.plans.map((p) => {
            if (p.id !== planId) return p;
            return {
              ...p,
              items: p.items.map((it) =>
                it.id === itemId ? { ...it, estMark } : it,
              ),
            };
          }),
        })),

      toggleCompleted: (planId, itemId) =>
        set((state) => ({
          plans: state.plans.map((p) => {
            if (p.id !== planId) return p;
            return {
              ...p,
              items: p.items.map((it) =>
                it.id === itemId ? { ...it, completed: !it.completed } : it,
              ),
            };
          }),
        })),

      setTargets: (planId, targetProgramIds) =>
        set((state) => ({
          plans: state.plans.map((p) =>
            p.id === planId ? { ...p, targetProgramIds } : p,
          ),
        })),
    }),
    {
      name: 'yyc-course-planner',
      partialize: (state) => ({
        locale: state.locale,
        plans: state.plans,
        activePlanId: state.activePlanId,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

export function useActivePlan(): StudentPlan | undefined {
  return usePlansStore((s) => {
    if (s.plans.length === 0) return undefined;
    return s.plans.find((p) => p.id === s.activePlanId) ?? s.plans[0];
  });
}
