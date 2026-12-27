import { useCallback, useMemo, useRef, useState } from 'react';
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

interface EndpointCheck {
  ok: boolean;
  state: ServerHealthRecord['state'];
  latencyMs?: number;
  lastCheckedAt?: number;
  httpStatus?: number;
}

async function checkEndpoint(
  project: DevHubProject,
  onStatus: (record: ServerHealthRecord) => void
): Promise<EndpointCheck> {
  const isRender = project.serverType === 'render';
  const expectsColdStart = isRender && !project.keepAlive;
  onStatus({
    state: expectsColdStart ? 'waking' : 'checking',
    message: expectsColdStart ? 'Đang gửi yêu cầu đánh thức Render...' : 'Đang kiểm tra kết nối...',
  });

  const start = performance.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), isRender ? 25000 : 8000);

  let response: Response | undefined;
  try {
    response = await fetch(project.liveUrl.trim(), {
      method: 'GET',
      mode: 'no-cors',
      cache: 'no-store',
      credentials: 'omit',
      signal: controller.signal,
    });
  } catch {
    // A timeout and browser/network blocking can both prevent the request from completing.
  } finally {
    clearTimeout(timer);
  }

  const checkedAt = Date.now();
  const latencyMs = Math.round(performance.now() - start);
  const checkedTime = formatCheckedTime(checkedAt);
  const opaque = response?.type === 'opaque';
  const verifiedHttp = !opaque && response?.ok === true;
  const state = opaque ? 'request-sent' : verifiedHttp ? 'online' : 'unreachable';
  const httpStatus = !opaque ? response?.status : undefined;
  const message = opaque
    ? `Đã gửi yêu cầu (no-cors · ${latencyMs}ms · ${checkedTime})`
    : verifiedHttp
      ? `Đang hoạt động (HTTP ${httpStatus} · ${latencyMs}ms · ${checkedTime})`
      : httpStatus
        ? `Dịch vụ trả về HTTP ${httpStatus} (${checkedTime})`
        : controller.signal.aborted
          ? `Hết thời gian chờ (${checkedTime})`
          : `Không kết nối được hoặc bị trình duyệt chặn (${checkedTime})`;
  onStatus({ state, verifiedHttp, latencyMs, lastCheckedAt: checkedAt, message });
  return { ok: opaque || verifiedHttp, state, latencyMs, lastCheckedAt: checkedAt, httpStatus };
}

export function useServerHealth(projects: DevHubProject[]) {
  const [records, setRecords] = useState<Record<string, ServerHealthRecord>>({});
  const [wakingAll, setWakingAll] = useState(false);
  const pendingByEndpoint = useRef(new Map<string, Promise<EndpointCheck>>());
  const pendingBatch = useRef<Promise<{ total: number; responded: number }> | null>(null);

  const healthMap = useMemo(() => Object.fromEntries(projects.map((project) => [
    project.id,
    records[normalizeEndpointUrl(project.liveUrl)] ?? initialRecordForProject(project),
  ])), [projects, records]);

  const pingProjectServer = useCallback((project: DevHubProject): Promise<EndpointCheck> => {
    if (!hasValidLiveUrl(project.liveUrl)) {
      return Promise.resolve({ ok: false, state: 'local' });
    }
    const endpoint = normalizeEndpointUrl(project.liveUrl);
    const pending = pendingByEndpoint.current.get(endpoint);
    if (pending) return pending;

    const check = checkEndpoint(project, (record) => {
      setRecords((previous) => ({ ...previous, [endpoint]: record }));
    }).finally(() => pendingByEndpoint.current.delete(endpoint));
    pendingByEndpoint.current.set(endpoint, check);
    return check;
  }, []);

  const wakeUpAllServers = useCallback(() => {
    if (pendingBatch.current) return pendingBatch.current;
    const unique = new Map<string, DevHubProject>();
    for (const project of projects) {
      if (!project.hidden && hasValidLiveUrl(project.liveUrl)) {
        const endpoint = normalizeEndpointUrl(project.liveUrl);
        if (!unique.has(endpoint)) unique.set(endpoint, project);
      }
    }
    if (unique.size === 0) return Promise.resolve({ total: 0, responded: 0 });

    setWakingAll(true);
    const check = Promise.all([...unique.values()].map(pingProjectServer))
      .then((results) => ({ total: unique.size, responded: results.filter((result) => result.ok).length }))
      .finally(() => {
        pendingBatch.current = null;
        setWakingAll(false);
      });
    pendingBatch.current = check;
    return check;
  }, [projects, pingProjectServer]);

  return {
    healthMap,
    wakingAll,
    pingProjectServer,
    wakeUpAllServers,
  };
}
