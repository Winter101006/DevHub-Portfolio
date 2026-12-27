import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { Language, ToastMessage } from '../types/project';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
  lang?: Language;
}

export function ToastStack({ toasts, onDismiss, lang = 'vi' }: ToastStackProps) {
  const latest = toasts[toasts.length - 1];

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[70] ml-auto flex w-full max-w-sm flex-col gap-2 px-4 sm:right-4 sm:left-auto sm:px-0">
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {latest && <span key={latest.id}>{latest.title}{latest.description ? `. ${latest.description}` : ''}</span>}
      </div>
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'warning' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
          ) : toast.variant === 'info' ? (
            <Info className="h-4 w-4 shrink-0 text-indigo-500" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          );

        return (
          <div
            key={toast.id}
            className="pointer-events-auto motion-safe:animate-fade-up flex items-start gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 shadow-xl backdrop-blur-md dark:border-white/15 dark:bg-[#111a2a]/95"
          >
            <div aria-hidden="true" className="mt-0.5">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label={lang === 'vi' ? 'Đóng thông báo' : 'Dismiss notification'}
              className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
