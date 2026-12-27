import type { ProjectConfigEntry, ProjectsConfigFile } from '../types/project';

// A versioned override keeps both sides of the user's changes for future deployments.
interface StoredOverride {
  version: 3;
  base: ProjectsConfigFile;
  config: ProjectsConfigFile;
}

const LEGACY_FIELDS = [
  'id', 'repoName', 'title', 'category', 'year', 'order', 'tagline', 'overview',
  'technicalHighlights', 'architectureSummary', 'metrics', 'techStack', 'liveUrl',
  'githubUrl', 'serverType', 'keepAlive', 'icon', 'accentColor', 'pinned',
] as const satisfies readonly (keyof ProjectConfigEntry)[];

type LegacyField = (typeof LEGACY_FIELDS)[number];

// Signatures of defaults shipped with the unversioned v2 format. The first v2 release
// (c128a68) used the same defaults as da36289 without Finance Pro. The audit release
// changed only the signatures listed below. Keeping signatures avoids bundling old copy.
const LEGACY_DEFAULTS: Record<string, string> = {
  'semeval-2027-task3': 'xoowk3 xoowk3 15eparo dwi24n 1sewpkz efwnq4 1wuqi2v 5gi8tq nnhe6c qvcsbq dpxzmf 1qb1y8i 1yz14zp crof4z 1wswn2z - hplnue u4w0me lk2v39',
  'gpa-huan': '159r4ie 159r4ie 1olu6lw 18q4ph7 1sewpkz f9vgt1 wpswzx x121fw sfhe9w 13j3en1 k269r8 4737n9 2jzied 1y7mc92 13mq21k - 1bw0r0p hgwia3 lk2v39',
  'finance-tracker-backend_new': '6c0njm 6c0njm 1feohhz 18q4ph7 1sewpkz dlxun7 x254p7 rceo4i gly2c7 1nzpgy1 9ww6yd t1ty6m 1bcxbi4 1m1gt2a wsdpst lk2v39 akojxm 1x7nzif lk2v39',
  'game_micute': '1lzg19x 1lzg19x 1mp3kfy gnxq5j 1sewpkz e5x215 1x5ky3 vhvih9 10migbj 1ee67h0 1afzfha vhb0ja 69pai8 44rkv9 13mq21k - r4mji 11bmz0d lk2v39',
  'student-productivity-ml': '54qtav 54qtav 1ffbpqy dwi24n 1sewpkz dvxgc6 1k6l340 eztqmd xowa6k 168ua45 rulck0 oktj8o 1yz14zp wur4hz 1bjes1o - k4wd7n 23bqog lk2v39',
  'finance-pro': 'qzoq23 qzoq23 19ts0hi 18q4ph7 1sewpkz gxt2yv ife50n iwqapr unun9l 6opppc 1fdjyc5 pj1p4c 1yz14zp 1tcrptn 1wswn2z - akojxm 1nmtw7w lk2v39',
  'custom-hanoi-explorer': '16pr90q - 5i8qv2 dwi24n 1sewpkz ezvv42 7b0r01 1gq3l12 4c4td5 1g8sy9s jkh08u 10ngtf2 1yz14zp mcfg4u 1wswn2z - lsmjpl 1g7y3ag lk2v39',
  'custom-nutrition-ai': 'ike1la - 1ik5yyt 18q4ph7 1sewpkz dby8y8 xv2vnw aaw993 1cvprdp trutj5 1an2xyt 6zij1c 1yz14zp mcfg4u 1wswn2z - 1mke7cj ka4498 lk2v39',
};

const AUDIT_DEFAULTS: Record<string, Partial<Record<LegacyField, string>>> = {
  'semeval-2027-task3': { tagline: '1vs6swn', overview: 'enh6h0', technicalHighlights: '10ov7ew', metrics: 'bep4rc' },
  'gpa-huan': { tagline: 'z0p0zl', overview: '1ru47dp' },
  'finance-tracker-backend_new': { tagline: 'ejyjnt', overview: '1c4lcgb', metrics: '2shwwd', pinned: '324swo' },
  'game_micute': { order: 'dby8y8', tagline: 'iccikn', overview: 'pizhex', technicalHighlights: '1gufacx', metrics: 'd3kl6o', pinned: '324swo' },
  'student-productivity-ml': { order: 'e5x215', overview: '1gxco5a', technicalHighlights: 'iw8ccp', metrics: 'pgxc1e', pinned: '324swo' },
  'finance-pro': { order: 'ezvv42', overview: 'rc4erv', architectureSummary: 'wja780', metrics: '1ran8y3' },
  'custom-hanoi-explorer': { order: 'dvxgc6', overview: 'bo0hz6', technicalHighlights: 'e4sjif', metrics: '12qs1s2', githubUrl: '1yz14zp', pinned: '324swo' },
  'custom-nutrition-ai': { order: 'gxt2yv', tagline: 'xjdbjy', overview: '1k4wezd', githubUrl: '1yz14zp', pinned: '324swo' },
};

