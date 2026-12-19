'use client';

import {
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  GitBranch,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useClientReady } from '@/components/useClientReady';
import { useT } from '@/i18n';
import { usePlansStore } from '@/store/plans';

export default function HomePage() {
  const { t } = useT();
  const ready = useClientReady();
  const planCount = usePlansStore((s) => s.plans.length);

  return (
    <div className="flex-1">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,#FDF2F4,transparent_55%)] pointer-events-none" />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#C8102E]/20 bg-[#FDF2F4] px-3.5 py-1 text-xs font-semibold text-[#C8102E]">
              <Compass className="h-3.5 w-3.5" />
              {t.landing.badge}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl leading-[1.15]">
              {t.landing.heroTitle}
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 max-w-2xl">
              {t.landing.heroDesc}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/onboarding"
                className="inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#A00D25] transition-colors"
              >
                {t.landing.ctaStart}
                <ArrowRight className="h-4 w-4" />
              </Link>

              {ready && planCount > 0 && (
                <Link
                  href="/planner"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
                >
                  {t.landing.ctaResume} ({planCount})
                </Link>
              )}

              <Link
                href="/programs"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                {t.landing.ctaPrograms}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Steps */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
          {t.landing.stepsTitle}
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {[
            { icon: Layers, title: t.landing.step1Title, desc: t.landing.step1Desc },
            { icon: GitBranch, title: t.landing.step2Title, desc: t.landing.step2Desc },
            { icon: BookOpenCheck, title: t.landing.step3Title, desc: t.landing.step3Desc },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#C8102E]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Highlights */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t.landing.featuresTitle}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {[
              { icon: CheckCircle2, title: t.landing.feat1Title, desc: t.landing.feat1Desc },
              { icon: CheckCircle2, title: t.landing.feat2Title, desc: t.landing.feat2Desc },
              { icon: ShieldCheck, title: t.landing.feat3Title, desc: t.landing.feat3Desc },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="flex gap-3">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#C8102E]" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{feat.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
