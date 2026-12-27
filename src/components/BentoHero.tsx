import { ArrowDown, Check, FileText, Github, Mail, MapPin } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { UI_DICT } from '../data/i18n';
import { PROFILE_CONFIG as profile } from '../data/profileConfig';
import type { Language } from '../types/project';

interface BentoHeroProps {
  lang: Language;
  onCopyEmail: (label: string, value: string) => void;
  onOpenResume: () => void;
}

export function BentoHero({ lang, onCopyEmail, onOpenResume }: BentoHeroProps) {
  const t = UI_DICT[lang].hero;
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = () => {
    onCopyEmail('email', profile.email);
    setCopiedEmail(true);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
      copyTimerRef.current = null;
    }, 1800);
  };

  return (
    <section aria-labelledby="profile-heading" className="profile-hero">
      <img src="/hanoi-twilight.webp" className="hero-scenery" alt="" />
      <div className="relative z-10 max-w-[590px]">
        <div className="flex items-center gap-3.5">
          <img
            src={profile.avatarUrl}
            alt={profile.fullName}
            width="72"
            height="72"
            className="h-16 w-16 rounded-full border-2 border-white/70 object-cover object-[50%_22%] shadow-lg sm:h-[72px] sm:w-[72px]"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-200 sm:text-[13px]">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_9px_#34d39988]" />
              {t.statusBadge}
            </div>
            <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="font-mono text-xs text-slate-300 hover:text-white">
              {profile.handle}
            </a>
          </div>
        </div>
        <h1 id="profile-heading" className="mt-5 text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1.12] tracking-[-.045em] text-white">
          {profile.fullName}
        </h1>
        <p className="mt-2 text-base font-semibold tracking-tight text-blue-200 sm:text-xl">{t.roleSubtitle}</p>
        <p className="mt-3 max-w-[525px] text-[14px] leading-[1.65] text-slate-200 sm:text-[15px]">
          {t.positioning}
        </p>
        <div className="hero-actions mt-6 flex flex-wrap items-center gap-2.5">
          <a href="#projects" className="gemini-btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold sm:px-5">
            {t.ctaPrimary}<ArrowDown size={16} />
          </a>
          <button type="button" onClick={onOpenResume} className="hero-action px-4" aria-label={t.ctaResume}>
            <FileText size={16} /><span className="hidden min-[420px]:inline">{t.ctaResume}</span><span className="min-[420px]:hidden">CV</span>
          </button>
          <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="hero-action w-11" aria-label="GitHub" title="GitHub">
            <Github size={18} />
          </a>
          <button type="button" className="hero-action w-11"
            title={copiedEmail ? t.copiedEmail : t.ctaCopyEmail}
            aria-label={copiedEmail ? t.copiedEmail : t.ctaCopyEmail}
            onClick={handleCopy}>
            {copiedEmail ? <Check size={18} className="text-emerald-300" /> : <Mail size={18} />}
          </button>
        </div>
      </div>
      <span className="hero-location">
        <MapPin size={14} /> {t.location}
      </span>
    </section>
  );
}
