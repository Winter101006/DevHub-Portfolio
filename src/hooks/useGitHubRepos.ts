import { useCallback, useEffect, useState } from 'react';
import { GITHUB_FALLBACK_REPOS } from '../data/githubFallback';
import type { GitHubRepoRaw } from '../types/project';

const CACHE_KEY = 'devhub_github_repos_cache_v2';
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes to stay well within 60 req/hr limit
const GITHUB_API_URL =
  'https://api.github.com/users/Winter101006/repos?per_page=100&sort=updated';

export type SyncSource = 'live-api' | 'cached' | 'fallback';

interface CachedPayload {
  fetchedAt: number;
  repos: GitHubRepoRaw[];
}

function validRepos(value: unknown): value is GitHubRepoRaw[] {
  return Array.isArray(value) && value.length > 0 && value.every(repo =>
    repo && typeof repo.name === 'string' && repo.name.length > 0 &&
    typeof repo.html_url === 'string' && typeof repo.full_name === 'string' &&
    [repo.description, repo.homepage, repo.language].every(v => v == null || typeof v === 'string') &&
    Array.isArray(repo.topics) && repo.topics.every((topic: unknown) => typeof topic === 'string')
  );
}

function readCache(): CachedPayload | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
    if (parsed && Number.isFinite(parsed.fetchedAt) && parsed.fetchedAt > 0 &&
        parsed.fetchedAt <= Date.now() && validRepos(parsed.repos)) return parsed;
  } catch {
    // Storage may be unavailable or contain an incomplete write.
  }
  return null;
}

async function fetchRepos() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(GITHUB_API_URL, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('GitHub API HTTP ' + response.status);
    const data: unknown = await response.json();
    if (!validRepos(data)) throw new Error('Invalid repository list');
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// StrictMode and manual refreshes can overlap. Only request public metadata once.
let pendingRequest: Promise<GitHubRepoRaw[]> | undefined;

export function useGitHubRepos() {
  const [repos, setRepos] = useState<GitHubRepoRaw[]>(GITHUB_FALLBACK_REPOS);
  const [loading, setLoading] = useState<boolean>(false);
  const [syncSource, setSyncSource] = useState<SyncSource>('fallback');
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const syncFromGitHub = useCallback(async (forceRefresh = false) => {
    const cached = readCache();
    if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      setRepos(cached.repos);
      setLastSyncedAt(cached.fetchedAt);
      setSyncSource('cached');
      return { ok: true, source: 'cached' as const, count: cached.repos.length };
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      pendingRequest ??= fetchRepos().finally(() => { pendingRequest = undefined; });
      const data = await pendingRequest;
      const fetchedAt = Date.now();
      setRepos(data);
      setLastSyncedAt(fetchedAt);
      setSyncSource('live-api');

      try {
        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ fetchedAt, repos: data } satisfies CachedPayload)
        );
      } catch {
        // Ignore storage quota issues
      }

      return { ok: true, source: 'live-api' as const, count: data.length };
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Không thể kết nối GitHub API';
      setErrorMsg(msg);
      if (cached) {
        setRepos(cached.repos);
        setLastSyncedAt(cached.fetchedAt);
        setSyncSource('cached');
        return { ok: false, source: 'cached' as const, count: cached.repos.length, error: msg };
      }
      setLastSyncedAt(null);
      setRepos(GITHUB_FALLBACK_REPOS);
      setSyncSource('fallback');
      return { ok: false, source: 'fallback' as const, count: GITHUB_FALLBACK_REPOS.length, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void syncFromGitHub(false);
  }, [syncFromGitHub]);

  return {
    repos,
    loading,
    syncSource,
    lastSyncedAt,
    errorMsg,
    syncFromGitHub,
  };
}
