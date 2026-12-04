import React, { useState } from 'react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { getCopy } from '../../utils/i18n';
import { computeMatrixOp, formatNumber, MatrixOpResult } from '../../utils/mathEngine';

function createZeroGrid(size: number, identity = false): string[][] {
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => (identity ? (r === c ? '1' : '0') : r === c ? '2' : '1'))
  );
}

export const MatricesMode: React.FC = () => {
  const { settings, pushHistory, sendValueToTab, showToast } = useAppBridge();
  const t = getCopy(settings.language);

  const [size, setSize] = useState<2 | 3 | 4>(2);
  const [matA, setMatA] = useState<string[][]>(() => [
    ['4', '7'],
    ['2', '6'],
  ]);
  const [matB, setMatB] = useState<string[][]>(() => createZeroGrid(2, true));
  const [scalarK, setScalarK] = useState('2');
  const [result, setResult] = useState<MatrixOpResult | null>(null);
  const [activeOpLabel, setActiveOpLabel] = useState<string>('');

  const handleSizeChange = (nextSize: 2 | 3 | 4) => {
    setSize(nextSize);
    setMatA(createZeroGrid(nextSize, false));
    setMatB(createZeroGrid(nextSize, true));
    setResult(null);
  };

  const toNumericMatrix = (grid: string[][]): number[][] =>
    grid.map((row) => row.map((v) => Number(v)));

  const runOp = (
    op: 'add' | 'sub' | 'mul' | 'det' | 'inv' | 'trans' | 'scalar',
    label: string
  ) => {
    const A = toNumericMatrix(matA);
    const B = toNumericMatrix(matB);
    const k = Number(scalarK);
    const res = computeMatrixOp(op, A, B, k);
    setResult(res);
    setActiveOpLabel(label);

    if (res.ok && res.scalar !== undefined) {
      void pushHistory(`${label} (A)`, res.scalar, formatNumber(res.scalar, settings.decimals), 'matrices');
    }
  };

  const renderGrid = (
    title: string,
    grid: string[][],
    setGrid: React.Dispatch<React.SetStateAction<string[][]>>
  ) => (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3">
      <div className="mb-2 text-xs font-semibold text-[var(--text-secondary)]">{title}</div>
      <div
        dir="ltr"
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => (
            <input
              key={`${r}-${c}`}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              aria-label={`${title} [${r + 1},${c + 1}]`}
              value={val}
              onChange={(e) => {
                const next = grid.map((rw) => [...rw]);
                next[r][c] = e.target.value;
                setGrid(next);
              }}
              className="math-ltr w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 text-center text-xs sm:text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
            />
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
      {/* Left: Inputs & Operations */}
      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7 landscape:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {t.calc.matrixSize}
          </span>
          <div className="flex items-center gap-1.5">
            {([2, 3, 4] as const).map((dim) => (
              <button
                key={dim}
                type="button"
                onClick={() => handleSizeChange(dim)}
                className={`math-ltr min-h-[34px] rounded-lg px-3 py-1 text-xs font-bold transition ${
                  size === dim
                    ? 'bg-[#7C3AED] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {dim}×{dim}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {renderGrid(t.calc.matrixA, matA, setMatA)}
          {renderGrid(t.calc.matrixB, matB, setMatB)}
        </div>

        {/* Scalar + Operations */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-1.5">
            <span dir="ltr" className="math-ltr text-xs font-semibold text-[var(--text-muted)]">
              k =
            </span>
            <input
              type="text"
              dir="ltr"
              inputMode="decimal"
              autoComplete="off"
              value={scalarK}
              onChange={(e) => setScalarK(e.target.value)}
              aria-label={t.calc.scalarK}
              className="math-ltr w-12 bg-transparent text-center text-xs font-bold text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          {[
            { op: 'add' as const, label: 'A + B' },
            { op: 'sub' as const, label: 'A − B' },
            { op: 'mul' as const, label: 'A × B' },
            { op: 'det' as const, label: 'det(A)' },
            { op: 'inv' as const, label: 'A⁻¹' },
            { op: 'trans' as const, label: 'Aᵀ' },
            { op: 'scalar' as const, label: 'k × A' },
          ].map((btn) => (
            <button
              key={btn.op}
              type="button"
              onClick={() => runOp(btn.op, btn.label)}
              className="math-ltr min-h-[36px] rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-border)] px-3 py-1.5 text-xs font-bold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white transition"
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Output Matrix / Scalar */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
            {t.calc.result} {activeOpLabel ? `(${activeOpLabel})` : ''}
          </h3>
        </div>

        {!result ? (
          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
            {settings.language === 'ar'
              ? 'اختر عملية مصفوفية لعرض الناتج.'
              : 'Choose a matrix operation to compute result.'}
          </p>
        ) : !result.ok ? (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-semibold text-rose-300">
            {result.error === 'SINGULAR_MATRIX' ? t.calc.singularWarning : result.error}
          </div>
        ) : result.scalar !== undefined ? (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
            <span
              dir="ltr"
              data-testid="matrix-scalar-result"
              className="math-ltr text-2xl font-bold text-[var(--text-primary)]"
            >
              {formatNumber(result.scalar, settings.decimals)}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const text = formatNumber(result.scalar!, settings.decimals);
                  navigator.clipboard?.writeText(text).catch(() => {});
                  showToast(t.copiedToast);
                }}
                className="rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                {t.calc.copy}
              </button>
              <button
                type="button"
                onClick={() => sendValueToTab('units', result.scalar!, undefined, 'matrices')}
                className="rounded-lg bg-[var(--accent-tint)] px-2.5 py-1.5 text-xs font-semibold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white"
              >
                ↗
              </button>
            </div>
          </div>
        ) : result.matrix ? (
          <div
            dir="ltr"
            data-testid="matrix-grid-result"
            className="mt-4 grid gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3"
            style={{ gridTemplateColumns: `repeat(${result.matrix[0].length}, minmax(0, 1fr))` }}
          >
            {result.matrix.flatMap((row, r) =>
              row.map((val, c) => (
                <div
                  key={`${r}-${c}`}
                  className="math-ltr rounded-lg bg-[var(--bg-surface)] py-2 text-center text-xs sm:text-sm font-bold text-[var(--text-primary)] border border-[var(--border-subtle)]"
                >
                  {formatNumber(val, settings.decimals)}
                </div>
              ))
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
