import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { NativeInput } from '../ui/NativeInput';
import { UnitDefinition } from '../../utils/units';

interface UnitPickerSheetProps {
  isOpen: boolean;
  title: string;
  searchPlaceholder: string;
  noResultsText: string;
  closeLabel: string;
  units: UnitDefinition[];
  selectedUnitId: string;
  isAr: boolean;
  onSelect: (unitId: string) => void;
  onClose: () => void;
}

export const UnitPickerSheet: React.FC<UnitPickerSheetProps> = ({
  isOpen,
  title,
  searchPlaceholder,
  noResultsText,
  closeLabel,
  units,
  selectedUnitId,
  isAr,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return units;
    return units.filter(
      (u) =>
        u.nameAr.toLowerCase().includes(q) ||
        u.nameEn.toLowerCase().includes(q) ||
        u.symbol.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
    );
  }, [units, query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      data-testid="unit-picker-sheet"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[82dvh] w-full max-w-md flex-col rounded-t-3xl sm:rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl pb-safe">
        {/* Drag Handle Pill */}
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 mb-1 h-1.5 w-10 shrink-0 rounded-full bg-black/15 dark:bg-white/15"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 pt-2 pb-3 shrink-0">
          <h2 className="text-base font-extrabold text-[var(--text-primary)]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            data-testid="unit-picker-close"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Optional Quick Filter */}
        <div className="px-4 pb-3 shrink-0">
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <NativeInput
              ref={searchRef}
              inputMode="text"
              numeric={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              data-testid="unit-picker-search"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2.5 ps-9 pe-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[#7C3AED] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={closeLabel}
                className="absolute end-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Miqyas-Styled Unit Rows */}
        <div className="flex-1 min-h-0 overflow-y-auto scroll-region px-4 pb-4 space-y-1.5">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-6 text-center text-xs text-[var(--text-muted)]">
              {noResultsText}
            </div>
          ) : (
            filtered.map((unit) => {
              const isSelected = unit.id === selectedUnitId;
              return (
                <button
                  key={unit.id}
                  type="button"
                  data-testid={`unit-picker-option-${unit.id}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    onSelect(unit.id);
                    onClose();
                  }}
                  className={`flex w-full min-h-[50px] items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-start transition ${
                    isSelected
                      ? 'border-purple-500/50 bg-purple-500/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {/* Right side (in RTL): Unit Name + Purple Symbol Pill */}
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {isAr ? unit.nameAr : unit.nameEn}
                    </span>
                    <span
                      dir="ltr"
                      className="math-ltr shrink-0 rounded-md bg-purple-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-[#A78BFA]"
                    >
                      {unit.symbol}
                    </span>
                  </div>

                  {/* Left side (in RTL): Custom Miqyas Purple Check Circle */}
                  <span
                    aria-hidden="true"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${
                      isSelected
                        ? 'bg-[#7C3AED] text-white shadow-sm'
                        : 'border border-[var(--border-strong)] bg-transparent'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
