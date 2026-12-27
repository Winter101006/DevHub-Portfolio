import { ArrowRight, ArrowUpRight, Github } from 'lucide-react';
import { getCategoryLabel, UI_DICT } from '../data/i18n';
import type { DevHubProject, Language } from '../types/project';
import { hasValidLiveUrl, isSpecificRepoUrl } from '../utils/text';
import { ProjectIcon } from './ProjectIcon';
import { projectCover } from './ProjectVisualPreview';

interface ProjectCardProps {
  project: DevHubProject;
  lang: Language;
  onOpenDetail: (project: DevHubProject) => void;
  onSelectTech: (tech: string) => void;
}

export function ProjectCard({ project, lang, onOpenDetail, onSelectTech }: ProjectCardProps) {
  const t = UI_DICT[lang].projects;
  const cover = projectCover(project);
  const openDetail = () => onOpenDetail(project);
  const hasDemo = hasValidLiveUrl(project.liveUrl);
  const hasRepo = isSpecificRepoUrl(project.githubUrl);

  return (
    <article className="project-card group flex h-full min-w-0 flex-col overflow-hidden">
      {cover && (
        <button type="button" className="relative block w-full overflow-hidden text-left" onClick={openDetail}
          aria-label={t.detailsShort + ' · ' + project.title}>
          <img src={cover} alt="" width={1100} height={468}
            className="aspect-[2.35] w-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" />
          <span className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-slate-950/55 text-white backdrop-blur-sm">
            <ArrowUpRight size={17} />
          </span>
        </button>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          {!cover && <ProjectIcon icon={project.icon} accentColor={project.accentColor} size="sm" />}
          {getCategoryLabel(project.category, lang)}
          <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-slate-400" />
          {project.year}
        </div>
        <h3 className="mt-2 text-[19px] font-bold leading-snug tracking-[-.025em] text-slate-950 dark:text-slate-50">
          <button type="button" onClick={openDetail} className="text-left transition hover:text-blue-500">
            {project.title}
          </button>
        </h3>
        <p className="mb-4 mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{project.tagline}</p>
        <div className="flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 3).map(tech => (
            <button key={tech} type="button" className="tech-token" onClick={() => onSelectTech(tech)}
              title={(lang === 'vi' ? 'Lọc theo ' : 'Filter by ') + tech}>
              {tech}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-3 text-[13px] font-semibold dark:border-white/10">
          <button type="button" onClick={openDetail} className="inline-flex min-h-9 items-center gap-2 text-blue-700 hover:underline dark:text-blue-300">
            {t.archDetails}<ArrowRight size={15} />
          </button>
          <div className="ml-auto flex items-center gap-3">
            {hasRepo && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 hover:text-blue-500"
                aria-label={t.sourceCode + ' · ' + project.title} title={t.sourceCode}>
                <Github size={17} />{!hasDemo && 'GitHub'}
              </a>
            )}
            {hasDemo && (
              <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 hover:text-blue-500">
                {t.liveDemo}<ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
