import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CornerDownLeft,
  FileText,
  Languages,
  Moon,
  RefreshCw,
  Rocket,
  Search,
  Settings2,
  Sun,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { getCategoryLabel, localizeProject } from '../data/i18n';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';
import type { DevHubProject, Language, ViewMode } from '../types/project';
import { hasValidLiveUrl, matchesSearchQuery } from '../utils/text';
import { ProjectIcon } from './ProjectIcon';

const COPY = {
  vi: {
    title: 'Tìm lệnh và dự án',
    close: 'Đóng bảng lệnh',
    placeholder: 'Gõ tên dự án, công nghệ hoặc lệnh…',
    projects: 'Dự án',
    suggestions: 'Dự án gợi ý',
    actions: 'Lệnh nhanh',
    empty: 'Không tìm thấy kết quả phù hợp.',
    count: 'kết quả',
    open: 'Mở demo',
    details: 'Xem chi tiết',
    navigate: 'Di chuyển',
    choose: 'Chọn',
    showLauncher: 'Mở Dev Launcher',
    showPortfolio: 'Mở Portfolio',
    checkServices: 'Kiểm tra tất cả dịch vụ',
    checkDescription: 'Gửi yêu cầu kết nối từ trình duyệt.',
    manage: 'Quản lý dự án',
    manageDescription: 'Ghim, chỉnh sửa hoặc xuất danh mục.',
    light: 'Bật giao diện sáng',
    dark: 'Bật giao diện tối',
    resume: 'Xem CV / Hồ sơ ứng tuyển',
    resumeDescription: 'Mở bản CV một trang và xuất PDF.',
    switchLang: 'Switch to English',
    clear: 'Xóa từ khóa',
  },
  en: {
    title: 'Search projects and commands',
    close: 'Close command palette',
    placeholder: 'Type a project, technology, or command…',
    projects: 'Projects',
    suggestions: 'Suggested projects',
    actions: 'Quick actions',
    empty: 'No matching results.',
    count: 'results',
    open: 'Open demo',
    details: 'View details',
    navigate: 'Navigate',
    choose: 'Select',
    showLauncher: 'Open Dev Launcher',
    showPortfolio: 'Open Portfolio',
    checkServices: 'Check all services',
    checkDescription: 'Send connection checks from your browser.',
    manage: 'Manage projects',
    manageDescription: 'Pin projects, edit details, or export the catalog.',
    light: 'Switch to light mode',
    dark: 'Switch to dark mode',
    resume: 'View Résumé / CV',
    resumeDescription: 'Open the one-page résumé and save as PDF.',
    switchLang: 'Chuyển sang Tiếng Việt',
    clear: 'Clear search',
  },
} as const;

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects: DevHubProject[];
  lang: Language;
  viewMode: ViewMode;
  theme: 'dark' | 'light';
  onOpenDetail: (project: DevHubProject) => void;
  onToggleViewMode: () => void;
  onToggleTheme: () => void;
  onToggleLang: () => void;
  onOpenResume: () => void;
  onWakeAllServers: () => void;
  onOpenAdmin: () => void;
}

interface ProjectResult {
  kind: 'project';
  project: DevHubProject;
}

interface ActionResult {
  kind: 'action';
  id: string;
  title: string;
  description?: string;
  keywords?: string;
  icon: LucideIcon;
  run: () => void;
}

type PaletteItem = ProjectResult | ActionResult;

function searchAliases(projectId: string): string {
  const id = projectId.toLowerCase();
  if (id.includes('finance')) return 'tien tai chinh chi tieu ngan sach';
  if (id.includes('gpa')) return 'diem mon hoc hus roadmap gpa';
  if (id.includes('game')) return 'game choi 3d minecraft kawaiicraft';
  return '';
}

