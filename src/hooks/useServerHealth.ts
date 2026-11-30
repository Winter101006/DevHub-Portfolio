import { useCallback, useEffect, useState } from 'react';
import type { DevHubProject, ServerHealthRecord } from '../types/project';
import {
  formatCheckedTime,
  hasValidLiveUrl,
  normalizeEndpointUrl,
} from '../utils/text';

function initialRecordForProject(project: DevHubProject): ServerHealthRecord {
  if (!hasValidLiveUrl(project.liveUrl)) {
    return {
      state: 'local',
      message: 'Local / Repository Source',
    };
  }
  return {
    state: 'unchecked',
    message:
      project.serverType === 'render' && !project.keepAlive
        ? 'Chưa kiểm tra (Render Cold Start)'
        : 'Chưa kiểm tra kết nối',
  };
}

export function useServerHealth(projects: DevHubProject[]) {
  const [healthMap, setHealthMap] = useState<Record<string, ServerHealthRecord>>({});
  const [wakingAll, setWakingAll] = useState(false);

  // Sync baseline entries whenever project list changes
  useEffect(() => {
    setHealthMap((prev) => {
      const next: Record<string, ServerHealthRecord> = {};
      for (const p of projects) {
        next[p.id] = prev[p.id] ?? initialRecordForProject(p);
      }
      return next;
    });
  }, [projects]);

  const applyRecordToMatchingEndpoint = useCallback(
    (targetProject: DevHubProject, record: ServerHealthRecord) => {
      const targetUrl = hasValidLiveUrl(targetProject.liveUrl)
        ? normalizeEndpointUrl(targetProject.liveUrl)
        : '';

      setHealthMap((prev) => {
        const next = { ...prev, [targetProject.id]: record };
        if (targetUrl) {
          for (const p of projects) {
            if (
              hasValidLiveUrl(p.liveUrl) &&
              normalizeEndpointUrl(p.liveUrl) === targetUrl
            ) {
              next[p.id] = record;
            }
          }
        }
        return next;
      });
    },
    [projects]
  );

  const pingProjectServer = useCallback(
    async (project: DevHubProject) => {
      if (!hasValidLiveUrl(project.liveUrl)) {
        return { ok: false, state: 'local' as const };
      }

      const isRender = project.serverType === 'render';
      applyRecordToMatchingEndpoint(project, {
        state: isRender ? 'waking' : 'checking',
        message: isRender
          ? 'Đang gửi yêu cầu đánh thức Render...'
          : 'Đang kiểm tra phản hồi kết nối...',
      });

      const start = performance.now();
      const controller = new AbortController();
      const timeoutMs = isRender ? 25000 : 8000;
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        // Browser cross-origin checks with mode: 'no-cors' yield opaque responses
        // (HTTP status cannot be read in JS), so we label them honestly as 'request-sent'.
        const response = await fetch(project.liveUrl, {
          method: 'GET',
          mode: 'no-cors',
          cache: 'no-store',
          signal: controller.signal,
        });
        clearTimeout(timer);
        const latencyMs = Math.round(performance.now() - start);
        const checkedAt = Date.now();
        const checkedTime = formatCheckedTime(checkedAt);

        const isVerifiedHttp = response.type !== 'opaque' && response.ok;
        const record: ServerHealthRecord = isVerifiedHttp
          ? {
              state: 'online',
              verifiedHttp: true,
              latencyMs,
              lastCheckedAt: checkedAt,
              message: `Đang hoạt động (HTTP ${response.status} · ${latencyMs}ms · ${checkedTime})`,
            }
          : {
              state: 'request-sent',
              verifiedHttp: false,
              latencyMs,
              lastCheckedAt: checkedAt,
              message: `Đã gửi yêu cầu (no-cors · ${latencyMs}ms · ${checkedTime})`,
            };

        applyRecordToMatchingEndpoint(project, record);
        return { ok: true, latencyMs, state: record.state, lastCheckedAt: checkedAt };
      } catch {
        clearTimeout(timer);
        const latencyMs = Math.round(performance.now() - start);
        const checkedAt = Date.now();
        const checkedTime = formatCheckedTime(checkedAt);
        const record: ServerHealthRecord = {
          state: 'unreachable',
          verifiedHttp: false,
          latencyMs,
          lastCheckedAt: checkedAt,
          message: isRender
            ? `Hết thời gian chờ hoặc Render đang khởi động (${checkedTime})`
            : `Không phản hồi hoặc bị chặn mạng (${checkedTime})`,
        };

        applyRecordToMatchingEndpoint(project, record);
        return { ok: false, latencyMs, state: record.state, lastCheckedAt: checkedAt };
      }
    },
    [applyRecordToMatchingEndpoint]
  );

  const wakeUpAllServers = useCallback(async () => {
    const seenEndpoints = new Set<string>();
    const uniqueLiveProjects: DevHubProject[] = [];

    for (const p of projects) {
      if (p.hidden || !hasValidLiveUrl(p.liveUrl)) continue;
      const normalized = normalizeEndpointUrl(p.liveUrl);
      if (seenEndpoints.has(normalized)) continue;
      seenEndpoints.add(normalized);
      uniqueLiveProjects.push(p);
    }

    if (uniqueLiveProjects.length === 0) return { total: 0, responded: 0 };

    setWakingAll(true);
    const results = await Promise.all(
      uniqueLiveProjects.map((p) => pingProjectServer(p))
    );
    setWakingAll(false);

    const responded = results.filter((r) => r.ok).length;
    return { total: uniqueLiveProjects.length, responded };
  }, [projects, pingProjectServer]);

  return {
    healthMap,
    wakingAll,
    pingProjectServer,
    wakeUpAllServers,
  };
}
