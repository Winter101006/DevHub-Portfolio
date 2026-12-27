import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Command,
  Github,
  RefreshCw,
  Search,
  Settings2,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getCategoryLabel, localizeProject, UI_DICT } from '../data/i18n';
import { PROFILE_CONFIG } from '../data/profileConfig';
import type { DevHubProject, Language, ServerHealthRecord, ServerPlatform } from '../types/project';
import { hasValidLiveUrl, isSpecificRepoUrl, matchesSearchQuery, normalizeEndpointUrl } from '../utils/text';
import { ProjectIcon, ServerStatusPill } from './ProjectIcon';

const FREQUENT_KEY = 'devhub_launcher_open_counts_v1';
const FAVORITES_KEY = 'devhub_launcher_favorites_v1';

const PANEL = 'rounded-2xl border border-slate-200 bg-white dark:border-slate-700/80 dark:bg-[#111a2a]';
const BUTTON = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:opacity-60';
const SECONDARY = BUTTON + ' border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-[#182338] dark:text-slate-200 dark:hover:border-blue-500 dark:hover:text-blue-200';
const PRIMARY = BUTTON + ' bg-blue-700 text-white hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500';

const PLATFORMS: Record<ServerPlatform, string> = {
  vercel: 'Vercel',
  render: 'Render',
  streamlit: 'Streamlit',
  static: 'Web',
  none: 'Web',
};

const COPY = {
  vi: {
    subtitle: 'Mở ứng dụng, kiểm tra kết nối và quản lý dự án.',
    search: 'Tìm ứng dụng, repo hoặc công nghệ',
    clear: 'Xóa tìm kiếm',
    palette: 'Bảng lệnh',
    favorites: 'Ứng dụng yêu thích',
    quickAccess: 'Truy cập nhanh',
    favoriteHint: 'Đánh dấu sao để lưu ứng dụng vào đây.',
    favoriteLabel: 'Yêu thích',
    emptyQuick: 'Chưa có ứng dụng để mở.',
    serviceTitle: 'Dịch vụ',
    serviceNote: 'Kiểm tra từ trình duyệt. Trạng thái “Đã gửi yêu cầu” chưa xác nhận dịch vụ hoạt động.',
    noServices: 'Không tìm thấy dịch vụ phù hợp.',
    noChecks: 'Chưa có dịch vụ để kiểm tra.',
    grouped: 'Repo cùng địa chỉ',
    open: 'Mở app',
    details: 'Chi tiết',
    cloud: 'Bảng điều khiển',
    catalog: 'Danh mục dự án',
    manage: 'Quản lý dự án',
    syncing: 'Đang đồng bộ',
    emptyProjects: 'Không tìm thấy dự án phù hợp.',
    noProjects: 'Chưa có dự án trong danh mục.',
    repo: 'Mã nguồn',
  },
  en: {
    subtitle: 'Launch apps, check service connections, and manage projects.',
    search: 'Search apps, repositories, or technologies',
    clear: 'Clear search',
    palette: 'Commands',
    favorites: 'Favorite apps',
    quickAccess: 'Quick access',
    favoriteHint: 'Star an app to save it here.',
    favoriteLabel: 'Favorite',
    emptyQuick: 'No apps to open yet.',
    serviceTitle: 'Services',
    serviceNote: 'Checks run in your browser. “Request sent” means service availability is still unverified.',
    noServices: 'No matching services.',
    noChecks: 'No services to check yet.',
    grouped: 'Repositories sharing this URL',
    open: 'Open app',
    details: 'Details',
    cloud: 'Cloud consoles',
    catalog: 'Project catalog',
    manage: 'Manage projects',
    syncing: 'Syncing',
    emptyProjects: 'No matching projects.',
    noProjects: 'No projects in the catalog yet.',
    repo: 'Source code',
  },
} as const;

function readLocalValue(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function loadOpenCounts(): Record<string, number> {
  const value = readLocalValue(FREQUENT_KEY);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(([, count]) => Number.isSafeInteger(count) && count > 0)
  );
}

function getOpenCount(counts: Record<string, number>, id: string): number {
  return Object.prototype.hasOwnProperty.call(counts, id) ? counts[id] : 0;
}

function loadFavorites(): string[] {
  const value = readLocalValue(FAVORITES_KEY);
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
}

function writeLocalValue(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep the current session usable when persistent storage is unavailable.
  }
}

interface FavoriteButtonProps {
  project: DevHubProject;
  label: string;
  favorite: boolean;
  onToggle: (id: string) => void;
}

