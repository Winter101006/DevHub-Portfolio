export interface DevConsoleLink {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  icon: string;
  colorClass: string;
}

export const PROFILE_CONFIG = {
  fullName: 'Phạm Ngọc Huân',
  handle: '@Winter101006',
  avatarUrl: '/avatar-huan.jpg',
  university: 'Trường Đại học Khoa học Tự nhiên, ĐHQGHN (VNU-HUS)',
  githubUsername: 'Winter101006',
  githubUrl: 'https://github.com/Winter101006',
  email: 'huananh20062012@gmail.com',
  academicEmail: '24002015@gmail.hus.edu.vn',
  devConsoles: [
    {
      id: 'vercel',
      name: 'Vercel Dashboard',
      subtitle: 'Frontend & Edge Deploys',
      url: 'https://vercel.com/dashboard',
      icon: '▲',
      colorClass: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900',
    },
    {
      id: 'render',
      name: 'Render Dashboard',
      subtitle: 'Java / Docker Services',
      url: 'https://dashboard.render.com',
      icon: '⚡',
      colorClass: 'bg-emerald-600 text-white',
    },
    {
      id: 'neon',
      name: 'Neon Console',
      subtitle: 'Cloud PostgreSQL DB',
      url: 'https://console.neon.tech',
      icon: '🗄️',
      colorClass: 'bg-teal-600 text-white',
    },
    {
      id: 'firebase',
      name: 'Firebase Console',
      subtitle: 'Realtime DB (KawaiiCraft)',
      url: 'https://console.firebase.google.com',
      icon: '🔥',
      colorClass: 'bg-amber-500 text-white',
    },
    {
      id: 'github',
      name: 'GitHub Repos',
      subtitle: '@Winter101006',
      url: 'https://github.com/Winter101006?tab=repositories',
      icon: '🐙',
      colorClass: 'bg-indigo-600 text-white',
    },
    {
      id: 'colab',
      name: 'Google Colab',
      subtitle: 'GPU Notebooks & NLP',
      url: 'https://colab.research.google.com',
      icon: '🧪',
      colorClass: 'bg-orange-500 text-white',
    },
  ] satisfies DevConsoleLink[],
};