const LEGACY_HIDDEN = ['DevHub-Portfolio', 'HappyBirthday-Uyen', '20-10-Uyen', 'Love'];
const LEGACY_CUSTOM_PROJECTS = new Set(['custom-hanoi-explorer', 'custom-nutrition-ai']);
const LEGACY_SIGNATURES = new Map(
  Object.entries(LEGACY_DEFAULTS).map(([key, signatures]) => [key, signatures.split(' ')])
);

function fieldSignature(value: unknown): string {
  if (value === undefined) return '-';
  let hash = 2166136261;
  const json = JSON.stringify(value);
  for (let i = 0; i < json.length; i += 1) {
    hash = Math.imul(hash ^ json.charCodeAt(i), 16777619);
  }
  return (hash >>> 0).toString(36);
}

export function projectConfigKey(entry: ProjectConfigEntry): string {
  return (entry.repoName || entry.id).toLowerCase();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isProjectEntry(value: unknown): value is ProjectConfigEntry {
  if (!isRecord(value)) return false;
  const optionalStrings = [
    'repoName', 'year', 'architectureSummary', 'liveUrl', 'githubUrl', 'icon', 'accentColor',
  ];
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.title === 'string' &&
    ['ai-ds', 'study-life', 'game-creative', 'others'].some((category) => category === value.category) &&
    typeof value.tagline === 'string' &&
    typeof value.overview === 'string' &&
    isStringList(value.technicalHighlights) &&
    isStringList(value.techStack) &&
    optionalStrings.every((field) => value[field] === undefined || typeof value[field] === 'string') &&
    (value.order === undefined || (typeof value.order === 'number' && Number.isFinite(value.order))) &&
    (value.pinned === undefined || typeof value.pinned === 'boolean') &&
    (value.keepAlive === undefined || typeof value.keepAlive === 'boolean') &&
    (value.serverType === undefined ||
      ['none', 'vercel', 'render', 'streamlit', 'static'].some((platform) => platform === value.serverType)) &&
    (value.metrics === undefined || (Array.isArray(value.metrics) &&
      value.metrics.every((metric) => isRecord(metric) &&
        typeof metric.label === 'string' && typeof metric.value === 'string')))
  );
}

function isProjectConfig(value: unknown): value is ProjectsConfigFile {
  return isRecord(value) &&
    Array.isArray(value.pinnedProjects) && value.pinnedProjects.every(isProjectEntry) &&
    Array.isArray(value.customProjects) && value.customProjects.every(isProjectEntry) &&
    isStringList(value.hiddenRepoNames);
}

function rebaseHiddenNames(defaults: string[], base: string[], edited: string[]): string[] {
  const baseKeys = new Set(base.map((name) => name.toLowerCase()));
  const editedKeys = new Set(edited.map((name) => name.toLowerCase()));
  return [...new Map(
    [
      ...defaults.filter((name) => {
        const key = name.toLowerCase();
        return !baseKeys.has(key) || editedKeys.has(key);
      }),
      ...edited.filter((name) => !baseKeys.has(name.toLowerCase())),
    ].map((name) => [name.toLowerCase(), name])
  ).values()];
}

function dedupeEntries(
  entries: ProjectConfigEntry[],
  seen = new Set<string>()
): ProjectConfigEntry[] {
  const unique: ProjectConfigEntry[] = [];
  for (const entry of entries) {
    const key = projectConfigKey(entry);
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(entry);
    }
  }
  return unique;
}

function rebaseEntries(
  defaults: ProjectConfigEntry[],
  base: ProjectConfigEntry[],
  edited: ProjectConfigEntry[]
): ProjectConfigEntry[] {
  const uniqueDefaults = dedupeEntries(defaults);
  const uniqueBase = dedupeEntries(base);
  const uniqueEdited = dedupeEntries(edited);
  const defaultsByKey = new Map(uniqueDefaults.map((entry) => [projectConfigKey(entry), entry]));
  const baseByKey = new Map(uniqueBase.map((entry) => [projectConfigKey(entry), entry]));
  const editedByKey = new Map(uniqueEdited.map((entry) => [projectConfigKey(entry), entry]));
  const additions = uniqueEdited.filter((entry) => {
    const key = projectConfigKey(entry);
    const previous = baseByKey.get(key);
    return !defaultsByKey.has(key) &&
      (!previous || JSON.stringify(previous) !== JSON.stringify(entry));
  });
  const updatedDefaults = uniqueDefaults.flatMap((entry) => {
    const key = projectConfigKey(entry);
    const previous = baseByKey.get(key);
    const local = editedByKey.get(key);
    if (!previous) return local ? [{ ...entry, ...local }] : [entry];
    if (!local) return [];

    const fields = new Set([...Object.keys(previous), ...Object.keys(local)] as (keyof ProjectConfigEntry)[]);
    const overrides = Object.fromEntries(
      [...fields].filter((field) => JSON.stringify(previous[field]) !== JSON.stringify(local[field]))
        .map((field) => [field, local[field]])
    );
    return [{ ...entry, ...overrides }];
  });
  return dedupeEntries([...additions, ...updatedDefaults]);
}

