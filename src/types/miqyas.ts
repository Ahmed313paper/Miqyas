export type ThemeMode = 'oled' | 'soft-dark' | 'light';
export type AppLanguage = 'ar' | 'en';
export type UnitSystem = 'metric' | 'imperial';
export type AngleUnit = 'DEG' | 'RAD';

export type TabId = 'calculator' | 'scale' | 'engineering' | 'units' | 'settings';
export type CalculatorSubMode = 'scientific' | 'equations' | 'calculus' | 'matrices';

export type ProjectSourceTag =
  | 'scale'
  | 'stairs'
  | 'areas'
  | 'zoning'
  | 'triangles'
  | 'manual';

export interface ProjectLogItem {
  id: string;
  label: string;
  valueText: string;
  numericValue?: number;
  unit?: string;
  source: ProjectSourceTag;
  createdAt: number;
}

export interface ProjectFolder {
  id: string;
  name: string;
  defaultScale: string;
  createdAt: number;
  updatedAt: number;
  items: ProjectLogItem[];
}

export interface SaveToProjectPayload {
  defaultLabel: string;
  valueText: string;
  numericValue?: number;
  unit?: string;
  source: ProjectSourceTag;
}

export interface AppSettings {
  decimals: number;
  unitSystem: UnitSystem;
  angleUnit: AngleUnit;
  theme: ThemeMode;
  language: AppLanguage;
}

export const DEFAULT_SETTINGS: AppSettings = {
  decimals: 3,
  unitSystem: 'metric',
  angleUnit: 'DEG',
  theme: 'oled',
  language: 'ar',
};

export interface HistoryItem {
  id: string;
  expression: string;
  result: number;
  formatted: string;
  mode: CalculatorSubMode;
  angleUnit: AngleUnit;
  timestamp: number;
}

export interface PinnedUnit {
  id: string; // `${categoryId}:${unitId}`
  categoryId: string;
  unitId: string;
  createdAt: number;
}

export interface StorageStats {
  historyCount: number;
  pinnedCount: number;
  projectsCount: number;
  projectItemsCount: number;
  settingsCount: number;
  totalItems: number;
  estimatedKB: number;
}

export interface BackupPayload {
  app: 'miqyas';
  version: string;
  exportedAt: string;
  settings: AppSettings;
  history: HistoryItem[];
  pinnedUnits: PinnedUnit[];
  projects?: ProjectFolder[];
}
