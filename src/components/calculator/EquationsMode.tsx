import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { getCopy } from '../../utils/i18n';
import {
  EquationResult,
  formatComplex,
  formatNumber,
  solveCubic,
  solveLinearSystem,
  solveQuadratic,
} from '../../utils/mathEngine';

type EqType = 'quadratic' | 'cubic' | 'linear2' | 'linear3';

export const EquationsMode: React.FC = () => {
  const { settings, pushHistory, sendValueToTab, showToast } = useAppBridge();
  const t = getCopy(settings.language);

  const [eqType, setEqType] = useState<EqType>('quadratic');
  // Quadratic / Cubic coefficients
  const [qa, setQa] = useState('1');
  const [qb, setQb] = useState('-5');
  const [qc, setQc] = useState('6');
  const [qd, setQd] = useState('-6');

  // Linear 2x2
  const [lin2, setLin2] = useState([
    ['2', '1', '5'],
    ['1', '-1', '1'],
  ]);

  // Linear 3x3
  const [lin3, setLin3] = useState([
    ['1', '1', '1', '6'],
    ['0', '2', '5', '-4'],
    ['2', '5', '-1', '27'],
  ]);

  const [result, setResult] = useState<EquationResult | null>(null);

  const handleSolve = () => {
    let res: EquationResult;
    let summaryExpr = '';

    if (eqType === 'quadratic') {
      const a = Number(qa);
      const b = Number(qb);
      const c = Number(qc);
      res = solveQuadratic(a, b, c);
      summaryExpr = `${a}x² + ${b}x + ${c} = 0`;
    } else if (eqType === 'cubic') {
      const a = Number(qa);
      const b = Number(qb);
      const c = Number(qc);
      const d = Number(qd);
      res = solveCubic(a, b, c, d);
      summaryExpr = `${a}x³ + ${b}x² + ${c}x + ${d} = 0`;
    } else if (eqType === 'linear2') {
      const A = lin2.map((r) => [Number(r[0]), Number(r[1])]);
      const b = lin2.map((r) => Number(r[2]));
      res = solveLinearSystem(A, b);
      summaryExpr = 'Linear 2×2';
    } else {
      const A = lin3.map((r) => [Number(r[0]), Number(r[1]), Number(r[2])]);
      const b = lin3.map((r) => Number(r[3]));
      res = solveLinearSystem(A, b);
      summaryExpr = 'Linear 3×3';
    }

    setResult(res);
    if (res.ok && res.roots && res.roots.length > 0 && Math.abs(res.roots[0].im) < 1e-10) {
      const firstReal = res.roots[0].re;
      void pushHistory(summaryExpr, firstReal, formatNumber(firstReal, settings.decimals), 'equations');
    } else if (res.ok && res.solutionVector && res.solutionVector.length > 0) {
      const x0 = res.solutionVector[0];
      void pushHistory(summaryExpr, x0, formatNumber(x0, settings.decimals), 'equations');
    }
  };

  const renderCoeffInput = (val: string, onChange: (v: string) => void, label: string) => (
    <label className="flex flex-col gap-1">
      <span dir="ltr" className="math-ltr text-[11px] font-semibold text-[var(--text-muted)]">
        {label}
      </span>
      <input
        type="text"
        dir="ltr"
        inputMode="decimal"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={val}
        onChange={(e) => onChange(e.target.value)}
        className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-center text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
      />
    </label>
  );

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
      {/* Left / Input Column */}
      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7 landscape:col-span-7">
        {/* Sub-type selector */}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {(
            [
              { id: 'quadratic', label: 'ax² + bx + c = 0' },
              { id: 'cubic', label: 'ax³ + ... = 0' },
              { id: 'linear2', label: '2 × 2' },
              { id: 'linear3', label: '3 × 3' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setEqType(item.id);
                setResult(null);
              }}
              className={`min-h-[38px] rounded-xl px-2.5 py-2 text-xs font-bold transition math-ltr ${
                eqType === item.id
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {(eqType === 'quadratic' || eqType === 'cubic') && (
          <div className="space-y-3">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              {eqType === 'quadratic' ? t.calc.eqQuadratic : t.calc.eqCubic}
            </p>
            <div className={`grid gap-2 ${eqType === 'quadratic' ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
              {renderCoeffInput(qa, setQa, eqType === 'quadratic' ? 'a (x²)' : 'a (x³)')}
              {renderCoeffInput(qb, setQb, eqType === 'quadratic' ? 'b (x)' : 'b (x²)')}
              {renderCoeffInput(qc, setQc, eqType === 'quadratic' ? 'c' : 'c (x)')}
              {eqType === 'cubic' && renderCoeffInput(qd, setQd, 'd')}
            </div>
          </div>
        )}

        {eqType === 'linear2' && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--text-secondary)]">{t.calc.eqLinear2}</p>
            <div dir="ltr" className="space-y-2">
              {lin2.map((row, rIdx) => (
                <div key={rIdx} className="grid grid-cols-5 items-center gap-1.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={row[0]}
                    onChange={(e) => {
                      const next = lin2.map((r) => [...r]);
                      next[rIdx][0] = e.target.value;
                      setLin2(next);
                    }}
                    aria-label={`a${rIdx + 1}1`}
                    className="math-ltr rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 text-center text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                  <span className="math-ltr text-center text-xs text-[var(--text-muted)]">x +</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={row[1]}
                    onChange={(e) => {
                      const next = lin2.map((r) => [...r]);
                      next[rIdx][1] = e.target.value;
                      setLin2(next);
                    }}
                    aria-label={`a${rIdx + 1}2`}
                    className="math-ltr rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 text-center text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                  <span className="math-ltr text-center text-xs text-[var(--text-muted)]">y =</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={row[2]}
                    onChange={(e) => {
                      const next = lin2.map((r) => [...r]);
                      next[rIdx][2] = e.target.value;
                      setLin2(next);
                    }}
                    aria-label={`b${rIdx + 1}`}
                    className="math-ltr rounded-xl border border-[var(--accent-border)] bg-[var(--bg-input)] py-2 text-center text-sm font-bold text-[#A78BFA] focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {eqType === 'linear3' && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--text-secondary)]">{t.calc.eqLinear3}</p>
            <div dir="ltr" className="space-y-2 overflow-x-auto scroll-x-region">
              {lin3.map((row, rIdx) => (
                <div key={rIdx} className="grid min-w-[290px] grid-cols-7 items-center gap-1">
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={row[0]}
                    onChange={(e) => {
                      const next = lin3.map((r) => [...r]);
                      next[rIdx][0] = e.target.value;
                      setLin3(next);
                    }}
                    aria-label={`r${rIdx + 1}x`}
                    className="math-ltr rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 text-center text-xs font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                  <span className="math-ltr text-center text-[11px] text-[var(--text-muted)]">x+</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={row[1]}
                    onChange={(e) => {
                      const next = lin3.map((r) => [...r]);
                      next[rIdx][1] = e.target.value;
                      setLin3(next);
                    }}
                    aria-label={`r${rIdx + 1}y`}
                    className="math-ltr rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 text-center text-xs font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                  <span className="math-ltr text-center text-[11px] text-[var(--text-muted)]">y+</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={row[2]}
                    onChange={(e) => {
                      const next = lin3.map((r) => [...r]);
                      next[rIdx][2] = e.target.value;
                      setLin3(next);
                    }}
                    aria-label={`r${rIdx + 1}z`}
                    className="math-ltr rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] py-2 text-center text-xs font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
                  />
                  <span className="math-ltr text-center text-[11px] text-[var(--text-muted)]">z=</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    value={row[3]}
                    onChange={(e) => {
                      const next = lin3.map((r) => [...r]);
                      next[rIdx][3] = e.target.value;
                      setLin3(next);
                    }}
                    aria-label={`r${rIdx + 1}b`}
                    className="math-ltr rounded-lg border border-[var(--accent-border)] bg-[var(--bg-input)] py-2 text-center text-xs font-bold text-[#A78BFA] focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleSolve}
          className="w-full min-h-[44px] rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#6D28D9]"
        >
          {t.calc.solve}
        </button>
      </div>

      {/* Right / Results Column */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
        <h3 className="text-xs font-semibold text-[var(--text-secondary)]">{t.calc.roots}</h3>

        {!result ? (
          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
            {settings.language === 'ar'
              ? 'أدخل المعاملات واضغط «حل المعادلة» لعرض الجذور والمميز.'
              : 'Enter coefficients and tap Solve to inspect roots and discriminant.'}
          </p>
        ) : !result.ok ? (
          <p className="mt-4 text-sm font-semibold text-rose-400">{result.error}</p>
        ) : (
          <div className="mt-3 space-y-3">
            {result.discriminant !== undefined && (
              <div className="flex items-center justify-between rounded-xl bg-[var(--bg-input)] px-3 py-2 border border-[var(--border-subtle)]">
                <span className="text-xs text-[var(--text-secondary)]">
                  {eqType === 'quadratic' || eqType === 'cubic'
                    ? t.calc.discriminant
                    : t.calc.determinant}
                </span>
                <span dir="ltr" className="math-ltr text-sm font-bold text-[#A78BFA]">
                  {formatNumber(result.discriminant, settings.decimals)}
                </span>
              </div>
            )}

            {result.status === 'no_solution' && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-semibold text-rose-300">
                {t.calc.noSolution}
              </div>
            )}

            {result.status === 'infinite_solutions' && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-semibold text-amber-300">
                {t.calc.infiniteSolutions}
              </div>
            )}

            {result.roots &&
              result.roots.map((root, idx) => {
                const formatted = formatComplex(root, settings.decimals);
                const isReal = Math.abs(root.im) < 1e-10;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5"
                  >
                    <span dir="ltr" className="math-ltr text-xs font-semibold text-[var(--text-muted)]">
                      x{idx + 1} =
                    </span>
                    <div className="flex items-center gap-2">
                      <span dir="ltr" className="math-ltr text-base font-bold text-[var(--text-primary)]">
                        {formatted}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(formatted).catch(() => {});
                          showToast(t.copiedToast);
                        }}
                        aria-label={`Copy x${idx + 1}`}
                        className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {isReal && (
                        <button
                          type="button"
                          onClick={() => sendValueToTab('units', root.re, undefined, 'equations')}
                          className="rounded-lg bg-[var(--accent-tint)] px-2 py-1 text-[11px] font-semibold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white"
                        >
                          ↗
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

            {result.solutionVector &&
              result.solutionVector.map((val, idx) => {
                const varName = ['x', 'y', 'z'][idx] || `x${idx + 1}`;
                const formatted = formatNumber(val, settings.decimals);
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5"
                  >
                    <span dir="ltr" className="math-ltr text-xs font-semibold text-[var(--text-muted)]">
                      {varName} =
                    </span>
                    <div className="flex items-center gap-2">
                      <span dir="ltr" className="math-ltr text-base font-bold text-[var(--text-primary)]">
                        {formatted}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(formatted).catch(() => {});
                          showToast(t.copiedToast);
                        }}
                        aria-label={`Copy ${varName}`}
                        className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => sendValueToTab('units', val, undefined, 'linear')}
                        className="rounded-lg bg-[var(--accent-tint)] px-2 py-1 text-[11px] font-semibold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white"
                      >
                        ↗
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};
