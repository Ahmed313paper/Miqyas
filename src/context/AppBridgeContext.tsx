import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AppSettings,
  CalculatorSubMode,
  DEFAULT_SETTINGS,
  HistoryItem,
  PinnedUnit,
  ProjectFolder,
  ProjectSourceTag,
  SaveToProjectPayload,
  StorageStats,
  TabId,
} from '../types/miqyas';
import {
  addHistoryItem,
  addItemToProject,
  clearHistory,
  clearPinnedUnits,
  createProject,
  deleteProject,
  deleteProjectItem,
  getHistory,
  getPinnedUnits,
  getProjects,
  getSettings,
  getStorageStats,
  saveSettings,
  togglePinnedUnit,
} from '../utils/db';
import { getCopy } from '../utils/i18n';
import { formatNumber } from '../utils/mathEngine';

export interface BridgedValue {
  value: number;
  unit?: string;
  source?: string;
  kind?: 'linear' | 'area';
}

interface AppBridgeContextValue {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  bridgedValue: BridgedValue | null;
  sendValueToTab: (
    tab: TabId,
    value: number,
    unit?: string,
    source?: string,
    kind?: 'linear' | 'area'
  ) => void;
  clearBridgedValue: () => void;
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  reloadAllFromDB: () => Promise<void>;
  history: HistoryItem[];
  pushHistory: (
    expression: string,
    result: number,
    formatted: string,
    mode: CalculatorSubMode
  ) => Promise<void>;
  wipeHistory: () => Promise<void>;
  pinnedUnits: PinnedUnit[];
  togglePin: (categoryId: string, unitId: string) => Promise<void>;
  wipePinnedUnits: () => Promise<void>;
  projects: ProjectFolder[];
  addProject: (name: string, defaultScale?: string) => Promise<ProjectFolder[]>;
  saveToProject: (
    projectId: string,
    item: {
      label: string;
      valueText: string;
      numericValue?: number;
      unit?: string;
      source: ProjectSourceTag;
    }
  ) => Promise<void>;
  removeProjectItem: (projectId: string, itemId: string) => Promise<void>;
  removeProject: (projectId: string) => Promise<void>;
  saveSheetPayload: SaveToProjectPayload | null;
  openSaveSheet: (payload: SaveToProjectPayload) => void;
  closeSaveSheet: () => void;
  storageStats: StorageStats;
  refreshStats: () => Promise<void>;
  toastMessage: string | null;
  showToast: (msg: string, durationMs?: number) => void;
  downloadsOpen: boolean;
  setDownloadsOpen: (open: boolean) => void;
  expandedSettingKey: string | null;
  setExpandedSettingKey: (key: string | null) => void;
  activeSubModal: string | null;
  setActiveSubModal: (modal: string | null) => void;
  unitsSearchOpen: boolean;
  setUnitsSearchOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppBridgeContext = createContext<AppBridgeContextValue | null>(null);

const ENGINEERING_SUBPAGES = new Set([
  'stairs-ramps',
  'areas-volumes',
  'built-to-void',
  'triangles',
  'project-log',
]);

export const AppBridgeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabRaw] = useState<TabId>('calculator');
  const [bridgedValue, setBridgedValue] = useState<BridgedValue | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [pinnedUnits, setPinnedUnits] = useState<PinnedUnit[]>([]);
  const [projects, setProjects] = useState<ProjectFolder[]>([]);
  const [saveSheetPayload, setSaveSheetPayload] = useState<SaveToProjectPayload | null>(null);
  const [storageStats, setStorageStats] = useState<StorageStats>({
    historyCount: 0,
    pinnedCount: 0,
    projectsCount: 1,
    projectItemsCount: 0,
    settingsCount: 1,
    totalItems: 2,
    estimatedKB: 0.4,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [downloadsOpen, setDownloadsOpen] = useState(false);
  const [expandedSettingKey, setExpandedSettingKey] = useState<string | null>(null);
  const [activeSubModal, setActiveSubModal] = useState<string | null>(null);
  const [unitsSearchOpen, setUnitsSearchOpen] = useState(false);

  const setActiveTab = useCallback((tab: TabId) => {
    setActiveTabRaw(tab);
    setActiveSubModal((prev) => {
      if (tab !== 'engineering' && prev && ENGINEERING_SUBPAGES.has(prev)) return null;
      if (tab !== 'units' && (prev === 'unit-picker-from' || prev === 'unit-picker-to')) return null;
      return prev;
    });
  }, []);

  const applyThemeAndDirection = useCallback((s: AppSettings) => {
    const html = document.documentElement;
    html.setAttribute('data-theme', s.theme);
    html.setAttribute('dir', s.language === 'ar' ? 'rtl' : 'ltr');
    html.setAttribute('lang', s.language);
    if (s.theme === 'light') {
      html.classList.remove('dark');
    } else {
      html.classList.add('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        s.theme === 'light' ? '#f3f3f7' : s.theme === 'soft-dark' ? '#0d0d13' : '#050507'
      );
    }
  }, []);

  const refreshStats = useCallback(async () => {
    const stats = await getStorageStats();
    setStorageStats(stats);
  }, []);

  const reloadAllFromDB = useCallback(async () => {
    const [loadedSettings, loadedHistory, loadedPinned, loadedProjects] = await Promise.all([
      getSettings(),
      getHistory(),
      getPinnedUnits(),
      getProjects(),
    ]);
    setSettings(loadedSettings);
    applyThemeAndDirection(loadedSettings);
    setHistory(loadedHistory);
    setPinnedUnits(loadedPinned);
    setProjects(loadedProjects);
    const stats = await getStorageStats();
    setStorageStats(stats);
  }, [applyThemeAndDirection]);

  useEffect(() => {
    void reloadAllFromDB();
  }, [reloadAllFromDB]);

  const showToast = useCallback((msg: string, durationMs = 2200) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, durationMs);
  }, []);

  const updateSettings = useCallback(
    async (partial: Partial<AppSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        applyThemeAndDirection(next);
        void saveSettings(next).then(() => refreshStats());
        return next;
      });
    },
    [applyThemeAndDirection, refreshStats]
  );

  const sendValueToTab = useCallback(
    (
      tab: TabId,
      value: number,
      unit?: string,
      source?: string,
      kind: 'linear' | 'area' = 'linear'
    ) => {
      setBridgedValue({ value, unit, source, kind });
      setActiveTab(tab);
      const t = getCopy(settings.language);
      if (tab === 'scale') {
        const formattedVal = formatNumber(value, settings.decimals);
        const arUnitMap: Record<string, string> = {
          m: 'م',
          cm: 'سم',
          mm: 'مم',
          ft: 'قدم',
          in: 'إنش',
          m2: 'م²',
          cm2: 'سم²',
          mm2: 'مم²',
          ft2: 'قدم²',
        };
        const unitLabel =
          settings.language === 'ar'
            ? (unit && arUnitMap[unit]) || unit || 'م'
            : unit || 'm';
        showToast(`${t.sentToScalePrefix} ${formattedVal} ${unitLabel} ${t.sentToScaleSuffix}`);
      } else {
        showToast(`${t.sentToast} ${t.tabs[tab]}`);
      }
    },
    [setActiveTab, settings.decimals, settings.language, showToast]
  );

  const clearBridgedValue = useCallback(() => {
    setBridgedValue(null);
  }, []);

  const pushHistory = useCallback(
    async (expression: string, result: number, formatted: string, mode: CalculatorSubMode) => {
      const item: HistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        expression,
        result,
        formatted,
        mode,
        angleUnit: settings.angleUnit,
        timestamp: Date.now(),
      };
      const updated = await addHistoryItem(item);
      setHistory(updated);
      await refreshStats();
    },
    [settings.angleUnit, refreshStats]
  );

  const wipeHistory = useCallback(async () => {
    await clearHistory();
    setHistory([]);
    await refreshStats();
  }, [refreshStats]);

  const togglePin = useCallback(
    async (categoryId: string, unitId: string) => {
      const updated = await togglePinnedUnit(categoryId, unitId);
      setPinnedUnits(updated);
      await refreshStats();
    },
    [refreshStats]
  );

  const wipePinnedUnits = useCallback(async () => {
    await clearPinnedUnits();
    setPinnedUnits([]);
    await refreshStats();
  }, [refreshStats]);

  const addProject = useCallback(
    async (name: string, defaultScale = '1:100') => {
      const updated = await createProject(name, defaultScale);
      setProjects(updated);
      await refreshStats();
      return updated;
    },
    [refreshStats]
  );

  const saveToProject = useCallback(
    async (
      projectId: string,
      item: {
        label: string;
        valueText: string;
        numericValue?: number;
        unit?: string;
        source: ProjectSourceTag;
      }
    ) => {
      const updated = await addItemToProject(projectId, item);
      setProjects(updated);
      await refreshStats();
      const t = getCopy(settings.language);
      showToast(t.savedToProjectToast);
    },
    [refreshStats, settings.language, showToast]
  );

  const removeProjectItem = useCallback(
    async (projectId: string, itemId: string) => {
      const updated = await deleteProjectItem(projectId, itemId);
      setProjects(updated);
      await refreshStats();
    },
    [refreshStats]
  );

  const removeProject = useCallback(
    async (projectId: string) => {
      const updated = await deleteProject(projectId);
      setProjects(updated);
      await refreshStats();
    },
    [refreshStats]
  );

  const openSaveSheet = useCallback((payload: SaveToProjectPayload) => {
    setSaveSheetPayload(payload);
  }, []);

  const closeSaveSheet = useCallback(() => {
    setSaveSheetPayload(null);
  }, []);

  return (
    <AppBridgeContext.Provider
      value={{
        activeTab,
        setActiveTab,
        bridgedValue,
        sendValueToTab,
        clearBridgedValue,
        settings,
        updateSettings,
        reloadAllFromDB,
        history,
        pushHistory,
        wipeHistory,
        pinnedUnits,
        togglePin,
        wipePinnedUnits,
        projects,
        addProject,
        saveToProject,
        removeProjectItem,
        removeProject,
        saveSheetPayload,
        openSaveSheet,
        closeSaveSheet,
        storageStats,
        refreshStats,
        toastMessage,
        showToast,
        downloadsOpen,
        setDownloadsOpen,
        expandedSettingKey,
        setExpandedSettingKey,
        activeSubModal,
        setActiveSubModal,
        unitsSearchOpen,
        setUnitsSearchOpen,
      }}
    >
      {children}
    </AppBridgeContext.Provider>
  );
};

export function useAppBridge(): AppBridgeContextValue {
  const ctx = useContext(AppBridgeContext);
  if (!ctx) {
    throw new Error('useAppBridge must be used within AppBridgeProvider');
  }
  return ctx;
}
