import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_PROJECTS_CONFIG } from '../data/projectsConfig';
import type {
  DevHubProject,
  ProjectConfigEntry,
  ProjectsConfigFile,
} from '../types/project';
import {
  projectConfigKey,
  readProjectConfigOverride,
  serializeProjectConfigOverride,
} from '../utils/projectConfigStorage';

// Keep the existing key so an older browser snapshot can be rebased before its first edit.
const CONFIG_STORAGE_KEY = 'devhub_projects_config_override_v2';

function hasLocalChanges(config: ProjectsConfigFile): boolean {
  const defaults = DEFAULT_PROJECTS_CONFIG;
  const hiddenKeys = (names: string[]) => [...new Set(names.map((name) => name.toLowerCase()))].sort();
  return JSON.stringify(config.pinnedProjects) !== JSON.stringify(defaults.pinnedProjects) ||
    JSON.stringify(config.customProjects) !== JSON.stringify(defaults.customProjects) ||
    JSON.stringify(hiddenKeys(config.hiddenRepoNames)) !== JSON.stringify(hiddenKeys(defaults.hiddenRepoNames));
}

function loadConfig(): { config: ProjectsConfigFile; hasLocalEdits: boolean } {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const config = readProjectConfigOverride(DEFAULT_PROJECTS_CONFIG, JSON.parse(raw));
      return { config, hasLocalEdits: hasLocalChanges(config) };
    }
  } catch {
    // The published configuration remains usable when browser storage is unavailable.
  }
  return { config: DEFAULT_PROJECTS_CONFIG, hasLocalEdits: false };
}

export function useProjectManager() {
  const [{ config, hasLocalEdits }, setState] = useState(loadConfig);

  const updateConfig = useCallback((update: (config: ProjectsConfigFile) => ProjectsConfigFile) => {
    try {
      const current = loadConfig();
      const next = update(current.config);
      const hasEdits = hasLocalChanges(next);
      if (hasEdits) {
        localStorage.setItem(CONFIG_STORAGE_KEY, serializeProjectConfigOverride(DEFAULT_PROJECTS_CONFIG, next));
      } else {
        localStorage.removeItem(CONFIG_STORAGE_KEY);
      }
      setState({ config: next, hasLocalEdits: hasEdits });
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === CONFIG_STORAGE_KEY || e.key === null) {
        setState(loadConfig());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleVisibility = useCallback(
    (identifier: string) => updateConfig((current) => {
      const lower = identifier.toLowerCase();
      const exists = current.hiddenRepoNames.some((n) => n.toLowerCase() === lower);
      const hiddenRepoNames = exists
        ? current.hiddenRepoNames.filter((n) => n.toLowerCase() !== lower)
        : [...current.hiddenRepoNames, identifier];

      return { ...current, hiddenRepoNames };
    }),
    [updateConfig]
  );

  const togglePin = useCallback(
    (project: DevHubProject) => updateConfig((current) => {
      const key = (project.repoName || project.id).toLowerCase();

      const customIdx = current.customProjects.findIndex(
        (c) => c.id.toLowerCase() === project.id.toLowerCase()
      );
      if (customIdx !== -1 && project.source === 'custom' && !project.repoName) {
        const customProjects = current.customProjects.map((item, idx) =>
          idx === customIdx ? { ...item, pinned: !item.pinned } : item
        );
        return { ...current, customProjects };
      }

      const pinnedIdx = current.pinnedProjects.findIndex((p) => projectConfigKey(p) === key);
      if (pinnedIdx !== -1) {
        const pinnedProjects = current.pinnedProjects.map((item, idx) =>
          idx === pinnedIdx ? { ...item, pinned: !(item.pinned ?? true) } : item
        );
        return { ...current, pinnedProjects };
      }

      // Otherwise promote this GitHub repo into pinnedProjects
      const newEntry: ProjectConfigEntry = {
        id: project.id,
        repoName: project.repoName,
        title: project.title,
        category: project.category,
        year: project.year,
        order: project.order,
        tagline: project.tagline,
        overview: project.overview,
        technicalHighlights: project.technicalHighlights,
        architectureSummary: project.architectureSummary,
        metrics: project.metrics,
        techStack: project.techStack,
        liveUrl: project.liveUrl,
        githubUrl: project.githubUrl,
        serverType: project.serverType,
        keepAlive: project.keepAlive,
        icon: project.icon,
        accentColor: project.accentColor,
        pinned: true,
      };

      return { ...current, pinnedProjects: [newEntry, ...current.pinnedProjects] };
    }),
    [updateConfig]
  );

  const addOrUpdateProject = useCallback(
    (
      entry: ProjectConfigEntry,
      isEditingExisting: boolean,
      changedFields?: (keyof ProjectConfigEntry)[]
    ) => updateConfig((current) => {
      if (!isEditingExisting) {
        return { ...current, customProjects: [entry, ...current.customProjects] };
      }
      if (changedFields?.length === 0) return current;
      const key = projectConfigKey(entry);
      const updates = Object.fromEntries(
        (changedFields ?? Object.keys(entry) as (keyof ProjectConfigEntry)[])
          .filter((field) => entry[field] !== undefined)
          .map((field) => [field, entry[field]])
      );
      const matches = (project: ProjectConfigEntry) => projectConfigKey(project) === key;
      const patch = (project: ProjectConfigEntry) =>
        matches(project) ? { ...project, ...updates } : project;
      if (current.pinnedProjects.some(matches)) {
        return { ...current, pinnedProjects: current.pinnedProjects.map(patch) };
      }
      if (current.customProjects.some(matches)) {
        return { ...current, customProjects: current.customProjects.map(patch) };
      }
      // An edited GitHub repository without a curated entry needs an override.
      return entry.repoName
        ? { ...current, pinnedProjects: [entry, ...current.pinnedProjects] }
        : { ...current, customProjects: [entry, ...current.customProjects] };
    }),
    [updateConfig]
  );

  const deleteCustomProject = useCallback(
    (id: string) => updateConfig((current) => {
      const lower = id.toLowerCase();
      return {
        ...current,
        customProjects: current.customProjects.filter((c) => c.id.toLowerCase() !== lower),
        pinnedProjects: current.pinnedProjects.filter(
          (p) => !(p.id.toLowerCase() === lower && !p.repoName)
        ),
        hiddenRepoNames: current.hiddenRepoNames.filter((h) => h.toLowerCase() !== lower),
      };
    }),
    [updateConfig]
  );

  const resetToDefault = useCallback(() => updateConfig(() => DEFAULT_PROJECTS_CONFIG), [updateConfig]);

  return {
    config,
    hasLocalEdits,
    toggleVisibility,
    togglePin,
    addOrUpdateProject,
    deleteCustomProject,
    resetToDefault,
  };
}