function FavoriteButton({ project, label, favorite, onToggle }: FavoriteButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={favorite}
      aria-label={label + ' · ' + project.title}
      title={label}
      onClick={() => onToggle(project.id)}
      className={BUTTON + (favorite
        ? ' shrink-0 px-2.5 text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-400/10'
        : ' shrink-0 px-2.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white')}
    >
      <Star aria-hidden="true" className={'h-4 w-4 ' + (favorite ? 'fill-current' : '')} />
    </button>
  );
}

interface ServiceEndpoint {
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
  syncLabel: string;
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
  syncLabel,
  onPingServer,
  onWakeAllServers,
  onRefreshGitHub,
  onOpenDetail,
  onOpenCommandPalette,
  onOpenAdmin,
}: LauncherDashboardProps) {
  const [query, setQuery] = useState('');
  const [openCounts, setOpenCounts] = useState(loadOpenCounts);
  const [favorites, setFavorites] = useState(loadFavorites);
  const searchRef = useRef<HTMLInputElement>(null);
  const copy = COPY[lang];
  const t = UI_DICT[lang].launcher;

  useEffect(() => writeLocalValue(FREQUENT_KEY, openCounts), [openCounts]);
  useEffect(() => writeLocalValue(FAVORITES_KEY, favorites), [favorites]);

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
        searchRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const visibleProjects = useMemo(
    () => projects.filter((p) => !p.hidden).map((p) => localizeProject(p, lang)),
    [projects, lang]
  );

  const liveProjects = useMemo(
    () => visibleProjects.filter((p) => hasValidLiveUrl(p.liveUrl)),
    [visibleProjects]
  );

  const services = useMemo(() => {
    const endpoints = new Map<string, ServiceEndpoint>();
    for (const project of liveProjects) {
      const normalizedUrl = normalizeEndpointUrl(project.liveUrl);
      const endpoint = endpoints.get(normalizedUrl);
      if (endpoint) {
        endpoint.relatedProjects.push(project);
      } else {
        endpoints.set(normalizedUrl, { normalizedUrl, primary: project, relatedProjects: [project] });
      }
    }
    return Array.from(endpoints.values());
  }, [liveProjects]);

  const favoriteIds = useMemo(() => new Set(favorites), [favorites]);
  const savedApps = services.flatMap(({ relatedProjects }) => {
    const saved = relatedProjects.find((p) => favoriteIds.has(p.id));
    return saved ? [saved] : [];
  });
  const quickApps = savedApps.length > 0
    ? savedApps
    : services
      .map(({ primary, relatedProjects }) => ({
        project: primary,
        uses: relatedProjects.reduce((count, p) => count + getOpenCount(openCounts, p.id), 0),
      }))
      .sort((a, b) => b.uses - a.uses)
      .slice(0, 4)
      .map(({ project }) => project);

  const filteredProjects = useMemo(
    () => visibleProjects.filter((p) => matchesSearchQuery(query, [
      p.title, p.repoName, p.tagline, p.liveUrl, p.githubUrl, p.category,
      getCategoryLabel(p.category, lang), PLATFORMS[p.serverType], ...p.techStack,
    ])),
    [visibleProjects, lang, query]
  );
  const filteredIds = new Set(filteredProjects.map((project) => project.id));
  const filteredServices = services.filter((service) => (
    service.relatedProjects.some((project) => filteredIds.has(project.id)) ||
    matchesSearchQuery(query, [service.normalizedUrl])
  ));
  const isSearching = query.trim() !== '';

  function toggleFavorite(id: string) {
    setFavorites((prev) => prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]);
  }

  function recordAppLaunch(id: string) {
    setOpenCounts((prev) => ({
      ...prev,
      [id]: getOpenCount(prev, id) + 1,
    }));
  }

  function clearSearch() {
    setQuery('');
    searchRef.current?.focus();
  }

  return (
    <div className="space-y-8 py-7 sm:space-y-10 sm:py-10">
      <section className={PANEL + ' overflow-hidden'} aria-labelledby="launcher-title">
        <div className="border-b border-slate-200 bg-gradient-to-br from-blue-50 via-white to-white p-4 dark:border-slate-700/80 dark:from-[#182c4c] dark:via-[#142239] dark:to-[#111a2a] sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 id="launcher-title" className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                Dev Launcher
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {copy.subtitle}
              </p>
            </div>
            <button type="button" onClick={onOpenAdmin} className={SECONDARY}>
              <Settings2 aria-hidden="true" className="h-4 w-4" />
              {copy.manage}
            </button>
          </div>

          <div className="mt-5 flex items-stretch gap-2" role="search">
            <div className="relative min-w-0 flex-1">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <input
                ref={searchRef}
                type="text"
                inputMode="search"
                aria-label={copy.search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) clearSearch();
                }}
                placeholder={copy.search}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-11 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/25 dark:border-slate-700 dark:bg-[#0e182a] dark:text-white dark:placeholder:text-slate-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label={copy.clear}
                  className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline focus-visible:outline-blue-500 dark:text-slate-400 dark:hover:bg-slate-700"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              )}
            </div>
            <button type="button" onClick={onOpenCommandPalette} aria-label={copy.palette} className={SECONDARY + ' shrink-0'}>
              <Command aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">{copy.palette}</span>
              <kbd className="hidden rounded border border-slate-200 px-1.5 py-0.5 text-[11px] dark:border-slate-600 md:inline">Ctrl K</kbd>
            </button>
          </div>
        </div>

        {!isSearching && (
          <div className="p-4 sm:p-7">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h2 className="text-base font-semibold text-slate-950 dark:text-white">
                {savedApps.length > 0 ? copy.favorites : copy.quickAccess}
              </h2>
              {savedApps.length === 0 && quickApps.length > 0 && (
                <p className="text-sm text-slate-500 dark:text-slate-400">{copy.favoriteHint}</p>
              )}
            </div>
            {quickApps.length > 0 ? (
              <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
                {quickApps.map((project) => (
                  <li
                    key={project.id}
                    className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 transition-colors focus-within:border-blue-400 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-950/30 dark:focus-within:border-blue-500 dark:hover:border-blue-500"
                  >
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => recordAppLaunch(project.id)}
                      className="group flex min-h-14 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 text-sm font-semibold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-white"
                    >
                      <ProjectIcon icon={project.icon} accentColor={project.accentColor} size="sm" />
                      <span className="min-w-0 flex-1 break-words leading-snug">{project.title}</span>
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-blue-600 dark:text-slate-400" />
                    </a>
                    <FavoriteButton project={project} label={copy.favoriteLabel} favorite={favoriteIds.has(project.id)} onToggle={toggleFavorite} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">{copy.emptyQuick}</p>
            )}
          </div>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="launcher-services">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="launcher-services" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-950 dark:text-white sm:text-xl">
              <Activity aria-hidden="true" className="h-5 w-5 text-blue-700 dark:text-blue-400" />
              {copy.serviceTitle}
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{filteredServices.length}</span>
            </h2>
            {services.length > 0 && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">{copy.serviceNote}</p>}
          </div>
          <button
            type="button"
            onClick={onWakeAllServers}
            disabled={wakingAll || services.length === 0}
            className={PRIMARY}
          >
            <RefreshCw aria-hidden="true" className={'h-4 w-4 ' + (wakingAll ? 'motion-safe:animate-spin' : '')} />
            {wakingAll ? t.wakingAllBtn : t.wakeAllBtn}
          </button>
        </div>

        {filteredServices.length > 0 ? (
          <ul className={PANEL + ' divide-y divide-slate-200 dark:divide-slate-700/70'}>
            {filteredServices.map(({ primary, relatedProjects, normalizedUrl }) => {
              const health = healthMap[primary.id];
              const checking = health?.state === 'checking' || health?.state === 'waking';
              return (
                <li key={normalizedUrl} className="grid min-w-0 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5 xl:grid-cols-[minmax(0,1fr)_minmax(13rem,0.45fr)_auto]">
                  <div className="flex min-w-0 items-center gap-3">
                    <ProjectIcon icon={primary.icon} accentColor={primary.accentColor} size="sm" />
                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-semibold text-slate-900 dark:text-white">{primary.title}</h3>
                      <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-xs text-slate-600 dark:text-slate-400">
                        <span>{PLATFORMS[primary.serverType]}</span>
                        <span className="min-w-0 break-all font-mono text-[11px]" title={normalizedUrl}>{normalizedUrl.replace(/^https?:\/\//, '')}</span>
                      </div>
                      {relatedProjects.length > 1 && (
                        <p className="mt-1 break-words text-xs text-slate-500 dark:text-slate-400">
                          {copy.grouped}{' · '}{relatedProjects.slice(1).map((r) => r.repoName || r.title).join(', ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="sm:col-start-1 sm:row-start-2 xl:col-start-2 xl:row-start-1" role="status">
                    <ServerStatusPill project={primary} health={health} lang={lang} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:col-start-2 sm:row-start-1 sm:row-span-2 sm:justify-end xl:col-start-3 xl:row-span-1">
                    <FavoriteButton project={primary} label={copy.favoriteLabel} favorite={favoriteIds.has(primary.id)} onToggle={toggleFavorite} />
                    <button
                      type="button"
                      onClick={() => onPingServer(primary)}
                      disabled={checking || wakingAll}
                      aria-label={t.pingNow + ' · ' + primary.title}
                      className={SECONDARY}
                    >
                      {t.pingNow}
                    </button>
                    <a
                      href={primary.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => recordAppLaunch(primary.id)}
                      aria-label={copy.open + ' · ' + primary.title}
                      className={SECONDARY}
                    >
                      {copy.open}
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={PANEL + ' p-4 text-sm text-slate-600 dark:text-slate-400'}>
            {isSearching ? copy.noServices : copy.noChecks}
          </p>
        )}
      </section>

      <section className="space-y-3" aria-labelledby="launcher-catalog">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="launcher-catalog" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-950 dark:text-white sm:text-xl">
            <Github aria-hidden="true" className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            {copy.catalog}
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400" aria-live="polite">
              {filteredProjects.length}
            </span>
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">{syncLabel}</span>
            <button type="button" onClick={onRefreshGitHub} disabled={syncingGitHub} className={SECONDARY}>
            <RefreshCw aria-hidden="true" className={'h-4 w-4 ' + (syncingGitHub ? 'motion-safe:animate-spin' : '')} />
              {syncingGitHub ? copy.syncing : t.syncGithubBtn}
            </button>
          </div>
        </div>

        {filteredProjects.length > 0 ? (
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => {
              const hasApp = hasValidLiveUrl(project.liveUrl);
              return (
                <li key={project.id} className={PANEL + ' flex min-w-0 flex-col justify-between gap-4 p-4'}>
                  <div>
                    <div className="flex items-start gap-3">
                      <ProjectIcon icon={project.icon} accentColor={project.accentColor} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                          {getCategoryLabel(project.category, lang)} · {project.year}
                        </p>
                        <h3 className="mt-0.5 break-words text-sm font-semibold leading-snug text-slate-950 dark:text-white">
                          {project.title}
                        </h3>
                      </div>
                      {hasApp && (
                        <FavoriteButton project={project} label={copy.favoriteLabel} favorite={favoriteIds.has(project.id)} onToggle={toggleFavorite} />
                      )}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{project.tagline}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-700/80">
                    {hasApp && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => recordAppLaunch(project.id)}
                        aria-label={copy.open + ' · ' + project.title}
                        className={PRIMARY}
                      >
                        {copy.open}
                        <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                      </a>
                    )}
                    {isSpecificRepoUrl(project.githubUrl) && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={copy.repo + ' · ' + project.title}
                        className={SECONDARY}
                      >
                        <Github aria-hidden="true" className="h-4 w-4" />
                        {copy.repo}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenDetail(project)}
                      aria-label={copy.details + ' · ' + project.title}
                      className={BUTTON + ' text-blue-800 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-500/10'}
                    >
                      <BookOpen aria-hidden="true" className="h-4 w-4" />
                      {copy.details}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={PANEL + ' p-4 text-sm text-slate-600 dark:text-slate-400'}>
            {isSearching ? copy.emptyProjects : copy.noProjects}
          </p>
        )}
      </section>

      {!isSearching && (
        <section className="space-y-3" aria-labelledby="launcher-cloud">
          <h2 id="launcher-cloud" className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-950 dark:text-white sm:text-xl">
            <Terminal aria-hidden="true" className="h-5 w-5 text-blue-700 dark:text-blue-400" />
            {copy.cloud}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {PROFILE_CONFIG.devConsoles.map((consoleLink) => (
              <li key={consoleLink.id}>
                <a
                  href={consoleLink.url}
                  target="_blank"
                  rel="noreferrer"
                  className={PANEL + ' group flex h-full min-h-16 items-center gap-3 p-3 text-slate-900 transition-colors hover:border-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-white dark:hover:border-blue-500'}
                >
                  <span aria-hidden="true" className={'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ' + consoleLink.colorClass}>
                    {consoleLink.icon}
                  </span>
                  <span className="min-w-0 flex-1 break-words text-sm font-semibold leading-snug">{consoleLink.name}</span>
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-blue-600 dark:text-slate-400" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
