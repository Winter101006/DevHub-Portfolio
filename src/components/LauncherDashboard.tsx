import {
  Activity,
  ArrowUpRight,
  Command,
  ExternalLink,
  Flame,
  Github,
  Info,
  Layers,
  Loader2,
  RefreshCw,
  Search,
  Settings2,
  Sparkles,
  Terminal,
  X,
  Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { getCategoryLabel, localizeProject, UI_DICT } from '../data/i18n';
import { PROFILE_CONFIG } from '../data/profileConfig';
import { CATEGORY_MAP } from '../data/projectsConfig';
import type { DevHubProject, Language, ServerHealthRecord } from '../types/project';
import {
  hasValidLiveUrl,
  isSpecificRepoUrl,
  matchesSearchQuery,
  normalizeEndpointUrl,
} from '../utils/text';
import { ProjectIcon, ServerStatusPill } from './ProjectIcon';

const FREQUENT_KEY = 'devhub_launcher_open_counts_v1';

function loadOpenCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(FREQUENT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

interface GroupedServiceEndpoint {
  normalizedUrl: string;
  primary: DevHubProject;
  relatedProjects: DevHubProject[];
}

interface LauncherDashboardProps {
  projects: DevHubProject[];
  lang: Language;
  healthMap: Record<string, ServerHealthRecord>;
  wakingAll: boolean;
  syncingGitHub: boolean;
  onPingServer: (project: DevHubProject) => void;
  onWakeAllServers: () => void;
  onRefreshGitHub: () => void;
  onOpenDetail: (project: DevHubProject) => void;
  onOpenCommandPalette: () => void;
  onOpenAdmin: () => void;
}

export function LauncherDashboard({
  projects,
  lang,
  healthMap,
  wakingAll,
  syncingGitHub,
  onPingServer,
  onWakeAllServers,
  onRefreshGitHub,
  onOpenDetail,
  onOpenCommandPalette,
  onOpenAdmin,
}: LauncherDashboardProps) {
  const [quickQuery, setQuickQuery] = useState('');
  const [openCounts, setOpenCounts] = useState<Record<string, number>>(loadOpenCounts);
  const t = UI_DICT[lang].launcher;

  const visibleProjects = useMemo(
    () =>
      projects
        .filter((p) => !p.hidden)
        .map((p) => localizeProject(p, lang)),
    [projects, lang]
  );

  // Deduplicate live services by normalized endpoint URL so duplicate repos never render duplicate rows
  const groupedServices: GroupedServiceEndpoint[] = useMemo(() => {
    const map = new Map<string, GroupedServiceEndpoint>();
    for (const p of visibleProjects) {
      if (!hasValidLiveUrl(p.liveUrl)) continue;
      const key = normalizeEndpointUrl(p.liveUrl);
      const existing = map.get(key);
      if (!existing) {
        map.set(key, { normalizedUrl: key, primary: p, relatedProjects: [p] });
      } else {
        existing.relatedProjects.push(p);
      }
    }
    return Array.from(map.values());
  }, [visibleProjects]);

  const recordAppLaunch = (projectId: string) => {
    setOpenCounts((prev) => {
      const next = { ...prev, [projectId]: (prev[projectId] || 0) + 1 };
      try {
        localStorage.setItem(FREQUENT_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage limits
      }
      return next;
    });
  };

  // Top 4 frequently opened (or prioritized live/pinned apps)
  const frequentApps = useMemo(() => {
    return [...visibleProjects]
      .sort((a, b) => {
        const countDiff = (openCounts[b.id] || 0) - (openCounts[a.id] || 0);
        if (countDiff !== 0) return countDiff;
        const aLive = hasValidLiveUrl(a.liveUrl) ? 1 : 0;
        const bLive = hasValidLiveUrl(b.liveUrl) ? 1 : 0;
        if (aLive !== bLive) return bLive - aLive;
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return a.order - b.order;
      })
      .slice(0, 4);
  }, [visibleProjects, openCounts]);

  const filteredProjects = useMemo(
    () =>
      visibleProjects.filter((p) =>
        matchesSearchQuery(quickQuery, [
          p.title,
          p.repoName,
          p.tagline,
          p.category,
          p.liveUrl,
          ...p.techStack,
        ])
      ),
    [visibleProjects, quickQuery]
  );

  const filteredServices = useMemo(
    () =>
      groupedServices.filter((svc) =>
        matchesSearchQuery(quickQuery, [
          svc.primary.title,
          svc.normalizedUrl,
          ...svc.relatedProjects.map((r) => r.repoName || r.title),
        ])
      ),
    [groupedServices, quickQuery]
  );

  return (
    <div className="space-y-8 py-6 sm:py-8">
      {/* 1. Quick Search + Frequently Opened Apps + Controls */}
      <div className="bento-card space-y-5 p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/90 px-3 py-1 font-mono text-xs font-bold text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              {t.eyebrow}
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              <span className="gemini-gradient-text">{t.title}</span>
            </h1>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t.desc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onWakeAllServers}
              disabled={wakingAll || groupedServices.length === 0}
              className="gemini-btn-primary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold disabled:opacity-60"
            >
              {wakingAll ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Zap className="h-3.5 w-3.5" />
              )}
              <span>{wakingAll ? t.wakingAllBtn : t.wakeAllBtn}</span>
            </button>

            <button
              type="button"
              onClick={onRefreshGitHub}
              disabled={syncingGitHub}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncingGitHub ? 'animate-spin' : ''}`} />
              <span>{t.syncGithubBtn}</span>
            </button>

            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
            >
              <Settings2 className="h-3.5 w-3.5 text-indigo-500" />
              <span>{t.manageHubBtn}</span>
            </button>
          </div>
        </div>

        {/* Inline Quick Search + Ctrl+K */}
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={t.quickSearchPlaceholder}
              className="h-10 w-full rounded-xl border border-indigo-100 bg-slate-50/90 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-indigo-400 focus:bg-white dark:border-indigo-500/20 dark:bg-[#0B0F19]/70 dark:text-white dark:placeholder-slate-500"
            />
            {quickQuery && (
              <button
                type="button"
                onClick={() => setQuickQuery('')}
                aria-label={lang === 'vi' ? 'Xóa tìm kiếm' : 'Clear search'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-indigo-100 bg-white px-3.5 font-mono text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-indigo-500/20 dark:bg-white/[0.04] dark:text-slate-300"
          >
            <Command className="h-3.5 w-3.5 text-indigo-500" />
            <span>Ctrl+K</span>
          </button>
        </div>

        {/* Frequently Opened Apps Dock */}
        <div className="space-y-2.5 border-t border-slate-200/70 pt-4 dark:border-white/[0.08]">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span>{t.frequentTitle}</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {frequentApps.map((project) => {
              const hasDemo = hasValidLiveUrl(project.liveUrl);
              return hasDemo ? (
                <a
                  key={project.id}
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => recordAppLaunch(project.id)}
                  className="group flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-400/40"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ProjectIcon
                      icon={project.icon}
                      accentColor={project.accentColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                        {project.title}
                      </div>
                      <div className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {t.openApp}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-indigo-500" />
                </a>
              ) : (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    recordAppLaunch(project.id);
                    onOpenDetail(project);
                  }}
                  className="group flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-indigo-400/40"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <ProjectIcon
                      icon={project.icon}
                      accentColor={project.accentColor}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                        {project.title}
                      </div>
                      <div className="truncate font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {t.detailsBtn}
                      </div>
                    </div>
                  </div>
                  <Layers className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-indigo-500" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Deduplicated Service Health & Endpoints Table */}
      <section className="space-y-3">
        <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              {t.healthSectionTitle} ({filteredServices.length})
            </h2>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
            <span>{t.healthNote}</span>
          </p>
        </div>

        <div className="bento-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-indigo-100/80 bg-indigo-50/40 font-mono text-[11px] uppercase tracking-wider text-indigo-700 dark:border-indigo-500/15 dark:bg-indigo-500/10 dark:text-indigo-300">
                  <th className="px-4 py-3.5 font-bold">{t.colService}</th>
                  <th className="hidden px-4 py-3.5 font-bold sm:table-cell">{t.colPlatform}</th>
                  <th className="hidden px-4 py-3.5 font-bold md:table-cell">{t.colEndpoint}</th>
                  <th className="px-4 py-3.5 font-bold">{t.colStatus}</th>
                  <th className="px-4 py-3.5 text-right font-bold">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100/60 text-xs dark:divide-indigo-500/10">
                {filteredServices.map(({ primary, relatedProjects, normalizedUrl }) => (
                  <tr
                    key={normalizedUrl}
                    className="transition hover:bg-indigo-50/40 dark:hover:bg-indigo-500/5"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <ProjectIcon
                          icon={primary.icon}
                          accentColor={primary.accentColor}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {primary.title}
                          </div>
                          {relatedProjects.length > 1 && (
                            <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {lang === 'vi' ? 'Gộp cùng endpoint:' : 'Grouped repos:'}{' '}
                              {relatedProjects
                                .slice(1)
                                .map((r) => r.repoName || r.title)
                                .join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 sm:table-cell">
                      {primary.serverType === 'render'
                        ? primary.keepAlive
                          ? 'Render + Neon DB'
                          : 'Render Cloud'
                        : primary.serverType === 'streamlit'
                          ? 'Streamlit Cloud'
                          : 'Vercel / Cloud'}
                    </td>
                    <td className="hidden max-w-xs truncate px-4 py-3.5 font-mono text-[11px] text-indigo-600 dark:text-indigo-300 md:table-cell">
                      {primary.liveUrl}
                    </td>
                    <td className="px-4 py-3.5">
                      <ServerStatusPill
                        project={primary}
                        health={healthMap[primary.id]}
                        onPing={onPingServer}
                        lang={lang}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onPingServer(primary)}
                          className="rounded-lg border border-indigo-100 bg-indigo-50/70 px-2.5 py-1 font-mono text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-300"
                        >
                          {t.pingNow}
                        </button>
                        <a
                          href={primary.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => recordAppLaunch(primary.id)}
                          className="gemini-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-bold"
                        >
                          <span>{t.openApp}</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. Cloud & Admin Consoles Dock */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
            {t.consolesTitle}
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {PROFILE_CONFIG.devConsoles.map((consoleLink) => (
            <a
              key={consoleLink.id}
              href={consoleLink.url}
              target="_blank"
              rel="noreferrer"
              className="bento-card-hover group flex items-center gap-3 p-3.5"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold shadow-sm ${consoleLink.colorClass}`}
              >
                {consoleLink.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="truncate text-xs font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                    {consoleLink.name}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0 text-slate-400 transition group-hover:text-indigo-500" />
                </div>
                <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {consoleLink.subtitle}
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 4. All Projects & GitHub Repositories Quick Launcher */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-indigo-500" />
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
            {t.reposTitle} ({filteredProjects.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => {
            const cat = CATEGORY_MAP[project.category];
            const hasDemo = hasValidLiveUrl(project.liveUrl);
            const hasRepo = isSpecificRepoUrl(project.githubUrl);

            return (
              <div
                key={project.id}
                className="bento-card-hover flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${cat.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${cat.dotClass}`} />
                      {getCategoryLabel(project.category, lang)}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {project.year}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <ProjectIcon
                      icon={project.icon}
                      accentColor={project.accentColor}
                      size="sm"
                    />
                    <button
                      type="button"
                      onClick={() => onOpenDetail(project)}
                      className="text-left text-sm font-extrabold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-300"
                    >
                      {project.title}
                    </button>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {project.tagline}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-indigo-100/70 pt-3.5 dark:border-indigo-500/15">
                  <div className="flex items-center gap-1.5">
                    {hasDemo && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => recordAppLaunch(project.id)}
                        className="gemini-btn-primary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-bold"
                      >
                        <span>{t.openApp}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    )}
                    {hasRepo && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-indigo-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-200"
                      >
                        <Github className="h-3 w-3" />
                        <span>Repo</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDetail(project)}
                    className="font-mono text-[11px] font-bold text-indigo-600 hover:underline dark:text-indigo-300"
                  >
                    {t.detailsBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
