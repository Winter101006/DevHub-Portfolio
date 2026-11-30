import type {
  CategoryId,
  DevHubProject,
  Language,
  ProjectConfigEntry,
  ProjectMetric,
} from '../types/project';
import { DEFAULT_PROJECTS_CONFIG } from './projectsConfig';

interface ProjectTranslation {
  title: string;
  tagline: string;
  overview: string;
  technicalHighlights: string[];
  architectureSummary?: string;
  metrics?: ProjectMetric[];
}

export const PROJECT_EN_TRANSLATIONS: Record<string, ProjectTranslation> = {
  'SemEval-2027-Task3': {
    title: 'SemEval-2027 Task 3 Pipeline',
    tagline:
      'Diachronic Lexical Semantic Change Detection for Swedish corpora using BGE-M3 Embeddings and Graph Label Propagation.',
    overview:
      'Addresses diachronic lexical semantic shift across historical Swedish corpora. Directly designed the multi-layer BGE-M3 embedding pipeline, semantic similarity graph, and Leave-One-Lemma-Out (LOLO) cross-validation protocol, achieving 0.87+ F1 on Task 1a.',
    technicalHighlights: [
      'Dense contextual representation extraction via BGE-M3 with Layer Fusion and ±1 neighboring context token window expansion.',
      'Cross-period semantic similarity graph construction paired with Graph Label Propagation to cluster and quantify sense shift (0.87+ F1 on Task 1a under LOLO CV).',
      'Rigorous Leave-One-Lemma-Out (LOLO) cross-validation protocol preventing target lemma leakage during hyperparameter optimization.',
    ],
    architectureSummary:
      'Diachronic Swedish Corpora → BGE-M3 Layer Fusion Embeddings → Similarity Graph → Graph Label Propagation → Leave-One-Lemma-Out CV',
    metrics: [
      { label: 'Task 1a (LOLO CV)', value: '0.87+ F1' },
      { label: 'Embeddings', value: 'BGE-M3' },
      { label: 'Algorithm', value: 'Label Propagation' },
      { label: 'Validation', value: 'LOLO Cross-Val' },
    ],
  },
  'GPA-Huan': {
    title: 'HUS CS GPA & Curriculum Roadmap',
    tagline:
      'Interactive prerequisite course graph and Hybrid RAG AI academic advisor for VNU-HUS Computer Science students.',
    overview:
      'Digitizes all 61 courses (129 credits under Decision 3568) of Computer & Information Science at VNU-HUS. Built end-to-end: @xyflow/react prerequisite graph, 4.0/10.0 CPA simulator, and FastAPI Hybrid RAG backend over 67 syllabus chunks.',
    technicalHighlights: [
      'Interactive directed graph for 61 courses built with @xyflow/react supporting both Mandatory Prerequisites and Knowledge Graph views.',
      'VNU-compliant 4.0 & 10.0 CPA simulator with semester grade forecasting and compatibility scoring across 6 engineering career tracks.',
      'FastAPI backend powered by Hybrid RAG (3072-dim Gemini Embeddings + BM25 lexical matching) indexed over 67 course syllabus chunks.',
    ],
    architectureSummary:
      'React 19 + TypeScript + @xyflow/react (Vercel) ↔ Python FastAPI + Hybrid RAG (Gemini 3072-dim Embeddings + BM25)',
    metrics: [
      { label: 'Curriculum', value: '61 Courses / 129 Cr' },
      { label: 'RAG Vectors', value: '3072-dim' },
      { label: 'Knowledge Base', value: '67 Chunks' },
      { label: 'Career Tracks', value: '6 Paths' },
    ],
  },
  'finance-pro': {
    title: 'Finance Pro — AI Voice Personal Finance',
    tagline:
      'Mobile-first personal finance app with real-time Vietnamese voice input, live waveform, Gemini AI and cashflow charts.',
    overview:
      'Multi-account personal finance web app (Next.js + Supabase) that logs income/expenses by voice or natural text ("mom gave 75k", "pho 45k"). Engineered the <1ms Vietnamese NLP parser, 60fps RMS audio waveform, PBKDF2-SHA256 auth, and 115 automated tests.',
    technicalHighlights: [
      'Sub-millisecond local Vietnamese parser (k/nghìn/lít/củ/trăm rưỡi slang, "mẹ cho 75k" = income) combined with Gemini under a 2.5s timeout, LRU cache and circuit breaker; Optimistic UI updates instantly.',
      '60fps Web Audio API canvas waveform: flat when silent, amplitude proportional to voice loudness via RMS and an adaptive noise gate.',
      'PBKDF2-HMAC-SHA256 (100k iterations + salt), signed session tokens, XSS sanitization, per-account data isolation (Supabase RLS) and 115 automated test scenarios.',
    ],
    architectureSummary:
      'Next.js 14 (Mobile-First UI) ↔ Gemini AI + Vietnamese NLP Parser ↔ Supabase Auth/PostgreSQL (RLS) with cross-device sync',
    metrics: [
      { label: 'Test Suite', value: '115/115 PASS' },
      { label: 'Voice UI', value: 'RMS 60fps' },
      { label: 'Security', value: 'PBKDF2-SHA256' },
      { label: 'AI Engine', value: 'Gemini + NLP' },
    ],
  },
  'finance-tracker-backend_new': {
    title: 'Personal Finance Tracker',
    tagline:
      'Full-Stack personal finance and 12-month cashflow analytics platform built with Java 21 Spring Boot, Neon PostgreSQL, and Docker.',
    overview:
      'Solves real-time income/expense tracking, budget categorization, and 12-month cashflow visualization. Built the layered MVC/JPA Criteria backend in Java 21 Spring Boot, Neon PostgreSQL schema, JUnit 5 + MockMvc tests, and Docker deployment on Render.',
    technicalHighlights: [
      'Clean layered MVC & RESTful architecture (Controller – Service – Repository – JPA Criteria Specifications) built on Java 21 and Spring Boot.',
      'Cloud persistence with Spring Data JPA + Neon Serverless PostgreSQL and strict Jakarta Bean Validation rules.',
      'Server-side rendered Thymeleaf + Chart.js 4 analytics, multi-stage Dockerfile deployed on Render with active Uptime Monitoring and JUnit 5 + MockMvc tests.',
    ],
    architectureSummary:
      'Thymeleaf + Chart.js UI ↔ Java 21 Spring Boot (JPA Criteria) ↔ Neon Cloud PostgreSQL · Docker on Render + Uptime Monitor',
    metrics: [
      { label: 'Backend', value: 'Java 21 / Spring' },
      { label: 'Database', value: 'Neon PostgreSQL' },
      { label: 'Testing', value: 'JUnit 5 + MockMvc' },
      { label: 'Deploy', value: 'Docker / Render' },
    ],
  },
  Game_Micute: {
    title: 'KawaiiCraft V2.0 — 3D Co-op World',
    tagline:
      '4-season 3D Voxel web game with real-time 2-player Co-op, WebGL-optimized for 60 FPS on integrated-GPU laptops.',
    overview:
      'Browser-native 3D sandbox with three 320×320 worlds and 11 interactive mini-games. Built procedural Canvas textures, InstancedMesh draw-call batching, and 15Hz Firebase RTDB co-op sync, holding steady 60 FPS (measured on desktop Chrome 1080p, laptop iGPU).',
    technicalHighlights: [
      'WebGL/Three.js optimization using procedural HTML5 Canvas textures (36 voxel materials generated in RAM), InstancedMesh, and hidden-face culling — steady 60 FPS measured on desktop Chrome (Intel UHD iGPU laptop, 1080p viewport, 320×320 world).',
      'Real-time 2-player Co-op synchronization over Firebase Realtime Database (15Hz network tickrate paired with 60 FPS client-side Lerp interpolation).',
      '11 interactive mini-games (Hide & Seek, Heart Maze, Swing, Ferris Wheel, 100 HP Arena), Delta Compression world saves, and Web Audio API synth music.',
    ],
    architectureSummary:
      'Three.js + HTML5 Canvas Procedural Engine ↔ Firebase Realtime Database (15Hz Sync + 60FPS Lerp) ↔ Vercel Edge',
    metrics: [
      { label: 'Chrome · iGPU', value: '60 FPS (1080p)' },
      { label: 'World Scale', value: '3 × 320×320' },
      { label: 'Minigames', value: '11 Modes' },
      { label: 'Netcode', value: 'Firebase 15Hz' },
    ],
  },
  'student-productivity-ml': {
    title: 'Student Productivity & Spending ML Pipelines',
    tagline:
      'End-to-End Machine Learning pipelines analyzing student consumption and digital distraction with an interactive Streamlit dashboard.',
    overview:
      'Executes zero-leakage preprocessing, PCA/SVD dimensionality reduction, K-Means/GMM/DBSCAN clustering, and a 7-classifier benchmark across 3.5K–20K student records, reaching ROC-AUC > 0.93 with an interactive Streamlit dashboard.',
    technicalHighlights: [
      'Industrial zero-leakage preprocessing pipeline (Median/Mode imputation, IQR outlier capping, 35-dimensional encoding, and Z-Score standardization).',
      'Dimensionality reduction comparing PCA (90% variance in 23 components) vs TruncatedSVD and clustering across K-Means, GMM (BIC/AIC), and DBSCAN.',
      '7-classifier experimental matrix (SVM, MLP, LogReg, Decision Tree...) with overfitting regularization (ROC-AUC > 0.93) and Ridge regression analysis.',
    ],
    architectureSummary:
      'Raw Behavioral Datasets → Zero-Leakage Preprocessing → PCA/SVD + K-Means/GMM → 7-Classifier Benchmark & Ridge Regression → Streamlit App',
    metrics: [
      { label: 'ROC-AUC', value: '> 0.93' },
      { label: 'Dataset', value: '3.5K – 20K rows' },
      { label: 'Benchmark', value: '7 Classifiers' },
      { label: 'Dashboard', value: 'Streamlit' },
    ],
  },
  'custom-hanoi-explorer': {
    title: 'Hanoi Explorer AI Chatbot',
    tagline:
      'Conversational RAG AI assistant recommending 1,360+ attractions, dining spots, and cultural landmarks in Hanoi.',
    overview:
      'Applies Retrieval-Augmented Generation (RAG) with ChromaDB vector search and MiniLM-L12-v2 multilingual embeddings to recommend Hanoi destinations filtered by district, budget, and opening hours.',
    technicalHighlights: [
      'ChromaDB vector database indexing semantic embeddings for over 1,360 cultural, dining, and entertainment venues across Hanoi.',
      'Multilingual query encoding via paraphrase-multilingual-MiniLM-L12-v2 supporting accented/unaccented Vietnamese and English queries.',
      'Pre-filtering by district, budget, and opening hours prior to LLM synthesis to minimize hallucinated locations.',
    ],
    architectureSummary:
      'User Query → MiniLM-L12-v2 Multilingual Encoder → ChromaDB Vector Search (1,360+ Places) + Metadata Filter → LLM Synthesis → Web UI',
    metrics: [
      { label: 'Knowledge Base', value: '1,360+ Places' },
      { label: 'Vector DB', value: 'ChromaDB' },
      { label: 'Embedding', value: 'MiniLM-L12-v2' },
      { label: 'Architecture', value: 'Hybrid RAG' },
    ],
  },
  'custom-nutrition-ai': {
    title: 'Student Nutrition & Calorie AI Tracker',
    tagline:
      'Smart nutrition tracker computing BMI/BMR/TDEE indices and parsing Vietnamese meals into macros via LLM.',
    overview:
      'Streamlines daily energy and macro tracking for students using a standardized Vietnamese food database, parsing natural-language meal logs via LLM into calories and Protein–Carb–Fat targets.',
    technicalHighlights: [
      'Medical-grade biometric calculation engine (BMI, Mifflin-St Jeor BMR, activity-adjusted TDEE) with dynamic macro split targets.',
      'Standardized nutritional database tailored for Vietnamese dishes (Pho, Bun Cha, Com Tam...) mapped to practical serving units.',
      'LLM Structured Output pipeline converting free-text meal descriptions into structured nutritional JSON and daily caloric balance alerts.',
    ],
    architectureSummary:
      'Web Tracker UI → Biometric Engine (BMI/BMR/TDEE) + Vietnamese Food DB → LLM Structured Meal Parser → Macro Analytics Dashboard',
    metrics: [
      { label: 'Biometrics', value: 'BMI/BMR/TDEE' },
      { label: 'Database', value: 'VN Food DB' },
      { label: 'AI Engine', value: 'LLM Parser' },
      { label: 'Analytics', value: 'Macro Ratios' },
    ],
  },
};

