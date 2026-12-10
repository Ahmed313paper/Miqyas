import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpDown,
  Box,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  Gauge,
  HardDrive,
  LayoutGrid,
  Ruler,
  Scale,
  Search,
  Star,
  Thermometer,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { NativeInput } from '../ui/NativeInput';
import { getCopy } from '../../utils/i18n';
import { cleanFloat, formatNumber } from '../../utils/mathEngine';
import {
  convertUnitValue,
  formatConvertedValue,
  UNIT_CATEGORIES,
} from '../../utils/units';
import { UnitPickerSheet } from './UnitPickerSheet';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  length: Ruler,
  area: LayoutGrid,
  volume: Box,
  mass: Scale,
  time: Clock,
  angle: Compass,
  force_pressure: Gauge,
  temperature: Thermometer,
  speed: Wind,
  energy_power: Zap,
  data: HardDrive,
};

function toEditableValue(val: number, decimals: number): string {
  if (!Number.isFinite(val)) return '';
  const cleaned = cleanFloat(val);
  if (cleaned === 0) return '0';
  const minThreshold = Math.pow(10, -decimals);
  if (Math.abs(cleaned) < minThreshold) {
    return formatNumber(cleaned, Math.min(8, Math.max(decimals, 6)));
  }
  return formatNumber(cleaned, decimals);
}

