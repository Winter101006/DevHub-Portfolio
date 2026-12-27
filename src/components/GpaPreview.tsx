import { Calculator } from 'lucide-react';
import { useState } from 'react';
import type { Language } from '../types/project';

const TOTAL_CREDITS = 129;

export function GpaPreview({ lang }: { lang: Language }) {
  const [earned, setEarned] = useState(60);
  const [current, setCurrent] = useState(320);
  const [target, setTarget] = useState(340);
  const vi = lang === 'vi';
  const remaining = TOTAL_CREDITS - earned;
  // Use hundredths to avoid rounding an exact threshold up by a point.
  const needed = Math.max(0, Math.ceil((target * TOTAL_CREDITS - current * earned) / remaining));
  const format = (points: number) => (points / 100).toLocaleString(vi ? 'vi-VN' : 'en-US', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const fields = [
    { label: vi ? 'Tín chỉ đã tích lũy' : 'Credits completed', value: earned, change: setEarned,
      min: 1, max: TOTAL_CREDITS - 1, display: earned + ' / ' + TOTAL_CREDITS },
    { label: vi ? 'CPA hiện tại' : 'Current GPA', value: current, change: setCurrent,
      min: 0, max: 400, display: format(current) },
    { label: vi ? 'CPA mục tiêu' : 'Target GPA', value: target, change: setTarget,
      min: 0, max: 400, display: format(target) },
  ];

  return (
    <section aria-labelledby="planner-title" className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-400/20 dark:bg-blue-400/[.06] sm:p-5">
      <h3 id="planner-title" className="flex items-center gap-2 font-bold text-blue-800 dark:text-blue-200">
        <Calculator size={18} />{vi ? 'Thử mô phỏng CPA' : 'Try the GPA planner'}
      </h3>
      <p className="mb-4 mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        {vi ? 'Ví dụ theo thang 4, tính theo tín chỉ và chưa tính học cải thiện.' : 'Sample weighted averages on a 4.0 scale, excluding retakes.'}
      </p>
      <div className="grid gap-x-5 gap-y-2 sm:grid-cols-3">
        {fields.map(field => (
          <label key={field.label} className="min-w-0 text-xs font-medium text-slate-700 dark:text-slate-200">
            <span className="flex flex-wrap items-baseline justify-between gap-x-2">
              {field.label}
              <span aria-hidden="true" className="font-mono font-bold text-blue-700 dark:text-blue-200">{field.display}</span>
            </span>
            <input type="range" min={field.min} max={field.max} value={field.value} aria-valuetext={field.display}
              onChange={e => field.change(e.currentTarget.valueAsNumber)}
              className="block h-8 w-full cursor-pointer accent-blue-600 dark:accent-blue-400" />
          </label>
        ))}
      </div>
      <div role="status" aria-atomic="true" className="mt-2 rounded-xl bg-white px-4 py-3 text-sm text-slate-700 dark:bg-[#0e192e] dark:text-slate-200">
        {needed > 400 ? (
          vi ? 'Ngay cả khi đạt 4,00 cho mọi tín chỉ còn lại, bạn vẫn cần học cải thiện hoặc hạ mục tiêu.'
            : 'Even a 4.00 in every remaining credit falls short. Consider retakes or a lower target.'
        ) : (
          <>
            {vi ? `Điểm trung bình cần đạt cho ${remaining} tín chỉ còn lại:`
              : `Required average across the remaining ${remaining} credit${remaining === 1 ? '' : 's'}:`}{' '}
            <strong className="ml-1 inline-block font-mono text-lg text-blue-700 dark:text-blue-300">{format(needed)} / 4</strong>
          </>
        )}
      </div>
    </section>
  );
}
