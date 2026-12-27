import {
  ArrowUpRight,
  FolderKanban,
  Github,
  Globe,
  Layers,
  LayoutGrid,
  List,
  Search,
  ArrowRight,
  ChevronUp,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getCategoryLabel, localizeProject, UI_DICT } from '../data/i18n';
import { CATEGORY_LIST, CATEGORY_MAP } from '../data/projectsConfig';
import type {
  DevHubProject,
  FilterTab,
  Language,
  ServerHealthRecord,
} from '../types/project';
import {
  hasValidLiveUrl,
  isSpecificRepoUrl,
  matchesSearchQuery,
  normalizeEndpointUrl,
} from '../utils/text';
import { ProjectCard } from './ProjectCard';
import { ProjectIcon, ServerStatusPill } from './ProjectIcon';

interface ProjectCommandCenterProps {
  projects: DevHubProject[];
  lang: Language;
  activeTab: FilterTab;
  onSelectTab: (tab: FilterTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  healthMap: Record<string, ServerHealthRecord>;
  onPingServer: (project: DevHubProject) => void;
  onOpenDetail: (project: DevHubProject) => void;
}

export function ProjectCommandCenter({
  projects,
  lang,
  activeTab,
  onSelectTab,
  searchQuery,
  onSearchChange,
  healthMap,
  onPingServer,
  onOpenDetail,
}: ProjectCommandCenterProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [layoutMode, setLayoutMode] = useState<'grid' | 'table'>('grid');
  const [expanded, setExpanded] = useState(
    () => activeTab !== 'all' || searchQuery !== ''
  );
  const [groupByCategory, setGroupByCategory] = useState<boolean>(false);
  const [onlyLive, setOnlyLive] = useState<boolean>(false);
  const t = UI_DICT[lang].projects;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !document.querySelector('[aria-modal="true"]') &&
        !e.ctrlKey && !e.metaKey && !e.altKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        setExpanded(true);
        requestAnimationFrame(() => searchRef.current?.focus());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const localizedProjects = useMemo(
    () =>
      projects
        .filter((p) => !p.hidden)
        .map((p) => localizeProject(p, lang)),
    [projects, lang]
  );

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      all: localizedProjects.length,
      'ai-ds': 0,
      'study-life': 0,
      'game-creative': 0,
      others: 0,
    };
    for (const p of localizedProjects) {
      map[p.category] += 1;
    }
    return map;
  }, [localizedProjects]);

  const filteredProjects = useMemo(() => {
    return localizedProjects.filter((p) => {
      if (onlyLive && !hasValidLiveUrl(p.liveUrl)) return false;
      if (activeTab !== 'all' && p.category !== activeTab) {
        return false;
      }
      return matchesSearchQuery(searchQuery, [
        p.title,
        p.repoName,
        p.tagline,
        p.overview,
        p.category,
        p.architectureSummary,
        ...p.technicalHighlights,
        ...p.techStack,
      ]);
    });
  }, [localizedProjects, activeTab, searchQuery, onlyLive]);

  const groupedSections = useMemo(() => {
    return CATEGORY_LIST.map(cat => ({
      category: cat,
      items: filteredProjects.filter((p) => p.category === cat.id),
    })).filter((sec) => sec.items.length > 0);
  }, [filteredProjects]);

  const filterButtons = useMemo(() => {
    const base: Array<{ id: FilterTab; label: string }> = [
      { id: 'all', label: t.filters.all },
      { id: 'ai-ds', label: t.filters['ai-ds'] },
      { id: 'study-life', label: t.filters['study-life'] },
      { id: 'game-creative', label: t.filters['game-creative'] },
    ];
    if (counts.others > 0) {
      base.push({ id: 'others', label: t.filters.others });
    }
    return base;
  }, [t.filters, counts.others]);

  const uniqueLiveEndpointsCount = useMemo(() => {
    const set = new Set<string>();
    for (const p of localizedProjects) {
      if (hasValidLiveUrl(p.liveUrl)) {
        set.add(normalizeEndpointUrl(p.liveUrl));
      }
    }
    return set.size;
  }, [localizedProjects]);

  const pinned = localizedProjects.filter(p => p.pinned);
  const browsing = expanded || activeTab !== 'all' || searchQuery !== '' || !pinned.length;
  const shownProjects = browsing ? filteredProjects : pinned;

  const handleSelectTech = (tech: string) => {
    setExpanded(true);
    onSelectTab('all');
    onSearchChange(tech);
    setOnlyLive(false);
    document.getElementById('projects')?.scrollIntoView();
  };

  const reset = () => {
    onSelectTab('all');
    onSearchChange('');
    setOnlyLive(false);
    setGroupByCategory(false);
    setLayoutMode('grid');
  };

  const cards = (items: DevHubProject[]) => (
    <div className="project-grid">
      {items.map(project => (
        <ProjectCard key={project.id} project={project} lang={lang}
          onOpenDetail={onOpenDetail} onSelectTech={handleSelectTech} />
      ))}
    </div>
  );

  return (
    <section id="projects" className="scroll-mt-24 pt-9 sm:pt-11">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="section-heading">{browsing ? t.title : t.featuredHeading}</h2>
        {pinned.length > 0 && (
          <button type="button" className="inline-flex min-h-9 items-center gap-2 text-[13px] font-semibold text-blue-700 hover:underline dark:text-blue-300"
            aria-expanded={browsing} aria-controls="project-catalog"
            onClick={() => { reset(); setExpanded(!browsing); }}>
            {browsing ? (
              <>{lang === 'vi' ? 'Thu gọn' : 'Show featured'} <ChevronUp size={16} /></>
            ) : (
              <>{lang === 'vi' ? 'Xem tất cả' : 'View all'} ({counts.all}) <ArrowRight size={16} /></>
            )}
          </button>
        )}
      </div>

      {browsing && (
        <div className="mb-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 basis-full sm:flex-1 sm:basis-60">
              <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-400" />
              <input ref={searchRef} type="text" value={searchQuery} onChange={e => { setExpanded(true); onSearchChange(e.target.value); }}
                placeholder={t.searchPlaceholder} aria-label={t.searchPlaceholder}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm dark:border-white/10 dark:bg-[#121c2e]" />
              {searchQuery && (
                <button type="button" aria-label={lang === 'vi' ? 'Xóa từ khóa' : 'Clear search'}
                  className="absolute right-0 top-0 grid h-10 w-10 place-items-center" onClick={() => { setExpanded(true); onSearchChange(''); requestAnimationFrame(() => searchRef.current?.focus()); }}>
                  <X size={15} />
                </button>
              )}
            </div>
            <button type="button" className="filter-chip" aria-pressed={onlyLive} onClick={() => setOnlyLive(!onlyLive)}>
              <Globe size={15} />{lang === 'vi' ? 'Có demo' : 'Demo'} ({uniqueLiveEndpointsCount})
            </button>
            {activeTab === 'all' && layoutMode === 'grid' && (
              <button type="button" className="filter-chip" aria-pressed={groupByCategory} onClick={() => setGroupByCategory(!groupByCategory)}>
                <FolderKanban size={15} />{lang === 'vi' ? 'Nhóm' : 'Group'}
              </button>
            )}
            <div className="ml-auto flex gap-1">
              <button type="button" className="filter-chip" aria-label={lang === 'vi' ? 'Lưới' : 'Grid'}
                aria-pressed={layoutMode === 'grid'} onClick={() => setLayoutMode('grid')}><LayoutGrid size={16} /></button>
              <button type="button" className="filter-chip" aria-label={lang === 'vi' ? 'Bảng' : 'Table'}
                aria-pressed={layoutMode === 'table'} onClick={() => setLayoutMode('table')}><List size={16} /></button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {filterButtons.map(tab => (
              <button key={tab.id} type="button" className="filter-chip" aria-pressed={activeTab === tab.id} onClick={() => { setExpanded(true); onSelectTab(tab.id); }}>
                {tab.label} <span className="font-mono text-[11px] opacity-75">{counts[tab.id]}</span>
              </button>
            ))}
            <span className="ml-auto text-xs text-slate-500 dark:text-slate-400" role="status">
              {filteredProjects.length} {lang === 'vi' ? 'kết quả' : 'results'}
            </span>
          </div>
        </div>
      )}
      <div id="project-catalog">
      {/* Content View */}
      {shownProjects.length === 0 ? (
        <div className="bento-card mt-6 px-6 py-14 text-center">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            {t.emptyTitle}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t.emptyDesc}
          </p>
          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              onSelectTab('all');
              onSearchChange('');
              setOnlyLive(false);
              requestAnimationFrame(() => searchRef.current?.focus());
            }}
            className="gemini-btn-primary mt-4 rounded-xl px-4 py-2 text-xs font-bold"
          >
            {t.resetBtn}
          </button>
        </div>
      ) : browsing && layoutMode === 'table' ? (
        <div className="bento-card mt-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full table-fixed border-collapse text-left text-xs lg:table-auto">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 font-mono text-[11px] uppercase tracking-wider text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
                  <th className="px-4 py-3.5 font-bold">{t.tableProject}</th>
                  <th className="hidden w-40 px-4 py-3.5 font-bold sm:table-cell lg:w-auto">{t.tableDomain}</th>
                  <th className="hidden px-4 py-3.5 font-bold lg:table-cell">
                    {t.tableStack}
                  </th>
                  <th className="hidden px-4 py-3.5 font-bold xl:table-cell">{t.tableStatus}</th>
                  <th className="w-24 px-3 py-3.5 text-right font-bold sm:w-44 lg:w-auto">{t.tableActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.08]">
                {filteredProjects.map((project) => {
                  const cat = CATEGORY_MAP[project.category];
                  const hasDemo = hasValidLiveUrl(project.liveUrl);
                  const hasRepo = isSpecificRepoUrl(project.githubUrl);

                  return (
                    <tr
                      key={project.id}
                      className="transition hover:bg-blue-50/40 dark:hover:bg-blue-500/5"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3 max-sm:[&>div:first-child]:hidden">
                          <ProjectIcon
                            icon={project.icon}
                            accentColor={project.accentColor}
                            size="sm"
                          />
                          <div className="min-w-0 max-w-md">
                            <button
                              type="button"
                              onClick={() => onOpenDetail(project)}
                              className="block max-w-full [overflow-wrap:anywhere] text-left text-sm font-bold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300"
                            >
                              {project.title}
                            </button>
                            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                              {project.tagline}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="hidden px-4 py-3.5 sm:table-cell">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cat.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
                          {getCategoryLabel(project.category, lang)}
                        </span>
                      </td>
                      <td className="hidden px-4 py-3.5 lg:table-cell">
                        <div className="flex max-w-xs flex-wrap gap-1">
                          {project.techStack.slice(0, 3).map((tech) => (
                            <span
                              key={tech}
                              className="rounded-md border border-indigo-100 bg-white px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:border-indigo-500/20 dark:bg-white/[0.04] dark:text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="hidden whitespace-nowrap px-4 py-3.5 xl:table-cell">
                        <ServerStatusPill
                          project={project}
                          health={healthMap[project.id]}
                          onPing={onPingServer}
                          lang={lang}
                          compact
                        />
                      </td>
                      <td className="whitespace-nowrap px-2 py-3.5 text-right sm:px-4">
                        <div className="inline-flex items-center gap-1.5">
                          {hasDemo && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={t.liveDemo + ' · ' + project.title}
                              className="gemini-btn-primary hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold sm:inline-flex"
                            >
                              <span>{t.liveDemo}</span>
                              <ArrowUpRight className="h-3 w-3" />
                            </a>
                          )}
                          {hasRepo && (
                            <a
                              href={project.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={t.sourceCode}
                              title={t.sourceCode}
                              className="hidden items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] lg:inline-flex font-semibold text-slate-700 hover:border-indigo-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                            >
                              <Github className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenDetail(project)}
                            aria-label={t.detailsShort + ' · ' + project.title}
                            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-indigo-100 bg-indigo-50/70 px-2.5 py-1.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300"
                          >
                            <Layers className="h-3 w-3" />
                            <span>{t.detailsShort}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : browsing && groupByCategory && activeTab === 'all' ? (
        <div className="space-y-8">
          {groupedSections.map(({ category, items }) => (
            <div key={category.id}>
              <h3 className="mb-4 text-lg font-bold">{getCategoryLabel(category.id, lang)} ({items.length})</h3>
              {cards(items)}
            </div>
          ))}
        </div>
      ) : cards(shownProjects)}
      </div>
    </section>
  );
}
