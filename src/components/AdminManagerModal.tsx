import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileJson,
  Pin,
  PlusCircle,
  RotateCcw,
  Search,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getCategoryLabel } from '../data/i18n';
import { CATEGORY_LIST, CATEGORY_MAP } from '../data/projectsConfig';
import { useModalFocusTrap } from '../hooks/useModalFocusTrap';
import type {
  CategoryId,
  DevHubProject,
  Language,
  ProjectConfigEntry,
  ProjectMetric,
  ProjectsConfigFile,
  ServerPlatform,
} from '../types/project';
import { detectServerPlatform, matchesSearchQuery } from '../utils/text';
import { ProjectIcon } from './ProjectIcon';

type AdminTab = 'visibility' | 'form' | 'export';

interface AdminManagerModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  projects: DevHubProject[];
  config: ProjectsConfigFile;
  hasLocalEdits: boolean;
  initialEditProject?: DevHubProject | null;
  onToggleVisibility: (identifier: string) => void;
  onTogglePin: (project: DevHubProject) => void;
  onSaveProject: (entry: ProjectConfigEntry, isEditingExisting: boolean) => void;
  onDeleteCustomProject: (id: string) => void;
  onResetDefault: () => void;
  onNotify: (title: string, description?: string) => void;
}

const ICON_OPTIONS = [
  { value: 'brain', label: 'AI / Brain' },
  { value: 'graduation', label: 'Học tập / HUS' },
  { value: 'wallet', label: 'Tài chính' },
  { value: 'gamepad', label: 'Game 3D' },
  { value: 'map', label: 'Bản đồ / Chatbot' },
  { value: 'flask', label: 'Nghiên cứu NLP' },
  { value: 'heart', label: 'Sức khỏe / Dinh dưỡng' },
  { value: 'server', label: 'Backend / API' },
  { value: 'globe', label: 'Web App' },
  { value: 'code', label: 'Thuật toán / Code' },
];

interface FormState {
  id: string;
  repoName?: string;
  title: string;
  category: CategoryId;
  year?: string;
  order?: number;
  architectureSummary?: string;
  metrics?: ProjectMetric[];
  accentColor?: string;
  liveUrl: string;
  githubUrl: string;
  tagline: string;
  overview: string;
  technicalHighlightsText: string;
  techStackText: string;
  serverType: ServerPlatform;
  keepAlive: boolean;
  icon: string;
  pinned: boolean;
}

function emptyFormState(): FormState {
  return {
    id: '',
    title: '',
    category: 'ai-ds',
    year: String(new Date().getFullYear()),
    liveUrl: '',
    githubUrl: '',
    tagline: '',
    overview: '',
    technicalHighlightsText: '',
    techStackText: 'React, TypeScript, Tailwind CSS',
    serverType: 'none',
    keepAlive: false,
    icon: 'globe',
    pinned: false,
  };
}

function projectToFormState(p: DevHubProject): FormState {
  return {
    id: p.id,
    repoName: p.repoName,
    title: p.title,
    category: p.category,
    year: p.year,
    order: p.order,
    architectureSummary: p.architectureSummary,
    metrics: p.metrics ? p.metrics.map((m) => ({ ...m })) : undefined,
    accentColor: p.accentColor,
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
    tagline: p.tagline,
    overview: p.overview,
    technicalHighlightsText: p.technicalHighlights.join('\n'),
    techStackText: p.techStack.join(', '),
    serverType: p.serverType,
    keepAlive: Boolean(p.keepAlive),
    icon: p.icon,
    pinned: p.pinned,
  };
}

