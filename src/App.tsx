import {
  ArrowUpRight, Award, BrainCircuit, Check, Cloud, Code2, Copy, FileText, Github,
  GraduationCap, Mail, Settings2,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminManagerModal } from './components/AdminManagerModal';
import { BentoHero } from './components/BentoHero';
import { CommandPalette } from './components/CommandPalette';
import { LauncherDashboard } from './components/LauncherDashboard';
import { Navbar } from './components/Navbar';
import { ProjectCommandCenter } from './components/ProjectCommandCenter';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ResumeModal } from './components/ResumeModal';
import { ToastStack } from './components/ToastStack';
import { UI_DICT } from './data/i18n';
import { PROFILE_CONFIG } from './data/profileConfig';
import { useGitHubRepos } from './hooks/useGitHubRepos';
import { useProjectManager } from './hooks/useProjectManager';
import { useServerHealth } from './hooks/useServerHealth';
import type {
  DevHubProject,
  FilterTab,
  Language,
  ToastMessage,
  ViewMode,
} from './types/project';
import { mergeProjectsData } from './utils/projectMerge';

const THEME_KEY = 'devhub_theme';
const MODE_KEY = 'devhub_view_mode';
const LANG_KEY = 'devhub_lang';
const PROJECT_HASH = '#project/';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      return localStorage.getItem(MODE_KEY) === 'launcher'
        ? 'launcher'
        : 'portfolio';
    } catch {
      return 'portfolio';
    }
  });

  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogVersion, setCatalogVersion] = useState(0);
  const [commandOpen, setCommandOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [projectHash, setProjectHash] = useState(() =>
    typeof window === 'undefined' ? '' : window.location.hash
  );
  const [editTarget, setEditTarget] = useState<DevHubProject | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [copiedContactEmail, setCopiedContactEmail] = useState<string | null>(null);
  const copiedContactTimerRef = useRef<number | null>(null);
  const pendingScrollRestoreRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedContactTimerRef.current) window.clearTimeout(copiedContactTimerRef.current);
    };
  }, []);

  const {
    repos,
    loading: syncingGitHub,
    syncSource,
    lastSyncedAt,
    syncFromGitHub,
  } = useGitHubRepos();

  const {
    config,
    hasLocalEdits,
    toggleVisibility,
    togglePin,
    addOrUpdateProject,
    deleteCustomProject,
    resetToDefault,
  } = useProjectManager();

  const projects = useMemo(
    () => mergeProjectsData(repos, config),
    [repos, config]
  );

  useEffect(() => {
    const syncHash = () => {
      setProjectHash(window.location.hash);
      if (pendingScrollRestoreRef.current !== null) {
        const y = pendingScrollRestoreRef.current;
        pendingScrollRestoreRef.current = null;
        requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'instant' }));
      }
    };
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('popstate', syncHash);
    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('popstate', syncHash);
    };
  }, []);

  const selectedProject = projects.find(p =>
    !p.hidden && projectHash === PROJECT_HASH + encodeURIComponent(p.id)
  ) ?? null;
  const selectedProjectId = selectedProject?.id;

  const openProject = (project: DevHubProject) => {
    const hash = PROJECT_HASH + encodeURIComponent(project.id);
    if (window.location.hash === hash && projectHash === hash) return;
    if (projectHash.startsWith(PROJECT_HASH) || window.location.hash.startsWith(PROJECT_HASH)) {
      const nextState = window.history.state?.devhubProject ? window.history.state : null;
      window.history.replaceState(nextState, '', hash);
    } else {
      window.history.pushState({ devhubProject: true, scrollY: window.scrollY }, '', hash);
    }
    setProjectHash(hash);
  };

  const closeProject = () => {
    setProjectHash('');
    if (window.history.state?.devhubProject) {
      pendingScrollRestoreRef.current =
        typeof window.history.state.scrollY === 'number'
          ? window.history.state.scrollY
          : window.scrollY;
      window.history.back();
    } else {
      // A shared project URL has no previous portfolio entry.
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const { healthMap, wakingAll, pingProjectServer, wakeUpAllServers } =
    useServerHealth(projects);

  const notify = useCallback(
    (
      title: string,
      description?: string,
      variant: ToastMessage['variant'] = 'success'
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme class & browser theme-color meta
  useEffect(() => {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (theme === 'dark') {
      root.classList.add('dark');
      meta?.setAttribute('content', '#0a101e');
    } else {
      root.classList.remove('dark');
      meta?.setAttribute('content', '#f5f7fb');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  // Persist viewMode
  useEffect(() => {
    try {
      localStorage.setItem(MODE_KEY, viewMode);
    } catch {
      // Ignore
    }
  }, [viewMode]);

  // Persist language
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang]);

  // Global keyboard shortcuts: Ctrl+K (Command Palette), Ctrl+Shift+E (Admin Manager), 1-4 (Sections)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || adminOpen || resumeOpen || selectedProjectId) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      if (commandOpen) return;
      if (mod && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setEditTarget(null);
        setAdminOpen((prev) => !prev);
        return;
      }

      const tag = document.activeElement?.tagName;
      if (
        !mod &&
        !e.altKey &&
        tag !== 'INPUT' &&
        tag !== 'TEXTAREA' &&
        tag !== 'SELECT' &&
        viewMode === 'portfolio'
      ) {
        const sectionMap: Record<string, string> = {
          '1': 'projects',
          '2': 'research',
          '3': 'skills',
          '4': 'contact',
        };
        const targetId = sectionMap[e.key];
        if (targetId) {
          document.getElementById(targetId)?.scrollIntoView();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, adminOpen, commandOpen, resumeOpen, selectedProjectId]);

  const handleCopyText = useCallback(
    async (label: string, value: string) => {
      try {
        await navigator.clipboard.writeText(value);
        notify(
          lang === 'vi' ? `Đã sao chép ${label}` : `Copied ${label}`,
          value,
          'success'
        );
      } catch {
        notify(label, value, 'info');
      }
    },
    [notify, lang]
  );

  const handleRefreshGitHub = useCallback(async () => {
    const result = await syncFromGitHub(true);
    if (result.ok) {
      notify(
        lang === 'vi' ? 'Đồng bộ GitHub thành công' : 'GitHub Synced',
        lang === 'vi'
          ? `Đã cập nhật ${result.count} kho mã nguồn từ @${PROFILE_CONFIG.githubUsername}`
          : `Fetched ${result.count} repositories from @${PROFILE_CONFIG.githubUsername}`
      );
    } else {
      notify(
        lang === 'vi' ? 'Đang dùng dữ liệu dự phòng' : 'Using saved repository data',
        lang === 'vi' ? `Đã tải ${result.count} kho mã nguồn` : `${result.count} repositories loaded`,
        'warning'
      );
    }
  }, [syncFromGitHub, notify, lang]);

  const handlePingSingle = useCallback(
    async (project: DevHubProject) => {
      const result = await pingProjectServer(project);
      if (result.ok) {
        notify(
          result.state === 'online'
            ? lang === 'vi'
              ? `${project.title} đang hoạt động`
              : `${project.title} is reachable`
            : lang === 'vi'
              ? `Đã gửi yêu cầu tới ${project.title}`
              : `Request sent to ${project.title}`,
          result.httpStatus ? 'HTTP ' + result.httpStatus : lang === 'vi'
            ? `${result.latencyMs}ms · Kiểm tra trình duyệt (no-cors)`
            : `${result.latencyMs}ms · Browser check (no-cors)`,
          'success'
        );
      } else {
        notify(
          lang === 'vi'
            ? `${project.title} chưa phản hồi`
            : `${project.title} unreachable`,
          result.httpStatus ? 'HTTP ' + result.httpStatus : project.serverType === 'render'
            ? lang === 'vi'
              ? 'Container Render có thể đang khởi động (~20–40 giây)'
              : 'Render container may still be spinning up (~20–40s)'
            : lang === 'vi'
              ? 'Kết nối bị hết thời gian hoặc bị chặn mạng'
              : 'Request timed out or blocked by network',
          'warning'
        );
      }
    },
    [pingProjectServer, notify, lang]
  );

  const handleWakeAll = useCallback(async () => {
    notify(
      lang === 'vi'
        ? 'Đang gửi yêu cầu kiểm tra các dịch vụ'
        : 'Checking all unique service endpoints',
      undefined,
      'info'
    );
    const res = await wakeUpAllServers();
    notify(
      lang === 'vi' ? 'Hoàn tất kiểm tra dịch vụ' : 'Service checks complete',
      lang === 'vi'
        ? `${res.responded}/${res.total} dịch vụ đã nhận phản hồi kết nối (no-cors)`
        : `${res.responded}/${res.total} endpoints responded to browser check (no-cors)`
    );
  }, [wakeUpAllServers, notify, lang]);

  const handleFilterBySkill = useCallback((skill: string) => {
    setActiveTab('all');
    setSearchQuery(skill);
    setCatalogVersion(version => version + 1);
    requestAnimationFrame(() => document.getElementById('projects')?.scrollIntoView());
  }, []);

  const visibleProjects = useMemo(
    () => projects.filter((p) => !p.hidden),
    [projects]
  );

  const changeMode = (mode: ViewMode) => {
    pendingScrollRestoreRef.current = null;
    setProjectHash('');
    setViewMode(mode);
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const syncLabel = syncSource === 'fallback'
    ? (lang === 'vi' ? 'Danh sách dự phòng' : 'Bundled list')
    : syncSource === 'cached'
      ? (lang === 'vi' ? 'Bản đã lưu' : 'Cached')
      : 'GitHub';
  const syncTime = lastSyncedAt && new Date(lastSyncedAt).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-GB', {
    dateStyle: 'short', timeStyle: 'short',
  });

  const tResearch = UI_DICT[lang].research;
  const tSkills = UI_DICT[lang].skills;
  const tContact = UI_DICT[lang].contact;
  const tFooter = UI_DICT[lang].footer;

  const researchIcons = [BrainCircuit, Award, GraduationCap];
  const skillIcons = [Code2, BrainCircuit, Cloud];

  return (
    <div id="top" className="min-h-screen bg-[#f5f7fb] text-slate-900 dark:bg-[#0a101e] dark:text-slate-100">
      <a
        href="#main-content"
        className="no-print sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-xl focus:bg-blue-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        {lang === 'vi' ? 'Bỏ qua tới nội dung chính' : 'Skip to main content'}
      </a>
      <Navbar
        viewMode={viewMode}
        onChangeViewMode={changeMode}
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onOpenCommandPalette={() => setCommandOpen(true)}
      />

      {/* Main Content Container (max-w-7xl mx-auto) */}
      <main id="main-content" className="page-width no-print relative pb-10">
        {viewMode === 'portfolio' ? (
          <>
            {/* BENTO HERO SECTION */}
            <BentoHero
              lang={lang}
              onCopyEmail={handleCopyText}
              onOpenResume={() => setResumeOpen(true)}
            />

            {/* 01 · SELECTED WORKS (#projects) */}
            <ProjectCommandCenter
              key={catalogVersion}
              projects={projects}
              lang={lang}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              healthMap={healthMap}
              onPingServer={handlePingSingle}
              onOpenDetail={openProject}
            />

            <div className="mt-14 grid gap-12 border-t border-slate-200 pt-12 dark:border-white/10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
              <section id="research" className="scroll-mt-24">
                <h2 className="section-heading">{tResearch.title}</h2>
                <ol className="mt-6">
                  {tResearch.items.map((item, i) => {
                    const Icon = researchIcons[i];
                    return (
                      <li key={item.role} className="relative flex gap-4 pb-7 last:pb-0">
                        {i < tResearch.items.length - 1 && <span className="absolute bottom-0 left-[19px] top-10 w-px bg-slate-200 dark:bg-white/10" />}
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300">
                          <Icon size={19} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                            <h3 className="text-base font-bold tracking-tight">{item.role}</h3>
                            <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">{item.period}</span>
                          </div>
                          <p className="mt-1 text-[13px] font-medium text-blue-700 dark:text-blue-300">{item.org}</p>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{item.summary} {item.bullets.join(' ')}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
              <section id="skills" className="scroll-mt-24">
                <h2 className="section-heading">{tSkills.title}</h2>
                <div className="mt-6 space-y-7">
                  {tSkills.groups.map((group, i) => {
                    const Icon = skillIcons[i];
                    return (
                      <div key={group.title}>
                        <h3 className="flex items-center gap-2 text-[15px] font-semibold">
                          <Icon size={18} className="text-blue-500" />{group.title}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {group.items.map(skill => (
                            <button key={skill} type="button" className="tech-token !px-3 !py-2 !text-[13px]"
                              title={(lang === 'vi' ? 'Xem dự án dùng ' : 'Projects using ') + skill}
                              onClick={() => handleFilterBySkill(skill)}>{skill}</button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <section id="contact" className="project-card mt-14 grid scroll-mt-24 items-center gap-8 p-6 sm:p-8 lg:grid-cols-[1.25fr_1fr]">
              <div>
                <h2 className="section-heading">{tContact.title}</h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{tContact.desc}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a href={'mailto:' + PROFILE_CONFIG.email} className="gemini-btn-primary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold">
                    <Mail size={16} />{tContact.sendMailBtn}
                  </a>
                  <button type="button" className="filter-chip" onClick={() => setResumeOpen(true)}>
                    <FileText size={16} />{tContact.openResumeBtn}
                  </button>
                  <a href={PROFILE_CONFIG.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium hover:text-blue-500">
                    <Github size={16} />GitHub<ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
              <div className="min-w-0 divide-y divide-slate-200 dark:divide-white/10">
                {[[tContact.primaryEmailLabel, PROFILE_CONFIG.email],[tContact.academicEmailLabel, PROFILE_CONFIG.academicEmail]].map(([label, email]) => (
                  <div key={email} className="flex items-center justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                      <a href={'mailto:' + email} className="mt-1 block break-all text-sm font-medium hover:underline">{email}</a>
                    </div>
                    <button
                      type="button"
                      className="nav-button shrink-0"
                      aria-label={tContact.copyBtn + ' ' + label}
                      title={copiedContactEmail === email ? UI_DICT[lang].hero.copiedEmail : tContact.copyBtn}
                      onClick={() => {
                        handleCopyText(label, email);
                        setCopiedContactEmail(email);
                        if (copiedContactTimerRef.current) window.clearTimeout(copiedContactTimerRef.current);
                        copiedContactTimerRef.current = window.setTimeout(() => {
                          setCopiedContactEmail(null);
                          copiedContactTimerRef.current = null;
                        }, 1800);
                      }}
                    >
                      {copiedContactEmail === email ? (
                        <Check size={16} className="text-emerald-500" />
                      ) : (
                        <Copy size={16} />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : (
          <LauncherDashboard
            syncLabel={[syncLabel, syncTime].filter(Boolean).join(' · ')}
            projects={projects}
            lang={lang}
            healthMap={healthMap}
            wakingAll={wakingAll}
            syncingGitHub={syncingGitHub}
            onPingServer={handlePingSingle}
            onWakeAllServers={handleWakeAll}
            onRefreshGitHub={handleRefreshGitHub}
            onOpenDetail={openProject}
            onOpenCommandPalette={() => setCommandOpen(true)}
            onOpenAdmin={() => {
              setEditTarget(null);
              setAdminOpen(true);
            }}
          />
        )}

        {/* Footer */}
        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400 sm:flex-row">
          <div>
            © {new Date().getFullYear()}{' '}
            <span className="font-bold text-blue-600 dark:text-blue-400">
              {PROFILE_CONFIG.fullName}
            </span>{' '}
            · VNU-HUS · K69
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px]">
            {viewMode === 'portfolio' && <span>{tFooter.keysHint} ·</span>}
            <span>Ctrl+K</span>
            <button
              type="button"
              onClick={() => {
                setEditTarget(null);
                setAdminOpen(true);
              }}
              title={tFooter.manageTooltip}
              aria-label={tFooter.manageTooltip}
              className="rounded-lg p-1.5 text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/15"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </footer>
      </main>

      {/* Modals & Drawers */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        projects={projects}
        lang={lang}
        viewMode={viewMode}
        theme={theme}
        onOpenDetail={openProject}
        onToggleViewMode={() =>
          changeMode(viewMode === 'portfolio' ? 'launcher' : 'portfolio')
        }
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onToggleLang={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
        onOpenResume={() => setResumeOpen(true)}
        onWakeAllServers={handleWakeAll}
        onOpenAdmin={() => {
          setEditTarget(null);
          setAdminOpen(true);
        }}
      />

      <ProjectDetailModal
        project={selectedProject}
        lang={lang}
        health={selectedProject ? healthMap[selectedProject.id] : undefined}
        onClose={closeProject}
        onPingServer={handlePingSingle}
        onEditProject={viewMode === 'launcher' ? (p) => {
          closeProject();
          setEditTarget(p);
          setAdminOpen(true);
        } : undefined}
      />

      <AdminManagerModal
        open={adminOpen}
        lang={lang}
        onClose={() => {
          setAdminOpen(false);
          setEditTarget(null);
        }}
        projects={projects}
        config={config}
        hasLocalEdits={hasLocalEdits}
        initialEditProject={editTarget}
        onToggleVisibility={toggleVisibility}
        onTogglePin={togglePin}
        onSaveProject={addOrUpdateProject}
        onDeleteCustomProject={deleteCustomProject}
        onResetDefault={resetToDefault}
        onNotify={notify}
      />

      <ResumeModal
        open={resumeOpen}
        lang={lang}
        onClose={() => setResumeOpen(false)}
        featuredProjects={visibleProjects}
      />

      <div className="no-print">
        <ToastStack lang={lang} toasts={toasts} onDismiss={dismissToast} />
      </div>
    </div>
  );
}

export default App;