function migrateLegacyConfig(defaults: ProjectsConfigFile, saved: ProjectsConfigFile): ProjectsConfigFile {
  const savedEntries = [...saved.pinnedProjects, ...saved.customProjects];
  let auditMatches = 0;
  let priorMatches = 0;
  for (const entry of savedEntries) {
    const key = projectConfigKey(entry);
    const prior = LEGACY_SIGNATURES.get(key);
    if (!prior) continue;
    const afterAudit = AUDIT_DEFAULTS[key];
    for (const [field, auditedSignature] of Object.entries(afterAudit) as [LegacyField, string][]) {
      const signature = fieldSignature(entry[field]);
      if (signature === auditedSignature) auditMatches += 1;
      if (signature === prior[LEGACY_FIELDS.indexOf(field)]) priorMatches += 1;
    }
  }
  const isAuditRelease = auditMatches >= priorMatches;

  const findLocalFields = (entry: ProjectConfigEntry) => {
    const key = projectConfigKey(entry);
    const prior = LEGACY_SIGNATURES.get(key);
    if (!prior) return Object.entries(entry);
    return LEGACY_FIELDS.flatMap((field, index) => {
      const value = entry[field];
      const baseline = (isAuditRelease ? AUDIT_DEFAULTS[key][field] : undefined) ?? prior[index];
      // Older editors dropped fields outside their form. Missing fields carry no edit intent.
      return value !== undefined && fieldSignature(value) !== baseline ? [[field, value]] : [];
    });
  };

  const migrateEntries = (shipped: ProjectConfigEntry[], local: ProjectConfigEntry[]) => {
    const uniqueShipped = dedupeEntries(shipped);
    const uniqueLocal = dedupeEntries(local);
    const shippedByKey = new Map(uniqueShipped.map((entry) => [projectConfigKey(entry), entry]));
    const additions = uniqueLocal.filter((entry) =>
      !shippedByKey.has(projectConfigKey(entry)) && findLocalFields(entry).length > 0
    );
    const overrides = new Map(uniqueLocal.map((entry) => [projectConfigKey(entry), entry]));
    return dedupeEntries([...additions, ...uniqueShipped.flatMap((entry) => {
      const key = projectConfigKey(entry);
      const localEntry = overrides.get(key);
      if (!localEntry) return LEGACY_CUSTOM_PROJECTS.has(key) ? [] : [entry];
      return [{ ...entry, ...Object.fromEntries(findLocalFields(localEntry)) }];
    })]);
  };

  const seen = new Set<string>();
  const pinnedProjects = dedupeEntries(migrateEntries(defaults.pinnedProjects, saved.pinnedProjects), seen);
  const customProjects = dedupeEntries(migrateEntries(defaults.customProjects, saved.customProjects), seen);
  return {
    pinnedProjects,
    customProjects,
    hiddenRepoNames: rebaseHiddenNames(defaults.hiddenRepoNames, LEGACY_HIDDEN, saved.hiddenRepoNames),
  };
}

export function readProjectConfigOverride(defaults: ProjectsConfigFile, value: unknown): ProjectsConfigFile {
  if (isRecord(value) && value.version === 3 && isProjectConfig(value.base) && isProjectConfig(value.config)) {
    const seen = new Set<string>();
    const pinnedProjects = dedupeEntries(
      rebaseEntries(defaults.pinnedProjects, value.base.pinnedProjects, value.config.pinnedProjects),
      seen
    );
    const customProjects = dedupeEntries(
      rebaseEntries(defaults.customProjects, value.base.customProjects, value.config.customProjects),
      seen
    );
    return {
      pinnedProjects,
      customProjects,
      hiddenRepoNames: rebaseHiddenNames(defaults.hiddenRepoNames, value.base.hiddenRepoNames, value.config.hiddenRepoNames),
    };
  }
  return isProjectConfig(value) ? migrateLegacyConfig(defaults, value) : defaults;
}

export function serializeProjectConfigOverride(base: ProjectsConfigFile, config: ProjectsConfigFile): string {
  return JSON.stringify({ version: 3, base, config } satisfies StoredOverride);
}
