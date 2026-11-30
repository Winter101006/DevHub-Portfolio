import type { DevHubProject, Language } from '../types/project';

interface ProjectVisualPreviewProps {
  project: DevHubProject;
  lang: Language;
  compact?: boolean;
}

/**
 * Clean, lightweight engineering proof preview tailored to each flagship/curated project.
 * Gives reviewers immediate visual evidence (benchmarks, graphs, waveform, architecture)
 * even for research or non-public-demo repositories.
 */
export function ProjectVisualPreview({
  project,
  lang,
  compact = false,
}: ProjectVisualPreviewProps) {
  const key = project.repoName || project.id;
  const paddingClass = compact ? 'p-3' : 'p-4';

  if (key === 'SemEval-2027-Task3') {
    const bars = [
      { label: 'Lexical Baseline', score: '0.62', width: '62%', accent: 'bg-slate-400/70 dark:bg-slate-500/60' },
      { label: 'BGE-M3 Mean Pool', score: '0.79', width: '79%', accent: 'bg-indigo-400/80 dark:bg-indigo-400/70' },
      { label: 'Layer Fusion + Label Prop', score: '0.87+ F1', width: '89%', accent: 'bg-gradient-to-r from-blue-600 to-violet-600' },
    ];
    return (
      <div className={`rounded-2xl border border-slate-200/80 bg-slate-50/80 dark:border-white/[0.08] dark:bg-[#0D1322] ${paddingClass}`}>
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>{lang === 'vi' ? 'Kết quả Task 1a · Kiểm định LOLO CV' : 'Task 1a Benchmark · LOLO Cross-Val'}</span>
          <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">0.87+ F1</span>
        </div>
        <div className="mt-2.5 space-y-2">
          {bars.map((b) => (
            <div key={b.label} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600 dark:text-slate-300">{b.label}</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">{b.score}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.07]">
                <div className={`h-full rounded-full ${b.accent}`} style={{ width: b.width }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (key === 'GPA-Huan') {
    return (
      <div className={`rounded-2xl border border-slate-200/80 bg-slate-50/80 dark:border-white/[0.08] dark:bg-[#0D1322] ${paddingClass}`}>
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>{lang === 'vi' ? 'Đồ thị tiên quyết & Hybrid RAG' : 'Prerequisite Graph & Hybrid RAG'}</span>
          <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-300">61 môn · 129 TC</span>
        </div>
        <svg viewBox="0 0 320 66" className="mt-2 h-16 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="gpaEdge" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <path d="M68 20 C95 20, 95 20, 122 20" stroke="url(#gpaEdge)" strokeWidth="2" fill="none" />
          <path d="M68 48 C95 48, 95 20, 122 20" stroke="url(#gpaEdge)" strokeWidth="1.6" strokeDasharray="3 3" fill="none" />
          <path d="M196 20 C216 20, 216 34, 236 34" stroke="url(#gpaEdge)" strokeWidth="2" fill="none" />
          <path d="M68 48 C140 48, 185 34, 236 34" stroke="url(#gpaEdge)" strokeWidth="1.5" fill="none" />

          <rect x="4" y="8" width="64" height="24" rx="7" className="fill-white stroke-indigo-300 dark:fill-slate-800 dark:stroke-indigo-400/40" />
          <text x="36" y="23" textAnchor="middle" className="fill-slate-700 text-[8.5px] font-semibold dark:fill-slate-200">DSA · Core</text>

          <rect x="4" y="36" width="64" height="24" rx="7" className="fill-white stroke-slate-300 dark:fill-slate-800 dark:stroke-white/15" />
          <text x="36" y="51" textAnchor="middle" className="fill-slate-700 text-[8.5px] font-semibold dark:fill-slate-200">Math · Prob</text>

          <rect x="122" y="8" width="74" height="24" rx="7" className="fill-indigo-50 stroke-indigo-400 dark:fill-indigo-500/20 dark:stroke-indigo-400/50" />
          <text x="159" y="23" textAnchor="middle" className="fill-indigo-700 text-[8.5px] font-bold dark:fill-indigo-200">AI / ML Track</text>

          <rect x="236" y="18" width="80" height="32" rx="8" className="fill-blue-600" />
          <text x="276" y="32" textAnchor="middle" className="fill-white text-[8px] font-bold">Hybrid RAG</text>
          <text x="276" y="43" textAnchor="middle" className="fill-sky-100 text-[7.5px]">3072d + BM25</text>
        </svg>
      </div>
    );
  }

  if (key === 'finance-pro') {
    const waveHeights = [14, 14, 24, 42, 58, 36, 52, 28, 18, 14, 14, 30, 48, 34, 16, 14];
    return (
      <div className={`rounded-2xl border border-slate-200/80 bg-slate-50/80 dark:border-white/[0.08] dark:bg-[#0D1322] ${paddingClass}`}>
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>{lang === 'vi' ? 'Sóng âm RMS 60fps · Phân loại Thu / Chi' : '60fps RMS Voice Waveform · Income / Expense'}</span>
          <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">115/115 PASS</span>
        </div>
        <div className="mt-2.5 flex items-center gap-3">
          <div className="flex h-12 flex-1 items-center justify-center gap-1 rounded-xl border border-sky-200/70 bg-white px-2.5 dark:border-sky-400/20 dark:bg-slate-900/70">
            {waveHeights.map((h, i) => (
              <span
                key={i}
                className="w-1 rounded-full bg-gradient-to-t from-blue-600 to-sky-400"
                style={{ height: `${Math.round(h * 0.55)}px` }}
              />
            ))}
          </div>
          <div className="space-y-1 text-right font-mono text-[11px]">
            <div className="rounded-md bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
              +75k · Mẹ cho
            </div>
            <div className="rounded-md bg-rose-500/10 px-2 py-0.5 font-semibold text-rose-700 dark:text-rose-300">
              -45k · Ăn phở
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (key === 'Game_Micute') {
    return (
      <div className={`rounded-2xl border border-slate-200/80 bg-slate-50/80 dark:border-white/[0.08] dark:bg-[#0D1322] ${paddingClass}`}>
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>{lang === 'vi' ? 'Hiệu năng WebGL (Chrome · Laptop iGPU · 1080p)' : 'WebGL Profile (Chrome · Laptop iGPU · 1080p)'}</span>
          <span className="font-mono font-semibold text-pink-600 dark:text-pink-300">60 FPS · 16.6ms</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="rounded-lg bg-white px-2 py-1 font-mono text-slate-700 ring-1 ring-slate-200 dark:bg-white/[0.04] dark:text-slate-200 dark:ring-white/10">
            InstancedMesh + Culling
          </span>
          <span className="rounded-lg bg-white px-2 py-1 font-mono text-slate-700 ring-1 ring-slate-200 dark:bg-white/[0.04] dark:text-slate-200 dark:ring-white/10">
            Firebase 15Hz → Lerp 60Hz
          </span>
        </div>
      </div>
    );
  }

  if (key === 'finance-tracker-backend_new') {
    return (
      <div className={`rounded-2xl border border-slate-200/80 bg-slate-50/80 dark:border-white/[0.08] dark:bg-[#0D1322] ${paddingClass}`}>
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>{lang === 'vi' ? 'Kiến trúc MVC + Dòng tiền 12 tháng' : 'Layered MVC + 12-Month Cashflow'}</span>
          <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">Java 21 · Neon PG</span>
        </div>
        <svg viewBox="0 0 280 42" className="mt-2 h-10 w-full" aria-hidden="true">
          <polyline
            fill="none"
            stroke="#10B981"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="6,32 34,26 62,28 90,19 118,22 146,14 174,17 202,11 230,13 274,7"
          />
          <polyline
            fill="none"
            stroke="#6366F1"
            strokeWidth="1.6"
            strokeDasharray="3 3"
            points="6,36 34,34 62,31 90,33 118,28 146,29 174,25 202,26 230,22 274,20"
          />
        </svg>
      </div>
    );
  }

  if (key === 'student-productivity-ml') {
    return (
      <div className={`rounded-2xl border border-slate-200/80 bg-slate-50/80 dark:border-white/[0.08] dark:bg-[#0D1322] ${paddingClass}`}>
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <span>{lang === 'vi' ? 'Đối chiếu 7 mô hình · Zero-Leakage Pipeline' : '7-Classifier Benchmark · Zero-Leakage'}</span>
          <span className="font-mono font-semibold text-violet-600 dark:text-violet-300">ROC-AUC &gt; 0.93</span>
        </div>
        <div className="mt-2 flex items-end gap-1.5 h-9">
          {[68, 74, 81, 85, 89, 92, 95].map((v, idx) => (
            <div key={idx} className="flex-1 rounded-t bg-violet-500/75 dark:bg-violet-400/70" style={{ height: `${Math.round(v * 0.36)}px` }} />
          ))}
        </div>
      </div>
    );
  }

  return null;
}