const DEFAULT_VI_LOOKUP: Record<string, ProjectConfigEntry> = (() => {
  const map: Record<string, ProjectConfigEntry> = {};
  for (const entry of [
    ...DEFAULT_PROJECTS_CONFIG.pinnedProjects,
    ...DEFAULT_PROJECTS_CONFIG.customProjects,
  ]) {
    map[entry.id] = entry;
    if (entry.repoName) {
      map[entry.repoName] = entry;
    }
  }
  return map;
})();

/**
 * Localizes a project into EN while preserving any field that the user has
 * locally customized inside Manage Hub (avoiding stale EN overwrites).
 */
export function localizeProject(project: DevHubProject, lang: Language): DevHubProject {
  if (lang === 'vi') return project;

  const key =
    PROJECT_EN_TRANSLATIONS[project.id]
      ? project.id
      : project.repoName && PROJECT_EN_TRANSLATIONS[project.repoName]
        ? project.repoName
        : null;

  if (!key) return project;

  const en = PROJECT_EN_TRANSLATIONS[key];
  const baseVi = DEFAULT_VI_LOOKUP[key];

  const isUnmodified = <T,>(current: T, baseline: T | undefined) => {
    if (baseline === undefined) return true;
    return JSON.stringify(current) === JSON.stringify(baseline);
  };

  return {
    ...project,
    title: isUnmodified(project.title, baseVi?.title) ? en.title : project.title,
    tagline: isUnmodified(project.tagline, baseVi?.tagline) ? en.tagline : project.tagline,
    overview: isUnmodified(project.overview, baseVi?.overview) ? en.overview : project.overview,
    technicalHighlights: isUnmodified(
      project.technicalHighlights,
      baseVi?.technicalHighlights
    )
      ? en.technicalHighlights
      : project.technicalHighlights,
    architectureSummary:
      en.architectureSummary &&
      isUnmodified(project.architectureSummary, baseVi?.architectureSummary)
        ? en.architectureSummary
        : project.architectureSummary,
    metrics:
      en.metrics && isUnmodified(project.metrics, baseVi?.metrics)
        ? en.metrics
        : project.metrics,
  };
}

