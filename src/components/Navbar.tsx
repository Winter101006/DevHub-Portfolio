import { ArrowLeft, ChevronDown, LayoutGrid, Menu, Moon, Search, Sun, Terminal, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
  viewMode, onChangeViewMode, lang, onChangeLang, theme, onToggleTheme, onOpenCommandPalette,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const t = UI_DICT[lang].nav;
  const portfolio = viewMode === 'portfolio';
  const sections = [
    ['projects', t.projects],
    ['research', t.research],
    ['skills', t.skills],
    ['contact', t.contact],
  ];

  useEffect(() => {
    if (!portfolio) {
      setActiveSection('');
      return;
    }
    const ids = ['projects', 'research', 'skills', 'contact'];
    const updateActive = () => {
      if (window.scrollY < 160) {
        setActiveSection('');
        return;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        setActiveSection('contact');
        return;
      }
      const offset = 130;
      let current = '';
      let bestTop = -Infinity;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= offset) {
          if (top > bestTop + 8) {
            bestTop = top;
            current = id;
          } else if (Math.abs(top - bestTop) <= 8 && window.location.hash === '#' + id) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    window.addEventListener('hashchange', updateActive);
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
      window.removeEventListener('hashchange', updateActive);
    };
  }, [portfolio]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const closeWithEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const desktop = matchMedia('(min-width: 1024px)');
    const closeMenu = () => setMenuOpen(false);
    desktop.addEventListener('change', closeMenu);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeWithEscape);
    return () => {
      desktop.removeEventListener('change', closeMenu);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeWithEscape);
    };
  }, [menuOpen]);

  const links = sections.map(([id, label]) => {
    const active = activeSection === id;
    return (
      <a
        key={id}
        href={'#' + id}
        aria-current={active ? 'location' : undefined}
        onClick={() => setMenuOpen(false)}
        className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
          active
            ? 'bg-blue-500/10 text-blue-700 dark:bg-blue-400/15 dark:text-blue-300'
            : 'text-slate-600 hover:bg-blue-500/10 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-300'
        }`}
      >
        {label}
      </a>
    );
  });

  const switchMode = (
    <button type="button" className="launcher-switch" onClick={() => {
      setMenuOpen(false);
      onChangeViewMode(portfolio ? 'launcher' : 'portfolio');
    }}>
      {portfolio ? <LayoutGrid size={16} /> : <ArrowLeft size={16} />}
      {portfolio ? t.launcherMode : t.portfolioMode}
    </button>
  );

  return (
    <header ref={header} className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl dark:border-white/[.075] dark:bg-[#0a101e]/95">
      <div className="page-width flex h-16 items-center justify-between gap-2 sm:h-[72px]">
        <a
          href="#top"
          className="flex items-center gap-2.5 font-bold tracking-tight"
          onClick={(e) => {
            setMenuOpen(false);
            if (!portfolio) {
              e.preventDefault();
              onChangeViewMode('portfolio');
            }
          }}
        >
          <span className="grid h-9 w-9 place-items-center rounded-[11px] bg-blue-600 text-white shadow-sm">
            <Terminal size={21} strokeWidth={2.6} />
          </span>
          <span className="whitespace-nowrap text-lg">Huân<span className="text-blue-600 dark:text-blue-400">.dev</span></span>
        </a>
        {portfolio && (
          <nav aria-label={lang === 'vi' ? 'Điều hướng chính' : 'Main navigation'} className="hidden items-center lg:flex xl:gap-2">
            {links}
          </nav>
        )}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button type="button" className="nav-button" title={t.searchTitle} aria-label={t.searchTitle}
            onClick={() => { setMenuOpen(false); onOpenCommandPalette(); }}>
            <Search size={17} /><kbd className="hidden font-sans text-xs xl:inline">Ctrl K</kbd>
          </button>
          <button type="button" className="nav-button" onClick={onToggleTheme} aria-label={t.themeToggle} title={t.themeToggle}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <label className="nav-button relative cursor-pointer font-semibold uppercase">
            {lang}<ChevronDown size={13} />
            <select value={lang} aria-label={lang === 'vi' ? 'Ngôn ngữ' : 'Language'}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0" onChange={e => onChangeLang(e.target.value as Language)}>
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>
          </label>
          <div className="ml-2 hidden lg:block">{switchMode}</div>
          <button ref={menuButton} type="button" className="nav-button lg:!hidden" aria-label={menuOpen ? t.closeMenu : t.openMenu}
            aria-expanded={menuOpen} aria-controls="mobile-navigation" onClick={() => setMenuOpen(value => !value)}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="mobile-navigation" className="absolute inset-x-0 top-full grid gap-2 border-b border-slate-200 bg-white p-4 shadow-xl dark:border-white/10 dark:bg-[#101929] lg:hidden">
          {portfolio && <div className="grid grid-cols-2">{links}</div>}
          {switchMode}
        </nav>
      )}
    </header>
  );
}
