import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  Compass,
  HardHat,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { DownloadsModal } from './components/DownloadsModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SaveToProjectSheet } from './components/SaveToProjectSheet';
import { SplashScreen } from './components/SplashScreen';
import { CalculatorView } from './components/calculator/CalculatorView';
import { EngineeringHubView } from './components/engineering/EngineeringHubView';
import { ScaleEngineView } from './components/scale/ScaleEngineView';
import { SettingsView } from './components/settings/SettingsView';
import { UnitConverterView } from './components/units/UnitConverterView';
import { AppBridgeProvider, useAppBridge } from './context/AppBridgeContext';
import { useAndroidBackGuard } from './hooks/useAndroidBackGuard';
import { TabId } from './types/miqyas';
import { getCopy } from './utils/i18n';

const MiqyasShell: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    settings,
    updateSettings,
    toastMessage,
    showToast,
    downloadsOpen,
    setDownloadsOpen,
    expandedSettingKey,
    setExpandedSettingKey,
    activeSubModal,
    setActiveSubModal,
    saveSheetPayload,
    closeSaveSheet,
    unitsSearchOpen,
    setUnitsSearchOpen,
  } = useAppBridge();

  const t = getCopy(settings.language);
  const [showSplash, setShowSplash] = useState(true);

  // Subtle Royal Purple pull-refresh feedback indicator (Rule 2)
  const [pullProgress, setPullProgress] = useState(0);
  const touchStartYRef = useRef<number | null>(null);

  const hasOpenOverlay = Boolean(
    saveSheetPayload ||
      downloadsOpen ||
      activeSubModal ||
      (activeTab === 'settings' && expandedSettingKey)
  );

  useAndroidBackGuard({
    activeTab,
    hasOpenOverlay,
    onCloseTopOverlay: () => {
      if (saveSheetPayload) {
        closeSaveSheet();
      } else if (downloadsOpen) {
        setDownloadsOpen(false);
      } else if (activeSubModal) {
        setActiveSubModal(null);
      } else if (expandedSettingKey) {
        setExpandedSettingKey(null);
      }
    },
    onReturnToRootTab: () => setActiveTab('calculator'),
    onShowExitToast: () => showToast(t.backExitToast, 2200),
  });

  // Rule 5: Desktop keyboard tab shortcuts Alt+1..Alt+5 & Escape closes modal
  useEffect(() => {
    const handleShortcuts = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (saveSheetPayload) closeSaveSheet();
        else if (downloadsOpen) setDownloadsOpen(false);
        else if (activeSubModal) setActiveSubModal(null);
        else if (expandedSettingKey) setExpandedSettingKey(null);
        return;
      }
      if (!e.altKey) return;
      const tabOrder: TabId[] = ['calculator', 'scale', 'engineering', 'units', 'settings'];
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < tabOrder.length) {
        e.preventDefault();
        setActiveTab(tabOrder[idx]);
      }
    };
    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  }, [
    saveSheetPayload,
    closeSaveSheet,
    downloadsOpen,
    activeSubModal,
    expandedSettingKey,
    setActiveTab,
    setDownloadsOpen,
    setActiveSubModal,
    setExpandedSettingKey,
  ]);

  // Rule 11: Block browser long-press context menu & Chrome Touch-to-Search outside editable inputs
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      const rawTarget = e.target as Node | null;
      const el =
        rawTarget && rawTarget.nodeType === 3
          ? rawTarget.parentElement
          : (rawTarget as HTMLElement | null);
      if (
        el &&
        (el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.isContentEditable ||
          Boolean(el.closest('input, textarea, [contenteditable="true"]')))
      ) {
        return;
      }
      e.preventDefault();
    };
    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'calculator', label: t.tabs.calculator, icon: <Calculator className="h-5 w-5" /> },
    { id: 'scale', label: t.tabs.scale, icon: <Compass className="h-5 w-5" /> },
    { id: 'engineering', label: t.tabs.engineering, icon: <HardHat className="h-5 w-5" /> },
    { id: 'units', label: t.tabs.units, icon: <ArrowLeftRight className="h-5 w-5" /> },
    { id: 'settings', label: t.tabs.settings, icon: <Settings className="h-5 w-5" /> },
  ];

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartYRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartYRef.current === null) return;
    const dy = e.touches[0].clientY - touchStartYRef.current;
    if (dy > 20 && dy < 120) {
      setPullProgress(Math.min(1, (dy - 20) / 80));
    }
  };

  const handleTouchEnd = () => {
    touchStartYRef.current = null;
    if (pullProgress > 0) setPullProgress(0);
  };

  return (
    <div
      className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] px-safe"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Dynamic Tab-Aware Header (hidden in Settings so purple hero card sits directly at top) */}
      {activeTab !== 'settings' && (
        <header className="pt-safe-header shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md z-20">
          <div className="short-landscape-header mx-auto flex h-11 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5 pb-1.5">
            <h1
              data-testid="dynamic-tab-title"
              className="truncate text-xl font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap"
            >
              {t.tabs[activeTab]}
            </h1>

            <div className="flex items-center gap-2 shrink-0">
              {activeTab === 'units' && (
                <button
                  type="button"
                  onClick={() => setUnitsSearchOpen((prev) => !prev)}
                  aria-label={unitsSearchOpen ? t.units.closeSearch : t.units.searchToggle}
                  aria-expanded={unitsSearchOpen}
                  data-testid="units-search-toggle"
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                    unitsSearchOpen
                      ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {unitsSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
                </button>
              )}
            </div>
          </div>

          {/* Custom Royal Purple Pull Feedback Indicator */}
          {pullProgress > 0 && (
            <div className="h-0.5 w-full bg-transparent overflow-hidden">
              <div
                className="h-full bg-[#7C3AED] transition-transform"
                style={{ transform: `scaleX(${pullProgress})` }}
              />
            </div>
          )}
        </header>
      )}

      {/* Main Scrollable / Interactive Viewport */}
      <main className="relative flex-1 min-h-0 overflow-hidden">
        {activeTab === 'calculator' && <CalculatorView />}
        {activeTab === 'scale' && <ScaleEngineView />}
        {activeTab === 'engineering' && <EngineeringHubView />}
        {activeTab === 'units' && <UnitConverterView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Fixed Bottom Navigation Bar (5 Tabs, respects safe-area-inset-bottom) */}
      <nav
        aria-label="Primary Navigation"
        className="pb-safe shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md z-20"
      >
        <div className="short-landscape-nav mx-auto grid h-14 max-w-4xl grid-cols-5 items-center px-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                data-testid={`nav-tab-${item.id}`}
                className={`flex h-full flex-col items-center justify-center gap-0.5 transition whitespace-nowrap ${
                  isActive
                    ? 'text-[#A78BFA]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className={`short-landscape-nav-icon flex h-7 w-11 items-center justify-center rounded-xl transition ${
                    isActive ? 'bg-[#7C3AED]/18 text-[#A78BFA]' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="text-[10px] sm:text-[11px] font-bold leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating Toast (for Back Guard, Copy, Bridge) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          data-testid="miqyas-toast"
          className="pointer-events-none fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-[var(--border-strong)] bg-[#141418]/95 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      {/* Smart Downloads Modal */}
      <DownloadsModal />

      {/* Cross-App Save to Project Sheet */}
      <SaveToProjectSheet />

      {/* 1.5s Surgical Architectural Splash Screen */}
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppBridgeProvider>
        <MiqyasShell />
      </AppBridgeProvider>
    </ErrorBoundary>
  );
}
