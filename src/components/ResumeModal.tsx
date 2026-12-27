import { Github, Mail, MapPin, Printer, X } from 'lucide-react';
import { localizeProject, UI_DICT } from '../data/i18n';
import { PROFILE_CONFIG } from '../data/profileConfig';
import { DEFAULT_PROJECTS_CONFIG } from '../data/projectsConfig';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';
import type { DevHubProject, Language } from '../types/project';
import { hasValidLiveUrl, isSpecificRepoUrl } from '../utils/text';

interface ResumeModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  featuredProjects: DevHubProject[];
}

const GPA_PROJECT = 'gpa-huan';
const SEMEVAL_PROJECT = 'semeval-2027-task3';
const GALLSTONE_PROJECT = 'uci-gallstone-ml-classification';

const sectionHeadingClass = 'mb-2 border-b border-slate-200 pb-1.5 text-xs font-bold uppercase tracking-wider text-blue-800 dark:border-slate-700 dark:text-blue-200 print:mb-1 print:pb-1 print:text-[9pt]';
const entryHeadingClass = 'text-sm font-semibold text-slate-900 dark:text-slate-50 print:text-[10.5pt]';
const linkClass = 'font-medium text-blue-700 underline decoration-blue-700/30 underline-offset-2 hover:decoration-current focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-blue-300 dark:decoration-blue-300/40 print:!text-[#1e40af]';

function projectKey(project: DevHubProject) {
  return (project.repoName || project.id).toLowerCase();
}

function projectSummary(project: DevHubProject, lang: Language) {
  const original = [...DEFAULT_PROJECTS_CONFIG.pinnedProjects, ...DEFAULT_PROJECTS_CONFIG.customProjects]
    .find(entry => entry.id === project.id);
  if (original && project.tagline === original.tagline && project.overview === original.overview) {
    if (project.id === 'GPA-Huan') {
      return lang === 'vi'
        ? 'Xây dựng bản đồ 61 học phần và bộ mô phỏng CPA cho 129 tín chỉ. Kết hợp tìm kiếm theo mã môn với Gemini embeddings để trợ lý học tập trả lời kèm nguồn.'
        : 'Mapped 61 courses and built a GPA planner for 129 credits. Combined course-code matching and Gemini embeddings to answer curriculum questions with source citations.';
    }
    if (project.id === 'custom-hanoi-explorer') {
      return lang === 'vi'
        ? 'Chuẩn hóa dữ liệu của 1.691 địa điểm tại 12 quận. Kết hợp tìm kiếm ngữ nghĩa với bộ lọc khu vực và ngân sách để gợi ý địa điểm từ câu hỏi tiếng Việt.'
        : 'Normalized 1,691 places across 12 districts. Combined semantic search with area and budget filters to recommend places from Vietnamese queries.';
    }
  }
  const localized = localizeProject(project, lang);
  return localized.tagline || localized.overview;
}

