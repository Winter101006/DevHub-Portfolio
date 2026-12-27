import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Edit3,
  Github,
  Layers,
  RefreshCw,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getCategoryLabel, localizeProject, UI_DICT } from '../data/i18n';
import { CATEGORY_MAP } from '../data/projectsConfig';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';
import type { DevHubProject, Language, ServerHealthRecord } from '../types/project';
import { hasValidLiveUrl, isSpecificRepoUrl } from '../utils/text';
import { ProjectIcon, ServerStatusPill } from './ProjectIcon';
import { ProjectVisualPreview } from './ProjectVisualPreview';
import { GpaPreview } from './GpaPreview';

interface ProjectDetailModalProps {
  project: DevHubProject | null;
  lang: Language;
  health?: ServerHealthRecord;
  onClose: () => void;
  onPingServer: (project: DevHubProject) => void;
  onEditProject?: (project: DevHubProject) => void;
}

export function ProjectDetailModal({
  project,
  lang,
  health,
  onClose,
  onPingServer,
  onEditProject,
}: ProjectDetailModalProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const dialogRef = useModalFocusTrap<HTMLDivElement>({
    open: Boolean(project),
    onClose,
  });

  useEffect(() => {
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    if (project) setCopiedSummary(false);
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, [project]);

  if (!project) return null;

  const localized = localizeProject(project, lang);
  const t = UI_DICT[lang].drawer;
  const category = CATEGORY_MAP[localized.category];
  const categoryLabel = getCategoryLabel(localized.category, lang);
  const hasDemo = hasValidLiveUrl(localized.liveUrl);
  const hasRepo = isSpecificRepoUrl(localized.githubUrl);

  const handleCopySummary = async () => {
    const lines = [
      `${localized.title} (${localized.year})`,
      localized.tagline,
      window.location.origin + window.location.pathname + window.location.hash,
      hasDemo ? `Live: ${localized.liveUrl}` : '',
      hasRepo ? `GitHub: ${localized.githubUrl}` : '',
      localized.architectureSummary ? `${lang === 'vi' ? 'Kiến trúc' : 'Architecture'} · ${localized.architectureSummary}` : '',
      localized.techStack.length > 0
        ? `${lang === 'vi' ? 'Công nghệ' : 'Stack'} · ${localized.techStack.join(', ')}`
        : '',
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedSummary(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedSummary(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      {/* Slide-over Drawer Panel */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-detail-title"
        tabIndex={-1}
        className="flex h-full w-full max-w-2xl [overflow-wrap:anywhere] flex-col border-l border-slate-200 bg-white shadow-2xl outline-none dark:border-white/10 dark:bg-[#0e172a]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-2 border-b border-indigo-100/80 px-4 py-3 dark:border-indigo-500/15 sm:gap-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-start gap-3.5 max-[420px]:[&>div:first-child]:hidden">
            <ProjectIcon
              icon={localized.icon}
              accentColor={localized.accentColor}
              size="lg"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${category.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${category.dotClass}`} />
                  {categoryLabel}
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-slate-400">
                  {localized.year}
                </span>
                {hasDemo && onEditProject && (
                  <ServerStatusPill
                    project={localized}
                    health={health}
                    onPing={onPingServer}
                    lang={lang}
                  />
                )}
              </div>

              <h2
                id="project-detail-title"
                className="mt-2 text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl"
              >
                {localized.title}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label={lang === 'vi' ? 'Chép tóm tắt' : 'Copy summary'}
              onClick={handleCopySummary}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/25 dark:bg-indigo-500/15 dark:text-indigo-300"
            >
              {copiedSummary ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="hidden sm:inline">
                    {lang === 'vi' ? 'Đã chép' : 'Copied'}
                  </span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {lang === 'vi' ? 'Chép tóm tắt' : 'Copy summary'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label={t.close}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">
          {/* Live Endpoint Banner */}
          {hasDemo && onEditProject && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/50 px-4 py-3 dark:border-indigo-500/20 dark:bg-indigo-500/10">
              <a
                href={localized.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="truncate font-mono text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-300"
              >
                {localized.liveUrl}
              </a>
              <button
                type="button"
                onClick={() => onPingServer(project)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-400/30 dark:bg-[#131B2E] dark:text-indigo-200"
              >
                <RefreshCw className="h-3 w-3" />
                {t.pingBtn}
              </button>
            </div>
          )}

          {localized.id === 'GPA-Huan' ? <GpaPreview lang={lang} /> : <ProjectVisualPreview project={localized} />}

          {/* Metrics Row */}
          {localized.metrics && localized.metrics.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 [&>*]:min-w-0">
              {localized.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-indigo-100/80 bg-gradient-to-br from-indigo-50/60 to-blue-50/30 p-3.5 dark:border-indigo-500/20 dark:from-indigo-500/10 dark:to-blue-500/5"
                >
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {metric.label}
                  </div>
                  <div className="mt-1 font-mono text-sm font-extrabold tabular-nums text-indigo-700 dark:text-indigo-300">
                    {metric.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 01 · Tagline */}
          <div className="rounded-2xl border border-indigo-200/70 bg-gradient-to-r from-blue-50/80 via-indigo-50/60 to-purple-50/60 p-4 dark:border-indigo-500/20 dark:from-blue-500/10 dark:via-indigo-500/10 dark:to-purple-500/10">
            <div className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
              {t.taglineLabel}
            </div>
            <p className="mt-1.5 text-sm font-bold leading-relaxed text-slate-900 dark:text-white sm:text-base">
              {localized.tagline}
            </p>
          </div>

          {/* 02 · Overview */}
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-300">
              <Layers className="h-4 w-4 text-emerald-500" />
              <span>{t.overviewLabel}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {localized.overview}
            </p>
          </div>

          {/* 03 · Architecture Flow */}
          {localized.architectureSummary && (
            <div>
              <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-300">
                {t.archLabel}
              </div>
              <div className="mt-2 rounded-2xl border border-indigo-100 bg-slate-50 p-4 font-mono text-xs font-semibold leading-relaxed text-indigo-700 dark:border-indigo-500/20 dark:bg-[#131B2E] dark:text-indigo-300">
                {localized.architectureSummary}
              </div>
            </div>
          )}

          {/* 04 · Technical Highlights */}
          {localized.technicalHighlights.length > 0 && (
            <div>
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-300">
                <Cpu className="h-4 w-4 text-violet-500" />
                <span>{t.highlightsLabel}</span>
              </div>
              <ul className="mt-3 space-y-2.5">
                {localized.technicalHighlights.map((point, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 rounded-2xl border border-indigo-100/70 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-700 dark:border-indigo-500/15 dark:bg-[#131B2E]/60 dark:text-slate-200"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 05 · Tech Stack */}
          {localized.techStack.length > 0 && (
            <div>
              <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-300">
                {t.techLabel}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {localized.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-xl border border-indigo-100 bg-indigo-50/70 px-3 py-1 font-mono text-xs font-semibold text-indigo-700 dark:border-indigo-500/20 dark:bg-indigo-500/15 dark:text-indigo-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {(onEditProject || hasRepo || hasDemo) && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-indigo-100/80 bg-slate-50/80 px-3 py-3 dark:border-indigo-500/15 dark:bg-[#0a101e] sm:px-6 sm:py-4">
          {onEditProject && <button
            type="button"
            onClick={() => onEditProject(project)}
            aria-label={t.editBtn}
            title={t.editBtn}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.editBtn}</span>
          </button>}

          <div className="ml-auto flex flex-wrap items-center gap-2 max-sm:[&>a]:h-10 max-sm:[&>a]:px-3">
            {hasRepo && (
              <a
                href={localized.githubUrl}
                aria-label={t.githubBtn}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-800 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/15 dark:bg-white/[0.05] dark:text-white"
              >
                <Github className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.githubBtn}</span>
                <span className="sm:hidden">GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {hasDemo && (
              <a
                href={localized.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="gemini-btn-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
              >
                <span>{t.liveBtn}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>}
      </div>
    </div>
  );
}