export function AdminManagerModal({
  open,
  lang,
  onClose,
  projects,
  config,
  hasLocalEdits,
  initialEditProject,
  onToggleVisibility,
  onTogglePin,
  onSaveProject,
  onDeleteCustomProject,
  onResetDefault,
  onNotify,
}: AdminManagerModalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('visibility');
  const [filterText, setFilterText] = useState('');
  const [editingExisting, setEditingExisting] = useState(false);
  const [form, setForm] = useState<FormState>(emptyFormState);
  const [copiedJson, setCopiedJson] = useState(false);
  const [justSavedInBrowser, setJustSavedInBrowser] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  const dialogRef = useModalFocusTrap<HTMLDivElement>({
    open,
    onClose,
  });

  useEffect(() => {
    if (!open) return;
    setPendingDeleteId(null);
    setConfirmingReset(false);
    setJustSavedInBrowser(false);
    if (initialEditProject) {
      setForm(projectToFormState(initialEditProject));
      setEditingExisting(true);
      setActiveTab('form');
    } else {
      setEditingExisting(false);
      setActiveTab('visibility');
    }
  }, [open, initialEditProject]);

  const filteredManagerList = useMemo(
    () =>
      projects.filter((p) =>
        matchesSearchQuery(filterText, [
          p.title,
          p.repoName,
          p.category,
          ...p.techStack,
        ])
      ),
    [projects, filterText]
  );

  const jsonConfigString = useMemo(
    () => JSON.stringify(config, null, 2),
    [config]
  );

  if (!open) return null;

  const isVi = lang === 'vi';

  const handleStartAddNew = () => {
    setForm(emptyFormState());
    setEditingExisting(false);
    setActiveTab('form');
  };

  const handleEditExisting = (project: DevHubProject) => {
    setForm(projectToFormState(project));
    setEditingExisting(true);
    setActiveTab('form');
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.tagline.trim()) {
      onNotify(
        isVi ? 'Thiếu thông tin bắt buộc' : 'Missing required fields',
        isVi
          ? 'Vui lòng nhập Tên dự án và Tagline.'
          : 'Please enter both Project Title and Tagline.'
      );
      return;
    }

    const generatedId =
      form.id.trim() ||
      `custom-${form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`;

    const techStack = form.techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const technicalHighlights = form.technicalHighlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const liveUrl = form.liveUrl.trim();
    const resolvedServer =
      form.serverType === 'none' && liveUrl
        ? detectServerPlatform(liveUrl)
        : form.serverType;

    // Preserve all non-form metadata (year, order, architectureSummary, metrics, accentColor)
    const entry: ProjectConfigEntry = {
      id: generatedId,
      repoName: form.repoName,
      title: form.title.trim(),
      category: form.category,
      year: form.year,
      order: form.order,
      tagline: form.tagline.trim(),
      overview: form.overview.trim() || form.tagline.trim(),
      technicalHighlights:
        technicalHighlights.length > 0
          ? technicalHighlights
          : ['Cấu hình và triển khai trực tiếp từ DevHub Manage Hub.'],
      architectureSummary: form.architectureSummary,
      metrics: form.metrics,
      techStack: techStack.length > 0 ? techStack : ['Web App'],
      liveUrl,
      githubUrl: form.githubUrl.trim(),
      serverType: resolvedServer,
      keepAlive: form.keepAlive,
      icon: form.icon,
      accentColor: form.accentColor,
      pinned: form.pinned,
    };

    onSaveProject(entry, editingExisting);
    setJustSavedInBrowser(true);
    onNotify(
      editingExisting
        ? isVi
          ? 'Đã lưu trên trình duyệt này'
          : 'Saved in this browser'
        : isVi
          ? 'Đã thêm dự án (lưu trên trình duyệt này)'
          : 'Project added (saved in this browser)',
      isVi
        ? `${entry.title} — mở tab Xuất cấu hình để đưa lên bản công khai.`
        : `${entry.title} — export config JSON to publish publicly.`
    );
    setEditingExisting(false);
    setForm(emptyFormState());
    setActiveTab('visibility');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonConfigString);
      setCopiedJson(true);
      onNotify(
        isVi ? 'Đã sao chép projectsConfig.json' : 'Copied projectsConfig.json',
        isVi
          ? 'Dán đè vào src/data/projectsConfig.json và push lên GitHub để xuất bản.'
          : 'Overwrite src/data/projectsConfig.json and push to publish.'
      );
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      onNotify(
        isVi ? 'Không thể truy cập clipboard' : 'Clipboard unavailable',
        isVi
          ? 'Hãy dùng nút Tải projectsConfig.json.'
          : 'Please use the Download projectsConfig.json button.'
      );
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonConfigString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'projectsConfig.json';
    a.click();
    URL.revokeObjectURL(url);
    onNotify(
      isVi ? 'Đã tải xuống projectsConfig.json' : 'Downloaded projectsConfig.json',
      isVi
        ? 'Chép đè vào src/data/projectsConfig.json rồi push lên GitHub.'
        : 'Replace src/data/projectsConfig.json and push to GitHub.'
    );
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-hub-title"
        tabIndex={-1}
        className="animate-scale-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl outline-none dark:border-white/15 dark:bg-[#0E1322]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 px-5 py-4 dark:border-white/[0.08] sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300">
              <Settings2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="manage-hub-title"
                  className="text-base font-bold text-zinc-900 dark:text-white sm:text-lg"
                >
                  {isVi ? 'Manage Hub — Quản lý dự án' : 'Manage Hub — Project Manager'}
                </h2>
                <kbd className="hidden rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-400 sm:inline">
                  Ctrl+Shift+E
                </kbd>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {isVi
                  ? 'Ẩn/hiện repo, chọn 3 dự án tiêu biểu, sửa nội dung giữ nguyên số liệu & xuất JSON.'
                  : 'Show/hide repos, pin flagship case studies, edit safely without losing metrics & export JSON.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isVi ? 'Đóng Manage Hub' : 'Close Manage Hub'}
            className="rounded-xl p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Local Save Status Banner */}
        {(hasLocalEdits || justSavedInBrowser) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 bg-amber-50/90 px-5 py-2.5 text-xs dark:border-amber-500/20 dark:bg-amber-500/10 sm:px-6">
            <div className="flex items-center gap-2 font-medium text-amber-800 dark:text-amber-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <span>
                {isVi
                  ? 'Đã lưu trên trình duyệt này — xuất projectsConfig.json để cập nhật bản công khai.'
                  : 'Saved in this browser — export projectsConfig.json to publish changes.'}
              </span>
            </div>
            {activeTab !== 'export' && (
              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-amber-500"
              >
                {isVi ? 'Xuất cấu hình' : 'Export Config'}
              </button>
            )}
          </div>
        )}

        {/* Short, Clean Tabs Navigation */}
        <div
          role="tablist"
          className="flex flex-wrap items-center gap-1.5 border-b border-zinc-200/80 bg-zinc-50/70 px-5 py-2.5 dark:border-white/[0.08] dark:bg-[#0B0F19]/60 sm:px-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'visibility'}
            onClick={() => setActiveTab('visibility')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'visibility'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                : 'text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-white/[0.06]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {isVi ? `Danh sách (${projects.length})` : `Projects (${projects.length})`}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'form'}
            onClick={handleStartAddNew}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'form'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                : 'text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-white/[0.06]'
            }`}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            {isVi ? 'Thêm / Sửa' : 'Add / Edit'}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'export'}
            onClick={() => setActiveTab('export')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'export'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950'
                : 'text-zinc-600 hover:bg-zinc-200/60 dark:text-zinc-400 dark:hover:bg-white/[0.06]'
            }`}
          >
            <FileJson className="h-3.5 w-3.5" />
            {isVi ? 'Xuất cấu hình' : 'Export Config'}
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {/* TAB 1: List */}
          {activeTab === 'visibility' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                    placeholder={
                      isVi
                        ? 'Lọc nhanh tên repo GitHub hoặc dự án...'
                        : 'Filter by repository or project name...'
                    }
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2 pl-9 pr-3 text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                  />
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>
                    {isVi ? 'Đang hiện:' : 'Visible:'}{' '}
                    <strong className="text-zinc-900 dark:text-white">
                      {projects.filter((p) => !p.hidden).length}
                    </strong>{' '}
                    / {projects.length}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 dark:divide-white/[0.06] dark:border-white/[0.08]">
                {filteredManagerList.map((project) => {
                  const identifier = project.repoName || project.id;
                  const cat = CATEGORY_MAP[project.category];
                  const isConfirmingDelete = pendingDeleteId === project.id;

                  return (
                    <div
                      key={project.id}
                      className={`flex flex-col justify-between gap-3 p-3.5 transition sm:flex-row sm:items-center ${
                        project.hidden ? 'opacity-55' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <ProjectIcon
                          icon={project.icon}
                          accentColor={project.accentColor}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate text-xs font-bold text-zinc-900 dark:text-white">
                              {project.title}
                            </span>
                            <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:bg-white/[0.06] dark:text-zinc-400">
                              {project.source === 'github'
                                ? 'GitHub'
                                : project.source === 'hybrid'
                                  ? 'GitHub + Config'
                                  : 'Custom'}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${cat.badgeClass}`}
                            >
                              {getCategoryLabel(project.category, lang)}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-zinc-500 dark:text-zinc-400">
                            {project.repoName ? `Repo: ${project.repoName} · ` : ''}
                            {project.liveUrl ||
                              (isVi ? 'Chưa có Live URL' : 'No live URL')}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 self-end sm:shrink-0 sm:self-auto">
                        <button
                          type="button"
                          onClick={() => handleEditExisting(project)}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-200"
                        >
                          <Edit3 className="h-3 w-3" />
                          {isVi ? 'Sửa' : 'Edit'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onTogglePin(project);
                            setJustSavedInBrowser(true);
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                            project.pinned
                              ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-300'
                          }`}
                        >
                          <Pin className="h-3 w-3" />
                          {project.pinned
                            ? isVi
                              ? 'Tiêu biểu'
                              : 'Flagship'
                            : isVi
                              ? 'Ghim'
                              : 'Pin'}
                        </button>

                        {/* Switch On/Off Visibility */}
                        <button
                          type="button"
                          onClick={() => {
                            onToggleVisibility(identifier);
                            setJustSavedInBrowser(true);
                          }}
                          role="switch"
                          aria-checked={!project.hidden}
                          aria-label={
                            project.hidden
                              ? isVi
                                ? `Hiện ${project.title}`
                                : `Show ${project.title}`
                              : isVi
                                ? `Ẩn ${project.title}`
                                : `Hide ${project.title}`
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                            !project.hidden
                              ? 'bg-emerald-500'
                              : 'bg-zinc-300 dark:bg-zinc-700'
                          }`}
                        >
                          <span
                            className={`inline-flex h-4 w-4 transform items-center justify-center rounded-full bg-white shadow transition-transform ${
                              !project.hidden ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          >
                            {!project.hidden ? (
                              <Eye className="h-2.5 w-2.5 text-emerald-600" />
                            ) : (
                              <EyeOff className="h-2.5 w-2.5 text-zinc-500" />
                            )}
                          </span>
                        </button>

                        {/* Delete with Confirmation (only custom standalone projects, tucked at end) */}
                        {project.source === 'custom' && !project.repoName && (
                          isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2 py-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteCustomProject(project.id);
                                  setPendingDeleteId(null);
                                  setJustSavedInBrowser(true);
                                  onNotify(
                                    isVi ? 'Đã xóa dự án tùy chỉnh' : 'Deleted custom project',
                                    project.title
                                  );
                                }}
                                className="rounded bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-rose-500"
                              >
                                {isVi ? 'Xác nhận xóa' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 hover:text-zinc-900 dark:text-zinc-300"
                              >
                                {isVi ? 'Hủy' : 'Cancel'}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(project.id)}
                              aria-label={isVi ? `Xóa ${project.title}` : `Delete ${project.title}`}
                              title={isVi ? 'Xóa dự án tùy chỉnh' : 'Delete custom project'}
                              className="rounded-lg border border-zinc-200 p-1.5 text-zinc-400 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-600 dark:border-white/10 dark:hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: Add / Edit Form */}
          {activeTab === 'form' && (
            <form onSubmit={handleSubmitForm} className="space-y-4">
              {editingExisting && (
                <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3.5 py-2.5 text-xs text-indigo-800 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-200">
                  {isVi
                    ? `Đang chỉnh sửa "${form.title}". Các trường bổ sung ngoài biểu mẫu (số liệu, thứ tự hiển thị, tóm tắt kiến trúc, màu thẻ) sẽ được giữ nguyên an toàn khi lưu.`
                    : `Editing "${form.title}". Additional fields outside this form (metrics, order, architecture summary, accent color) are preserved safely on save.`}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    {isVi ? 'Tên dự án *' : 'Project Title *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="VD: Hanoi Explorer AI Chatbot"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    {isVi ? 'Danh mục' : 'Domain'}
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as CategoryId })
                    }
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                  >
                    {CATEGORY_LIST.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {getCategoryLabel(cat.id, lang)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    {isVi ? 'URL Demo đang chạy (Live Demo)' : 'Running Live Demo URL'}
                  </label>
                  <input
                    type="url"
                    value={form.liveUrl}
                    onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
                    placeholder="https://my-app.vercel.app"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    {isVi ? 'URL Repository cụ thể (GitHub / Colab)' : 'Specific Repository URL'}
                  </label>
                  <input
                    type="url"
                    value={form.githubUrl}
                    onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                    placeholder="https://github.com/Winter101006/repo-name"
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                    {isVi ? 'Nền tảng Hosting' : 'Hosting Platform'}
                  </label>
                  <select
                    value={form.serverType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        serverType: e.target.value as ServerPlatform,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                  >
                    <option value="vercel">Vercel (Edge / Cloud)</option>
                    <option value="render">Render Cloud</option>
                    <option value="streamlit">Streamlit Cloud</option>
                    <option value="static">Static / Other</option>
                    <option value="none">
                      {isVi ? 'Không có bản chạy công khai' : 'No public live URL'}
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                      {isVi ? 'Biểu tượng' : 'Icon'}
                    </label>
                    <select
                      value={form.icon}
                      onChange={(e) => setForm({ ...form, icon: e.target.value })}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                    >
                      {ICON_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                      {isVi ? 'Năm' : 'Year'}
                    </label>
                    <input
                      type="text"
                      value={form.year ?? ''}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                      placeholder="2026"
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  {isVi ? 'Tagline (1 câu định vị ngắn gọn) *' : 'Tagline (1-sentence summary) *'}
                </label>
                <input
                  type="text"
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  {isVi
                    ? 'Overview (Bài toán, phần phụ trách & kết quả)'
                    : 'Overview (Problem, ownership & result)'}
                </label>
                <textarea
                  rows={3}
                  value={form.overview}
                  onChange={(e) => setForm({ ...form, overview: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  {isVi
                    ? 'Điểm nhấn kỹ thuật (mỗi dòng 1 ý)'
                    : 'Technical Highlights (one per line)'}
                </label>
                <textarea
                  rows={3}
                  value={form.technicalHighlightsText}
                  onChange={(e) =>
                    setForm({ ...form, technicalHighlightsText: e.target.value })
                  }
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                  {isVi ? 'Tech Stack (phân cách bằng dấu phẩy)' : 'Tech Stack (comma-separated)'}
                </label>
                <input
                  type="text"
                  value={form.techStackText}
                  onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 font-mono text-xs text-zinc-900 outline-none focus:border-indigo-500 dark:border-white/10 dark:bg-[#0B0F19]/60 dark:text-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    <input
                      type="checkbox"
                      checked={form.pinned}
                      onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                      className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    {isVi ? 'Đặt vào nhóm Tiêu biểu (Flagship)' : 'Feature as Flagship'}
                  </label>

                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    <input
                      type="checkbox"
                      checked={form.keepAlive}
                      onChange={(e) => setForm({ ...form, keepAlive: e.target.checked })}
                      className="h-4 w-4 rounded border-zinc-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    {isVi ? 'Có Uptime Monitor (Render)' : 'Uptime Monitored (Render)'}
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingExisting(false);
                      setForm(emptyFormState());
                      setActiveTab('visibility');
                    }}
                    className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-300"
                  >
                    {isVi ? 'Hủy' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500"
                  >
                    {editingExisting
                      ? isVi
                        ? 'Lưu cập nhật'
                        : 'Save Changes'
                      : isVi
                        ? 'Thêm dự án'
                        : 'Add Project'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: Export Config */}
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-zinc-900 dark:text-white">
                    {isVi ? 'Trạng thái lưu trữ:' : 'Storage status:'}
                  </span>
                  {hasLocalEdits ? (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      {isVi
                        ? 'Đã lưu trên trình duyệt này (chưa xuất bản)'
                        : 'Saved in this browser (unpublished)'}
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {isVi
                        ? 'Đang khớp với src/data/projectsConfig.json'
                        : 'Synced with src/data/projectsConfig.json'}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                  {isVi ? (
                    <>
                      Mọi thay đổi trong Manage Hub được lưu cục bộ trên trình duyệt hiện tại. Để đưa lên bản công khai, tải{' '}
                      <code className="font-mono text-indigo-600 dark:text-indigo-300">
                        projectsConfig.json
                      </code>
                      , chép đè vào{' '}
                      <code className="font-mono text-indigo-600 dark:text-indigo-300">
                        src/data/projectsConfig.json
                      </code>{' '}
                      và đẩy lên GitHub để Vercel tự build lại.
                    </>
                  ) : (
                    <>
                      Edits in Manage Hub are saved locally in this browser. To publish publicly, download{' '}
                      <code className="font-mono text-indigo-600 dark:text-indigo-300">
                        projectsConfig.json
                      </code>
                      , overwrite{' '}
                      <code className="font-mono text-indigo-600 dark:text-indigo-300">
                        src/data/projectsConfig.json
                      </code>{' '}
                      and push to GitHub for Vercel redeploy.
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
                >
                  {copiedJson ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      {isVi ? 'Đã sao chép JSON' : 'Copied JSON'}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {isVi ? 'Sao chép JSON' : 'Copy JSON'}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                >
                  <Download className="h-3.5 w-3.5" />
                  {isVi ? 'Tải projectsConfig.json' : 'Download projectsConfig.json'}
                </button>
              </div>

              <pre className="max-h-72 overflow-auto rounded-2xl border border-zinc-200 bg-zinc-950 p-4 font-mono text-[11px] leading-relaxed text-emerald-300 dark:border-white/10">
                {jsonConfigString}
              </pre>

              {/* Separated Danger / Reset Section with Confirmation Step */}
              {hasLocalEdits && (
                <div className="rounded-2xl border border-rose-200/80 bg-rose-50/60 p-4 dark:border-rose-500/20 dark:bg-rose-500/5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                      <div>
                        <div className="text-xs font-bold text-rose-800 dark:text-rose-200">
                          {isVi
                            ? 'Khôi phục cấu hình gốc từ mã nguồn'
                            : 'Reset browser edits to default config'}
                        </div>
                        <p className="mt-0.5 text-[11px] text-rose-700/80 dark:text-rose-300/80">
                          {isVi
                            ? 'Thao tác này sẽ xóa toàn bộ chỉnh sửa chưa xuất đang lưu trong trình duyệt này.'
                            : 'This discards all unexported edits stored locally in this browser.'}
                        </p>
                      </div>
                    </div>

                    {confirmingReset ? (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmingReset(false)}
                          className="rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:border-white/15 dark:bg-white/[0.06] dark:text-zinc-200"
                        >
                          {isVi ? 'Hủy' : 'Cancel'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onResetDefault();
                            setConfirmingReset(false);
                            setJustSavedInBrowser(false);
                            onNotify(
                              isVi ? 'Đã khôi phục cấu hình gốc' : 'Restored default config',
                              isVi
                                ? 'Đã xóa bộ nhớ tạm localStorage trên trình duyệt này.'
                                : 'Cleared local browser overrides.'
                            );
                          }}
                          className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500"
                        >
                          {isVi ? 'Xác nhận khôi phục' : 'Confirm Reset'}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmingReset(true)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/30 bg-white px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:bg-rose-500/10 dark:text-rose-300"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        {isVi ? 'Khôi phục mặc định' : 'Reset Default'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
