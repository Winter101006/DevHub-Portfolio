import {
  ArrowDown,
  BrainCircuit,
  Check,
  Copy,
  FileText,
  Github,
  GraduationCap,
  Mail,
  MapPin,
} from 'lucide-react';
import { useState } from 'react';
import { UI_DICT } from '../data/i18n';
import { PROFILE_CONFIG } from '../data/profileConfig';
import type { Language } from '../types/project';

interface BentoHeroProps {
  lang: Language;
  totalProjectsCount: number;
  liveEndpointsCount: number;
  onCopyEmail: (label: string, value: string) => void;
  onOpenResume: () => void;
}

export function BentoHero({
  lang,
  totalProjectsCount,
  liveEndpointsCount,
  onCopyEmail,
  onOpenResume,
}: BentoHeroProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const t = UI_DICT[lang].hero;

  const handleCopy = () => {
    onCopyEmail('Email', PROFILE_CONFIG.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const scrollToProjects = () => {
    document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="pt-5 pb-7 sm:pt-8 sm:pb-10">
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12 lg:gap-5">
        {/* LEFT COLUMN (7 COLS): FOCUSED IDENTITY, PUBLIC INFO & 2 CLEAR CTAS */}
        <div className="bento-card relative flex flex-col justify-between overflow-hidden p-5 sm:p-7 lg:col-span-7">
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-gradient-to-br from-blue-500/12 via-indigo-500/12 to-purple-500/12 blur-3xl dark:from-blue-500/15 dark:via-indigo-500/15 dark:to-purple-500/15" />

          <div className="relative z-10">
            {/* Compact Status Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300 sm:text-xs">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              <span className="leading-snug">{t.statusBadge}</span>
            </div>

            {/* Portrait + Name + One-line Positioning */}
            <div className="mt-4 flex items-start gap-4 sm:mt-5 sm:items-center sm:gap-5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 p-0.5 shadow-md shadow-indigo-500/15 sm:h-24 sm:w-24 sm:rounded-3xl">
                <img
                  src={PROFILE_CONFIG.avatarUrl}
                  alt={PROFILE_CONFIG.fullName}
                  className="h-full w-full rounded-[14px] bg-white object-cover object-top sm:rounded-[22px]"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                  <span className="gemini-gradient-text">{PROFILE_CONFIG.fullName}</span>
                </h1>
                <p className="mt-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 sm:text-sm">
                  {t.roleSubtitle}
                </p>
              </div>
            </div>

            <p className="mt-3.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:mt-4 sm:text-[15px]">
              {t.positioning}
            </p>

            {/* Clean Public-Safe Metadata Strip (School/Major, City, 1 Contact Email — no private MSV/DOB/street address) */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200/70 pt-3.5 text-xs text-slate-600 dark:border-white/[0.08] dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <span>
                  {lang === 'vi'
                    ? 'VNU-HUS · KHMT & TT (K69)'
                    : 'VNU-HUS · Computer & Info Science (K69)'}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <span>{t.location}</span>
              </span>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg px-1.5 py-0.5 font-mono text-xs text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-200 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                title={t.ctaCopyEmail}
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                <span className="truncate">{PROFILE_CONFIG.email}</span>
                {copiedEmail ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3 shrink-0 opacity-60" />
                )}
              </button>
            </div>
          </div>

          {/* Primary Actions: 2 clear buttons + subtle GitHub link */}
          <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={scrollToProjects}
              className="gemini-btn-primary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-bold sm:px-5 sm:text-sm"
            >
              <span>{t.ctaPrimary}</span>
              <ArrowDown className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25 sm:text-sm"
            >
              <FileText className="h-4 w-4" />
              <span>{t.ctaResume}</span>
            </button>

            <a
              href={PROFILE_CONFIG.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-slate-600 transition hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-300"
            >
              <Github className="h-4 w-4" />
              <span>@Winter101006</span>
            </a>
          </div>
        </div>

        {/* RIGHT COLUMN (5 COLS): 1 RESEARCH HIGHLIGHT + 1 SYNCHRONIZED SUMMARY STRIP */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-5">
          {/* Focused NLP Research Highlight */}
          <div className="bento-card flex-1 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-300">
                <BrainCircuit className="h-4 w-4" />
                {lang === 'vi' ? 'Điểm nhấn nghiên cứu NLP' : 'Featured NLP Research'}
              </span>
              <span className="rounded-lg bg-emerald-500/15 px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                0.87+ F1 · Task 1a
              </span>
            </div>

            <h2 className="mt-2.5 text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
              SemEval-2027 Task 3 · Lexical Semantic Change
            </h2>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              {lang === 'vi'
                ? 'Phát hiện biến đổi ngữ nghĩa từ vựng tiếng Thụy Điển bằng BGE-M3 Layer Fusion và Graph Label Propagation, kiểm định Leave-One-Lemma-Out (LOLO CV).'
                : 'Diachronic lexical semantic shift detection on historical Swedish corpora via BGE-M3 Layer Fusion and Graph Label Propagation under Leave-One-Lemma-Out (LOLO) CV.'}
            </p>

            <div className="mt-3.5 hidden flex-wrap items-center gap-1.5 sm:flex">
              {['BGE-M3 Layer Fusion', 'Similarity Graph', 'Label Propagation', 'LOLO CV'].map(
                (step) => (
                  <span
                    key={step}
                    className="rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                  >
                    {step}
                  </span>
                )
              )}
            </div>

            <div className="mt-3.5 border-t border-slate-200/70 pt-2.5 text-xs text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
              {lang === 'vi'
                ? 'GVHD: Cô Hà Mỹ Linh · Mentor: Anh Cao Hải An (VNU-HUS)'
                : 'Advisors: Lecturer Ha My Linh & Mentor Cao Hai An (VNU-HUS)'}
            </div>
          </div>

          {/* Synchronized 3-Metric Strip (Live counts from single source of truth — never hardcoded stale counts) */}
          <div className="bento-card grid grid-cols-3 divide-x divide-slate-200/80 p-3.5 text-center dark:divide-white/[0.08] sm:p-4">
            <div className="px-2">
              <div className="font-mono text-lg font-extrabold tabular-nums text-slate-900 dark:text-white sm:text-xl">
                {totalProjectsCount}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Dự án công khai' : 'Public Projects'}
              </div>
            </div>

            <div className="px-2">
              <div className="font-mono text-lg font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400 sm:text-xl">
                {liveEndpointsCount}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Demo chạy thật' : 'Live Demos'}
              </div>
            </div>

            <div className="px-2">
              <div className="font-mono text-lg font-extrabold tabular-nums text-indigo-600 dark:text-indigo-300 sm:text-xl">
                3.48/4
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'GPA HK4 · K69' : 'Sem 4 GPA'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