export function CommandPalette({
  open,
  onClose,
  projects,
  lang,
  viewMode,
  theme,
  onOpenDetail,
  onToggleViewMode,
  onToggleTheme,
  onToggleLang,
  onOpenResume,
  onWakeAllServers,
  onOpenAdmin,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const titleId = useId();
  const copy = COPY[lang];
  const hasQuery = query.trim() !== '';

  const dialogRef = useModalFocusTrap<HTMLDivElement>({
    open,
    onClose,
    initialFocusRef: inputRef,
  });

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
  }, [open]);

  const visibleProjects = useMemo(
    () => projects.filter((p) => !p.hidden).map((p) => localizeProject(p, lang)),
    [projects, lang]
  );

  const projectResults: ProjectResult[] = (hasQuery
    ? visibleProjects.filter((p) => matchesSearchQuery(query, [
      p.title, p.repoName, p.tagline, p.overview, p.category, getCategoryLabel(p.category, lang),
      searchAliases(p.id), ...p.techStack,
    ]))
    : visibleProjects.slice(0, 5)
  ).map((project) => ({ kind: 'project', project }));

  const actions: ActionResult[] = [
    {
      kind: 'action',
      id: 'resume',
      title: copy.resume,
      description: copy.resumeDescription,
      keywords: 'cv resume pdf ho so ung tuyen',
      icon: FileText,
      run: onOpenResume,
    },
    {
      kind: 'action',
      id: 'mode',
      title: viewMode === 'portfolio' ? copy.showLauncher : copy.showPortfolio,
      keywords: 'dev launcher portfolio che do',
      icon: Rocket,
      run: onToggleViewMode,
    },
    ...(visibleProjects.some((p) => hasValidLiveUrl(p.liveUrl)) ? [{
      kind: 'action' as const,
      id: 'check',
      title: copy.checkServices,
      description: copy.checkDescription,
      keywords: 'wake ping endpoint server danh thuc',
      icon: RefreshCw,
      run: onWakeAllServers,
    }] : []),
    {
      kind: 'action',
      id: 'manage',
      title: copy.manage,
      description: copy.manageDescription,
      keywords: 'manage hub admin quan tri',
      icon: Settings2,
      run: onOpenAdmin,
    },
    {
      kind: 'action',
      id: 'theme',
      title: theme === 'dark' ? copy.light : copy.dark,
      keywords: 'theme light dark sang toi giao dien',
      icon: theme === 'dark' ? Sun : Moon,
      run: onToggleTheme,
    },
    {
      kind: 'action',
      id: 'lang',
      title: copy.switchLang,
      keywords: 'language english vietnamese ngon ngu vi en',
      icon: Languages,
      run: onToggleLang,
    },
  ];
  const actionResults = actions.filter((act) => matchesSearchQuery(query, [act.title, act.description, act.keywords]));
  const items = [...projectResults, ...actionResults];
  const activeIndex = Math.min(selectedIndex, items.length - 1);
  const activeItem = items[activeIndex];
  const detailProject = activeItem?.kind === 'project' && hasValidLiveUrl(activeItem.project.liveUrl)
    ? activeItem.project
    : null;

  function openDetails(project: DevHubProject) {
    onClose();
    onOpenDetail(project);
  }

  function activateItem(item: PaletteItem, details = false) {
    if (item.kind === 'action') {
      onClose();
      item.run();
    } else if (details || !hasValidLiveUrl(item.project.liveUrl)) {
      openDetails(item.project);
    } else {
      window.open(item.project.liveUrl, '_blank', 'noopener,noreferrer');
      onClose();
    }
  }

  function handleSearchKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || items.length === 0) return;
    if (event.key === 'Enter' && activeItem) {
      event.preventDefault();
      activateItem(activeItem, event.shiftKey);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;

    event.preventDefault();
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    const nextIndex = (activeIndex + direction + items.length) % items.length;
    setSelectedIndex(nextIndex);

    // Scroll the results pane only so keyboard navigation never moves the page behind the dialog.
    const option = document.getElementById(listId + '-' + nextIndex);
    const list = listRef.current;
    if (!option || !list) return;
    const optionBounds = option.getBoundingClientRect();
    const listBounds = list.getBoundingClientRect();
    if (optionBounds.top < listBounds.top) {
      list.scrollTop += optionBounds.top - listBounds.top;
    } else if (optionBounds.bottom > listBounds.bottom) {
      list.scrollTop += optionBounds.bottom - listBounds.bottom;
    }
  }

  function renderOption(item: PaletteItem, index: number) {
    const selected = index === activeIndex;
    const isProject = item.kind === 'project';
    const isLive = isProject && hasValidLiveUrl(item.project.liveUrl);
    const title = isProject ? item.project.title : item.title;
    const description = isProject ? item.project.tagline : item.description;
    const actionHint = isProject ? (isLive ? copy.open : copy.details) : '';
    return (
      <div
        key={isProject ? 'project-' + item.project.id : 'action-' + item.id}
        id={listId + '-' + index}
        role="option"
        aria-selected={selected}
        onClick={() => activateItem(item)}
        onMouseMove={() => setSelectedIndex(index)}
        className={'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-2.5 py-2 transition-colors ' + (
          selected
            ? 'border-blue-200 bg-blue-50 dark:border-blue-500/35 dark:bg-blue-500/15'
            : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800'
        )}
      >
        {isProject ? (
          <ProjectIcon icon={item.project.icon} accentColor={item.project.accentColor} size="sm" />
        ) : (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-blue-300">
            <item.icon aria-hidden="true" className="h-4 w-4" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-slate-950 dark:text-white">{title}</div>
          {description && <p className="truncate text-xs text-slate-600 dark:text-slate-400">{description}</p>}
        </div>
        {isProject && (
          <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-300">
            <span className="sr-only sm:not-sr-only">{actionHint}</span>
            {isLive
              ? <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              : <BookOpen aria-hidden="true" className="h-4 w-4" />}
          </span>
        )}
      </div>
    );
  }

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-[60] flex items-start justify-center overflow-hidden bg-slate-950/65 px-3 pb-4 pt-5 backdrop-blur-sm sm:px-6 sm:pt-[10vh]"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl outline-none motion-safe:animate-scale-in dark:border-slate-700 dark:bg-[#111a2a] sm:max-h-[80vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="shrink-0 border-b border-slate-200 p-3 dark:border-slate-700 sm:p-4">
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-sm font-semibold text-slate-950 dark:text-white">{copy.title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.close}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
          <div className="focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/25 flex min-h-11 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-slate-700 dark:bg-slate-950/40 dark:focus-within:border-blue-500">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-300" />
            <input
              ref={inputRef}
              role="combobox"
              aria-label={copy.title}
              aria-expanded="true"
              aria-autocomplete="list"
              aria-controls={listId}
              aria-activedescendant={activeItem ? listId + '-' + activeIndex : undefined}
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
                if (listRef.current) listRef.current.scrollTop = 0;
              }}
              onKeyDown={handleSearchKey}
              placeholder={copy.placeholder}
              className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-slate-950 outline-none placeholder:text-slate-500 dark:text-white dark:placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                aria-label={copy.clear}
                onClick={() => {
                  setQuery('');
                  setSelectedIndex(0);
                  inputRef.current?.focus();
                }}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <p role="status" className="sr-only">{items.length === 0 ? copy.empty : items.length + ' ' + copy.count}</p>
        </header>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 sm:p-3">
          {items.length === 0 && (
            <p className="px-3 py-8 text-center text-sm text-slate-600 dark:text-slate-400">{copy.empty}</p>
          )}
          <div id={listId} role="listbox" aria-label={copy.title} className="space-y-2">
            {projectResults.length > 0 && (
              <div role="group" aria-label={hasQuery ? copy.projects : copy.suggestions} className="space-y-0.5">
                <div aria-hidden="true" className="px-2.5 pb-1 pt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {hasQuery ? copy.projects : copy.suggestions}
                </div>
                {projectResults.map(renderOption)}
              </div>
            )}
            {actionResults.length > 0 && (
              <div role="group" aria-label={copy.actions} className="space-y-0.5">
                <div aria-hidden="true" className="px-2.5 pb-1 pt-0.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  {copy.actions}
                </div>
                {actionResults.map((item, index) => renderOption(item, projectResults.length + index))}
              </div>
            )}
          </div>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-700 dark:bg-slate-950/30 sm:px-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <ArrowUp aria-hidden="true" className="h-3 w-3" />
              <ArrowDown aria-hidden="true" className="h-3 w-3" />
              {copy.navigate}
            </span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft aria-hidden="true" className="h-3 w-3" />
              {copy.choose}
            </span>
          </div>
          {detailProject && (
            <button
              type="button"
              onClick={() => openDetails(detailProject)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-blue-800 hover:bg-blue-100 focus-visible:outline focus-visible:outline-blue-500 dark:text-blue-300 dark:hover:bg-blue-500/15"
            >
              {copy.details}
              <kbd className="hidden font-mono font-normal text-slate-500 dark:text-slate-400 sm:inline">Shift+Enter</kbd>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
