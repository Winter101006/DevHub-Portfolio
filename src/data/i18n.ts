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
  'GPA-Huan': {
    title: 'HUS CIS Academic Navigator',
    tagline: 'Explore prerequisites, plan a semester and see what grades you need to reach your target GPA.',
    overview: 'I built HUS CIS Academic Navigator & AI Advisor (GPA-Huan) for Computer and Information Science students in the K69 cohort at VNU-HUS. Students can check prerequisites across 61 courses before registering, track exam dates and keep a notebook for each course.',
    technicalHighlights: [
      'Switch between formal prerequisites and supporting knowledge links. Filter the graph by degree requirement and completion status.',
      'Model cumulative GPA on 4- and 10-point scales, solve for a graduation target and plan semesters 6 through 8.',
      'The semester 5 workspace includes autosaved course notes, an exam calendar with countdowns and an NLP research checklist.',
      'The FastAPI advisor combines Gemini embeddings with keyword, abbreviation and course-code matching, then cites the sources used for each answer.',
    ],
    architectureSummary: 'React 18 · TypeScript · React Flow · Recharts → FastAPI → Gemini embeddings + keyword retrieval → answers with citations',
    metrics: [
      { label: 'Courses', value: '61' },
      { label: 'GPA credits', value: '129' },
      { label: 'Graph views', value: '2' },
      { label: 'Career paths', value: '6' },
    ],
  },
  'SemEval-2027-Task3': {
    title: 'SemEval-2027 · Task 3',
    tagline: 'Tracking how the meanings of Swedish words shift across historical periods.',
    overview: 'I built a pipeline to compare how a word is used in historical texts. It combines contextual representations from multiple BGE-M3 layers with label propagation on a semantic similarity graph.',
    technicalHighlights: [
      'Combine several BGE-M3 layers to represent a word in context.',
      'Connect similar contexts and propagate labels to compare sense distributions across periods.',
      'Internal Task 1a evaluation yielded 0.87+ F1 using leave-one-lemma-out cross-validation. Each fold holds out all examples of one target lemma.',
    ],
    metrics: [
      { label: 'F1 · Task 1a', value: '0.87+' },
      { label: 'Validation', value: 'LOLO CV' },
      { label: 'Model', value: 'BGE-M3' },
      { label: 'Language', value: 'Swedish' },
    ],
  },
  'uci-gallstone-ml-classification': {
    title: 'UCI Gallstone · Machine Learning',
    tagline: 'Comparing classifiers on 32 non-ultrasound features from the UCI Gallstone dataset.',
    overview: 'I led a three-person machine learning course project at VNU-HUS. I audited the input data, implemented K-NN and assembled the experimental report.',
    technicalHighlights: [
      'Audited the original 39 variables and selected 32 non-ultrasound features.',
      'Compared K-NN using 32 features and 11 PCA components across three train/test splits.',
      'Documented the experiments in a report, a slide deck and reproducible notebooks.',
    ],
    architectureSummary: 'UCI Gallstone → data audit → feature transformation → K-NN and reference models → evaluation',
    metrics: [
      { label: 'Role', value: 'Team lead' },
      { label: 'Team size', value: '3' },
      { label: 'Features', value: '32' },
      { label: 'Data splits', value: '3' },
    ],
  },
  'game-bida': {
    title: '8 Ball & 9 Ball Pool',
    tagline: 'Browser billiards with spin and collision physics, local play, computer opponents and online matches.',
    overview: 'I implemented 8-ball and 9-ball rules and a deterministic physics simulation using JavaScript and Canvas 2D.',
    technicalHighlights: [
      'Separate modules handle spin, cushion rebounds, collisions and rule transitions.',
      'Players can practise, share a device, challenge a bot at three levels, or join a two-player online room.',
      'Firebase and PeerJS coordinate online play. Automated checks cover physics and state serialization.',
    ],
  },
  'finance-pro': {
    title: 'Finance Pro',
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
    title: 'KawaiiCraft V5.3',
    tagline: 'Explore three voxel maps and 11 mini-games together in the browser.',
    overview: 'A two-player 3D world built with Three.js, procedural Canvas materials and Firebase Realtime Database for multiplayer synchronization.',
    technicalHighlights: [
      'Batch blocks that share a material using InstancedMesh to reduce draw calls.',
      'Interpolate player movement between Firebase updates.',
      'Organize 11 activities across three 320 × 320 maps and document the architecture in an interactive guide.',
    ],
    metrics: [
      { label: 'Maps', value: '3' },
      { label: 'Map size', value: '320 × 320' },
      { label: 'Mini-games', value: '11' },
      { label: 'Players', value: '2' },
    ],
  },
  'student-productivity-ml': {
    title: 'Student Productivity ML',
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
    title: 'Hanoi Explorer AI',
    tagline: 'Find food and places to visit in Hanoi by neighborhood and budget, using natural Vietnamese.',
    overview: 'I built a place finder covering 1,691 locations in 12 Hanoi districts. It combines semantic search with specific food, location and budget constraints before ranking suggestions.',
    technicalHighlights: [
      'Collected and standardized 14 data fields across seven place categories.',
      'Combined multilingual MiniLM and ChromaDB with Vietnamese query parsing and ranking.',
      'Used Gemini to summarize recommendations, with a retrieval-only fallback when the AI service is unavailable.',
      'Packaged a quantized ONNX model in Docker for Render.',
    ],
    architectureSummary: 'Vietnamese query → MiniLM + ChromaDB → filtering and ranking → Gemini or retrieved results',
    metrics: [
      { label: 'Places', value: '1,691' },
      { label: 'Districts', value: '12' },
      { label: 'Categories', value: '7' },
      { label: 'Model', value: 'MiniLM' },
    ],
  },
  'custom-nutrition-ai': {
    title: 'Student Nutrition Tracker',
    tagline:
      'Smart nutrition tracker computing BMI/BMR/TDEE indices and parsing Vietnamese meals into macros via LLM.',
    overview:
      'Streamlines daily energy and macro tracking for students using a standardized Vietnamese food database, parsing natural-language meal logs via LLM into calories and Protein–Carb–Fat targets.',
    technicalHighlights: [
      'Estimates for energy needs and body metrics (BMI, Mifflin-St Jeor BMR, activity-adjusted TDEE) with dynamic macro split targets.',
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
        return 'AI & machine learning';
      case 'study-life':
        return 'Full-stack web';
      case 'game-creative':
        return 'Game & 3D';
      default:
        return 'Systems & Utils';
    }
  }
  switch (category) {
    case 'ai-ds':
      return 'AI và học máy';
    case 'study-life':
      return 'Full-stack web';
    case 'game-creative':
      return 'Game & 3D';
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
      statusBadge: 'Đang tìm cơ hội thực tập',
      roleSubtitle: 'AI / NLP & Phát triển web Full-stack',
      location: 'Hà Nội, Việt Nam',
      positioning: 'Tôi là sinh viên năm 3 ngành Khoa học Máy tính và Thông tin tại VNU-HUS, khóa K69. Tôi nghiên cứu cách từ ngữ thay đổi nghĩa và xây dựng ứng dụng hỗ trợ sinh viên lập kế hoạch học tập.',
      ctaPrimary: 'Xem dự án',
      ctaResume: 'Xem CV',
      ctaGithub: 'GitHub',
      ctaCopyEmail: 'Sao chép Email',
      copiedEmail: 'Đã sao chép',
    },
    projects: {
      title: 'Dự án',
      featuredHeading: 'Dự án nổi bật',
      moreHeading: 'Dự án khác',
      filters: {
        all: 'Tất cả',
        'ai-ds': 'AI / ML',
        'study-life': 'Full-stack',
        'game-creative': 'Game & 3D',
        others: 'Khác',
      },
      searchPlaceholder: 'Tìm tên dự án, công nghệ…',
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
      tableProject: 'Dự án',
      tableDomain: 'Lĩnh vực',
      tableStack: 'Công nghệ',
      tableStatus: 'Trạng thái',
      tableActions: 'Thao tác',
      emptyTitle: 'Không tìm thấy dự án phù hợp',
      emptyDesc: 'Hãy thử chọn danh mục khác hoặc xóa từ khóa tìm kiếm.',
      resetBtn: 'Xem tất cả dự án',
    },
    research: {
      title: 'Nghiên cứu và học vấn',
      items: [
        {
          period: '2026 – 2027',
          role: 'Nghiên cứu xử lý ngôn ngữ tự nhiên',
          org: 'SemEval-2027 Task 3 · VNU-HUS',
          summary: 'Tôi nghiên cứu sự thay đổi nghĩa của từ trong các văn bản tiếng Thụy Điển qua nhiều thời kỳ.',
          bullets: [
            'Kết hợp biểu diễn BGE-M3 với lan truyền nhãn trên đồ thị ngữ nghĩa.',
            'F1 trên 0,87 ở Task 1a trong kiểm định nội bộ Leave-One-Lemma-Out.',
          ],
        },
        {
          period: '2024 – Hiện tại',
          role: 'Thành viên Ban Học thuật và Dự án',
          org: 'Câu lạc bộ Toán Tin (HAMIC) · VNU-HUS',
          summary: 'Tham gia sinh hoạt thuật toán, học máy và phát triển ứng dụng cho sinh viên.',
          bullets: [
            'Phát triển HUS CIS Academic Navigator để tra cứu môn tiên quyết, mô phỏng CPA và quản lý kế hoạch học kỳ.',
          ],
        },
        {
          period: '2024 – 2028',
          role: 'Khoa học Máy tính và Thông tin · K69',
          org: 'Trường Đại học Khoa học Tự nhiên, ĐHQGHN',
          summary: 'Theo học chương trình cử nhân với 129 tín chỉ tính CPA, tập trung vào học máy và phát triển phần mềm.',
          bullets: [
            'Trưởng nhóm ba thành viên trong bài tập lớn môn Học máy với bộ dữ liệu UCI Gallstone.',
          ],
        },
      ],
    },
    skills: {
      title: 'Kỹ năng và công nghệ',
      groups: [
        {
          title: 'Ngôn ngữ lập trình',
          items: ['Python', 'Java 21', 'TypeScript', 'JavaScript', 'SQL'],
        },
        {
          title: 'Học máy và NLP',
          items: ['PyTorch', 'scikit-learn', 'BGE-M3', 'ChromaDB', 'Gemini', 'RAG'],
        },
        {
          title: 'Web và hạ tầng',
          items: ['React', 'Next.js', 'Spring Boot', 'FastAPI', 'Three.js', 'PostgreSQL', 'Firebase', 'Docker'],
        },
      ],
    },
    contact: {
      title: 'Liên hệ với tôi',
      desc: 'Tôi đang tìm cơ hội thực tập về AI, NLP hoặc phát triển web tại Hà Nội. Bạn có thể gửi email để trao đổi về vị trí phù hợp hoặc một dự án cùng quan tâm.',
      primaryEmailLabel: 'Email liên hệ',
      academicEmailLabel: 'Email học thuật (VNU-HUS)',
      copyBtn: 'Sao chép',
      sendMailBtn: 'Gửi email',
      openResumeBtn: 'Xem CV',
    },
    footer: {
      rights: 'Thiết kế theo phong cách Minimalist Engineering.',
      manageTooltip: 'Quản trị Hub (Ctrl + Shift + E)',
      keysHint: 'Phím 1–4',
    },
    drawer: {
      close: 'Đóng',
      taglineLabel: 'Tóm tắt',
      overviewLabel: 'Bài toán và giải pháp',
      archLabel: 'Kiến trúc hệ thống',
      highlightsLabel: 'Triển khai kỹ thuật',
      techLabel: 'Công nghệ sử dụng',
      pingBtn: 'Kiểm tra kết nối',
      editBtn: 'Chỉnh sửa dự án',
      githubBtn: 'Mã nguồn GitHub',
      liveBtn: 'Mở demo',
    },
    launcher: {
      eyebrow: 'PERSONAL COMMAND CENTER',
      title: 'Dev Launcher',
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
      statusBadge: 'Open to internships',
      roleSubtitle: 'AI / NLP & Full-stack Development',
      location: 'Hanoi, Vietnam',
      positioning: 'I’m a third-year Computer and Information Science student at VNU-HUS, cohort K69. I study how word meanings change over time and build web tools that help students plan their degrees.',
      ctaPrimary: 'View Projects',
      ctaResume: 'View Resume',
      ctaGithub: 'GitHub',
      ctaCopyEmail: 'Copy Email',
      copiedEmail: 'Copied',
    },
    projects: {
      title: 'Projects',
      featuredHeading: 'Featured projects',
      moreHeading: 'More projects',
      filters: {
        all: 'All',
        'ai-ds': 'AI / ML',
        'study-life': 'Full-stack',
        'game-creative': 'Games & 3D',
        others: 'Others',
      },
      searchPlaceholder: 'Search projects or technologies…',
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
      title: 'Research and education',
      items: [
        {
          period: '2026 – 2027',
          role: 'Undergraduate NLP researcher',
          org: 'SemEval-2027 Task 3 · VNU-HUS',
          summary: 'I study how words change meaning across historical periods in Swedish texts.',
          bullets: [
            'Combined BGE-M3 embeddings with graph-based label propagation.',
            'Achieved 0.87+ F1 on Task 1a in internal leave-one-lemma-out cross-validation.',
          ],
        },
        {
          period: '2024 – Present',
          role: 'Academic and projects team member',
          org: 'Mathematics and Informatics Club (HAMIC) · VNU-HUS',
          summary: 'I take part in algorithm discussions, machine learning study groups and software projects for students.',
          bullets: [
            'Built HUS CIS Academic Navigator to explore prerequisites, simulate GPA and plan upcoming semesters.',
          ],
        },
        {
          period: '2024 – 2028',
          role: 'Computer and Information Science · K69',
          org: 'VNU University of Science, Hanoi',
          summary: 'Undergraduate program with 129 GPA credits, focused on machine learning and software engineering.',
          bullets: [
            'Led a three-person team on the UCI Gallstone project for our machine learning course.',
          ],
        },
      ],
    },
    skills: {
      title: 'Skills and tools',
      groups: [
        {
          title: 'Programming languages',
          items: ['Python', 'Java 21', 'TypeScript', 'JavaScript', 'SQL'],
        },
        {
          title: 'Machine learning and NLP',
          items: ['PyTorch', 'scikit-learn', 'BGE-M3', 'ChromaDB', 'Gemini', 'RAG'],
        },
        {
          title: 'Web and infrastructure',
          items: ['React', 'Next.js', 'Spring Boot', 'FastAPI', 'Three.js', 'PostgreSQL', 'Firebase', 'Docker'],
        },
      ],
    },
    contact: {
      title: 'Get in touch',
      desc: 'I’m looking for an internship in AI, NLP or web development in Hanoi. Email me about a role or a project we could work on together.',
      primaryEmailLabel: 'Contact Email',
      academicEmailLabel: 'University Email (VNU-HUS)',
      copyBtn: 'Copy',
      sendMailBtn: 'Email me',
      openResumeBtn: 'View Resume',
    },
    footer: {
      rights: 'Minimalist Engineering Portfolio.',
      manageTooltip: 'Manage Hub (Ctrl + Shift + E)',
      keysHint: 'Keys 1–4',
    },
    drawer: {
      close: 'Close',
      taglineLabel: 'Summary',
      overviewLabel: 'Approach',
      archLabel: 'System architecture',
      highlightsLabel: 'Technical highlights',
      techLabel: 'Technology stack',
      pingBtn: 'Check endpoint',
      editBtn: 'Edit Project',
      githubBtn: 'Source Code',
      liveBtn: 'Live Demo',
    },
    launcher: {
      eyebrow: 'PERSONAL COMMAND CENTER',
      title: 'Dev Launcher',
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
