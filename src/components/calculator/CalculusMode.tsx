import React, { useState } from 'react';
import { Copy } from 'lucide-react';
import { useAppBridge } from '../../context/AppBridgeContext';
import { getCopy } from '../../utils/i18n';
import {
  computeDefiniteIntegral,
  computeDerivative,
  DerivativeResult,
  IntegralResult,
} from '../../utils/mathEngine';

const QUICK_CHIPS = ['x^2', 'x^3', 'sin(x)', 'cos(x)', 'exp(x)', 'ln(x)', '1/x'];

export const CalculusMode: React.FC = () => {
  const { settings, pushHistory, sendValueToTab, showToast } = useAppBridge();
  const t = getCopy(settings.language);

  const [subMode, setSubMode] = useState<'derivative' | 'integral'>('derivative');
  const [expr, setExpr] = useState('x^3 + 2*x');
  const [pointX, setPointX] = useState('2');
  const [limitA, setLimitA] = useState('0');
  const [limitB, setLimitB] = useState('3');

  const [derivResult, setDerivResult] = useState<DerivativeResult | null>(null);
  const [integralResult, setIntegralResult] = useState<IntegralResult | null>(null);

  const handleCompute = () => {
    if (subMode === 'derivative') {
      const xVal = Number(pointX);
      const res = computeDerivative(expr, xVal, settings.decimals);
      setDerivResult(res);
      if (res.ok && res.numericAtPoint !== undefined && res.formatted) {
        void pushHistory(`d/dx(${expr}) @ x=${xVal}`, res.numericAtPoint, res.formatted, 'calculus');
      }
    } else {
      const a = Number(limitA);
      const b = Number(limitB);
      const res = computeDefiniteIntegral(expr, a, b, settings.decimals);
      setIntegralResult(res);
      if (res.ok && res.value !== undefined && res.formatted) {
        void pushHistory(`∫[${a},${b}](${expr})dx`, res.value, res.formatted, 'calculus');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 landscape:grid-cols-12">
      {/* Inputs */}
      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-7 landscape:col-span-7">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSubMode('derivative')}
            className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition ${
              subMode === 'derivative'
                ? 'bg-[#7C3AED] text-white'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.calc.derivativeTab}
          </button>
          <button
            type="button"
            onClick={() => setSubMode('integral')}
            className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-bold transition ${
              subMode === 'integral'
                ? 'bg-[#7C3AED] text-white'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.calc.integralTab}
          </button>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {t.calc.functionFx}
          </span>
          <input
            type="text"
            dir="ltr"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="x^2 + sin(x)"
            className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
          />
        </label>

        {/* Quick-insert chips */}
        <div dir="ltr" className="flex flex-wrap gap-1.5">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setExpr((prev) => (prev.trim() ? `${prev} + ${chip}` : chip))}
              className="math-ltr rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)] hover:border-[#7C3AED] hover:text-[var(--text-primary)]"
            >
              {chip}
            </button>
          ))}
        </div>

        {subMode === 'derivative' ? (
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              {t.calc.atPointX}
            </span>
            <input
              type="text"
              dir="ltr"
              inputMode="decimal"
              autoComplete="off"
              value={pointX}
              onChange={(e) => setPointX(e.target.value)}
              className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
            />
          </label>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {t.calc.lowerA}
              </span>
              <input
                type="text"
                dir="ltr"
                inputMode="decimal"
                autoComplete="off"
                value={limitA}
                onChange={(e) => setLimitA(e.target.value)}
                className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-center text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                {t.calc.upperB}
              </span>
              <input
                type="text"
                dir="ltr"
                inputMode="decimal"
                autoComplete="off"
                value={limitB}
                onChange={(e) => setLimitB(e.target.value)}
                className="math-ltr w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2.5 text-center text-sm font-bold text-[var(--text-primary)] focus:border-[#7C3AED] focus:outline-none"
              />
            </label>
          </div>
        )}

        <button
          type="button"
          onClick={handleCompute}
          className="w-full min-h-[44px] rounded-xl bg-[#7C3AED] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#6D28D9]"
        >
          {t.calc.compute}
        </button>
      </div>

      {/* Results */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 lg:col-span-5 landscape:col-span-5">
        <h3 className="text-xs font-semibold text-[var(--text-secondary)]">{t.calc.result}</h3>

        {subMode === 'derivative' ? (
          !derivResult ? (
            <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
              {settings.language === 'ar'
                ? 'احسب المشتقة الرمزية والعددية بدقة عالية.'
                : 'Compute both symbolic derivative and numeric slope.'}
            </p>
          ) : !derivResult.ok ? (
            <p className="mt-4 text-sm font-semibold text-rose-400">{derivResult.error}</p>
          ) : (
            <div className="mt-3 space-y-3">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">{t.calc.symbolicDeriv}</div>
                <div dir="ltr" className="math-ltr mt-1 text-base font-bold text-[#A78BFA] break-all">
                  {derivResult.symbolic}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3">
                <div>
                  <div className="text-[11px] text-[var(--text-muted)]">{t.calc.numericSlope}</div>
                  <div dir="ltr" className="math-ltr mt-0.5 text-xl font-bold text-[var(--text-primary)]">
                    {derivResult.formatted}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (derivResult.formatted) {
                        navigator.clipboard?.writeText(derivResult.formatted).catch(() => {});
                        showToast(t.copiedToast);
                      }
                    }}
                    aria-label={t.calc.copy}
                    className="rounded-lg bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  {derivResult.numericAtPoint !== undefined && (
                    <button
                      type="button"
                      onClick={() =>
                        sendValueToTab('units', derivResult.numericAtPoint!, undefined, 'calculus')
                      }
                      className="rounded-lg bg-[var(--accent-tint)] px-2.5 py-2 text-xs font-semibold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white"
                    >
                      ↗
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        ) : !integralResult ? (
          <p className="mt-6 text-center text-xs text-[var(--text-muted)]">
            {settings.language === 'ar'
              ? 'احسب التكامل المحدود بطريقة سمبسون التكيفية.'
              : 'Compute definite integral via adaptive Simpson quadrature.'}
          </p>
        ) : !integralResult.ok ? (
          <p className="mt-4 text-sm font-semibold text-rose-400">{integralResult.error}</p>
        ) : (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4">
            <div>
              <div className="text-xs text-[var(--text-muted)]">{t.calc.integralResult}</div>
              <div
                dir="ltr"
                data-testid="integral-result"
                className="math-ltr mt-1 text-2xl font-bold text-[var(--text-primary)]"
              >
                {integralResult.formatted}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (integralResult.formatted) {
                    navigator.clipboard?.writeText(integralResult.formatted).catch(() => {});
                    showToast(t.copiedToast);
                  }
                }}
                aria-label={t.calc.copy}
                className="rounded-lg bg-[var(--bg-elevated)] p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Copy className="h-4 w-4" />
              </button>
              {integralResult.value !== undefined && (
                <button
                  type="button"
                  onClick={() =>
                    sendValueToTab('units', integralResult.value!, undefined, 'integral')
                  }
                  className="rounded-lg bg-[var(--accent-tint)] px-2.5 py-2 text-xs font-semibold text-[#A78BFA] hover:bg-[#7C3AED] hover:text-white"
                >
                  ↗
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
