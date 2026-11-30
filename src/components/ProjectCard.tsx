import { ArrowUpRight, Code2, Layers, Star } from 'lucide-react';
import { getCategoryLabel, UI_DICT } from '../data/i18n';
import { CATEGORY_MAP } from '../data/projectsConfig';
import type { DevHubProject, Language, ServerHealthRecord } from '../types/project';
import { hasValidLiveUrl, isSpecificRepoUrl } from '../utils/text';
import { ProjectIcon, ServerStatusPill } from './ProjectIcon';
import { ProjectVisualPreview } from './ProjectVisualPreview';

interface ProjectCardProps {
  project: DevHubProject;
  lang: Language;
  health?: ServerHealthRecord;
  featured?: boolean;
  onPingServer: (project: DevHubProject) => void;
  onOpenDetail: (project: DevHubProject) => void;
  onSelectTech?: (tech: string) => void;
}

export function ProjectCard({
  project,
  lang,
  health,
  featured = false,
  onPingServer,
  onOpenDetail,
  onSelectTech,
}: ProjectCardProps) {
  const t = UI_DICT[lang].projects;
  const category = CATEGORY_MAP[project.category];
  const categoryLabel = getCategoryLabel(project.category, lang);
  const visibleTechs = project.techStack.slice(0, 4);
  const keyMetrics = project.metrics ? project.metrics.slice(0, 2) : [];
  const hasDemo = hasValidLiveUrl(project.liveUrl);
  const hasRepo = isSpecificRepoUrl(project.githubUrl);

  return (
    <article
      className={`bento-card-hover group flex h-full flex-col justify-between p-5 sm:p-6 ${
        featured
          ? 'ring-1 ring-indigo-500/20 dark:ring-indigo-400/25'
          : ''
      }`}
    >
      <div className="flex flex-1 flex-col justify-between space-y-4">
        <div className="space-y-3">
          {/* 1. Header Row: Icon, Category, Featured Badge (only when pinned), Status/Year */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <ProjectIcon
                icon={project.icon}
                accentColor={project.accentColor}
                size="md"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span className={`h-1.5 w-1.5 rounded-full ${category.dotClass}`} />
                    {categoryLabel}
                  </span>
                  {project.pinned && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                      <Star className="h-3 w-3" />
                      {lang === 'vi' ? 'Tiêu biểu' : 'Flagship'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="shrink-0 pt-0.5">
              {hasDemo ? (
                <ServerStatusPill
                  project={project}
                  health={health}
                  onPing={onPingServer}
                  lang={lang}
                  compact
                />
              ) : (
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500">
                  {project.year}
                </span>
              )}
            </div>
          </div>

          {/* 2. Title & Clear Readable Copy */}
          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
              <button
                type="button"
                onClick={() => onOpenDetail(project)}
                className="text-left transition-colors hover:text-indigo-600 focus:outline-none focus-visible:underline dark:hover:text-indigo-300"
              >
                {project.title}
              </button>
            </h3>

            <p className="mt-1.5 text-sm font-medium leading-relaxed text-slate-700 dark:text-slate-200">
              {project.tagline}
            </p>

            <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {project.overview}
            </p>
          </div>

          {/* 3. Visual Proof Diagram / Benchmark Chart (on featured flagship cards) */}
          {featured && <ProjectVisualPreview project={project} lang={lang} compact />}
        </div>

        {/* 4. Key Result Proof + Clean Tech Stack */}
        <div className="space-y-3">
          {keyMetrics.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              {keyMetrics.map((m) => (
                <div key={m.label} className="inline-flex items-baseline gap-1.5">
                  <span className="text-slate-500 dark:text-slate-400">{m.label}:</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {m.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {visibleTechs.map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => onSelectTech?.(tech)}
                title={
                  lang === 'vi'
                    ? `Lọc dự án dùng ${tech}`
                    : `Filter projects by ${tech}`
                }
                className="rounded-lg border border-slate-200/90 bg-slate-50/80 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-200"
              >
                {tech}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Footer Actions: Exactly ONE primary CTA + clean secondary links (no misleading demo/profile links) */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-4 dark:border-white/[0.08]">
        {hasDemo ? (
          <>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="gemini-btn-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
            >
              <span>{t.liveDemo}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenDetail(project)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/15"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{t.detailsShort}</span>
              </button>

              {hasRepo && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>{t.sourceCode}</span>
                </a>
              )}
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onOpenDetail(project)}
              className="gemini-btn-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{t.archDetails}</span>
            </button>

            {hasRepo && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>{t.sourceCode}</span>
                <ArrowUpRight className="h-3 w-3 opacity-70" />
              </a>
            )}
          </>
        )}
      </div>
    </article>
  );
}
