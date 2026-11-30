import { Command, Menu, Moon, Search, Sparkles, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { UI_DICT } from '../data/i18n';
import type { Language, ViewMode } from '../types/project';

interface NavbarProps {
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenCommandPalette: () => void;
}

export function Navbar({
  viewMode,
  onChangeViewMode,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  onOpenCommandPalette,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = UI_DICT[lang].nav;

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    if (viewMode !== 'portfolio') {
      onChangeViewMode('portfolio');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const navSections = [
    { id: 'projects', label: t.projects },
    { id: 'research', label: t.research },
    { id: 'skills', label: t.skills },
    { id: 'contact', label: t.contact },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-indigo-100/80 bg-white/90 backdrop-blur-xl dark:border-indigo-500/15 dark:bg-[#0E1322]/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3.5 sm:px-6">
        {/* Left: Brand Identity */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group flex min-w-0 items-center gap-2.5 text-left"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-500 to-purple-600 text-xs font-bold text-white shadow-md shadow-indigo-500/20 transition-transform duration-200 group-hover:scale-105 sm:h-9 sm:w-9">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-base">
                Phạm Ngọc Huân
              </span>
              <span className="hidden rounded-full border border-indigo-200/80 bg-indigo-50/90 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300 xl:inline-block">
                {t.badge}
              </span>
            </div>
            <div className="hidden truncate text-[11px] font-medium text-slate-500 dark:text-slate-400 xl:block">
              AI/NLP &amp; Full-Stack Engineer
            </div>
          </div>
        </button>

        {/* Center: Desktop Smooth Scroll Navigation */}
        {viewMode === 'portfolio' && (
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 rounded-2xl border border-indigo-100/80 bg-slate-50/80 p-1 dark:border-indigo-500/15 dark:bg-[#131B2E]/80 lg:flex"
          >
            {navSections.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-white hover:text-indigo-600 hover:shadow-sm dark:text-slate-300 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
              >
                {sec.label}
              </button>
            ))}
          </nav>
        )}

        {/* Right Desktop Controls (>= lg) */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <div className="inline-flex items-center rounded-xl border border-indigo-100 bg-slate-100/90 p-1 dark:border-indigo-500/20 dark:bg-[#131B2E]">
            <button
              type="button"
              onClick={() => onChangeViewMode('portfolio')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                viewMode === 'portfolio'
                  ? 'gemini-btn-primary'
                  : 'text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300'
              }`}
            >
              {t.portfolioMode}
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('launcher')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                viewMode === 'launcher'
                  ? 'gemini-btn-primary'
                  : 'text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300'
              }`}
            >
              {t.launcherMode}
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            title={t.searchTitle}
            aria-label={t.searchTitle}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-100 bg-white px-3 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 dark:border-indigo-500/20 dark:bg-[#131B2E] dark:text-slate-300 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
          >
            <Command className="h-3.5 w-3.5 text-indigo-500" />
            <span>Ctrl+K</span>
          </button>

          <div
            className="inline-flex h-9 items-center rounded-xl border border-indigo-100 bg-white p-1 text-xs font-bold shadow-sm dark:border-indigo-500/20 dark:bg-[#131B2E]"
            role="group"
            aria-label="Language Switcher"
          >
            <button
              type="button"
              onClick={() => onChangeLang('vi')}
              className={`rounded-lg px-2 py-0.5 transition ${
                lang === 'vi'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300'
              }`}
            >
              VI
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`rounded-lg px-2 py-0.5 transition ${
                lang === 'en'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={t.themeToggle}
            title={t.themeToggle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-white text-slate-600 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 dark:border-indigo-500/20 dark:bg-[#131B2E] dark:text-slate-300 dark:hover:border-indigo-400/40"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>
        </div>

        {/* Right Mobile / Tablet Compact Controls (< lg): Search + Menu only (fits cleanly down to 320px) */}
        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenCommandPalette();
            }}
            aria-label={t.searchTitle}
            title={t.searchTitle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-white text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 dark:border-indigo-500/20 dark:bg-[#131B2E] dark:text-slate-200"
          >
            <Search className="h-4 w-4 text-indigo-500" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-100 bg-white text-slate-700 shadow-sm transition hover:border-indigo-300 hover:text-indigo-600 dark:border-indigo-500/20 dark:bg-[#131B2E] dark:text-slate-200"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer (< lg) */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-panel"
          className="border-t border-indigo-100/80 bg-white/95 px-4 py-4 shadow-xl backdrop-blur-xl dark:border-indigo-500/15 dark:bg-[#0E1322]/98 lg:hidden"
        >
          <div className="mx-auto max-w-xl space-y-4">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-indigo-100 bg-slate-100/90 p-1 dark:border-indigo-500/20 dark:bg-[#131B2E]">
              <button
                type="button"
                onClick={() => {
                  onChangeViewMode('portfolio');
                  setMobileMenuOpen(false);
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                  viewMode === 'portfolio'
                    ? 'gemini-btn-primary'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.portfolioMode}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChangeViewMode('launcher');
                  setMobileMenuOpen(false);
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition-all ${
                  viewMode === 'launcher'
                    ? 'gemini-btn-primary'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.launcherMode}
              </button>
            </div>

            {/* Section Links */}
            <nav aria-label="Mobile sections" className="grid grid-cols-2 gap-2">
              {navSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="rounded-xl border border-indigo-100/80 bg-slate-50/80 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-indigo-500/15 dark:bg-white/[0.03] dark:text-slate-200"
                >
                  {sec.label}
                </button>
              ))}
            </nav>

            {/* Preferences Row: Language + Theme */}
            <div className="flex items-center justify-between gap-2 border-t border-indigo-100/80 pt-3 dark:border-indigo-500/15">
              <div
                className="inline-flex items-center rounded-xl border border-indigo-100 bg-slate-50 p-1 text-xs font-bold dark:border-indigo-500/20 dark:bg-[#131B2E]"
                role="group"
                aria-label="Language Switcher"
              >
                <button
                  type="button"
                  onClick={() => onChangeLang('vi')}
                  className={`rounded-lg px-3 py-1 transition ${
                    lang === 'vi'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Tiếng Việt
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLang('en')}
                  className={`rounded-lg px-3 py-1 transition ${
                    lang === 'en'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  English
                </button>
              </div>

              <button
                type="button"
                onClick={onToggleTheme}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-indigo-100 bg-slate-50 px-3 text-xs font-semibold text-slate-700 dark:border-indigo-500/20 dark:bg-[#131B2E] dark:text-slate-200"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span>{lang === 'vi' ? 'Sáng' : 'Light'}</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-indigo-600" />
                    <span>{lang === 'vi' ? 'Tối' : 'Dark'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