export function ResumeModal({ open, lang, onClose, featuredProjects }: ResumeModalProps) {
  const dialogRef = useModalFocusTrap<HTMLDivElement>({ open, onClose });

  if (!open) return null;

  const isVietnamese = lang === 'vi';
  const { hero, research, skills } = UI_DICT[lang];
  const semEval = research.items.find((item) => item.org.includes('SemEval-2027'));
  const visibleProjects = featuredProjects.filter((project) => !project.hidden);
  const semEvalRepo = visibleProjects.find((project) => projectKey(project) === SEMEVAL_PROJECT)?.githubUrl;
  const gallstoneRepo = visibleProjects.find((project) => projectKey(project) === GALLSTONE_PROJECT)?.githubUrl;
  const selectedProjects = visibleProjects
    .filter((project) => {
      const key = projectKey(project);
      return project.pinned && key !== SEMEVAL_PROJECT && key !== GALLSTONE_PROJECT;
    })
    .sort((a, b) => Number(projectKey(b) === GPA_PROJECT) - Number(projectKey(a) === GPA_PROJECT))
    .slice(0, 3)
    .map(project => ({ ...localizeProject(project, lang), summary: projectSummary(project, lang) }));

  return (
    <div
      className="resume-print-modal-wrapper fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-2 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-modal-title"
        tabIndex={-1}
        className="resume-print-sheet animate-scale-in flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl outline-none dark:border-slate-700 dark:bg-[#0e1a30]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="no-print flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5 dark:border-slate-700 sm:px-6">
          <span id="resume-modal-title" className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isVietnamese ? 'Hồ sơ ứng tuyển' : 'Résumé'}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-blue-700 px-3 text-xs font-semibold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:bg-blue-300 dark:text-slate-950 dark:hover:bg-blue-200"
            >
              <Printer aria-hidden="true" className="h-4 w-4" />
              {isVietnamese ? 'In / Lưu PDF' : 'Print / Save PDF'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isVietnamese ? 'Đóng hồ sơ' : 'Close résumé'}
              className="inline-flex size-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>

        <article className="resume-print-body min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-6 text-[13px] leading-normal text-slate-700 dark:text-slate-300 sm:px-9 sm:py-7 print:space-y-6 print:text-[10.5pt] print:!text-slate-700">
          <header className="resume-print-card">
            <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-950 dark:text-slate-50 sm:text-3xl print:text-[24pt]">
              {PROFILE_CONFIG.fullName}
            </h1>
            <p className="mt-1 text-sm font-medium text-blue-800 dark:text-blue-200 print:text-[11pt]">
              {isVietnamese ? 'Phát triển phần mềm · Học máy và NLP' : 'Software Engineering · Machine Learning and NLP'}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs print:text-[9pt]">
              <a href={`mailto:${PROFILE_CONFIG.email}`} className={`inline-flex items-center gap-1.5 ${linkClass}`}>
                <Mail aria-hidden="true" className="size-3.5 print:hidden" />
                {PROFILE_CONFIG.email}
              </a>
              <a href={PROFILE_CONFIG.githubUrl} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-1.5 ${linkClass}`}>
                <Github aria-hidden="true" className="size-3.5 print:hidden" />
                {PROFILE_CONFIG.githubUrl.replace(/^https:\/\//, '')}
              </a>
              <span className="inline-flex items-center gap-1.5">
                <MapPin aria-hidden="true" className="size-3.5 text-slate-500 dark:text-slate-400 print:hidden" />
                {hero.location}
              </span>
            </div>
          </header>

          <section className="resume-print-card">
            <h2 className={sectionHeadingClass}>{isVietnamese ? 'Học vấn' : 'Education'}</h2>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <h3 className={entryHeadingClass}>
                {isVietnamese ? 'Khoa học Máy tính và Thông tin (K69)' : 'B.Sc. in Computer and Information Science (K69)'}
              </h3>
              <span className="text-xs tabular-nums text-slate-600 dark:text-slate-300 print:text-[9pt]">2024–2028</span>
            </div>
            <p className="mt-0.5">
              {isVietnamese ? PROFILE_CONFIG.university : 'VNU University of Science (VNU-HUS)'}
            </p>
            <p className="mt-0.5">
              {isVietnamese ? 'Sinh viên năm 3 · GPA học kỳ 4: 3,48/4,0' : 'Third-year student · Semester 4 GPA: 3.48/4.0'}
            </p>
            <p className="mt-0.5">
              {isVietnamese ? 'Thành viên Ban Học thuật và Dự án, Câu lạc bộ Toán Tin (HAMIC).' : 'Academic and Projects Committee member, Mathematics and Informatics Club (HAMIC).'}
            </p>
          </section>

          <section className="resume-print-card">
            <h2 className={sectionHeadingClass}>{isVietnamese ? 'Nghiên cứu và hoạt động nhóm' : 'Research and leadership'}</h2>
            <div className="space-y-2.5 print:space-y-2">
              {semEval && (
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <h3 className={entryHeadingClass}>SemEval-2027 Task 3</h3>
                    {semEvalRepo && isSpecificRepoUrl(semEvalRepo) && (
                      <a href={semEvalRepo} target="_blank" rel="noreferrer" aria-label="SemEval-2027 Task 3 · GitHub" className={`text-xs ${linkClass}`}>
                        GitHub
                      </a>
                    )}
                  </div>
                  <p className="mt-0.5">{semEval.summary}</p>
                  {semEval.bullets.slice(0, 2).map((bullet) => (
                    <p key={bullet} className="mt-0.5">{bullet}</p>
                  ))}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className={entryHeadingClass}>
                    {isVietnamese ? 'UCI Gallstone · Trưởng nhóm' : 'UCI Gallstone · Team Lead'}
                  </h3>
                  {gallstoneRepo && isSpecificRepoUrl(gallstoneRepo) && (
                    <a href={gallstoneRepo} target="_blank" rel="noreferrer" aria-label="UCI Gallstone · GitHub" className={`text-xs ${linkClass}`}>
                      GitHub
                    </a>
                  )}
                </div>
                <p className="mt-0.5">
                  {isVietnamese
                    ? 'Dẫn dắt nhóm ba thành viên trong bài tập lớn môn Học máy, kiểm tra dữ liệu, triển khai K-NN và tổng hợp báo cáo thực nghiệm.'
                    : 'Led a three-person machine learning course project, audited the dataset, implemented K-NN, and compiled the experimental report.'}
                </p>
              </div>
            </div>
          </section>

          {selectedProjects.length > 0 && (
            <section>
              <h2 className={sectionHeadingClass}>{isVietnamese ? 'Dự án tiêu biểu' : 'Selected projects'}</h2>
              <div className="space-y-2.5 print:space-y-2">
                {selectedProjects.map((project) => {
                  const hasDemo = hasValidLiveUrl(project.liveUrl);
                  const hasRepo = isSpecificRepoUrl(project.githubUrl);

                  return (
                    <div key={project.id} className="resume-print-card">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <h3 className={entryHeadingClass}>{project.title}</h3>
                        {(hasDemo || hasRepo) && (
                          <div className="flex flex-wrap gap-x-3 text-xs print:text-[9pt]">
                            {hasDemo && (
                              <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} · Demo`} className={linkClass}>
                                Demo
                              </a>
                            )}
                            {hasRepo && (
                              <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} · GitHub`} className={linkClass}>
                                GitHub
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                      <p className="mt-0.5">{project.summary}</p>
                      {project.techStack.length > 0 && (
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 print:text-[9pt]">
                          {project.techStack.slice(0, 4).join(' · ')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <section className="resume-print-card">
            <h2 className={sectionHeadingClass}>{isVietnamese ? 'Kỹ năng kỹ thuật' : 'Technical skills'}</h2>
            <dl className="space-y-1.5 print:space-y-1">
              {skills.groups.map((group) => (
                <div key={group.title} className="grid gap-x-3 gap-y-0.5 sm:grid-cols-[11rem_minmax(0,1fr)] print:grid-cols-[11rem_minmax(0,1fr)]">
                  <dt className="font-semibold text-slate-900 dark:text-slate-100 print:!text-slate-900">{group.title}</dt>
                  <dd>{group.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </section>
        </article>
      </div>
    </div>
  );
}
