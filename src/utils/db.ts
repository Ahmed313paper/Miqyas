import {
  AppSettings,
  BackupPayload,
  DEFAULT_SETTINGS,
  HistoryItem,
  PinnedUnit,
  ProjectFolder,
  ProjectLogItem,
  ProjectSourceTag,
  StorageStats,
} from '../types/miqyas';

const DB_NAME = 'miqyas_db';
const DB_VERSION = 2;
const STORE_SETTINGS = 'settings';
const STORE_HISTORY = 'history';
const STORE_PINNED = 'pinned_units';
const STORE_PROJECTS = 'projects';

const FALLBACK_KEY = 'miqyas_fallback_store_v1';

interface FallbackStore {
  settings: AppSettings;
  history: HistoryItem[];
  pinnedUnits: PinnedUnit[];
  projects: ProjectFolder[];
}

function createDefaultProject(): ProjectFolder {
  const now = Date.now();
  return {
    id: 'proj-default-1',
    name: 'مشروع المكتبة — 1:100',
    defaultScale: '1:100',
    createdAt: now,
    updatedAt: now,
    items: [],
  };
}

function readFallback(): FallbackStore {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(FALLBACK_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FallbackStore>;
      return {
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
        history: Array.isArray(parsed.history) ? parsed.history : [],
        pinnedUnits: Array.isArray(parsed.pinnedUnits) ? parsed.pinnedUnits : [],
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      };
    }
  } catch {
    // Ignore storage parse failures
  }
  return {
    settings: { ...DEFAULT_SETTINGS },
    history: [],
    pinnedUnits: [],
    projects: [],
  };
}

function writeFallback(data: FallbackStore): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(FALLBACK_KEY, JSON.stringify(data));
    }
  } catch {
    // Ignore quota errors
  }
}

function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
          db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_HISTORY)) {
          const histStore = db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
          histStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_PINNED)) {
          db.createObjectStore(STORE_PINNED, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
          const projStore = db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
          projStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getSettings(): Promise<AppSettings> {
  const db = await openDB();
  if (!db) {
    return readFallback().settings;
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SETTINGS, 'readonly');
      const store = tx.objectStore(STORE_SETTINGS);
      const req = store.get('app_settings');
      req.onsuccess = () => {
        const val = req.result?.value as Partial<AppSettings> | undefined;
        resolve({ ...DEFAULT_SETTINGS, ...(val ?? {}) });
      };
      req.onerror = () => resolve({ ...DEFAULT_SETTINGS });
    } catch {
      resolve({ ...DEFAULT_SETTINGS });
    }
  });
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const fb = readFallback();
  fb.settings = settings;
  writeFallback(fb);

  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SETTINGS, 'readwrite');
      tx.objectStore(STORE_SETTINGS).put({ key: 'app_settings', value: settings });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getHistory(): Promise<HistoryItem[]> {
  const db = await openDB();
  if (!db) {
    return readFallback().history.sort((a, b) => b.timestamp - a.timestamp);
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_HISTORY, 'readonly');
      const req = tx.objectStore(STORE_HISTORY).getAll();
      req.onsuccess = () => {
        const items = (req.result as HistoryItem[]) ?? [];
        resolve(items.sort((a, b) => b.timestamp - a.timestamp));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function addHistoryItem(item: HistoryItem): Promise<HistoryItem[]> {
  const fb = readFallback();
  fb.history = [item, ...fb.history.filter((x) => x.id !== item.id)].slice(0, 120);
  writeFallback(fb);

  const db = await openDB();
  if (!db) return fb.history;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      tx.objectStore(STORE_HISTORY).put(item);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });

  return getHistory();
}

export async function clearHistory(): Promise<void> {
  const fb = readFallback();
  fb.history = [];
  writeFallback(fb);

  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      tx.objectStore(STORE_HISTORY).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getPinnedUnits(): Promise<PinnedUnit[]> {
  const db = await openDB();
  if (!db) {
    return readFallback().pinnedUnits.sort((a, b) => b.createdAt - a.createdAt);
  }
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_PINNED, 'readonly');
      const req = tx.objectStore(STORE_PINNED).getAll();
      req.onsuccess = () => {
        const items = (req.result as PinnedUnit[]) ?? [];
        resolve(items.sort((a, b) => b.createdAt - a.createdAt));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function togglePinnedUnit(categoryId: string, unitId: string): Promise<PinnedUnit[]> {
  const id = `${categoryId}:${unitId}`;
  const current = await getPinnedUnits();
  const exists = current.some((p) => p.id === id);

  const fb = readFallback();
  if (exists) {
    fb.pinnedUnits = fb.pinnedUnits.filter((p) => p.id !== id);
  } else {
    fb.pinnedUnits = [{ id, categoryId, unitId, createdAt: Date.now() }, ...fb.pinnedUnits];
  }
  writeFallback(fb);

  const db = await openDB();
  if (!db) return fb.pinnedUnits;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_PINNED, 'readwrite');
      const store = tx.objectStore(STORE_PINNED);
      if (exists) {
        store.delete(id);
      } else {
        store.put({ id, categoryId, unitId, createdAt: Date.now() });
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });

  return getPinnedUnits();
}

export async function clearPinnedUnits(): Promise<void> {
  const fb = readFallback();
  fb.pinnedUnits = [];
  writeFallback(fb);

  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_PINNED, 'readwrite');
      tx.objectStore(STORE_PINNED).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

// --- Projects Log Store (V1.2) ---