export function getCategoryLabel(category: CategoryId, lang: Language): string {
  if (lang === 'en') {
    switch (category) {
      case 'ai-ds':
        return 'AI & NLP Research';
      case 'study-life':
        return 'Full-Stack Web';
      case 'game-creative':
        return 'Interactive & 3D';
      default:
        return 'Systems & Utils';
    }
  }
  switch (category) {
    case 'ai-ds':
      return 'AI & NLP Research';
    case 'study-life':
      return 'Full-Stack Web';
    case 'game-creative':
      return 'Interactive & 3D';
    default:
      return 'Thư viện & Khác';
  }
}

export const UI_DICT = {
  vi: {
    nav: {
      badge: 'CS @ VNU-HUS',
      projects: 'Dự án',
      research: 'Nghiên cứu',
      skills: 'Kỹ năng',
      contact: 'Liên hệ',
      portfolioMode: 'Portfolio',
      launcherMode: 'Dev Launcher',
      searchTitle: 'Tìm kiếm nhanh (Ctrl + K)',
      themeToggle: 'Chuyển giao diện Sáng / Tối',
      openMenu: 'Mở menu điều hướng',
      closeMenu: 'Đóng menu điều hướng',
    },
    hero: {
      statusBadge: 'Tìm kiếm cơ hội Thực tập AI/ML & Full-Stack (2026–2027)',
      roleSubtitle: 'Sinh viên KHMT (K69) · ĐH Khoa học Tự nhiên – ĐHQGHN',
      location: 'Hà Nội, Việt Nam',
      positioning:
        'Xây dựng hệ thống phần mềm end-to-end từ nghiên cứu NLP/ML (SemEval-2027, Hybrid RAG) đến sản phẩm Full-Stack & Cloud (Next.js, React, Spring Boot, FastAPI, PostgreSQL).',
      ctaPrimary: 'Xem dự án',
      ctaResume: 'Xem CV',
      ctaGithub: 'GitHub',
      ctaCopyEmail: 'Sao chép Email',
      copiedEmail: 'Đã sao chép',
    },
    projects: {
      eyebrow: '01 · DỰ ÁN & CASE STUDY',
      title: 'Dự Án Tiêu Biểu & Hệ Thống Đã Triển Khai',
      subtitle:
        'Ba dự án trọng điểm đặt lên đầu kèm bằng chứng đo lường, theo sau là danh mục đầy đủ các hệ thống AI/NLP, Full-Stack và 3D Web.',
      featuredHeading: '3 Dự án tiêu biểu',
      moreHeading: 'Các dự án khác',
      filters: {
        all: 'Tất cả',
        'ai-ds': 'AI & NLP Research',
        'study-life': 'Full-Stack Web',
        'game-creative': 'Interactive & 3D',
        others: 'Khác',
      },
      searchPlaceholder: 'Lọc theo tên dự án hoặc công nghệ...',
      liveDemo: 'Mở demo',
      sourceCode: 'Mã nguồn',
      archDetails: 'Xem chi tiết',
      detailsShort: 'Chi tiết',
      statusUnchecked: 'Chưa kiểm tra',
      statusChecking: 'Đang kiểm tra...',
      statusWaking: 'Đang gửi yêu cầu...',
      statusRequestSent: 'Đã gửi yêu cầu',
      statusOnline: 'Đang hoạt động',
      statusUnreachable: 'Không phản hồi',
      statusResearch: 'Mã nguồn / Nghiên cứu',
      tableProject: 'Dự án & Định vị',
      tableDomain: 'Lĩnh vực',
      tableStack: 'Tech Stack',
      tableStatus: 'Trạng thái',
      tableActions: 'Thao tác',
      emptyTitle: 'Không tìm thấy dự án phù hợp',
      emptyDesc: 'Hãy thử chọn danh mục khác hoặc xóa từ khóa tìm kiếm.',
      resetBtn: 'Xem tất cả dự án',
    },
    research: {
      eyebrow: '02 · NGHIÊN CỨU & HÀNH TRÌNH',
      title: 'Nghiên Cứu Khoa Học & Đào Tạo',
      items: [
        {
          period: '2026 – 2027',
          role: 'Nghiên cứu viên Sinh viên (NCKH NLP)',
          org: 'SemEval-2027 Task 3 · Trường ĐH Khoa học Tự nhiên (VNU-HUS)',
          summary:
            'Nghiên cứu bài toán Phát hiện biến đổi ngữ nghĩa từ vựng đa thời kỳ (Diachronic Lexical Semantic Change Detection) trên kho ngữ liệu lịch sử tiếng Thụy Điển.',
          bullets: [
            'Thiết kế pipeline trích xuất biểu diễn ngữ cảnh bằng mô hình đa ngữ BGE-M3 kết hợp kỹ thuật Layer Fusion.',
            'Áp dụng thuật toán Graph Label Propagation trên đồ thị tương đồng ngữ nghĩa và kiểm định chéo Leave-One-Lemma-Out (đạt 0.87+ F1 ở Task 1a).',
            'Giảng viên & Cố vấn hướng dẫn: Cô Hà Mỹ Linh và anh Cao Hải An.',
          ],
        },
        {
          period: '2024 – Hiện tại',
          role: 'Thành viên Ban Học thuật & Dự án',
          org: 'Câu lạc bộ Toán Tin (HAMIC) · Khoa Toán - Cơ - Tin học, VNU-HUS',
          summary:
            'Tham gia sinh hoạt học thuật, trao đổi giải thuật, trí tuệ nhân tạo và phát triển các sản phẩm phần mềm phục vụ sinh viên trong khoa.',
          bullets: [
            'Xây dựng công cụ HUS CS GPA & Curriculum Roadmap hỗ trợ sinh viên K69 tra cứu cây môn học tiên quyết và mô phỏng CPA.',
            'Thực hành xây dựng các pipeline Học máy, RAG Chatbot và ứng dụng Web Full-Stack.',
          ],
        },
        {
          period: '2024 – 2028',
          role: 'Cử nhân Khoa học Máy tính & Thông tin (K69)',
          org: 'Trường Đại học Khoa học Tự nhiên – ĐHQGHN (VNU-HUS)',
          summary:
            'Chương trình đào tạo chuẩn QĐ 3568/QĐ-ĐHKHTN (129 tín chỉ), tập trung chuyên sâu vào Trí tuệ nhân tạo, Học máy và Kỹ nghệ phần mềm.',
          bullets: [
            'Các học phần cốt lõi: Cấu trúc dữ liệu & Giải thuật, Trí tuệ nhân tạo, Học máy, Mạng máy tính, Kiến trúc máy tính, Lập trình hướng đối tượng.',
          ],
        },
      ],
    },
    skills: {
      eyebrow: '03 · NĂNG LỰC CÔNG NGHỆ',
      title: 'Tech Arsenal & Công Cụ Phát Triển',
      groups: [
        {
          title: 'Ngôn ngữ Lập trình',
          subtitle: 'Nền tảng thuật toán, xử lý dữ liệu và phát triển hệ thống',
          items: ['Python', 'Java 21', 'TypeScript / JavaScript', 'C / C++', 'SQL'],
        },
        {
          title: 'AI, Machine Learning & NLP',
          subtitle: 'Huấn luyện mô hình, nhúng vector ngữ nghĩa và hệ thống RAG',
          items: [
            'PyTorch',
            'scikit-learn',
            'BGE-M3 / Sentence-Transformers',
            'ChromaDB (Vector RAG)',
            'Gemini Embeddings',
            'Pandas & NumPy',
            'OpenCV',
          ],
        },
        {
          title: 'Full-Stack Web & Cloud Infrastructure',
          subtitle: 'Thiết kế REST API, giao diện tương tác và triển khai đám mây',
          items: [
            'Next.js 14',
            'Spring Boot',
            'FastAPI',
            'React 19 / Vite',
            'Tailwind CSS',
            'Three.js & HTML5 Canvas',
            'Streamlit',
            'PostgreSQL (Neon / Supabase)',
            'Firebase RTDB',
            'Docker',
            'Vercel & Render',
          ],
        },
      ],
    },
    contact: {
      eyebrow: '04 · LIÊN HỆ & KẾT NỐI',
      title: 'Sẵn Sàng Cho Các Cơ Hội Thực Tập & Hợp Tác Kỹ Thuật',
      desc: 'Tôi đang tìm kiếm cơ hội Thực tập sinh AI/ML Engineer hoặc Full-Stack Developer tại Hà Nội. Hãy liên hệ qua Email hoặc GitHub để trao đổi thêm.',
      primaryEmailLabel: 'Email liên hệ',
      academicEmailLabel: 'Email học thuật (VNU-HUS)',
      copyBtn: 'Sao chép',
      sendMailBtn: 'Gửi Email trực tiếp',
      openResumeBtn: 'Xem CV',
    },
    footer: {
      rights: 'Thiết kế theo phong cách Minimalist Engineering.',
      manageTooltip: 'Quản trị Hub (Ctrl + Shift + E)',
      keysHint: 'Phím 1–4',
    },
    drawer: {
      close: 'Đóng',
      taglineLabel: '01 · Tóm tắt định vị',
      overviewLabel: '02 · Bài toán & giải pháp thực tế',
      archLabel: '03 · Luồng kiến trúc hệ thống (Data & System Pipeline)',
      highlightsLabel: '04 · Điểm nhấn kỹ thuật & thuật toán',
      techLabel: '05 · Công nghệ sử dụng',
      pingBtn: 'Kiểm tra kết nối',
      editBtn: 'Chỉnh sửa dự án',
      githubBtn: 'Mã nguồn GitHub',
      liveBtn: 'Mở demo',
    },
    launcher: {
      eyebrow: 'PERSONAL COMMAND CENTER',
      title: 'Dev Launcher & Trạm Vận Hành',
      desc: 'Tìm nhanh dự án, mở ứng dụng hay dùng, theo dõi trạng thái kiểm tra endpoint (Vercel, Render, Neon DB) và quản trị danh mục.',
      quickSearchPlaceholder: 'Tìm nhanh ứng dụng, repo hoặc công nghệ...',
      frequentTitle: 'Mở thường xuyên',
      wakeAllBtn: 'Kiểm tra tất cả dịch vụ',
      wakingAllBtn: 'Đang kiểm tra...',
      syncGithubBtn: 'Đồng bộ GitHub',
      manageHubBtn: 'Manage Hub',
      healthSectionTitle: 'Bảng dịch vụ & Endpoints',
      healthNote:
        'Kiểm tra từ trình duyệt dùng chế độ no-cors nên chỉ xác nhận đã gửi yêu cầu tới host, không đọc được mã HTTP.',
      colService: 'Dịch vụ',
      colPlatform: 'Nền tảng',
      colEndpoint: 'Endpoint URL',
      colStatus: 'Trạng thái',
      colActions: 'Thao tác',
      openApp: 'Mở demo',
      pingNow: 'Kiểm tra',
      consolesTitle: 'Cloud & Admin Consoles',
      reposTitle: 'Tất cả dự án & GitHub Repositories',
      detailsBtn: 'Chi tiết →',
    },
  },
  en: {
    nav: {
      badge: 'CS @ VNU-HUS',
      projects: 'Projects',
      research: 'Research',
      skills: 'Tech Stack',
      contact: 'Contact',
      portfolioMode: 'Portfolio',
      launcherMode: 'Dev Launcher',
      searchTitle: 'Quick Command Palette (Ctrl + K)',
      themeToggle: 'Toggle Light / Dark Theme',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    hero: {
      statusBadge: 'Open for AI/ML & Full-Stack Internships (2026–2027)',
      roleSubtitle: 'CS Undergraduate (K69) · VNU University of Science (VNU-HUS)',
      location: 'Hanoi, Vietnam',
      positioning:
        'Building end-to-end software systems from NLP/ML research (SemEval-2027, Hybrid RAG) to production Full-Stack & Cloud apps (Next.js, React, Spring Boot, FastAPI, PostgreSQL).',
      ctaPrimary: 'View Projects',
      ctaResume: 'View Resume',
      ctaGithub: 'GitHub',
      ctaCopyEmail: 'Copy Email',
      copiedEmail: 'Copied',
    },
    projects: {
      eyebrow: '01 · SELECTED WORKS',
      title: 'Featured Case Studies & Systems',
      subtitle:
        'Three flagship case studies highlighted with concrete metrics up front, followed by the full catalog across AI/NLP, Full-Stack Web, and 3D.',
      featuredHeading: 'Top 3 Flagship Case Studies',
      moreHeading: 'More Engineering Projects',
      filters: {
        all: 'All',
        'ai-ds': 'AI & NLP Research',
        'study-life': 'Full-Stack Web',
        'game-creative': 'Interactive & 3D',
        others: 'Others',
      },
      searchPlaceholder: 'Filter by project name or technology...',
      liveDemo: 'Live Demo',
      sourceCode: 'Source Code',
      archDetails: 'Case Study',
      detailsShort: 'Details',
      statusUnchecked: 'Not checked',
      statusChecking: 'Checking...',
      statusWaking: 'Sending request...',
      statusRequestSent: 'Request sent',
      statusOnline: 'Reachable',
      statusUnreachable: 'Unreachable',
      statusResearch: 'Research / Repo',
      tableProject: 'Project & Summary',
      tableDomain: 'Domain',
      tableStack: 'Tech Stack',
      tableStatus: 'Status',
      tableActions: 'Actions',
      emptyTitle: 'No matching projects found',
      emptyDesc: 'Try selecting a different category filter or clearing your search query.',
      resetBtn: 'Show all projects',
    },
    research: {
      eyebrow: '02 · RESEARCH & EXPERIENCE',
      title: 'Scientific Research & Academic Background',
      items: [
        {
          period: '2026 – 2027',
          role: 'Undergraduate NLP Researcher',
          org: 'SemEval-2027 Task 3 · VNU University of Science (VNU-HUS)',
          summary:
            'Investigating Diachronic Lexical Semantic Change Detection across historical Swedish corpora.',
          bullets: [
            'Engineered contextual token representation extraction using multilingual BGE-M3 embeddings with multi-layer fusion.',
            'Applied Graph Label Propagation over semantic similarity graphs with strict Leave-One-Lemma-Out cross-validation (reaching 0.87+ F1 on Task 1a).',
            'Advised by Lecturer Ha My Linh and Mentor Cao Hai An.',
          ],
        },
        {
          period: '2024 – Present',
          role: 'Core Member — Academic & Software Division',
          org: 'HAMIC (Mathematics & Informatics Club) · VNU-HUS',
          summary:
            'Participating in algorithmic seminars, applied AI/ML study groups, and building practical software utilities for students.',
          bullets: [
            'Developed the HUS CS GPA & Curriculum Roadmap platform for K69 students to visualize course prerequisites and simulate CPA trajectories.',
            'Built end-to-end Machine Learning pipelines, RAG Chatbots, and cloud-hosted web applications.',
          ],
        },
        {
          period: '2024 – 2028',
          role: 'B.Sc. in Computer & Information Science (Cohort K69)',
          org: 'VNU University of Science (VNU-HUS), Hanoi',
          summary:
            '129-credit Honours Curriculum (Decision 3568) specializing in Artificial Intelligence, Machine Learning, and Software Engineering.',
          bullets: [
            'Core coursework: Data Structures & Algorithms, Artificial Intelligence, Machine Learning, Computer Networks, Computer Architecture, Object-Oriented Programming.',
          ],
        },
      ],
    },
    skills: {
      eyebrow: '03 · TECH ARSENAL',
      title: 'Engineering Stack & Tools',
      groups: [
        {
          title: 'Programming Languages',
          subtitle: 'Core foundations for algorithms, data pipelines, and backend services',
          items: ['Python', 'Java 21', 'TypeScript / JavaScript', 'C / C++', 'SQL'],
        },
        {
          title: 'AI, Machine Learning & NLP',
          subtitle: 'Model training, dense semantic embeddings, and RAG architectures',
          items: [
            'PyTorch',
            'scikit-learn',
            'BGE-M3 / Sentence-Transformers',
            'ChromaDB (Vector RAG)',
            'Gemini Embeddings',
            'Pandas & NumPy',
            'OpenCV',
          ],
        },
        {
          title: 'Full-Stack Web & Cloud Infrastructure',
          subtitle: 'RESTful APIs, interactive frontends, and cloud deployments',
          items: [
            'Next.js 14',
            'Spring Boot',
            'FastAPI',
            'React 19 / Vite',
            'Tailwind CSS',
            'Three.js & HTML5 Canvas',
            'Streamlit',
            'PostgreSQL (Neon / Supabase)',
            'Firebase RTDB',
            'Docker',
            'Vercel & Render',
          ],
        },
      ],
    },
    contact: {
      eyebrow: '04 · CONTACT',
      title: 'Open for Internship & Engineering Opportunities',
      desc: 'I am actively seeking AI/ML Engineer and Full-Stack Software Engineering internship opportunities in Hanoi. Reach out directly via email or GitHub.',
      primaryEmailLabel: 'Contact Email',
      academicEmailLabel: 'University Email (VNU-HUS)',
      copyBtn: 'Copy',
      sendMailBtn: 'Send Direct Email',
      openResumeBtn: 'View Resume',
    },
    footer: {
      rights: 'Minimalist Engineering Portfolio.',
      manageTooltip: 'Manage Hub (Ctrl + Shift + E)',
      keysHint: 'Keys 1–4',
    },
    drawer: {
      close: 'Close',
      taglineLabel: '01 · Executive summary',
      overviewLabel: '02 · Problem & real-world solution',
      archLabel: '03 · System architecture & data pipeline',
      highlightsLabel: '04 · Technical highlights & algorithms',
      techLabel: '05 · Technology stack',
      pingBtn: 'Check endpoint',
      editBtn: 'Edit Project',
      githubBtn: 'Source Code',
      liveBtn: 'Live Demo',
    },
    launcher: {
      eyebrow: 'PERSONAL COMMAND CENTER',
      title: 'Dev Launcher & Operations Console',
      desc: 'Fast project search, frequently opened apps, honest browser endpoint checks (Vercel, Render, Neon DB), and repository management.',
      quickSearchPlaceholder: 'Search apps, repositories, or stack...',
      frequentTitle: 'Frequently Opened',
      wakeAllBtn: 'Check All Services',
      wakingAllBtn: 'Checking...',
      syncGithubBtn: 'Sync GitHub',
      manageHubBtn: 'Manage Hub',
      healthSectionTitle: 'Service Endpoints & Status',
      healthNote:
        'Browser pings use no-cors mode and confirm request delivery to the host without reading HTTP status codes.',
      colService: 'Service',
      colPlatform: 'Platform',
      colEndpoint: 'Endpoint URL',
      colStatus: 'Status',
      colActions: 'Actions',
      openApp: 'Open Demo',
      pingNow: 'Check',
      consolesTitle: 'Cloud & Admin Consoles',
      reposTitle: 'All Projects & GitHub Repositories',
      detailsBtn: 'Details →',
    },
  },
} as const;
