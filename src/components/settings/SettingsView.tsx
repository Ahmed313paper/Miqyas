import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileJson,
  HardDrive,
  Hash,
  Info,
  Languages,
  Palette,
  QrCode,
  RefreshCw,
  Ruler,
  ShieldCheck,
  Smartphone,
  Upload,
} from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { ThemeMode } from '../../types/miqyas';
import { exportBackup, importBackup } from '../../utils/db';
import { getCopy } from '../../utils/i18n';
import { generateQRMatrix } from '../../utils/qrSvg';
import { MiqyasLogo, MivraEmblem } from '../MiqyasLogo';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    storageStats,
    wipeHistory,
    wipePinnedUnits,
    reloadAllFromDB,
    showToast,
    setDownloadsOpen,
    expandedSettingKey,
    setExpandedSettingKey,
  } = useAppBridge();

  const t = getCopy(settings.language);
  const isAr = settings.language === 'ar';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  const toggleRow = (key: string) => {
    setExpandedSettingKey(expandedSettingKey === key ? null : key);
  };

  const ChevronIcon = isAr ? ChevronLeft : ChevronRight;

  const qrMatrix = useMemo(() => {
    const url = typeof window !== 'undefined' ? window.location.origin : 'https://miqyas.app';
    return generateQRMatrix(url);
  }, []);

  const handleExportJson = async () => {
    const payload = await exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `miqyas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = await importBackup(text);
    if (res.ok) {
      await reloadAllFromDB();
      showToast(t.settings.importSuccess);
    } else {
      showToast(t.settings.importError);
    }
    e.target.value = '';
  };

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    showToast(t.settings.updateReloading);
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        await reg?.update();
      }
    } catch {
      // Offline graceful ignore
    }
    window.setTimeout(() => {
      setCheckingUpdate(false);
      showToast(t.settings.updateUpToDate);
    }, 800);
  };

  const renderRowHeader = (
    rowKey: string,
    icon: React.ReactNode,
    label: string,
    badge?: string,
    onCustomClick?: () => void
  ) => {
    const isOpen = expandedSettingKey === rowKey;
    return (
      <button
        type="button"
        onClick={onCustomClick ?? (() => toggleRow(rowKey))}
        aria-expanded={onCustomClick ? undefined : isOpen}
        className="flex w-full min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-start transition hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED]/18 text-[#A78BFA]">
            {icon}
          </div>
          <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
            {label}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {badge && (
            <span className="rounded-lg bg-[#7C3AED]/18 border border-[#8B5CF6]/30 px-2.5 py-0.5 text-xs font-bold text-[#A78BFA] math-ltr">
              {badge}
            </span>
          )}
          <ChevronIcon
            className={`h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 ${
              isOpen ? (isAr ? '-rotate-90' : 'rotate-90') : ''
            }`}
          />
        </div>
      </button>
    );
  };

  return (
    <div className="pt-safe-settings h-full w-full overflow-y-auto scroll-region">
      <div className="mx-auto w-full max-w-3xl space-y-4 px-3 sm:px-5 pb-8">
        {/* 1. Hero Banner Card */}
        <div className="flex items-center gap-4 rounded-2xl bg-[#7C3AED] p-4 sm:p-5 text-white shadow-lg shadow-[#7C3AED]/20">
          <div className="rounded-2xl bg-white/15 p-1.5 backdrop-blur-sm">
            <MiqyasLogo size={52} rounded="rounded-xl" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight">{t.brandTitle}</h1>
            <p className="mt-0.5 text-xs sm:text-sm font-medium text-purple-100">
              {t.heroSubtitle}
            </p>
          </div>
        </div>

        {/* 2. Settings Header & Privacy Card */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{t.settings.title}</h2>
            <span className="rounded-lg bg-[#7C3AED]/20 border border-[#8B5CF6]/35 px-2.5 py-0.5 text-xs font-bold text-[#A78BFA] math-ltr">
              {t.settings.versionBadge}
            </span>
          </div>
          <p className="px-1 text-xs text-[var(--text-secondary)]">{t.settings.offlineNote}</p>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED]/18 text-[#A78BFA]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-[var(--text-primary)]">
                {t.settings.privacyTitle}
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {t.settings.privacySub}
              </div>
            </div>
            <div className="shrink-0 text-end">
              <div
                dir="ltr"
                data-testid="settings-saved-count"
                className="math-ltr text-lg font-bold text-[#A78BFA]"
              >
                {storageStats.totalItems}
              </div>
              <div className="text-[10px] text-[var(--text-muted)]">{t.settings.savedItems}</div>
            </div>
          </div>
        </div>

        {/* 3. Group 1 — Data & Storage */}
        <section className="space-y-1.5">
          <h3 className="px-2 text-xs font-bold text-[var(--text-muted)]">
            {t.settings.groupData}
          </h3>
          <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {/* Storage Manager */}
            <div>
              {renderRowHeader(
                'storage',
                <HardDrive className="h-4 w-4" />,
                t.settings.storageManager,
                `${storageStats.estimatedKB} KB`
              )}
              {expandedSettingKey === 'storage' && (
                <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[var(--text-muted)]">{t.calc.history}</div>
                      <div dir="ltr" className="math-ltr mt-1 text-base font-bold text-[var(--text-primary)]">
                        {storageStats.historyCount}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[var(--text-muted)]">{t.units.pinnedSection}</div>
                      <div dir="ltr" className="math-ltr mt-1 text-base font-bold text-[var(--text-primary)]">
                        {storageStats.pinnedCount}
                      </div>
                    </div>
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[var(--text-muted)]">{t.settings.projectsLabel}</div>
                      <div dir="ltr" className="math-ltr mt-1 text-base font-bold text-[#A78BFA]">
                        {storageStats.projectsCount} · {storageStats.projectItemsCount}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void wipeHistory()}
                      className="rounded-xl bg-rose-500/15 border border-rose-500/25 px-3.5 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/25"
                    >
                      {t.settings.clearHistoryBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => void wipePinnedUnits()}
                      className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      {t.settings.clearPinnedBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Backup & Restore */}
            <div>
              {renderRowHeader(
                'backup',
                <FileJson className="h-4 w-4" />,
                t.settings.backupRestore,
                t.settings.jsonBadge
              )}
              {expandedSettingKey === 'backup' && (
                <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
                  <button
                    type="button"
                    onClick={() => void handleExportJson()}
                    className="flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#6D28D9]"
                  >
                    <Download className="h-4 w-4" />
                    <span>{t.settings.exportJson}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[#7C3AED]"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{t.settings.importJson}</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={(e) => void handleImportFile(e)}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 4. Group 2 — Customization & Engineering */}
        <section className="space-y-1.5">
          <h3 className="px-2 text-xs font-bold text-[var(--text-muted)]">
            {t.settings.groupCustom}
          </h3>
          <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {/* Decimal Precision */}
            <div>
              {renderRowHeader(
                'decimals',
                <Hash className="h-4 w-4" />,
                t.settings.decimalPrecision,
                `${settings.decimals}`
              )}
              {expandedSettingKey === 'decimals' && (
                <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
                  {[2, 3, 4, 5, 6].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => void updateSettings({ decimals: d })}
                      className={`math-ltr min-h-[38px] min-w-[46px] rounded-xl px-3 py-1.5 text-sm font-bold transition ${
                        settings.decimals === d
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Unit & Angle System */}
            <div>
              {renderRowHeader(
                'units_angle',
                <Ruler className="h-4 w-4" />,
                t.settings.unitAngleSystem,
                `${settings.unitSystem === 'metric' ? 'SI' : 'IMP'} · ${settings.angleUnit}`
              )}
              {expandedSettingKey === 'units_angle' && (
                <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void updateSettings({ unitSystem: 'metric' })}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        settings.unitSystem === 'metric'
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {t.settings.metric}
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateSettings({ unitSystem: 'imperial' })}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        settings.unitSystem === 'imperial'
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {t.settings.imperial}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(['DEG', 'RAD'] as const).map((ang) => (
                      <button
                        key={ang}
                        type="button"
                        onClick={() => void updateSettings({ angleUnit: ang })}
                        className={`math-ltr rounded-xl px-4 py-2 text-xs font-bold transition ${
                          settings.angleUnit === ang
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {ang}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme */}
            <div>
              {renderRowHeader(
                'theme',
                <Palette className="h-4 w-4" />,
                t.settings.themeAppearance,
                t.settings.themes[settings.theme]
              )}
              {expandedSettingKey === 'theme' && (
                <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
                  {(['oled', 'soft-dark', 'light'] as ThemeMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => void updateSettings({ theme: mode })}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        settings.theme === mode
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {t.settings.themes[mode]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Language */}
            <div>
              {renderRowHeader(
                'language',
                <Languages className="h-4 w-4" />,
                t.settings.languageLabel,
                settings.language === 'ar' ? 'العربية' : 'English'
              )}
              {expandedSettingKey === 'language' && (
                <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
                  <button
                    type="button"
                    onClick={() => void updateSettings({ language: 'ar' })}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                      settings.language === 'ar'
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    العربية (RTL)
                  </button>
                  <button
                    type="button"
                    onClick={() => void updateSettings({ language: 'en' })}
                    className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                      settings.language === 'en'
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    English (LTR)
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 5. Group 3 — System & App */}
        <section className="space-y-1.5">
          <h3 className="px-2 text-xs font-bold text-[var(--text-muted)]">
            {t.settings.groupSystem}
          </h3>
          <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {/* Device Apps & Updates */}
            <div>
              {renderRowHeader(
                'downloads',
                <Smartphone className="h-4 w-4" />,
                t.settings.appDownloads,
                'V1.2',
                () => setDownloadsOpen(true)
              )}
            </div>

            {/* Instant Update Check */}
            <div>
              {renderRowHeader(
                'check_update',
                <RefreshCw className={`h-4 w-4 ${checkingUpdate ? 'animate-spin' : ''}`} />,
                t.settings.checkUpdates,
                t.settings.instantUpdate,
                () => void handleCheckUpdate()
              )}
            </div>

            {/* Share QR */}
            <div>
              {renderRowHeader(
                'qr',
                <QrCode className="h-4 w-4" />,
                t.settings.shareQr
              )}
              {expandedSettingKey === 'qr' && (
                <div className="flex flex-col items-center gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-5">
                  <div className="rounded-2xl bg-white p-3 shadow-md">
                    <svg
                      width={168}
                      height={168}
                      viewBox={`0 0 ${qrMatrix.length + 4} ${qrMatrix.length + 4}`}
                      aria-label="Miqyas QR Code"
                    >
                      <rect
                        width={qrMatrix.length + 4}
                        height={qrMatrix.length + 4}
                        fill="#FFFFFF"
                      />
                      {qrMatrix.map((row, r) =>
                        row.map((dark, c) =>
                          dark ? (
                            <rect
                              key={`${r}-${c}`}
                              x={c + 2}
                              y={r + 2}
                              width={1}
                              height={1}
                              fill="#050507"
                            />
                          ) : null
                        )
                      )}
                    </svg>
                  </div>
                  <div dir="ltr" className="math-ltr text-xs text-[var(--text-secondary)] break-all text-center">
                    {typeof window !== 'undefined' ? window.location.origin : ''}
                  </div>
                </div>
              )}
            </div>

            {/* About */}
            <div>
              {renderRowHeader(
                'about',
                <Info className="h-4 w-4" />,
                t.settings.aboutApp,
                '1.2.0'
              )}
              {expandedSettingKey === 'about' && (
                <div className="space-y-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 text-xs text-[var(--text-secondary)]">
                  <div className="font-bold text-[var(--text-primary)]">{t.brandTitle}</div>
                  <div>Build: V1.2.0 (Stage 3 — Complete Engineering Hub)</div>
                  <div>Engine: mathjs + Scale, Geometry, Zoning, Stairs & Triangle Solvers + IndexedDB</div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. Bottom Signature Footer Card */}
        <footer className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <MiqyasLogo size={44} rounded="rounded-xl" />
            <div>
              <div className="text-base font-bold text-[var(--text-primary)]">
                V1.2 {t.brandTitle}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {t.settings.footerDesc}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-1 border-t border-[var(--border-subtle)] pt-4">
            <MivraEmblem />
            <span className="math-ltr text-xs font-extrabold tracking-[0.22em] text-[var(--text-primary)]">
              MIVRA
            </span>
            <span className="text-[11px] font-semibold text-[var(--text-muted)]">ميرفا</span>
          </div>
        </footer>
      </div>
    </div>
  );
};