async function saveProjectToDB(project: ProjectFolder): Promise<void> {
  const fb = readFallback();
  fb.projects = [project, ...fb.projects.filter((p) => p.id !== project.id)].sort(
    (a, b) => b.updatedAt - a.updatedAt
  );
  writeFallback(fb);

  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).put(project);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getProjects(): Promise<ProjectFolder[]> {
  const db = await openDB();
  let list: ProjectFolder[] = [];
  if (!db) {
    list = readFallback().projects;
  } else {
    list = await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_PROJECTS, 'readonly');
        const req = tx.objectStore(STORE_PROJECTS).getAll();
        req.onsuccess = () => resolve((req.result as ProjectFolder[]) ?? []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  if (list.length === 0) {
    const def = createDefaultProject();
    await saveProjectToDB(def);
    return [def];
  }
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function createProject(
  name: string,
  defaultScale = '1:100'
): Promise<ProjectFolder[]> {
  const cleanName = name.trim() || 'مشروع جديد';
  const now = Date.now();
  const project: ProjectFolder = {
    id: `proj-${now}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    defaultScale: defaultScale.trim() || '1:100',
    createdAt: now,
    updatedAt: now,
    items: [],
  };
  await saveProjectToDB(project);
  return getProjects();
}

export async function addItemToProject(
  projectId: string,
  payload: {
    label: string;
    valueText: string;
    numericValue?: number;
    unit?: string;
    source: ProjectSourceTag;
  }
): Promise<ProjectFolder[]> {
  const all = await getProjects();
  const target = all.find((p) => p.id === projectId) ?? all[0];
  if (!target) return all;

  const newItem: ProjectLogItem = {
    id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: payload.label.trim() || 'قياس محفوظ',
    valueText: payload.valueText,
    numericValue: payload.numericValue,
    unit: payload.unit,
    source: payload.source,
    createdAt: Date.now(),
  };

  const updated: ProjectFolder = {
    ...target,
    updatedAt: Date.now(),
    items: [newItem, ...target.items],
  };

  await saveProjectToDB(updated);
  return getProjects();
}

export async function deleteProjectItem(
  projectId: string,
  itemId: string
): Promise<ProjectFolder[]> {
  const all = await getProjects();
  const target = all.find((p) => p.id === projectId);
  if (!target) return all;

  const updated: ProjectFolder = {
    ...target,
    updatedAt: Date.now(),
    items: target.items.filter((it) => it.id !== itemId),
  };

  await saveProjectToDB(updated);
  return getProjects();
}

export async function deleteProject(projectId: string): Promise<ProjectFolder[]> {
  const fb = readFallback();
  fb.projects = fb.projects.filter((p) => p.id !== projectId);
  writeFallback(fb);

  const db = await openDB();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_PROJECTS, 'readwrite');
        tx.objectStore(STORE_PROJECTS).delete(projectId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  return getProjects();
}

export async function clearProjects(): Promise<void> {
  const fb = readFallback();
  fb.projects = [];
  writeFallback(fb);

  const db = await openDB();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_PROJECTS, 'readwrite');
      tx.objectStore(STORE_PROJECTS).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getStorageStats(): Promise<StorageStats> {
  const [settings, history, pinned, projects] = await Promise.all([
    getSettings(),
    getHistory(),
    getPinnedUnits(),
    getProjects(),
  ]);

  const projectItemsCount = projects.reduce((acc, p) => acc + p.items.length, 0);
  const jsonBytes = new Blob([JSON.stringify({ settings, history, pinned, projects })]).size;
  const estimatedKB = Math.max(0.4, Math.round((jsonBytes / 1024) * 10) / 10);

  return {
    historyCount: history.length,
    pinnedCount: pinned.length,
    projectsCount: projects.length,
    projectItemsCount,
    settingsCount: 1,
    totalItems: history.length + pinned.length + projectItemsCount + projects.length + 1,
    estimatedKB,
  };
}

export async function exportBackup(): Promise<BackupPayload> {
  const [settings, history, pinnedUnits, projects] = await Promise.all([
    getSettings(),
    getHistory(),
    getPinnedUnits(),
    getProjects(),
  ]);

  return {
    app: 'miqyas',
    version: '1.2.0',
    exportedAt: new Date().toISOString(),
    settings,
    history,
    pinnedUnits,
    projects,
  };
}

export async function importBackup(rawJson: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const parsed = JSON.parse(rawJson) as Partial<BackupPayload>;
    if (!parsed || parsed.app !== 'miqyas') {
      return { ok: false, error: 'INVALID_FORMAT' };
    }

    const nextSettings: AppSettings = { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) };
    const nextHistory: HistoryItem[] = Array.isArray(parsed.history) ? parsed.history : [];
    const nextPinned: PinnedUnit[] = Array.isArray(parsed.pinnedUnits) ? parsed.pinnedUnits : [];
    const nextProjects: ProjectFolder[] = Array.isArray(parsed.projects) ? parsed.projects : [];

    await saveSettings(nextSettings);
    await clearHistory();
    await clearPinnedUnits();
    await clearProjects();

    writeFallback({
      settings: nextSettings,
      history: nextHistory,
      pinnedUnits: nextPinned,
      projects: nextProjects,
    });

    const db = await openDB();
    if (db) {
      await new Promise<void>((resolve) => {
        try {
          const tx = db.transaction([STORE_HISTORY, STORE_PINNED, STORE_PROJECTS], 'readwrite');
          const hStore = tx.objectStore(STORE_HISTORY);
          for (const item of nextHistory) {
            hStore.put(item);
          }
          const pStore = tx.objectStore(STORE_PINNED);
          for (const item of nextPinned) {
            pStore.put(item);
          }
          const prStore = tx.objectStore(STORE_PROJECTS);
          for (const proj of nextProjects) {
            prStore.put(proj);
          }
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
    }

    return { ok: true };
  } catch {
    return { ok: false, error: 'PARSE_ERROR' };
  }
}
