import type { DevHubProject } from '../types/project';

const covers: Record<string, string> = {
  'GPA-Huan': '/cover-gpa.webp',
  'SemEval-2027-Task3': '/cover-semeval.webp',
  'custom-hanoi-explorer': '/cover-hanoi.webp',
};

export function projectCover(project: DevHubProject) {
  return covers[project.id];
}

export function ProjectVisualPreview({ project }: { project: DevHubProject }) {
  const cover = projectCover(project);
  if (!cover) return null;
  return (
    <img
      className="aspect-[2.35] w-full rounded-2xl object-cover"
      src={cover}
      alt=""
      width="1100"
      height="468"
    />
  );
}
