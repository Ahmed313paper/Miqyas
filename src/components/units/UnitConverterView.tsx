import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, Search, Star } from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { getCopy } from '../../utils/i18n';
import {
  convertUnitValue,
  formatConvertedValue,
  UNIT_CATEGORIES,
  UnitDefinition,
} from '../../utils/units';

export const UnitConverterView: React.FC = () => {
  const {
    settings,
    bridgedValue,
    clearBridgedValue,
    pinnedUnits,
    togglePin,
    sendValueToTab,
    showToast,
  } = useAppBridge();
  const t = getCopy(settings.language);
  const isAr = settings.language === 'ar';

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('length');
  const [selectedSubGroup, setSelectedSubGroup] = useState<string>('pressure');
  const [fromUnitId, setFromUnitId] = useState<string>('m');
  const [targetUnitId, setTargetUnitId] = useState<string>('cm');
  const [inputValue, setInputValue] = useState<string>('1');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (bridgedValue && bridgedValue.source !== 'units') {
      setInputValue(String(bridgedValue.value));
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

  const numericInput = useMemo(() => {
    const parsed = Number(inputValue);
    return Number.isFinite(parsed) ? parsed : NaN;
  }, [inputValue]);

  const primaryConverted = useMemo(() => {
    return convertUnitValue(selectedCategoryId, fromUnitId, targetUnitId, numericInput);
  }, [selectedCategoryId, fromUnitId, targetUnitId, numericInput]);

  const handleSwap = () => {
    setFromUnitId(targetUnitId);
    setTargetUnitId(fromUnitId);
  };

  const handleCopy = (id: string, valText: string) => {
    navigator.clipboard?.writeText(valText).catch(() => {});
    setCopiedId(id);
    showToast(t.copiedToast);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1400);
  };

  const isPinned = (catId: string, unitId: string) =>
    pinnedUnits.some((p) => p.id === `${catId}:${unitId}`);

  const pinnedInView: UnitDefinition[] = useMemo(() => {
    const pinnedIds = new Set(
      pinnedUnits.filter((p) => p.categoryId === selectedCategoryId).map((p) => p.unitId)
    );
    return compatibleUnits.filter((u) => pinnedIds.has(u.id));
  }, [pinnedUnits, selectedCategoryId, compatibleUnits]);

  return (
    <div className="mx-auto flex h-full w-full max-w-6xl flex-col gap-3 p-3 sm:p-4">
      {/* Search + Category Pills */}
      <div className="space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.units.searchPlaceholder}
            aria-label={t.units.searchPlaceholder}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 ps-10 pe-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#7C3AED] focus:outline-none"
          />
        </div>

        {/* Horizontal 11 Category Pills */}
        <div
          role="tablist"
          aria-label="Unit Categories"
          className="flex items-center gap-1.5 overflow-x-auto scroll-x-region pb-1"
        >
          {UNIT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategoryId === cat.id}
              onClick={() => handleSelectCategory(cat.id)}
              className={`min-h-[36px] shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition ${
                selectedCategoryId === cat.id
                  ? 'bg-[#7C3AED] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isAr ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>

        {activeCategory.subGroups && activeCategory.subGroups.length > 0 && (
          <div className="flex items-center gap-1.5">
            {activeCategory.subGroups.map((sg) => (
              <button
                key={sg.id}
                type="button"
                onClick={() => handleSelectSubGroup(sg.id)}
                className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-bold transition ${
                  selectedSubGroup === sg.id
                    ? 'bg-[var(--accent-tint)] border border-[var(--accent-border)] text-[#A78BFA]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {isAr ? sg.nameAr : sg.nameEn}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main 2-column responsive layout */}
      <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 overflow-y-auto scroll-region lg:overflow-hidden landscape:overflow-hidden lg:grid-cols-12 landscape:grid-cols-12">
        {/* Source Input + Primary Swap Card */}
        <div className="space-y-3 lg:col-span-5 landscape:col-span-5 lg:overflow-y-auto landscape:overflow-y-auto lg:scroll-region landscape:scroll-region">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.units.amount}
                </span>
                <input
                  type="text"
                  dir="ltr"
                  inputMode="decimal"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  data-testid="unit-input-value"
                  className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-lg font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {t.units.fromUnit}
                </span>
                <select
                  value={fromUnitId}
                  onChange={(e) => setFromUnitId(e.target.value)}
                  aria-label={t.units.fromUnit}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-sm font-semibold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                >
                  {compatibleUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {isAr ? u.nameAr : u.nameEn} ({u.symbol})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Swap & Primary Target Preview */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleSwap}
                aria-label={t.units.swap}
                className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[var(--accent-border)] bg-[var(--accent-tint)] px-3 py-2 text-xs font-bold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white transition shrink-0"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span>{t.units.swap}</span>
              </button>

              <select
                value={targetUnitId}
                onChange={(e) => setTargetUnitId(e.target.value)}
                aria-label="Target Unit"
                className="flex-1 min-w-0 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
              >
                {compatibleUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    {isAr ? u.nameAr : u.nameEn} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>

            {/* Primary Result + Bridge */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--accent-border)] bg-[var(--bg-input)] px-3.5 py-2.5">
              <span
                dir="ltr"
                data-testid="unit-primary-output"
                className="math-ltr text-lg font-bold text-[#A78BFA]"
              >
                {formatConvertedValue(primaryConverted, settings.decimals)}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!Number.isFinite(primaryConverted)}
                  onClick={() => sendValueToTab('calculator', primaryConverted, targetUnitId, 'units')}
                  className="rounded-lg bg-[var(--accent-tint)] px-2.5 py-1.5 text-[11px] font-bold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white disabled:opacity-40"
                >
                  {t.units.sendToCalc}
                </button>
                <button
                  type="button"
                  disabled={!Number.isFinite(primaryConverted)}
                  onClick={() => sendValueToTab('scale', primaryConverted, targetUnitId, 'units')}
                  className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
                >
                  {t.units.sendToScale}
                </button>
              </div>
            </div>
          </div>

          {/* Pinned Favorites Preview */}
          {pinnedInView.length > 0 && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-2">
              <div className="text-xs font-bold text-[#A78BFA]">{t.units.pinnedSection}</div>
              <div className="space-y-1.5">
                {pinnedInView.map((u) => {
                  const val = convertUnitValue(selectedCategoryId, fromUnitId, u.id, numericInput);
                  const str = formatConvertedValue(val, settings.decimals);
                  return (
                    <div
                      key={`pin-${u.id}`}
                      className="flex items-center justify-between rounded-xl bg-[var(--bg-input)] px-3 py-2 border border-[var(--accent-border)]"
                    >
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {isAr ? u.nameAr : u.nameEn}
                      </span>
                      <span dir="ltr" className="math-ltr text-sm font-bold text-[#A78BFA]">
                        {str} {u.symbol}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Simultaneous Multi-Unit Cards */}
        <div className="lg:col-span-7 landscape:col-span-7 flex flex-col lg:min-h-0 landscape:min-h-0">
          <div className="mb-2 flex items-center justify-between px-1 shrink-0">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {t.units.allUnitsSection}
            </span>
          </div>

          <div className="flex-1 space-y-2 lg:overflow-y-auto landscape:overflow-y-auto lg:scroll-region landscape:scroll-region pb-2">
            {filteredUnits.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--text-muted)]">
                {t.units.noResults}
              </div>
            ) : (
              filteredUnits.map((u) => {
                const converted = convertUnitValue(
                  selectedCategoryId,
                  fromUnitId,
                  u.id,
                  numericInput
                );
                const formatted = formatConvertedValue(converted, settings.decimals);
                const pinned = isPinned(selectedCategoryId, u.id);
                const isSource = u.id === fromUnitId;

                return (
                  <div
                    key={u.id}
                    data-testid={`unit-card-${u.id}`}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition ${
                      isSource
                        ? 'border-[var(--accent-border)] bg-[var(--accent-tint)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setTargetUnitId(u.id)}
                      className="min-w-0 flex-1 text-start"
                    >
                      <div className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {isAr ? u.nameAr : u.nameEn}
                      </div>
                      <div className="text-xs text-[var(--text-muted)] math-ltr" dir="ltr">
                        {u.symbol} · {isAr ? u.nameEn : u.nameAr}
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        dir="ltr"
                        data-testid={`unit-val-${u.id}`}
                        className="math-ltr text-base sm:text-lg font-bold text-[var(--text-primary)]"
                      >
                        {formatted}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleCopy(u.id, formatted)}
                        aria-label={`Copy ${u.nameEn}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      >
                        {copiedId === u.id ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => void togglePin(selectedCategoryId, u.id)}
                        aria-label={pinned ? t.units.unpin : t.units.pin}
                        aria-pressed={pinned}
                        className={`min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl transition ${
                          pinned
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[#A78BFA]'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${pinned ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
