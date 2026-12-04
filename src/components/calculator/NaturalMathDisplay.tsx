import React from 'react';
import { HistoryItem } from '../../types/miqyas';
import { Check, Copy, Trash2 } from 'lucide-react';

interface NaturalMathDisplayProps {
  expression: string;
  previewText: string;
  finalResult: string | null;
  errorText: string | null;
  angleUnit: 'DEG' | 'RAD';
  displayMode: 'DEC' | 'FRAC' | 'ENG';
  shiftActive: boolean;
  onToggleAngle: () => void;
  onToggleFraction: () => void;
  onToggleEng: () => void;
  onToggleShift: () => void;
  onCopyResult: () => void;
  onSendToTab: (tab: 'units' | 'scale' | 'engineering') => void;
  hasNumericResult: boolean;
  copied: boolean;
  labels: {
    deg: string;
    rad: string;
    exactMode: string;
    engMode: string;
    shiftLabel: string;
    copy: string;
    sendToUnits: string;
    sendToScale: string;
    sendToEng: string;
  };
  historyOpenMobile?: boolean;
  onToggleHistoryMobile?: () => void;
  historyCount: number;
  historyLabel: string;
}

export const NaturalMathDisplay: React.FC<NaturalMathDisplayProps> = ({
  expression,
  previewText,
  finalResult,
  errorText,
  angleUnit,
  displayMode,
  shiftActive,
  onToggleAngle,
  onToggleFraction,
  onToggleEng,
  onToggleShift,
  onCopyResult,
  onSendToTab,
  hasNumericResult,
  copied,
  labels,
  onToggleHistoryMobile,
  historyCount,
  historyLabel,
}) => {
  const [bridgeMenuOpen, setBridgeMenuOpen] = React.useState(false);

  const shownValue = errorText ? errorText : finalResult ?? (previewText || '0');

  // Render subtle visual enhancements for math tokens in LTR
  const formattedExpression = expression
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/sqrt\(/g, '√(')
    .replace(/cbrt\(/g, '∛(')
    .replace(/pi/g, 'π');

  return (
    <div className="short-landscape-display relative rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 sm:p-4">
      {/* Top engineering status & mode toggles */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleShift}
            aria-pressed={shiftActive}
            className={`calc-key min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-bold transition whitespace-nowrap ${
              shiftActive
                ? 'bg-[#7C3AED] text-white shadow-sm'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {labels.shiftLabel}
          </button>

          <button
            type="button"
            onClick={onToggleAngle}
            className="calc-key min-h-[32px] rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-border)] px-2.5 py-1 text-xs font-bold text-[#A78BFA] transition hover:bg-[#7C3AED] hover:text-white whitespace-nowrap"
          >
            {angleUnit === 'DEG' ? labels.deg : labels.rad}
          </button>

          <button
            type="button"
            onClick={onToggleFraction}
            aria-pressed={displayMode === 'FRAC'}
            className={`calc-key min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap ${
              displayMode === 'FRAC'
                ? 'bg-[#7C3AED] text-white'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            S⇔D
          </button>

          <button
            type="button"
            onClick={onToggleEng}
            aria-pressed={displayMode === 'ENG'}
            className={`calc-key min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-semibold transition whitespace-nowrap ${
              displayMode === 'ENG'
                ? 'bg-[#7C3AED] text-white'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            ENG
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {onToggleHistoryMobile && (
            <button
              type="button"
              onClick={onToggleHistoryMobile}
              className="lg:hidden landscape:hidden min-h-[32px] rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap"
            >
              {historyLabel} ({historyCount})
            </button>
          )}
          <button
            type="button"
            onClick={onCopyResult}
            disabled={!hasNumericResult}
            aria-label={labels.copy}
            className="min-h-[32px] rounded-lg bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 flex items-center gap-1"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          </button>

          <div className="relative">
            <button
              type="button"
              disabled={!hasNumericResult}
              onClick={() => setBridgeMenuOpen((v) => !v)}
              className="min-h-[32px] rounded-lg bg-[var(--accent-tint)] border border-[var(--accent-border)] px-2.5 py-1 text-xs font-semibold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white disabled:opacity-40 whitespace-nowrap"
            >
              ↗
            </button>
            {bridgeMenuOpen && hasNumericResult && (
              <div className="absolute end-0 top-9 z-30 min-w-[160px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setBridgeMenuOpen(false);
                    onSendToTab('units');
                  }}
                  className="w-full rounded-lg px-3 py-2 text-start text-xs font-medium text-[var(--text-primary)] hover:bg-[#7C3AED] hover:text-white"
                >
                  {labels.sendToUnits}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBridgeMenuOpen(false);
                    onSendToTab('scale');
                  }}
                  className="w-full rounded-lg px-3 py-2 text-start text-xs font-medium text-[var(--text-primary)] hover:bg-[#7C3AED] hover:text-white"
                >
                  {labels.sendToScale}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBridgeMenuOpen(false);
                    onSendToTab('engineering');
                  }}
                  className="w-full rounded-lg px-3 py-2 text-start text-xs font-medium text-[var(--text-primary)] hover:bg-[#7C3AED] hover:text-white"
                >
                  {labels.sendToEng}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expression Input Display (strictly LTR, autofill suppressed) */}
      <div className="mt-2.5 min-h-[34px] flex items-center justify-end overflow-x-auto scroll-x-region">
        <div
          dir="ltr"
          data-testid="calc-expression"
          className="math-ltr w-full text-right text-base sm:text-lg text-[var(--text-secondary)] whitespace-nowrap"
        >
          {formattedExpression || '0'}
        </div>
      </div>

      {/* Main Result Readout */}
      <div className="mt-1 min-h-[42px] flex items-end justify-end overflow-x-auto scroll-x-region">
        <div
          dir="ltr"
          data-testid="calc-result"
          className={`math-ltr w-full text-right text-2xl sm:text-3xl font-bold tracking-tight whitespace-nowrap ${
            errorText
              ? 'text-rose-400 text-lg'
              : finalResult !== null
              ? 'text-[var(--text-primary)]'
              : 'text-[#A78BFA]'
          }`}
        >
          {shownValue}
        </div>
      </div>
    </div>
  );
};

interface HistoryListProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  onSendToUnits: (val: number) => void;
  emptyText: string;
  title: string;
  clearLabel: string;
  sendLabel: string;
}

export const HistoryPanel: React.FC<HistoryListProps> = ({
  history,
  onSelect,
  onClear,
  onSendToUnits,
  emptyText,
  title,
  clearLabel,
  sendLabel,
}) => {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
      <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)]">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">{title}</span>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-rose-400 hover:bg-rose-500/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{clearLabel}</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-6 text-xs text-[var(--text-muted)]">
          {emptyText}
        </div>
      ) : (
        <div className="mt-2 flex-1 space-y-1.5 overflow-y-auto scroll-region">
          {history.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-xl bg-[var(--bg-input)] px-3 py-2 border border-[var(--border-subtle)]"
            >
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="flex-1 text-start min-w-0"
              >
                <div dir="ltr" className="math-ltr truncate text-xs text-[var(--text-muted)]">
                  {item.expression}
                </div>
                <div dir="ltr" className="math-ltr truncate text-sm font-bold text-[var(--text-primary)]">
                  = {item.formatted}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onSendToUnits(item.result)}
                title={sendLabel}
                aria-label={sendLabel}
                className="shrink-0 rounded-lg bg-[var(--accent-tint)] px-2 py-1 text-[11px] font-medium text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white"
              >
                ↗
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