export const UnitConverterView: React.FC = () => {
  const {
    settings,
    bridgedValue,
    clearBridgedValue,
    pinnedUnits,
    togglePin,
    sendValueToTab,
    showToast,
    unitsSearchOpen,
    setUnitsSearchOpen,
    activeSubModal,
    setActiveSubModal,
  } = useAppBridge();
  const t = getCopy(settings.language);
  const isAr = settings.language === 'ar';

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('length');
  const [selectedSubGroup, setSelectedSubGroup] = useState<string>('pressure');
  const [fromUnitId, setFromUnitId] = useState<string>('m');
  const [targetUnitId, setTargetUnitId] = useState<string>('cm');

  const [activeSide, setActiveSide] = useState<'from' | 'to'>('from');
  const [fromText, setFromText] = useState<string>('1');
  const [toText, setToText] = useState<string>('');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (unitsSearchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [unitsSearchOpen]);

  useEffect(() => {
    if (bridgedValue && bridgedValue.source !== 'units') {
      setActiveSide('from');
      setFromText(String(bridgedValue.value));
      clearBridgedValue();
    }
  }, [bridgedValue, clearBridgedValue]);

  const activeCategory = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === selectedCategoryId) ?? UNIT_CATEGORIES[0],
    [selectedCategoryId]
  );

  // Sync sub-group & default units when category changes
  const handleSelectCategory = (catId: string) => {
    setSelectedCategoryId(catId);
    setActiveSide('from');
    const cat = UNIT_CATEGORIES.find((c) => c.id === catId);
    if (!cat) return;
    if (cat.subGroups && cat.subGroups.length > 0) {
      const sg = cat.subGroups[0].id;
      setSelectedSubGroup(sg);
      const sgUnits = cat.units.filter((u) => u.subGroup === sg);
      setFromUnitId(sgUnits[0]?.id ?? cat.units[0].id);
      setTargetUnitId(sgUnits[1]?.id ?? sgUnits[0]?.id ?? cat.units[0].id);
    } else {
      setFromUnitId(cat.units[0].id);
      setTargetUnitId(cat.units[1]?.id ?? cat.units[0].id);
    }
  };

  const handleSelectSubGroup = (sgId: string) => {
    setSelectedSubGroup(sgId);
    setActiveSide('from');
    const sgUnits = activeCategory.units.filter((u) => u.subGroup === sgId);
    if (sgUnits.length > 0) {
      setFromUnitId(sgUnits[0].id);
      setTargetUnitId(sgUnits[1]?.id ?? sgUnits[0].id);
    }
  };

  const compatibleUnits = useMemo(() => {
    if (activeCategory.subGroups && activeCategory.subGroups.length > 0) {
      return activeCategory.units.filter((u) => u.subGroup === selectedSubGroup);
    }
    return activeCategory.units;
  }, [activeCategory, selectedSubGroup]);

  const filteredUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return compatibleUnits;
    return compatibleUnits.filter(
      (u) =>
        u.nameAr.toLowerCase().includes(q) ||
        u.nameEn.toLowerCase().includes(q) ||
        u.symbol.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
    );
  }, [compatibleUnits, searchQuery]);

  // Bi-directional numeric state
  const effectiveFromNumeric = useMemo(() => {
    if (activeSide === 'from') {
      if (fromText.trim() === '' || fromText === '-' || fromText === '.') return NaN;
      const parsed = Number(fromText);
      return Number.isFinite(parsed) ? parsed : NaN;
    }
    if (toText.trim() === '' || toText === '-' || toText === '.') return NaN;
    const parsedTo = Number(toText);
    if (!Number.isFinite(parsedTo)) return NaN;
    return convertUnitValue(selectedCategoryId, targetUnitId, fromUnitId, parsedTo);
  }, [activeSide, fromText, toText, selectedCategoryId, fromUnitId, targetUnitId]);

  const primaryConverted = useMemo(() => {
    if (activeSide === 'to') {
      if (toText.trim() === '' || toText === '-' || toText === '.') return NaN;
      const parsedTo = Number(toText);
      return Number.isFinite(parsedTo) ? parsedTo : NaN;
    }
    return convertUnitValue(selectedCategoryId, fromUnitId, targetUnitId, effectiveFromNumeric);
  }, [activeSide, toText, selectedCategoryId, fromUnitId, targetUnitId, effectiveFromNumeric]);

  const displayFrom =
    activeSide === 'from' ? fromText : toEditableValue(effectiveFromNumeric, settings.decimals);

  const displayTo =
    activeSide === 'to' ? toText : toEditableValue(primaryConverted, settings.decimals);

  const handleSwap = () => {
    const nextFromVal = displayFrom || '1';
    setFromText(nextFromVal);
    setActiveSide('from');
    setFromUnitId(targetUnitId);
    setTargetUnitId(fromUnitId);
  };

  const handleCopy = (id: string, valText: string) => {
    if (!valText || valText === '—') return;
    navigator.clipboard?.writeText(valText).catch(() => {});
    setCopiedId(id);
    showToast(t.copiedToast);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1400);
  };

  const isPinned = (catId: string, unitId: string) =>
    pinnedUnits.some((p) => p.id === `${catId}:${unitId}`);

  const fromUnitObj = useMemo(
    () => compatibleUnits.find((u) => u.id === fromUnitId) ?? compatibleUnits[0],
    [compatibleUnits, fromUnitId]
  );

  const targetUnitObj = useMemo(
    () => compatibleUnits.find((u) => u.id === targetUnitId) ?? compatibleUnits[0],
    [compatibleUnits, targetUnitId]
  );

  const pickerSide: 'from' | 'to' | null =
    activeSubModal === 'unit-picker-from'
      ? 'from'
      : activeSubModal === 'unit-picker-to'
      ? 'to'
      : null;

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col gap-2.5 px-3 pt-2.5 pb-2 sm:px-4 sm:pt-3">
      {/* Collapsible Header-Triggered Search Bar + Concise Category Pills */}
      <div className="space-y-2 shrink-0">
        {unitsSearchOpen && (
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <NativeInput
              ref={searchInputRef}
              inputMode="text"
              numeric={false}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.units.searchPlaceholder}
              aria-label={t.units.searchPlaceholder}
              data-testid="units-search-input"
              className="w-full rounded-xl border border-[#7C3AED] bg-[var(--bg-surface)] py-2 ps-9 pe-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setUnitsSearchOpen(false);
              }}
              aria-label={t.units.closeSearch}
              data-testid="units-search-clear"
              className="absolute end-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Wider Category Bar with Left-Side Icons & Subtle Vertical Hairline Dividers */}
        <div
          role="tablist"
          aria-label="Unit Categories"
          data-testid="units-category-bar"
          className="flex items-center gap-1 overflow-x-auto scroll-x-region rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5"
        >
          {UNIT_CATEGORIES.map((cat, idx) => {
            const CategoryIcon = CATEGORY_ICONS[cat.id] ?? Ruler;
            const isActive = selectedCategoryId === cat.id;
            return (
              <React.Fragment key={cat.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-testid={`unit-cat-${cat.id}`}
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`flex min-w-max shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs whitespace-nowrap transition ${
                    isActive
                      ? 'bg-[#7C3AED] text-white shadow-sm'
                      : 'text-[var(--text-secondary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="font-semibold">{isAr ? cat.shortAr : cat.shortEn}</span>
                  <CategoryIcon className="h-4 w-4 shrink-0" />
                </button>
                {idx < UNIT_CATEGORIES.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="h-5 w-[1px] shrink-0 bg-black/10 dark:bg-white/10"
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {activeCategory.subGroups && activeCategory.subGroups.length > 0 && (
          <div className="flex items-center gap-1.5">
            {activeCategory.subGroups.map((sg) => (
              <button
                key={sg.id}
                type="button"
                onClick={() => handleSelectSubGroup(sg.id)}
                className={`min-h-[30px] rounded-xl px-3 py-1 text-[11px] font-bold transition ${
                  selectedSubGroup === sg.id
                    ? 'border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[#A78BFA]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {isAr ? sg.nameAr : sg.nameEn}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable Body: Symmetrical Conversion Card + Unified Instant Conversions Table */}
      <div className="flex-1 min-h-0 space-y-3 overflow-y-auto scroll-region pb-2">
        {/* Symmetrical Bi-Directional Conversion Card (من ⇅ إلى) */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-3.5 space-y-2">
          {/* Top Row (من) */}
          <div className="flex items-center gap-2">
            <span className="w-7 shrink-0 text-xs font-bold text-[var(--text-muted)]">
              {t.units.fromLabel}
            </span>

            <NativeInput
              dir="ltr"
              inputMode="decimal"
              value={displayFrom}
              onChange={(e) => {
                setActiveSide('from');
                setFromText(e.target.value);
              }}
              aria-label={t.units.amount}
              data-testid="unit-input-value"
              className="math-ltr min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-lg sm:text-xl font-extrabold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
            />

            <button
              type="button"
              onClick={() => setActiveSubModal('unit-picker-from')}
              aria-haspopup="dialog"
              aria-label={t.units.fromUnit}
              data-testid="unit-from-trigger"
              className="flex h-[44px] w-36 sm:w-44 shrink-0 items-center justify-between gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[#7C3AED] transition"
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate">
                <span className="truncate">
                  {fromUnitObj ? (isAr ? fromUnitObj.nameAr : fromUnitObj.nameEn) : fromUnitId}
                </span>
                <span dir="ltr" className="math-ltr shrink-0 text-[11px] font-semibold text-[#A78BFA]">
                  {fromUnitObj?.symbol}
                </span>
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            </button>
          </div>

          {/* Centered Hairline Swap Divider (⇅) */}
          <div className="relative flex items-center py-0.5">
            <div className="h-px flex-1 bg-[var(--border-subtle)]" />
            <button
              type="button"
              onClick={handleSwap}
              aria-label={t.units.swap}
              data-testid="units-swap-btn"
              className="mx-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--bg-elevated)] text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white transition"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
            </button>
            <div className="h-px flex-1 bg-[var(--border-subtle)]" />
          </div>

          {/* Bottom Row (إلى) — Bi-directional editable + tap-to-copy */}
          <div className="flex items-center gap-2">
            <span className="w-7 shrink-0 text-xs font-bold text-[#A78BFA]">
              {t.units.toLabel}
            </span>

            <div
              dir="ltr"
              className="flex min-w-0 flex-1 items-center rounded-xl border border-[var(--accent-border)] bg-[var(--bg-input)] focus-within:border-[#7C3AED]"
            >
              <NativeInput
                dir="ltr"
                inputMode="decimal"
                value={displayTo}
                onChange={(e) => {
                  setActiveSide('to');
                  setToText(e.target.value);
                }}
                aria-label={t.units.toLabel}
                data-testid="unit-primary-output"
                className="math-ltr min-w-0 flex-1 bg-transparent py-2 ps-3 pe-1 text-lg sm:text-xl font-extrabold text-[#A78BFA] focus:outline-none"
              />
              <button
                type="button"
                disabled={!Number.isFinite(primaryConverted)}
                onClick={() =>
                  handleCopy(
                    'primary-target',
                    formatConvertedValue(primaryConverted, settings.decimals)
                  )
                }
                aria-label={t.calc.copy}
                data-testid="unit-primary-copy"
                className="me-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-white/[0.06] hover:text-[#A78BFA] disabled:opacity-40 transition"
              >
                {copiedId === 'primary-target' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveSubModal('unit-picker-to')}
              aria-haspopup="dialog"
              aria-label={t.units.targetUnit}
              data-testid="unit-to-trigger"
              className="flex h-[44px] w-36 sm:w-44 shrink-0 items-center justify-between gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:border-[#7C3AED] transition"
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate">
                <span className="truncate">
                  {targetUnitObj ? (isAr ? targetUnitObj.nameAr : targetUnitObj.nameEn) : targetUnitId}
                </span>
                <span dir="ltr" className="math-ltr shrink-0 text-[11px] font-semibold text-[#A78BFA]">
                  {targetUnitObj?.symbol}
                </span>
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
            </button>
          </div>

          {/* Two Subtle Compact Action Pills Underneath */}
          <div className="flex items-center justify-start gap-2 ps-9 pt-0.5">
            <button
              type="button"
              disabled={!Number.isFinite(primaryConverted)}
              onClick={() => sendValueToTab('calculator', primaryConverted, targetUnitId, 'units')}
              className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-tint)] px-2.5 py-1 text-[11px] font-bold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white disabled:opacity-40 transition"
            >
              {t.units.sendToCalc}
            </button>
            <button
              type="button"
              disabled={!Number.isFinite(primaryConverted)}
              onClick={() => sendValueToTab('scale', primaryConverted, targetUnitId, 'units')}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 transition"
            >
              {t.units.sendToScale}
            </button>
          </div>
        </div>

        {/* Compact Unified Table for Instant Conversions (التحويلات الفورية) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[var(--text-secondary)]">
              {t.units.allUnitsSection}
            </span>
          </div>

          {filteredUnits.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-muted)]">
              {t.units.noResults}
            </div>
          ) : (
            <div
              data-testid="units-unified-table"
              className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            >
              {filteredUnits.map((u) => {
                const converted = convertUnitValue(
                  selectedCategoryId,
                  fromUnitId,
                  u.id,
                  effectiveFromNumeric
                );
                const formatted = formatConvertedValue(converted, settings.decimals);
                const pinned = isPinned(selectedCategoryId, u.id);
                const isSource = u.id === fromUnitId;
                const justCopied = copiedId === u.id;

                return (
                  <div
                    key={u.id}
                    data-testid={`unit-card-${u.id}`}
                    className={`flex items-center transition ${
                      isSource ? 'bg-[var(--accent-tint)]/45' : ''
                    }`}
                  >
                    {/* Tap-Anywhere-on-Row to Copy */}
                    <button
                      type="button"
                      onClick={() => handleCopy(u.id, formatted)}
                      className="flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-3 px-3.5 py-2 text-start hover:bg-white/[0.03] active:bg-[var(--accent-tint)]/60 transition"
                    >
                      <span className="flex min-w-0 items-baseline gap-1.5">
                        <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {isAr ? u.nameAr : u.nameEn}
                        </span>
                        <span
                          dir="ltr"
                          className="math-ltr shrink-0 text-xs font-medium text-[var(--text-muted)]"
                        >
                          {u.symbol}
                        </span>
                      </span>

                      {justCopied ? (
                        <span
                          data-testid={`unit-copied-${u.id}`}
                          className="shrink-0 text-xs font-bold text-emerald-400"
                        >
                          {t.units.copiedBadge}
                        </span>
                      ) : (
                        <span
                          dir="ltr"
                          data-testid={`unit-val-${u.id}`}
                          className="math-ltr shrink-0 text-sm sm:text-base font-bold text-[var(--text-primary)]"
                        >
                          {formatted}
                        </span>
                      )}
                    </button>

                    {/* Subtle Favorite Star (☆) */}
                    <button
                      type="button"
                      onClick={() => void togglePin(selectedCategoryId, u.id)}
                      aria-label={pinned ? t.units.unpin : t.units.pin}
                      aria-pressed={pinned}
                      className={`flex h-11 w-10 shrink-0 items-center justify-center transition ${
                        pinned
                          ? 'text-[#A78BFA]'
                          : 'text-[var(--text-muted)] hover:text-[#A78BFA]'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${pinned ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Custom Miqyas Unit Picker Bottom Sheet (replaces native OS select) */}
      <UnitPickerSheet
        isOpen={pickerSide !== null}
        title={t.units.pickerTitle}
        searchPlaceholder={t.units.pickerSearchPlaceholder}
        noResultsText={t.units.noResults}
        closeLabel={t.downloads.close}
        units={compatibleUnits}
        selectedUnitId={pickerSide === 'to' ? targetUnitId : fromUnitId}
        isAr={isAr}
        onSelect={(unitId) => {
          if (pickerSide === 'to') {
            setTargetUnitId(unitId);
          } else if (pickerSide === 'from') {
            setFromUnitId(unitId);
          }
        }}
        onClose={() => setActiveSubModal(null)}
      />
    </div>
  );
};
